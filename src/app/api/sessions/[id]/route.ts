import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser, unauthorized, isDirector, canViewTopic, countEligibleVoters, loadMembers } from "@/lib/session";
import { sessionTopicCutoff } from "@/lib/session-topics";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return unauthorized();

  const { id } = await params;

  const session = await prisma.councilSession.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true } },
      topics: true,
    },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Get pending topics (DISCUSSING) created on or before the session's day +
  // topics resolved in THIS session. The date cutoff keeps a topic from showing
  // retroactively in sessions that occurred before it was created, while still
  // letting it roll forward into the current and future sessions.
  const cutoff = sessionTopicCutoff(session.date);
  const allTopics = await prisma.topic.findMany({
    where: {
      OR: [
        { status: "DISCUSSING", createdAt: { lt: cutoff } },
        { status: { in: ["APROBADO", "RECHAZADO", "CERRADO"] }, resolvedInSessionId: id },
      ],
    },
    include: {
      author: { select: { id: true, name: true, roles: true } },
      votes: { select: { id: true, userId: true, voteType: true } },
      comments: { select: { id: true } },
      notes: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      provisionalVotes: {
        select: { id: true, userId: true, voteType: true },
      },
      recusals: { select: { userId: true } },
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
  const members = await loadMembers();

  // Build a map of SessionTopic entries for this session (discussed status + custom order)
  const sessionTopicMap = new Map(
    session.topics.map((st) => [st.topicId, st])
  );

  // Mismas reglas que /api/topics: fuera quedan los temas creados fuera de los
  // periodos de quien consulta; en los que tiene conflicto de interés solo ve
  // título y descripción, sin votos, avances ni comentarios.
  const visibleTopics = allTopics.filter((topic) => canViewTopic(user, topic));

  // Merge: use custom order from SessionTopic if it exists, otherwise use topic priority
  const mergedTopics = visibleTopics.map(({ recusals, ...topic }) => {
    const st = sessionTopicMap.get(topic.id);
    const recusedIds = recusals.map((r) => r.userId);
    return {
      topic: recusedIds.includes(user.id)
        ? {
            id: topic.id,
            title: topic.title,
            description: topic.description,
            status: topic.status,
            priority: topic.priority,
            inPersonOnly: topic.inPersonOnly,
            requiresProvisionalVote: topic.requiresProvisionalVote,
            author: topic.author,
            createdAt: topic.createdAt,
            recused: true,
            votes: [],
            comments: [],
            notes: [],
            provisionalVotes: [],
          }
        : {
            ...topic,
            recused: false,
            eligibleVoters: countEligibleVoters(members, topic, recusedIds),
          },
      discussed: st?.discussed ?? false,
      discussedAt: st?.discussedAt ?? null,
      customOrder: st?.order ?? null,
    };
  });

  // Sort: topics with custom order first (by order), then remaining by priority desc
  mergedTopics.sort((a, b) => {
    const aHasOrder = a.customOrder !== null;
    const bHasOrder = b.customOrder !== null;
    if (aHasOrder && bHasOrder) return a.customOrder! - b.customOrder!;
    if (aHasOrder && !bHasOrder) return -1;
    if (!aHasOrder && bHasOrder) return 1;
    // Both without custom order: keep original priority order (already sorted)
    return 0;
  });

  return NextResponse.json({
    id: session.id,
    title: session.title,
    date: session.date,
    status: session.status,
    createdBy: session.createdBy,
    createdAt: session.createdAt,
    location: session.location,
    llmAvailable: Boolean(process.env.AI_PROVIDER_BASE_URL),
    topics: mergedTopics,
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return unauthorized();

  if (!isDirector(user.effectiveRoles) && !user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const { title, date, status } = body;
  const cleanTitle = typeof title === "string" ? title.trim() : undefined;
  if (title !== undefined && !cleanTitle) {
    return NextResponse.json({ error: "El nombre no puede quedar vacío" }, { status: 400 });
  }

  const session = await prisma.councilSession.findUnique({ where: { id } });
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  await prisma.councilSession.update({
    where: { id },
    data: {
      ...(cleanTitle && { title: cleanTitle }),
      ...(date && { date: new Date(date) }),
      ...(status && { status }),
    },
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return unauthorized();

  if (!isDirector(user.effectiveRoles) && !user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  await prisma.councilSession.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

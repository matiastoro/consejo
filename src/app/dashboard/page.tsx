"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import NextLink from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import TopicTable from "@/components/escrutinio/TopicTable";
import NextSessionPanel from "@/components/escrutinio/NextSessionPanel";
import { PageHeader } from "@/components/escrutinio/marks";
import { useViewer } from "@/components/escrutinio/useViewer";
import { fetchTopics, isPendingVote, TopicListItem } from "@/components/escrutinio/topics";
import { esc } from "@/lib/theme";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

function Section({ id, title, children, empty }: { id: string; title: string; children?: React.ReactNode; empty?: string }) {
  return (
    <Box component="section" aria-labelledby={id}>
      <Typography id={id} variant="h2" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {children ?? (
        <Typography variant="body2" sx={{ color: esc("ink2"), py: 2, borderTop: `1px solid ${esc("ink")}` }}>
          {empty}
        </Typography>
      )}
    </Box>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const viewer = useViewer();
  const [topics, setTopics] = useState<TopicListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (viewer.status === "unauthenticated") router.replace("/auth/signin");
  }, [viewer.status, router]);

  useEffect(() => {
    if (viewer.status === "authenticated") {
      fetchTopics(() => router.replace("/auth/signin"))
        .then((data) => {
          setTopics(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [viewer.status, router]);

  const toVote = viewer.canVote ? topics.filter(isPendingVote) : [];
  const withNews = topics.filter(
    (t) => t.status === "DISCUSSING" && !t.recused && t.unreadComments > 0 && !toVote.includes(t)
  );
  const toApprove = viewer.isDir ? topics.filter((t) => t.status === "PENDING_APPROVAL") : [];
  const unread = topics.reduce((n, t) => n + (t.recused ? 0 : t.unreadComments), 0);

  if (viewer.status === "loading") return null;

  const summary = loading
    ? " "
    : [
        viewer.canVote &&
          (toVote.length === 0
            ? "No te quedan votos pendientes"
            : `Te ${toVote.length === 1 ? "falta 1 voto" : `faltan ${toVote.length} votos`}`),
        unread > 0 && `${unread} ${unread === 1 ? "comentario nuevo" : "comentarios nuevos"}`,
        toApprove.length > 0 && `${toApprove.length} ${toApprove.length === 1 ? "propuesta espera" : "propuestas esperan"} tu aprobación`,
      ]
        .filter(Boolean)
        .join(" · ") || "Estás al día.";

  return (
    <DashboardLayout>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 300px" }, columnGap: 5, rowGap: 6 }}>
        <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          <PageHeader
            title={viewer.user?.name ? `Hola, ${viewer.user.name.split(" ")[0]}` : "Inicio"}
            subtitle={summary}
          />

          {loading ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height={72} />
              ))}
            </Box>
          ) : (
            <>
              {toApprove.length > 0 && (
                <Section id="aprobar-h" title="Por aprobar">
                  <TopicTable topics={toApprove} variant="pending" />
                </Section>
              )}
              {viewer.canVote && (
                <Section id="votar-h" title="Por votar" empty="No te quedan votos pendientes en los temas en discusión.">
                  {toVote.length > 0 ? (
                    <TopicTable topics={toVote} variant="discussing" canVote ordered={false} />
                  ) : undefined}
                </Section>
              )}
              <Section id="novedades-h" title="Con comentarios nuevos" empty="No hay comentarios nuevos desde tu última visita.">
                {withNews.length > 0 ? (
                  <TopicTable topics={withNews} variant="discussing" canVote={viewer.canVote} ordered={false} />
                ) : undefined}
              </Section>
              <Box>
                <Button component={NextLink} href="/temas" variant="outlined">
                  Ver todos los temas
                </Button>
              </Box>
            </>
          )}
        </Box>

        <Box component="aside" sx={{ pt: { lg: 1 } }}>
          <NextSessionPanel canSchedule={viewer.isDir} />
        </Box>
      </Box>
    </DashboardLayout>
  );
}

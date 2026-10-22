import type { VoteType } from "./Tally";

export interface TopicListItem {
  id: string;
  title: string;
  description: string;
  recused?: boolean;
  status: string;
  priority: number;
  inPersonOnly: boolean;
  requiresProvisionalVote?: boolean;
  author: { id: string; name: string; roles: string[] };
  createdAt: string;
  closedAt?: string | null;
  eligibleVoters?: number;
  totalVotes: number;
  totalComments: number;
  unreadComments: number;
  myVote: string | null;
  voteSummary: Record<VoteType, number>;
  myProvisionalVote?: string | null;
  provisionalSummary?: Record<VoteType, number>;
}

export const RESOLVED = ["APROBADO", "RECHAZADO", "CERRADO"];

// La boleta que corresponde hoy: el voto provisorio mientras el tema lo pide,
// si no el voto final.
export function currentBallot(t: TopicListItem) {
  const provisional = !!t.requiresProvisionalVote && t.status === "DISCUSSING";
  const summary = provisional && t.provisionalSummary ? t.provisionalSummary : t.voteSummary;
  const myVote = provisional ? t.myProvisionalVote ?? null : t.myVote;
  const total = summary.A_FAVOR + summary.EN_CONTRA + summary.MAS_DATOS;
  return { provisional, summary, myVote, total };
}

export function isPendingVote(t: TopicListItem) {
  if (t.status !== "DISCUSSING" || t.inPersonOnly || t.recused) return false;
  return !currentBallot(t).myVote;
}

export async function fetchTopics(onUnauthorized: () => void): Promise<TopicListItem[]> {
  const r = await fetch("/api/topics");
  // Sesión inválida (p. ej. usuario inexistente tras cambiar la BD): al login.
  if (r.status === 401) {
    onUnauthorized();
    return [];
  }
  const data = await r.json();
  return Array.isArray(data) ? data : [];
}

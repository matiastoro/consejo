import type { VoteType } from "./Tally";

export interface SessionTopicItem {
  topic: {
    id: string;
    title: string;
    description?: string;
    status: string;
    inPersonOnly: boolean;
    requiresProvisionalVote: boolean;
    // Conflicto de interés de quien consulta: el API deja solo título y descripción.
    recused?: boolean;
    eligibleVoters?: number;
    author: { id: string; name: string; roles: string[] };
    votes: { id: string; userId?: string; voteType: string }[];
    comments: { id: string }[];
    notes: { id: string; content: string; user: { name: string } }[];
    provisionalVotes: { id: string; userId?: string; voteType: string }[];
  };
  discussed: boolean;
  discussedAt: string | null;
  customOrder: number | null;
}

export interface SessionDetail {
  id: string;
  title: string;
  date: string;
  status: string;
  createdBy: { id: string; name: string };
  location?: string;
  llmAvailable?: boolean;
  topics: SessionTopicItem[];
}

// Escrutinio vigente de un tema de la tabla: provisorio mientras esté abierto,
// si no el final.
export function sessionBallot(t: SessionTopicItem["topic"]) {
  const provisional = t.requiresProvisionalVote && t.status === "DISCUSSING";
  const votes = provisional ? t.provisionalVotes : t.votes;
  const summary = { A_FAVOR: 0, EN_CONTRA: 0, MAS_DATOS: 0 } as Record<VoteType, number>;
  for (const v of votes) if (v.voteType in summary) summary[v.voteType as VoteType]++;
  return { provisional, summary, total: votes.length };
}

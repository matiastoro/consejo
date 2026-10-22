"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { TallyBoard, VOTE_META, VOTE_ORDER, VoteType } from "@/components/escrutinio/Tally";
import { Emitidos, FieldLabel } from "@/components/escrutinio/marks";
import { esc } from "@/lib/theme";

interface Props {
  topicId: string;
  // "provisional": informativo, decide si se sigue discutiendo.
  kind: "final" | "provisional";
  votes: {
    id: string;
    voteType: string;
    user: { id: string; name: string };
  }[];
  myVote: string | null;
  eligible?: number;
  canVote: boolean;
  // false en temas resueltos: se muestra el escrutinio sin botones.
  open: boolean;
  onVoted: () => void;
}

// Escrutinio de un tema: palotes por opción con los nombres, emitidos sobre
// habilitados y, si corresponde, los tres botones para votar.
export default function VotePanel({ topicId, kind, votes, myVote, eligible, canVote, open, onVoted }: Props) {
  const [loading, setLoading] = useState(false);
  const [justVoted, setJustVoted] = useState(false);
  const [error, setError] = useState(false);

  const summary = {
    A_FAVOR: votes.filter((v) => v.voteType === "A_FAVOR").length,
    EN_CONTRA: votes.filter((v) => v.voteType === "EN_CONTRA").length,
    MAS_DATOS: votes.filter((v) => v.voteType === "MAS_DATOS").length,
  };
  const names = Object.fromEntries(
    VOTE_ORDER.map((t) => [t, votes.filter((v) => v.voteType === t).map((v) => v.user.name)])
  ) as Record<VoteType, string[]>;

  const handleVote = async (voteType: VoteType) => {
    if (voteType === myVote) return;
    setLoading(true);
    setError(false);
    const res = await fetch(`/api/topics/${topicId}/${kind === "final" ? "vote" : "provisional-vote"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voteType }),
    }).catch(() => null);
    setLoading(false);
    if (!res?.ok) {
      setError(true);
      return;
    }
    setJustVoted(true);
    onVoted();
  };

  return (
    <Box component="section" id="votar" aria-labelledby="escrutinio-h" sx={{ scrollMarginTop: 80 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, pb: 1.5, borderBottom: `2px solid ${esc("ink")}` }}>
        <Typography id="escrutinio-h" variant="h2">
          {kind === "final" ? "Escrutinio" : "Voto provisorio"}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FieldLabel>Emitidos</FieldLabel>
          <Emitidos total={votes.length} eligible={eligible} />
        </Box>
      </Box>
      {kind === "provisional" && (
        <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1.5 }}>
          Es informativo: ayuda a decidir si se sigue discutiendo o se pasa a la votación final.
        </Typography>
      )}

      <Box sx={{ mt: 2.5 }}>
        <TallyBoard summary={summary} myVote={myVote} animateOwn={justVoted} names={names} />
      </Box>

      {open && canVote && (
        <Box sx={{ mt: 3, pt: 2, borderTop: `1px solid ${esc("rule")}` }}>
          <FieldLabel sx={{ display: "block", mb: 1.25 }}>
            {myVote ? "Tu voto · puedes cambiarlo" : "Tu voto"}
          </FieldLabel>
          <Box role="radiogroup" aria-label="Tu voto" sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
            {VOTE_ORDER.map((type) => {
              const selected = myVote === type;
              return (
                <Button
                  key={type}
                  role="radio"
                  aria-checked={selected}
                  variant={selected ? "contained" : "outlined"}
                  disabled={loading}
                  onClick={() => handleVote(type)}
                  sx={{
                    flexDirection: "column",
                    gap: 0.75,
                    py: 1.25,
                    px: 1,
                    lineHeight: 1.2,
                    "&.Mui-disabled": selected ? { color: "#fff", background: esc("penFill"), opacity: 0.7 } : {},
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden
                    sx={{ width: 18, height: 3, background: selected ? "currentColor" : VOTE_META[type].color }}
                  />
                  {VOTE_META[type].label}
                </Button>
              );
            })}
          </Box>
          {error && (
            <Typography variant="body2" role="alert" sx={{ color: esc("con"), mt: 1.25 }}>
              No se pudo registrar el voto. Revisa tu conexión e inténtalo de nuevo.
            </Typography>
          )}
        </Box>
      )}
      {open && !canVote && (
        <Typography variant="body2" sx={{ color: esc("ink2"), mt: 2.5 }}>
          Tu cargo actual no tiene derecho a voto en este tema.
        </Typography>
      )}
    </Box>
  );
}

"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import { Casillas } from "./Tally";
import { FieldLabel, SESSION_STATUS, StatusTag } from "./marks";
import { dateParts, fmtLong } from "./format";
import { esc } from "@/lib/theme";

interface SessionSummary {
  id: string;
  title: string;
  date: string;
  status: string;
  totalTopics: number;
  discussedCount: number;
}

interface AgendaTopic {
  topic: { id: string; title: string };
  discussed: boolean;
}

// Próxima sesión: fecha en casillas, lugar y los temas en tabla.
export default function NextSessionPanel({ canSchedule }: { canSchedule?: boolean }) {
  const [next, setNext] = useState<SessionSummary | null | undefined>(undefined);
  const [agenda, setAgenda] = useState<AgendaTopic[]>([]);
  const [location, setLocation] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/sessions")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SessionSummary[]) => {
        const upcoming = (Array.isArray(data) ? data : [])
          .filter((s) => s.status !== "COMPLETED")
          .sort((a, b) => +new Date(a.date) - +new Date(b.date));
        const found = upcoming.find((s) => s.status === "IN_PROGRESS") ?? upcoming[0] ?? null;
        setNext(found);
        if (found) {
          fetch(`/api/sessions/${found.id}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              setAgenda(d?.topics ?? []);
              setLocation(d?.location ?? null);
            })
            .catch(() => {});
        }
      })
      .catch(() => setNext(null));
  }, []);

  if (next === undefined) {
    return <Skeleton variant="rectangular" height={260} />;
  }

  if (next === null) {
    return (
      <Box component="section" aria-labelledby="next-session-h">
        <Typography id="next-session-h" variant="h2" sx={{ pb: 1.5, borderBottom: `2px solid ${esc("ink")}` }}>
          Próxima sesión
        </Typography>
        <Typography variant="body2" sx={{ color: esc("ink2"), mt: 2 }}>
          No hay sesiones programadas.
        </Typography>
        {canSchedule && (
          <Button component={NextLink} href="/sesiones" variant="outlined" size="small" sx={{ mt: 2 }}>
            Agendar sesión
          </Button>
        )}
      </Box>
    );
  }

  const p = dateParts(next.date);
  const st = SESSION_STATUS[next.status];
  return (
    <Box component="section" aria-labelledby="next-session-h">
      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1, pb: 1.5, borderBottom: `2px solid ${esc("ink")}` }}>
        <Typography id="next-session-h" variant="h2">
          {next.status === "IN_PROGRESS" ? "Sesión en curso" : "Próxima sesión"}
        </Typography>
        {st && next.status === "IN_PROGRESS" && <StatusTag label={st.label} color={st.color} />}
      </Box>
      <Box sx={{ display: "flex", gap: 1.5, mt: 2 }} aria-label={`${fmtLong(next.date)}, ${p.hour}:${p.minute}`}>
        {[
          ["Día", p.day],
          ["Mes", p.month],
          ["Hora", p.hour],
        ].map(([k, v]) => (
          <Box key={k} sx={{ display: "flex", flexDirection: "column", gap: 0.5 }} aria-hidden>
            <FieldLabel>{k}</FieldLabel>
            <Casillas value={v} size="md" />
          </Box>
        ))}
      </Box>
      <Typography variant="body2" sx={{ mt: 1.5, color: esc("ink2"), "&::first-letter": { textTransform: "uppercase" } }}>
        {fmtLong(next.date)}
        {location ? ` · ${location}` : ""}
      </Typography>
      <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
        <Box component={NextLink} href={`/sesiones/${next.id}`} sx={{ color: esc("ink"), textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
          {next.title}
        </Box>
      </Typography>

      <FieldLabel component="h3" sx={{ display: "block", mt: 3, mb: 1 }}>
        En tabla · {next.totalTopics} {next.totalTopics === 1 ? "tema" : "temas"}
      </FieldLabel>
      <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, borderTop: `1px solid ${esc("ink")}` }}>
        {agenda.slice(0, 6).map((a, i) => (
          <Box
            component="li"
            key={a.topic.id}
            sx={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 1, py: 1.25, borderBottom: `1px solid ${esc("rule")}` }}
          >
            <FieldLabel sx={{ pt: "3px" }}>{String(i + 1).padStart(2, "0")}</FieldLabel>
            <Box
              component={NextLink}
              href={`/temas/${a.topic.id}?sessionId=${next.id}`}
              sx={{
                fontSize: "0.9375rem",
                lineHeight: 1.35,
                color: esc("ink"),
                textDecoration: a.discussed ? "line-through" : "none",
                textDecorationColor: esc("ink3"),
                "&:hover": { color: esc("pen") },
              }}
            >
              {a.topic.title}
            </Box>
          </Box>
        ))}
      </Box>
      {agenda.length > 6 && (
        <Typography variant="caption" sx={{ display: "block", mt: 1, color: esc("ink2") }}>
          y {agenda.length - 6} más
        </Typography>
      )}
      <Button component={NextLink} href={`/sesiones/${next.id}`} size="small" sx={{ mt: 1.5, ml: -1.5 }}>
        Ver sesión
      </Button>
    </Box>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import NextLink from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import NewSessionDialog from "./components/NewSessionDialog";
import { Casillas } from "@/components/escrutinio/Tally";
import { FieldLabel, Num, PageHeader, SESSION_STATUS, StatusTag, TabLabel } from "@/components/escrutinio/marks";
import { useViewer } from "@/components/escrutinio/useViewer";
import { dateParts, fmtLong, fmtTime } from "@/components/escrutinio/format";
import { esc } from "@/lib/theme";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

interface SessionItem {
  id: string;
  title: string;
  date: string;
  status: string;
  createdBy: { id: string; name: string };
  totalTopics: number;
  discussedCount: number;
}

export default function SesionesPage() {
  const router = useRouter();
  const viewer = useViewer();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tab, setTab] = useState<"active" | "done">("active");

  const fetchSessions = useCallback(() => {
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((data) => {
        setSessions(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (viewer.status === "unauthenticated") router.replace("/auth/signin");
  }, [viewer.status, router]);

  useEffect(() => {
    if (viewer.status === "authenticated") fetchSessions();
  }, [viewer.status, fetchSessions]);

  const active = sessions
    .filter((s) => s.status !== "COMPLETED")
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const done = sessions.filter((s) => s.status === "COMPLETED");
  const shown = tab === "active" ? active : done;

  if (viewer.status === "loading") return null;

  return (
    <DashboardLayout>
      <Box sx={{ maxWidth: 980 }}>
        <PageHeader
          title="Sesiones del Consejo"
          actions={
            viewer.isDir && (
              <Button variant="contained" onClick={() => setDialogOpen(true)}>
                Agendar sesión
              </Button>
            )
          }
        />

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mt: 1 }}>
          <Tab value="active" label={<TabLabel label="Programadas y en curso" count={active.length} />} />
          <Tab value="done" label={<TabLabel label="Completadas" count={done.length} />} />
        </Tabs>

        <Box sx={{ mt: 3 }}>
          {loading ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height={88} />
              ))}
            </Box>
          ) : shown.length === 0 ? (
            <Box sx={{ py: 5, borderTop: `1px solid ${esc("ink")}` }}>
              <Typography sx={{ color: esc("ink2") }}>
                {tab === "active" ? "No hay sesiones programadas." : "Todavía no hay sesiones completadas."}
              </Typography>
              {tab === "active" && viewer.isDir && (
                <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setDialogOpen(true)}>
                  Agendar sesión
                </Button>
              )}
            </Box>
          ) : (
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, borderTop: `1px solid ${esc("ink")}` }}>
              {shown.map((s) => {
                const p = dateParts(s.date);
                const st = SESSION_STATUS[s.status];
                return (
                  <Box
                    component="li"
                    key={s.id}
                    onClick={() => router.push(`/sesiones/${s.id}`)}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "auto 1fr", sm: "auto 1fr auto" },
                      columnGap: { xs: 2, sm: 3 },
                      rowGap: 1.5,
                      alignItems: "center",
                      py: 2.25,
                      borderBottom: `1px solid ${esc("rule")}`,
                      cursor: "pointer",
                      "&:hover": { background: esc("sunken"), boxShadow: `-8px 0 0 ${esc("sunken")}, 8px 0 0 ${esc("sunken")}` },
                    }}
                  >
                    <Box sx={{ display: "flex", gap: 1 }} aria-hidden>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <FieldLabel>Día</FieldLabel>
                        <Casillas value={p.day} size="md" />
                      </Box>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <FieldLabel>Mes</FieldLabel>
                        <Casillas value={p.month} size="md" />
                      </Box>
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="h2" sx={{ fontWeight: 700, fontSize: "1.0625rem" }}>
                        <Box
                          component={NextLink}
                          href={`/sesiones/${s.id}`}
                          onClick={(e: React.MouseEvent) => e.stopPropagation()}
                          sx={{ color: esc("ink"), textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                        >
                          {s.title}
                        </Box>
                      </Typography>
                      <Typography variant="body2" sx={{ color: esc("ink2"), mt: 0.25, "&::first-letter": { textTransform: "uppercase" } }}>
                        {fmtLong(s.date)}, <Num>{fmtTime(s.date)}</Num>
                      </Typography>
                      <Typography variant="caption" sx={{ display: "block", color: esc("ink3"), mt: 0.25 }}>
                        <Num>{s.discussedCount}</Num> de <Num>{s.totalTopics}</Num> {s.totalTopics === 1 ? "tema discutido" : "temas discutidos"} · creada por {s.createdBy.name}
                      </Typography>
                    </Box>
                    <Box sx={{ gridColumn: { xs: "2", sm: "auto" } }}>
                      {st && <StatusTag label={st.label} color={st.color} />}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Box>

      <NewSessionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={() => {
          setDialogOpen(false);
          fetchSessions();
        }}
      />
    </DashboardLayout>
  );
}

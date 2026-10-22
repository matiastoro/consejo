"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import DashboardLayout from "@/components/DashboardLayout";
import NewTopicDialog from "./components/NewTopicDialog";
import TopicTable from "@/components/escrutinio/TopicTable";
import NextSessionPanel from "@/components/escrutinio/NextSessionPanel";
import { PageHeader, TabLabel } from "@/components/escrutinio/marks";
import { useViewer } from "@/components/escrutinio/useViewer";
import { fetchTopics, isPendingVote, RESOLVED, TopicListItem } from "@/components/escrutinio/topics";
import { esc } from "@/lib/theme";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Button from "@mui/material/Button";

type TabKey = "discussing" | "pending" | "resolved";

export default function TemasPage() {
  const router = useRouter();
  const { t } = useI18n();
  const viewer = useViewer();
  const [topics, setTopics] = useState<TopicListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Clave estable (no índice): la pestaña "Pendientes" se oculta para algunos
  // usuarios, así que el índice numérico no es confiable para el filtro.
  const [tab, setTab] = useState<TabKey>("discussing");
  const [onlyPending, setOnlyPending] = useState(false);

  const load = useCallback(() => {
    fetchTopics(() => router.replace("/auth/signin"))
      .then((data) => {
        setTopics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (viewer.status === "unauthenticated") router.replace("/auth/signin");
  }, [viewer.status, router]);

  useEffect(() => {
    if (viewer.status === "authenticated") load();
  }, [viewer.status, load]);

  const discussing = topics.filter((x) => x.status === "DISCUSSING");
  const pendingApproval = topics.filter((x) => x.status === "PENDING_APPROVAL");
  const resolved = topics.filter((x) => RESOLVED.includes(x.status));
  const pendingVotes = discussing.filter(isPendingVote);

  const shown =
    tab === "discussing"
      ? onlyPending
        ? pendingVotes
        : discussing
      : tab === "pending"
        ? pendingApproval
        : resolved;

  const canReorder = viewer.isDir && tab === "discussing" && !onlyPending;

  const handleReorder = async (orderedIds: string[]) => {
    // Actualización optimista: la prioridad sigue el nuevo orden.
    const rank = new Map(orderedIds.map((id, i) => [id, orderedIds.length - i]));
    setTopics((prev) =>
      prev
        .map((x) => (rank.has(x.id) ? { ...x, priority: rank.get(x.id)! } : x))
        .sort((a, b) => b.priority - a.priority || +new Date(b.createdAt) - +new Date(a.createdAt))
    );
    await fetch("/api/topics/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
  };

  if (viewer.status === "loading") return null;

  const emptyText =
    tab === "discussing"
      ? onlyPending
        ? "No te quedan votos pendientes."
        : "No hay temas en discusión."
      : tab === "pending"
        ? "No hay propuestas esperando aprobación."
        : "Todavía no hay temas resueltos.";

  return (
    <DashboardLayout>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 300px" }, columnGap: 5, rowGap: 6 }}>
        <Box sx={{ minWidth: 0 }}>
          <PageHeader
            title={t("topics.title")}
            actions={
              viewer.canCreate && (
                <Button variant="contained" onClick={() => setDialogOpen(true)}>
                  {viewer.isDir ? t("topics.newTopic") : t("topics.proposeTopic")}
                </Button>
              )
            }
          />

          <Tabs
            value={tab}
            onChange={(_, v) => {
              setTab(v);
              setOnlyPending(false);
            }}
            sx={{
              mt: 1,
              "& .MuiTabs-list": { gap: { xs: 2, sm: 3.5 } },
              "& .MuiTab-root": { fontSize: { xs: "0.875rem", sm: "0.9375rem" } },
            }}
          >
            <Tab value="discussing" label={<TabLabel label={t("topics.discussing")} count={discussing.length} />} />
            {(viewer.isDir || pendingApproval.length > 0) && (
              <Tab value="pending" label={<TabLabel label="Por aprobar" count={pendingApproval.length} />} />
            )}
            <Tab value="resolved" label={<TabLabel label="Resueltos" count={resolved.length} />} />
          </Tabs>

          {tab === "discussing" && viewer.canVote && pendingVotes.length > 0 && (
            <Box
              sx={{
                mt: 2.5,
                mb: 1,
                px: 2,
                py: 1.25,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
                border: `1px solid ${esc("pen")}`,
                background: esc("penTint"),
                borderRadius: "3px",
              }}
            >
              <Typography sx={{ fontWeight: 700, color: esc("pen") }}>
                {pendingVotes.length === 1
                  ? "Te falta 1 voto en esta lista"
                  : `Te faltan ${pendingVotes.length} votos en esta lista`}
              </Typography>
              <Button size="small" onClick={() => setOnlyPending((v) => !v)}>
                {onlyPending ? "Ver todos los temas" : "Ver solo esos"}
              </Button>
            </Box>
          )}

          <Box sx={{ mt: 3 }}>
            {loading ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} variant="rectangular" height={72} />
                ))}
              </Box>
            ) : shown.length === 0 ? (
              <Box sx={{ py: 6, borderTop: `1px solid ${esc("ink")}`, borderBottom: `1px solid ${esc("rule")}` }}>
                <Typography sx={{ color: esc("ink2") }}>{emptyText}</Typography>
                {tab === "discussing" && !onlyPending && viewer.canCreate && (
                  <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setDialogOpen(true)}>
                    {viewer.isDir ? t("topics.newTopic") : t("topics.proposeTopic")}
                  </Button>
                )}
              </Box>
            ) : (
              <TopicTable
                topics={shown}
                variant={tab}
                canVote={viewer.canVote}
                draggable={canReorder}
                onReorder={handleReorder}
                ordered={!onlyPending}
              />
            )}
            {canReorder && shown.length > 1 && (
              <Typography variant="caption" sx={{ display: { xs: "none", md: "block" }, mt: 1.5, color: esc("ink2") }}>
                El orden es el de discusión. Arrastra una fila por su asa para cambiarlo.
              </Typography>
            )}
          </Box>
        </Box>

        <Box component="aside" sx={{ pt: { lg: 1 } }}>
          <NextSessionPanel canSchedule={viewer.isDir} />
        </Box>
      </Box>

      <NewTopicDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={() => {
          setDialogOpen(false);
          load();
        }}
      />
    </DashboardLayout>
  );
}

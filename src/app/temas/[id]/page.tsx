"use client";

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import NextLink from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";
import DashboardLayout from "@/components/DashboardLayout";
import VotePanel from "./components/VotePanel";
import CommentSection from "./components/CommentSection";
import EditTopicDialog from "./components/EditTopicDialog";
import CloseTopicDialog from "./components/CloseTopicDialog";
import TopicNotes from "./components/TopicNotes";
import LinkifiedText from "./components/LinkifiedText";
import AttachmentList from "./components/AttachmentList";
import RecusalDialog from "./components/RecusalDialog";
import { EntryData } from "./components/Composer";
import { useViewer } from "@/components/escrutinio/useViewer";
import { FieldLabel, Flag, Stamp, TopicStatusTag, TOPIC_STATUS } from "@/components/escrutinio/marks";
import { fmtDateTime, fmtLong } from "@/components/escrutinio/format";
import { esc } from "@/lib/theme";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Collapse from "@mui/material/Collapse";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

interface HistoryEntry {
  id: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  user: { id: string; name: string };
}

interface VoteRow {
  id: string;
  voteType: string;
  user: { id: string; name: string; roles: string[] };
}

interface TopicDetail {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: number;
  inPersonOnly: boolean;
  requiresProvisionalVote: boolean;
  recused?: boolean;
  author: { id: string; name: string; roles: string[] };
  createdAt: string;
  resolution: string | null;
  closedAt: string | null;
  eligibleVoters?: number;
  attachments: { id: string; fileName: string; fileUrl: string; fileSize: number; mimeType: string }[];
  votes: VoteRow[];
  comments: EntryData[];
  notes: EntryData[];
  provisionalVotes: VoteRow[];
  history: HistoryEntry[];
  myVote: string | null;
  myProvisionalVote: string | null;
}

const fieldLabels: Record<string, string> = {
  title: "el título",
  description: "la descripción",
  status: "el estado",
  resolution: "las observaciones",
};

const RESOLVED = ["APROBADO", "RECHAZADO", "CERRADO"];

export default function TopicDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const topicId = params.id as string;
  const { t } = useI18n();
  const viewer = useViewer();
  const fromSessionId = searchParams.get("sessionId");
  const backUrl = fromSessionId ? `/sesiones/${fromSessionId}` : "/temas";
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [recusalOpen, setRecusalOpen] = useState(false);
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);

  const isDir = viewer.isDir;
  const canEdit = isDir || topic?.author.id === viewer.userId;

  const fetchTopic = useCallback(() => {
    fetch(`/api/topics/${topicId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setTopic(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [topicId]);

  useEffect(() => {
    if (viewer.status === "unauthenticated") {
      // Conserva el destino (p. ej. el enlace de un correo) para volver tras el login.
      const back = window.location.pathname + window.location.search + window.location.hash;
      router.replace(`/auth/signin?callbackUrl=${encodeURIComponent(back)}`);
    }
  }, [viewer.status, router]);

  useEffect(() => {
    if (viewer.status === "authenticated") fetchTopic();
  }, [viewer.status, fetchTopic]);

  // Enlace con #votar: llevar al escrutinio una vez cargado el tema.
  useEffect(() => {
    if (topic && window.location.hash === "#votar") {
      document.getElementById("votar")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [topic]);

  const handleApprove = async (approved: boolean) => {
    await fetch(`/api/topics/${topicId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    });
    if (approved) fetchTopic();
    else router.push(backUrl);
  };

  const handleReset = async () => {
    await fetch(`/api/topics/${topicId}/reset`, { method: "POST" });
    setResetConfirmOpen(false);
    fetchTopic();
  };

  const handleDelete = async () => {
    await fetch(`/api/topics/${topicId}`, { method: "DELETE" });
    router.push(backUrl);
  };

  const back = (
    <Button
      component={NextLink}
      href={backUrl}
      size="small"
      startIcon={<ArrowBackIcon />}
      sx={{ color: esc("ink2"), ml: -1, mb: 2 }}
    >
      {fromSessionId ? "Volver a la sesión" : "Temas"}
    </Button>
  );

  if (viewer.status === "loading" || loading) {
    return (
      <DashboardLayout>
        <Skeleton variant="text" width={120} />
        <Skeleton variant="text" height={64} width="70%" />
        <Skeleton variant="rectangular" height={240} sx={{ mt: 3 }} />
      </DashboardLayout>
    );
  }

  if (!topic) {
    return (
      <DashboardLayout>
        {back}
        <Typography variant="h1">Tema no encontrado</Typography>
        <Typography sx={{ color: esc("ink2"), mt: 1 }}>
          Puede que se haya eliminado o que no esté dentro de tus periodos de membresía.
        </Typography>
      </DashboardLayout>
    );
  }

  const header = (
    <Box sx={{ pb: 2.5, borderBottom: `2px solid ${esc("ink")}` }}>
      <Typography variant="h1" sx={{ textWrap: "balance", maxWidth: "30ch" }}>
        {topic.title}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 2, rowGap: 1, mt: 1.5 }}>
        <TopicStatusTag status={topic.status} />
        <Typography variant="body2" sx={{ color: esc("ink2") }}>
          Propuesto por <strong>{topic.author.name}</strong> · {fmtLong(topic.createdAt)}
        </Typography>
        {topic.inPersonOnly && <Flag kind="inPerson" />}
        {topic.requiresProvisionalVote && <Flag kind="provisional" color={esc("dat")} />}
      </Box>
    </Box>
  );

  // Conflicto de interés: solo título y descripción.
  if (topic.recused) {
    return (
      <DashboardLayout>
        {back}
        {header}
        <Box sx={{ display: "flex", gap: 2.5, alignItems: "center", flexWrap: "wrap", my: 3, p: 2.5, border: `1px solid ${esc("dat")}`, background: esc("datTint"), borderRadius: "3px" }}>
          <Stamp color={esc("dat")}>Inhabilitado</Stamp>
          <Typography variant="body2" sx={{ flex: 1, minWidth: 240 }}>
            Tienes un conflicto de interés declarado en este tema. Ves su título y descripción; la discusión, los votos y los antecedentes quedan fuera de tu acceso.
          </Typography>
        </Box>
        <Box sx={{ maxWidth: "72ch" }}>
          <LinkifiedText text={topic.description} />
        </Box>
      </DashboardLayout>
    );
  }

  const resolved = RESOLVED.includes(topic.status);
  const provisionalOpen = topic.requiresProvisionalVote && topic.status === "DISCUSSING";
  const ballotVotes = provisionalOpen ? topic.provisionalVotes : topic.votes;
  const showBallot = !topic.inPersonOnly || topic.votes.length > 0;

  return (
    <DashboardLayout>
      {back}
      {header}

      {(isDir || canEdit) && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
          {isDir && topic.status === "DISCUSSING" && (
            <Button variant="contained" onClick={() => setCloseOpen(true)}>
              Resolver tema
            </Button>
          )}
          {canEdit && (
            <Button variant="outlined" onClick={() => setEditOpen(true)}>
              {t("common.edit")}
            </Button>
          )}
          <Button
            variant="text"
            startIcon={<MoreHorizIcon />}
            onClick={(e) => setMoreAnchor(e.currentTarget)}
            aria-haspopup="menu"
            sx={{ color: esc("ink2") }}
          >
            Más acciones
          </Button>
          <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMoreAnchor(null)}>
            {isDir && (
              <MenuItem onClick={() => { setMoreAnchor(null); setRecusalOpen(true); }}>Conflictos de interés…</MenuItem>
            )}
            {isDir && (
              <MenuItem onClick={() => { setMoreAnchor(null); setResetConfirmOpen(true); }}>Reiniciar votación y discusión…</MenuItem>
            )}
            {canEdit && (
              <MenuItem onClick={() => { setMoreAnchor(null); setDeleteConfirmOpen(true); }} sx={{ color: esc("con") }}>
                Eliminar tema…
              </MenuItem>
            )}
          </Menu>
        </Box>
      )}

      {isDir && topic.status === "PENDING_APPROVAL" && (
        <Box
          sx={{
            mt: 3,
            p: 2,
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            border: `1px solid ${esc("dat")}`,
            background: esc("datTint"),
            borderRadius: "3px",
          }}
        >
          <Typography sx={{ fontWeight: 700, flex: 1, minWidth: 220 }}>
            Esta propuesta espera tu aprobación para pasar a discusión.
          </Typography>
          <Button variant="contained" onClick={() => handleApprove(true)}>
            {t("topics.approve")}
          </Button>
          <Button variant="outlined" color="error" onClick={() => handleApprove(false)}>
            {t("topics.reject")}
          </Button>
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 380px" },
          columnGap: 6,
          rowGap: 5,
          mt: 4,
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 0, order: { xs: 2, lg: 1 } }}>
          {resolved && (
            <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start", flexWrap: "wrap", p: 2.5, border: `1px solid ${esc("rule")}`, background: esc("surface"), borderRadius: "3px" }}>
              <Box sx={{ pt: 0.5 }}>
                <Stamp size="lg" color={TOPIC_STATUS[topic.status]?.color}>
                  {TOPIC_STATUS[topic.status]?.label}
                </Stamp>
              </Box>
              <Box sx={{ flex: 1, minWidth: 220 }}>
                <FieldLabel sx={{ display: "block", mb: 0.5 }}>
                  Resolución{topic.closedAt ? ` · ${fmtLong(topic.closedAt)}` : ""}
                </FieldLabel>
                <Typography sx={{ whiteSpace: "pre-wrap", maxWidth: "72ch" }}>
                  {topic.resolution || "Sin observaciones registradas."}
                </Typography>
              </Box>
            </Box>
          )}

          <Box component="section" aria-labelledby="antecedentes-h">
            <Typography id="antecedentes-h" variant="h2" sx={{ pb: 1.5, mb: 2, borderBottom: `1px solid ${esc("ink")}` }}>
              Antecedentes
            </Typography>
            <Box sx={{ maxWidth: "72ch" }}>
              <LinkifiedText text={topic.description} />
            </Box>
            {topic.attachments.length > 0 && (
              <Box sx={{ mt: 2.5 }}>
                <FieldLabel sx={{ display: "block", mb: 1 }}>Adjuntos</FieldLabel>
                <AttachmentList attachments={topic.attachments} size="medium" />
              </Box>
            )}
          </Box>

          <TopicNotes topicId={topicId} notes={topic.notes} onNoteAdded={fetchTopic} />

          <CommentSection topicId={topicId} comments={topic.comments} onCommentAdded={fetchTopic} />

          {topic.history.length > 0 && (
            <Box component="section">
              <Button
                onClick={() => setShowHistory(!showHistory)}
                aria-expanded={showHistory}
                endIcon={<ExpandMoreIcon sx={{ transform: showHistory ? "rotate(180deg)" : "none", transition: "transform 160ms" }} />}
                sx={{ color: esc("ink2"), ml: -1 }}
              >
                Historial de cambios ({topic.history.length})
              </Button>
              <Collapse in={showHistory}>
                <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, mt: 1 }}>
                  {topic.history.map((entry) => (
                    <Box component="li" key={entry.id} sx={{ py: 1.25, borderBottom: `1px solid ${esc("rule")}` }}>
                      <Typography variant="body2">
                        <strong>{entry.user.name}</strong> cambió {fieldLabels[entry.field] ?? entry.field}
                        {entry.field === "status" && (
                          <>
                            : {TOPIC_STATUS[entry.oldValue ?? ""]?.label ?? entry.oldValue} → {TOPIC_STATUS[entry.newValue ?? ""]?.label ?? entry.newValue}
                          </>
                        )}
                        {entry.field === "title" && (
                          <>
                            : «{entry.oldValue}» → «{entry.newValue}»
                          </>
                        )}
                      </Typography>
                      <FieldLabel>{fmtDateTime(entry.createdAt)}</FieldLabel>
                    </Box>
                  ))}
                </Box>
              </Collapse>
            </Box>
          )}
        </Box>

        <Box component="aside" sx={{ order: { xs: 1, lg: 2 }, position: { lg: "sticky" }, top: { lg: 24 } }}>
          {topic.inPersonOnly && topic.status === "DISCUSSING" && (
            <Box sx={{ mb: showBallot ? 4 : 0 }}>
              <Typography variant="h2" sx={{ pb: 1.5, borderBottom: `2px solid ${esc("ink")}` }}>
                Se resuelve en sala
              </Typography>
              <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1.5 }}>
                Este tema se discute presencialmente. No hay votación en línea; la dirección registra la resolución en la sesión.
              </Typography>
            </Box>
          )}
          {showBallot && topic.status !== "PENDING_APPROVAL" && (
            <VotePanel
              topicId={topicId}
              kind={provisionalOpen ? "provisional" : "final"}
              votes={ballotVotes}
              myVote={provisionalOpen ? topic.myProvisionalVote : topic.myVote}
              eligible={topic.eligibleVoters}
              canVote={viewer.canVote}
              open={topic.status === "DISCUSSING" && !topic.inPersonOnly}
              onVoted={fetchTopic}
            />
          )}
        </Box>
      </Box>

      <EditTopicDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          setEditOpen(false);
          fetchTopic();
        }}
        topic={topic}
        isAdmin={!!isDir}
      />

      <CloseTopicDialog
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        onClosed={() => {
          setCloseOpen(false);
          fetchTopic();
        }}
        topicId={topicId}
        sessionId={fromSessionId}
      />

      {recusalOpen && (
        <RecusalDialog
          open
          onClose={() => setRecusalOpen(false)}
          topicId={topicId}
          onSaved={() => {
            setRecusalOpen(false);
            fetchTopic();
          }}
        />
      )}

      <Dialog open={resetConfirmOpen} onClose={() => setResetConfirmOpen(false)} maxWidth="xs">
        <DialogTitle>Reiniciar votación y discusión</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Se eliminarán todos los votos (finales y provisorios) y los comentarios de este tema, y volverá a quedar «En discusión». Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetConfirmOpen(false)}>{t("common.cancel")}</Button>
          <Button variant="contained" color="warning" onClick={handleReset}>
            Reiniciar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} maxWidth="xs">
        <DialogTitle>Eliminar tema</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Se eliminará este tema con sus votos, comentarios, avances y adjuntos. Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>{t("common.cancel")}</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}

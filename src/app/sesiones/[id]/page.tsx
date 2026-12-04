"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import NextLink from "next/link";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import DashboardLayout from "@/components/DashboardLayout";
import AttendanceDialog from "./components/AttendanceDialog";
import ActaAttachmentsDialog from "./components/ActaAttachmentsDialog";
import RenameSessionDialog from "./components/RenameSessionDialog";
import { Casillas, TallyBoard } from "@/components/escrutinio/Tally";
import { DiscussedBoxes, Emitidos, FieldLabel, Flag, Num, SESSION_STATUS, StatusTag, TopicStatusTag } from "@/components/escrutinio/marks";
import { useViewer } from "@/components/escrutinio/useViewer";
import { dateParts, fmtDateTime, fmtLong, fmtTime } from "@/components/escrutinio/format";
import { SessionDetail, SessionTopicItem, sessionBallot } from "@/components/escrutinio/session";
import { esc } from "@/lib/theme";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Skeleton from "@mui/material/Skeleton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemText from "@mui/material/ListItemText";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import SlideshowOutlinedIcon from "@mui/icons-material/SlideshowOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

interface ActaStatus {
  status: "NONE" | "PENDING" | "READY" | "ERROR";
  mode?: "RAW" | "LLM";
  generatedAt?: string | null;
  error?: string | null;
}

export default function SessionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;
  const viewer = useViewer();
  const [councilSession, setCouncilSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [actaMenuAnchor, setActaMenuAnchor] = useState<null | HTMLElement>(null);
  const [downloadMenuAnchor, setDownloadMenuAnchor] = useState<null | HTMLElement>(null);
  const [acta, setActa] = useState<ActaStatus | null>(null);

  const isDir = viewer.isDir;

  const fetchSession = useCallback(() => {
    fetch(`/api/sessions/${sessionId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setCouncilSession(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sessionId]);

  useEffect(() => {
    if (viewer.status === "unauthenticated") router.replace("/auth/signin");
  }, [viewer.status, router]);

  useEffect(() => {
    if (viewer.status === "authenticated") fetchSession();
  }, [viewer.status, fetchSession]);

  const handleToggleDiscussed = async (topicId: string, discussed: boolean) => {
    await fetch(`/api/sessions/${sessionId}/topics/${topicId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discussed }),
    });
    fetchSession();
  };

  const handleStatusChange = async (status: string) => {
    await fetch(`/api/sessions/${sessionId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchSession();
  };

  const fetchActaStatus = useCallback(() => {
    fetch(`/api/sessions/${sessionId}/acta/status`)
      .then((r) => r.json())
      .then((data: ActaStatus) => setActa(data))
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (viewer.status === "authenticated") fetchActaStatus();
  }, [viewer.status, fetchActaStatus]);

  // Mientras el acta se genera en el servidor, refresca el estado cada 3s. El
  // usuario puede navegar y volver: el estado vive en el servidor.
  useEffect(() => {
    if (acta?.status !== "PENDING") return;
    const t = setInterval(fetchActaStatus, 3000);
    return () => clearInterval(t);
  }, [acta?.status, fetchActaStatus]);

  // Lanza la generación en segundo plano (no bloquea la UI).
  const startActaGeneration = async (useLlm: boolean) => {
    setActaMenuAnchor(null);
    setActa({ status: "PENDING", mode: useLlm ? "LLM" : "RAW" });
    await fetch(`/api/sessions/${sessionId}/acta/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ llm: useLlm }),
    }).catch(() => {});
    fetchActaStatus();
  };

  const handleDownloadActa = (format: "pdf" | "md") => {
    setDownloadMenuAnchor(null);
    const query = format === "md" ? "?format=md" : "";
    window.open(`/api/sessions/${sessionId}/acta${query}`, "_blank");
  };

  // Genera directo (sin IA) o abre el menú con las dos variantes si hay IA.
  const handleActaButton = (e: React.MouseEvent<HTMLElement>) => {
    if (councilSession?.llmAvailable) setActaMenuAnchor(e.currentTarget);
    else startActaGeneration(false);
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || !councilSession) return;
    const from = result.source.index;
    const to = result.destination.index;
    if (from === to) return;

    const reordered = [...councilSession.topics];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setCouncilSession({ ...councilSession, topics: reordered });

    await fetch(`/api/sessions/${sessionId}/topics`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedTopicIds: reordered.map((t) => t.topic.id) }),
    });
  };

  if (viewer.status === "loading" || loading) {
    return (
      <DashboardLayout>
        <Skeleton variant="text" width={120} />
        <Skeleton variant="text" height={64} width="50%" />
        <Skeleton variant="rectangular" height={300} sx={{ mt: 3 }} />
      </DashboardLayout>
    );
  }

  if (!councilSession) {
    return (
      <DashboardLayout>
        <Typography variant="h1">Sesión no encontrada</Typography>
        <Button component={NextLink} href="/sesiones" sx={{ mt: 2, ml: -1 }}>
          Volver a sesiones
        </Button>
      </DashboardLayout>
    );
  }

  const topics = councilSession.topics;
  const discussedCount = topics.filter((t) => t.discussed).length;
  const p = dateParts(councilSession.date);
  const st = SESSION_STATUS[councilSession.status];
  const cols = `${isDir ? "24px " : ""}48px ${isDir ? "40px " : ""}minmax(0,1fr) 172px 84px 140px`;

  const renderRow = (st: SessionTopicItem, index: number, dragHandle?: object) => {
    const t = st.topic;
    const ballot = sessionBallot(t);
    return (
      <>
        {isDir && (
          <Box {...dragHandle} aria-label={`Mover ${t.title}`} onClick={(e: React.MouseEvent) => e.stopPropagation()} sx={{ display: { xs: "none", md: "flex" }, color: esc("ink3"), cursor: "grab", "&:hover": { color: esc("stamp") } }}>
            <DragIndicatorIcon fontSize="small" />
          </Box>
        )}
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <Casillas value={String(index + 1).padStart(2, "0")} label={`Punto ${index + 1}`} />
        </Box>
        {isDir && (
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} sx={{ display: { xs: "none", md: "block" } }}>
            <Checkbox
              checked={st.discussed}
              onChange={(e) => handleToggleDiscussed(t.id, e.target.checked)}
              slotProps={{ input: { "aria-label": st.discussed ? `Marcar «${t.title}» como no discutido` : `Marcar «${t.title}» como discutido` } }}
              sx={{ "&.Mui-checked": { color: esc("stamp") } }}
            />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <Casillas value={String(index + 1).padStart(2, "0")} label={`Punto ${index + 1}`} />
            </Box>
            <Typography component="h3" sx={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.35, color: st.discussed ? esc("ink2") : esc("ink") }}>
              <Box
                component={NextLink}
                href={`/temas/${t.id}?sessionId=${sessionId}`}
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                sx={{ color: "inherit", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
              >
                {t.title}
              </Box>
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, rowGap: 0.5, mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: esc("ink2") }}>
              {t.author.name}
              {!t.recused && (
                <>
                  {" · "}
                  <Num>{t.comments.length}</Num> {t.comments.length === 1 ? "comentario" : "comentarios"}
                </>
              )}
              {t.notes.length > 0 && (
                <>
                  {" · "}
                  <Num>{t.notes.length}</Num> {t.notes.length === 1 ? "avance" : "avances"}
                </>
              )}
            </Typography>
            {t.inPersonOnly && <Flag kind="inPerson" />}
            {ballot.provisional && <Flag kind="provisional" color={esc("dat")} />}
            {t.recused && <Flag kind="recused" color={esc("dat")} />}
            {st.discussed && (
              <FieldLabel color={esc("stamp")}>Discutido{st.discussedAt ? ` · ${fmtTime(st.discussedAt)}` : ""}</FieldLabel>
            )}
          </Box>
        </Box>
        <Box>
          {t.recused ? (
            <FieldLabel>Sin acceso</FieldLabel>
          ) : t.inPersonOnly ? (
            <FieldLabel color={esc("stamp")}>Se resuelve en sala</FieldLabel>
          ) : (
            <TallyBoard compact summary={ballot.summary} />
          )}
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          {!t.inPersonOnly && !t.recused ? <Emitidos total={ballot.total} eligible={t.eligibleVoters} /> : <FieldLabel>—</FieldLabel>}
        </Box>
        <Box>
          <TopicStatusTag status={t.status} />
        </Box>
      </>
    );
  };

  const rowSx = (dragging = false) => ({
    display: "grid",
    gridTemplateColumns: { xs: "1fr", md: cols },
    columnGap: 2,
    rowGap: 1.25,
    alignItems: "center",
    py: 1.75,
    borderBottom: `1px solid ${esc("rule")}`,
    background: dragging ? esc("surface") : "transparent",
    boxShadow: dragging ? "0 10px 28px rgba(10,10,20,0.18)" : "none",
    cursor: "pointer",
    "&:hover": { background: esc("sunken"), boxShadow: `-8px 0 0 ${esc("sunken")}, 8px 0 0 ${esc("sunken")}` },
  });

  return (
    <DashboardLayout>
      <Button component={NextLink} href="/sesiones" size="small" startIcon={<ArrowBackIcon />} sx={{ color: esc("ink2"), ml: -1, mb: 2 }}>
        Sesiones
      </Button>

      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 3, alignItems: { md: "flex-end" }, pb: 2.5, borderBottom: `2px solid ${esc("ink")}` }}>
        <Box sx={{ display: "flex", gap: 1 }} aria-hidden>
          {[
            ["Día", p.day],
            ["Mes", p.month],
            ["Hora", p.hour],
            ["Min", p.minute],
          ].map(([k, v]) => (
            <Box key={k} sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <FieldLabel>{k}</FieldLabel>
              <Casillas value={v} size="md" />
            </Box>
          ))}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
            <Typography variant="h1" sx={{ minWidth: 0 }}>
              {councilSession.title}
            </Typography>
            {isDir && (
              <Tooltip title="Cambiar nombre">
                <IconButton
                  onClick={() => setRenameOpen(true)}
                  aria-label="Cambiar nombre de la sesión"
                  size="small"
                  sx={{ mt: "6px", color: esc("ink3"), "&:hover": { color: esc("pen"), background: esc("penTint") } }}
                >
                  <EditOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1, "&::first-letter": { textTransform: "uppercase" } }}>
            {fmtLong(councilSession.date)}, <Num>{fmtTime(councilSession.date)}</Num>
            {councilSession.location ? ` · ${councilSession.location}` : ""}
          </Typography>
        </Box>
        {st && <StatusTag label={st.label} color={st.color} />}
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2, alignItems: "center" }}>
        {isDir && councilSession.status === "SCHEDULED" && (
          <Button variant="contained" onClick={() => handleStatusChange("IN_PROGRESS")}>
            Iniciar sesión
          </Button>
        )}
        {isDir && councilSession.status === "IN_PROGRESS" && (
          <Button variant="contained" onClick={() => handleStatusChange("COMPLETED")}>
            Completar sesión
          </Button>
        )}
        <Button
          component={NextLink}
          href={`/sesiones/${sessionId}/sala`}
          variant={isDir ? "outlined" : "contained"}
          startIcon={<SlideshowOutlinedIcon />}
        >
          Modo sala
        </Button>
        {isDir && (
          <>
            <Button variant="outlined" onClick={() => setAttendanceOpen(true)}>
              Asistencia
            </Button>
            <Button variant="outlined" onClick={() => setAttachmentsOpen(true)}>
              Anexos del acta
            </Button>
            {acta?.status === "READY" ? (
              <>
                <Button variant="outlined" endIcon={<ArrowDropDownIcon />} onClick={(e) => setDownloadMenuAnchor(e.currentTarget)}>
                  Descargar acta
                </Button>
                <Button onClick={handleActaButton}>Regenerar</Button>
              </>
            ) : acta?.status === "PENDING" ? (
              <Button variant="outlined" disabled startIcon={<CircularProgress size={16} />}>
                Generando acta…
              </Button>
            ) : (
              <Button variant="outlined" onClick={handleActaButton}>
                Generar acta
              </Button>
            )}
            <Menu anchorEl={downloadMenuAnchor} open={Boolean(downloadMenuAnchor)} onClose={() => setDownloadMenuAnchor(null)}>
              <MenuItem onClick={() => handleDownloadActa("pdf")}>
                <ListItemText primary="PDF" secondary="Con logos y anexos incluidos" />
              </MenuItem>
              <MenuItem onClick={() => handleDownloadActa("md")}>
                <ListItemText primary="Markdown" secondary="Texto editable; anexos listados por nombre" />
              </MenuItem>
            </Menu>
            <Menu anchorEl={actaMenuAnchor} open={Boolean(actaMenuAnchor)} onClose={() => setActaMenuAnchor(null)}>
              <MenuItem onClick={() => startActaGeneration(false)}>
                <ListItemText primary="Texto del consejo" secondary="Resoluciones tal cual se registraron" />
              </MenuItem>
              <MenuItem onClick={() => startActaGeneration(true)}>
                <ListItemText primary="Con redacción IA" secondary="Pule la prosa con el modelo local (puede tardar)" />
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>
      {isDir && acta && acta.status !== "NONE" && (
        <Typography
          variant="caption"
          role={acta.status === "ERROR" ? "alert" : "status"}
          sx={{ display: "block", mt: 1, color: acta.status === "ERROR" ? esc("con") : esc("ink2") }}
        >
          {acta.status === "READY" &&
            `Acta ${acta.mode === "LLM" ? "con redacción IA" : "con el texto del consejo"}${acta.generatedAt ? ` · generada el ${fmtDateTime(acta.generatedAt)}` : ""}`}
          {acta.status === "PENDING" && "Generando en segundo plano. Puedes seguir trabajando; el acta queda lista aquí cuando termine."}
          {acta.status === "ERROR" && `No se pudo generar el acta${acta.error ? `: ${acta.error}` : ""}. Intenta regenerarla.`}
        </Typography>
      )}

      {isDir && (
        <>
          <AttendanceDialog open={attendanceOpen} onClose={() => setAttendanceOpen(false)} sessionId={sessionId} />
          <ActaAttachmentsDialog open={attachmentsOpen} onClose={() => setAttachmentsOpen(false)} sessionId={sessionId} />
          {renameOpen && (
            <RenameSessionDialog
              sessionId={sessionId}
              currentTitle={councilSession.title}
              onClose={() => setRenameOpen(false)}
              onSaved={() => {
                setRenameOpen(false);
                fetchSession();
              }}
            />
          )}
        </>
      )}

      <Box component="section" aria-labelledby="tabla-h" sx={{ mt: 5 }}>
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 1.5 }}>
          <Typography id="tabla-h" variant="h2">
            Tabla
          </Typography>
          <DiscussedBoxes items={topics.map((t) => t.discussed)} />
          <Typography variant="body2" sx={{ color: esc("ink2") }}>
            <Num>{discussedCount}</Num> de <Num>{topics.length}</Num> {topics.length === 1 ? "punto discutido" : "puntos discutidos"}
          </Typography>
        </Box>

        {topics.length === 0 ? (
          <Typography sx={{ color: esc("ink2"), py: 4, borderTop: `1px solid ${esc("ink")}` }}>
            No hay temas en tabla para esta sesión.
          </Typography>
        ) : (
          <>
            <Box aria-hidden sx={{ display: { xs: "none", md: "grid" }, gridTemplateColumns: cols, columnGap: 2, pb: 1, borderBottom: `1px solid ${esc("ink")}` }}>
              {isDir && <span />}
              <FieldLabel>Punto</FieldLabel>
              {isDir && <FieldLabel>Visto</FieldLabel>}
              <FieldLabel>Tema</FieldLabel>
              <FieldLabel>Escrutinio</FieldLabel>
              <FieldLabel>Emitidos</FieldLabel>
              <FieldLabel>Estado</FieldLabel>
            </Box>
            {isDir ? (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="session-topics">
                  {(provided) => (
                    <Box component="ol" ref={provided.innerRef} {...provided.droppableProps} sx={{ listStyle: "none", m: 0, p: 0 }}>
                      {topics.map((st, index) => (
                        <Draggable key={st.topic.id} draggableId={st.topic.id} index={index}>
                          {(p, snap) => (
                            <Box
                              component="li"
                              ref={p.innerRef}
                              {...p.draggableProps}
                              onClick={() => router.push(`/temas/${st.topic.id}?sessionId=${sessionId}`)}
                              sx={rowSx(snap.isDragging)}
                            >
                              {renderRow(st, index, p.dragHandleProps ?? undefined)}
                            </Box>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </Box>
                  )}
                </Droppable>
              </DragDropContext>
            ) : (
              <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
                {topics.map((st, index) => (
                  <Box component="li" key={st.topic.id} onClick={() => router.push(`/temas/${st.topic.id}?sessionId=${sessionId}`)} sx={rowSx()}>
                    {renderRow(st, index)}
                  </Box>
                ))}
              </Box>
            )}
            {isDir && topics.length > 1 && (
              <Typography variant="caption" sx={{ display: { xs: "none", md: "block" }, mt: 1.5, color: esc("ink2") }}>
                Arrastra una fila por su asa para cambiar el orden de los puntos en esta sesión.
              </Typography>
            )}
          </>
        )}
      </Box>
    </DashboardLayout>
  );
}

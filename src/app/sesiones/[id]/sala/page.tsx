"use client";

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import NextLink from "next/link";
import { Casillas, TallyBoard, VoteType } from "@/components/escrutinio/Tally";
import { FieldLabel, Flag, Stamp, TopicStatusTag, TOPIC_STATUS } from "@/components/escrutinio/marks";
import { useViewer } from "@/components/escrutinio/useViewer";
import { fmtLong, fmtTime } from "@/components/escrutinio/format";
import { SessionDetail, sessionBallot } from "@/components/escrutinio/session";
import { esc, LABEL_FONT } from "@/lib/theme";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";

const RESOLVED = ["APROBADO", "RECHAZADO", "CERRADO"];

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}

// Modo sala: la sesión proyectada, un punto por pantalla, legible desde el
// fondo. Se refresca sola para que los votos que llegan se tracen en vivo.
function Sala() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.id as string;
  const viewer = useViewer();
  const [data, setData] = useState<SessionDetail | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  // Votos llegados desde la carga anterior, por tema: esos trazos se dibujan en vivo.
  const lastData = useRef<SessionDetail | null>(null);
  const [drawMap, setDrawMap] = useState<Record<string, Partial<Record<VoteType, number>>>>({});

  const load = useCallback(() => {
    fetch(`/api/sessions/${sessionId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: SessionDetail | null) => {
        if (!d) return;
        const prev = lastData.current;
        if (prev) {
          const arrived: Record<string, Partial<Record<VoteType, number>>> = {};
          for (const st of d.topics) {
            const old = prev.topics.find((x) => x.topic.id === st.topic.id);
            if (!old) continue;
            const a = sessionBallot(old.topic).summary;
            const b = sessionBallot(st.topic).summary;
            for (const k of Object.keys(b) as VoteType[]) {
              if (b[k] > a[k]) arrived[st.topic.id] = { ...arrived[st.topic.id], [k]: a[k] };
            }
          }
          if (Object.keys(arrived).length) setDrawMap((m) => ({ ...m, ...arrived }));
        }
        lastData.current = d;
        setData(d);
      })
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (viewer.status === "unauthenticated") router.replace("/auth/signin");
    if (viewer.status === "authenticated") {
      load();
      const t = setInterval(load, 8000);
      return () => clearInterval(t);
    }
  }, [viewer.status, router, load]);

  const topics = data?.topics ?? [];

  // Punto inicial: el de la URL o el primero sin discutir.
  const fromUrl = Number(searchParams.get("punto"));
  const index =
    chosen ??
    (data
      ? fromUrl >= 1 && fromUrl <= data.topics.length
        ? fromUrl - 1
        : Math.max(data.topics.findIndex((t) => !t.discussed), 0)
      : null);

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= topics.length) return;
      setChosen(i);
      setDrawMap({});
      window.history.replaceState(null, "", `?punto=${i + 1}`);
    },
    [topics.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (index === null) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(index + 1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") go(index - 1);
      if (e.key === "f" || e.key === "F") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const current = index !== null ? topics[index] : undefined;
  const ballot = current ? sessionBallot(current.topic) : null;
  const drawFrom = current ? drawMap[current.topic.id] : undefined;

  const toggleDiscussed = async () => {
    if (!current) return;
    await fetch(`/api/sessions/${sessionId}/topics/${current.topic.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discussed: !current.discussed }),
    });
    load();
  };

  if (!data || index === null) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", background: esc("paper") }}>
        <CircularProgress />
      </Box>
    );
  }

  const t = current?.topic;
  const prev = topics[index - 1];
  const next = topics[index + 1];

  return (
    <Box
      sx={{
        height: "100dvh",
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr) auto",
        background: esc("paper"),
        color: esc("ink"),
      }}
    >
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 3,
          px: "3vw",
          py: 1.5,
          background: esc("rail"),
          color: esc("railInk"),
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "1.25rem", lineHeight: 1.1 }}>
            Consejo DCC · {data.title}
          </Box>
          <FieldLabel color={esc("railMuted")} sx={{ display: "block", mt: 0.5 }}>
            {fmtLong(data.date)} · {fmtTime(data.date)}
            {data.location ? ` · ${data.location}` : ""}
          </FieldLabel>
        </Box>
        <Box component="nav" aria-label="Puntos de la tabla" sx={{ display: { xs: "none", md: "flex" }, gap: "4px" }}>
          {topics.map((st, i) => (
            <ButtonBase
              key={st.topic.id}
              onClick={() => go(i)}
              aria-label={`Punto ${i + 1}: ${st.topic.title}${st.discussed ? " (discutido)" : ""}`}
              aria-current={i === index ? "step" : undefined}
              sx={{
                width: 26,
                height: 26,
                fontFamily: LABEL_FONT,
                fontWeight: 700,
                fontSize: 13,
                color: st.discussed ? esc("rail") : esc("railInk"),
                background: st.discussed ? esc("railInk") : "transparent",
                border: `1px solid ${esc("railInk")}`,
                outline: i === index ? `2px solid ${esc("railInk")}` : "none",
                outlineOffset: 2,
              }}
            >
              {i + 1}
            </ButtonBase>
          ))}
        </Box>
        <Button
          onClick={toggleFullscreen}
          startIcon={fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
          sx={{ color: "inherit" }}
        >
          {fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        </Button>
        <Button component={NextLink} href={`/sesiones/${sessionId}`} variant="outlined" sx={{ color: "inherit", borderColor: "currentColor" }}>
          Cerrar
        </Button>
      </Box>

      {!t || !ballot ? (
        <Box sx={{ display: "grid", placeItems: "center", p: 6 }}>
          <Typography variant="h1">No hay temas en tabla.</Typography>
        </Box>
      ) : (
        <Box
          key={t.id}
          component="main"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1.2fr) minmax(0,1fr)" },
            columnGap: "5vw",
            rowGap: 6,
            px: "4vw",
            py: "4vh",
            alignItems: "start",
            overflowY: "auto",
            animation: "salaIn 260ms cubic-bezier(0.16, 1, 0.3, 1)",
            "@keyframes salaIn": { from: { opacity: 0, transform: "translateY(10px)" } },
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "flex-end", gap: 2, flexWrap: "wrap" }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <FieldLabel sx={{ fontSize: "1rem" }}>Punto</FieldLabel>
                <Casillas value={String(index + 1).padStart(2, "0")} size="lg" tone="stamp" label={`Punto ${index + 1}`} />
              </Box>
              <Typography sx={{ fontFamily: LABEL_FONT, fontWeight: 600, fontSize: "1.75rem", color: esc("ink2"), pb: 0.5 }}>
                de {String(topics.length).padStart(2, "0")}
              </Typography>
            </Box>
            <Typography
              component="h1"
              sx={{
                fontFamily: LABEL_FONT,
                fontWeight: 700,
                fontSize: "clamp(2.25rem, 3.8vw, 4.75rem)",
                lineHeight: 1.04,
                letterSpacing: "-0.01em",
                textWrap: "balance",
                mt: 3,
              }}
            >
              {t.title}
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2.5, mt: 2.5, "& *": { fontSize: { lg: "1rem" } } }}>
              <TopicStatusTag status={t.status} />
              <Typography sx={{ fontSize: "1.375rem", color: esc("ink2") }}>Propuesto por {t.author.name}</Typography>
              {t.inPersonOnly && <Flag kind="inPerson" />}
              {ballot.provisional && <Flag kind="provisional" color={esc("dat")} />}
              {t.recused && <Flag kind="recused" color={esc("dat")} />}
            </Box>
            {t.description && (
              <Typography
                sx={{
                  mt: 4,
                  fontSize: "clamp(1.25rem, 1.45vw, 1.75rem)",
                  lineHeight: 1.5,
                  maxWidth: "58ch",
                  whiteSpace: "pre-wrap",
                  display: "-webkit-box",
                  WebkitLineClamp: 8,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {t.description}
              </Typography>
            )}
            {t.notes.length > 0 && (
              <Box sx={{ mt: 4, pt: 2, borderTop: `1px solid ${esc("rule")}`, maxWidth: "58ch" }}>
                <FieldLabel sx={{ fontSize: "0.9375rem" }}>
                  Último avance · {t.notes[0].user.name}
                </FieldLabel>
                <Typography sx={{ fontSize: "1.25rem", lineHeight: 1.45, mt: 1, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {t.notes[0].content}
                </Typography>
              </Box>
            )}
          </Box>

          <Box component="section" aria-label="Escrutinio">
            {RESOLVED.includes(t.status) && (
              <Box sx={{ mb: 5 }}>
                <Stamp size="lg" color={TOPIC_STATUS[t.status]?.color}>
                  {TOPIC_STATUS[t.status]?.label}
                </Stamp>
              </Box>
            )}
            {t.recused ? (
              <Box sx={{ borderTop: `3px solid ${esc("ink")}`, pt: 4 }}>
                <Stamp size="lg" color={esc("dat")}>
                  Inhabilitado
                </Stamp>
                <Typography sx={{ fontSize: "1.375rem", color: esc("ink2"), mt: 4, maxWidth: "34ch" }}>
                  Tienes un conflicto de interés declarado en este tema. La votación y los avances quedan fuera de tu acceso.
                </Typography>
              </Box>
            ) : t.inPersonOnly && t.status === "DISCUSSING" ? (
              <Box sx={{ borderTop: `3px solid ${esc("ink")}`, pt: 3 }}>
                <Typography sx={{ fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "3rem", lineHeight: 1.05 }}>
                  Se resuelve en sala
                </Typography>
                <Typography sx={{ fontSize: "1.375rem", color: esc("ink2"), mt: 2, maxWidth: "30ch" }}>
                  Sin votación en línea. La dirección registra la resolución.
                </Typography>
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2, pb: 2, borderBottom: `3px solid ${esc("ink")}` }}>
                  <Typography sx={{ fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "2.5rem", lineHeight: 1 }}>
                    {ballot.provisional ? "Voto provisorio" : "Escrutinio"}
                  </Typography>
                  <Box sx={{ textAlign: "right", fontFamily: LABEL_FONT, lineHeight: 1 }}>
                    <Box component="span" sx={{ fontWeight: 700, fontSize: "3.5rem", fontVariantNumeric: "tabular-nums" }}>
                      {ballot.total}
                    </Box>
                    <Box component="span" sx={{ fontWeight: 600, fontSize: "1.75rem", color: esc("ink2"), ml: 1 }}>
                      {t.eligibleVoters !== undefined ? `de ${t.eligibleVoters}` : "votos"}
                    </Box>
                  </Box>
                </Box>
                <Box sx={{ mt: 4 }}>
                  <TallyBoard summary={ballot.summary} size="xl" drawFrom={drawFrom} />
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}

      <Box
        component="footer"
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 2,
          px: "3vw",
          py: 2,
          borderTop: `1px solid ${esc("rule")}`,
        }}
      >
        <Box>
          {prev && (
            <Button size="large" startIcon={<ArrowBackIcon />} onClick={() => go(index - 1)} sx={{ color: esc("ink"), maxWidth: "100%" }}>
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                Punto {index} · {prev.topic.title}
              </Box>
            </Button>
          )}
        </Box>
        <Box>
          {viewer.isDir && current && (
            <Button size="large" variant={current.discussed ? "outlined" : "contained"} color={current.discussed ? "secondary" : "primary"} onClick={toggleDiscussed}>
              {current.discussed ? "Discutido · desmarcar" : "Marcar como discutido"}
            </Button>
          )}
        </Box>
        <Box sx={{ textAlign: "right" }}>
          {next && (
            <Button size="large" endIcon={<ArrowForwardIcon />} onClick={() => go(index + 1)} sx={{ color: esc("ink"), maxWidth: "100%" }}>
              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                Punto {index + 2} · {next.topic.title}
              </Box>
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function SalaPage() {
  return (
    <Suspense fallback={null}>
      <Sala />
    </Suspense>
  );
}

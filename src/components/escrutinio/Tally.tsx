"use client";

import Box from "@mui/material/Box";
import { esc, labelStyle } from "@/lib/theme";

// Palotes: cada voto es un trazo; cada cinco, el quinto cruza a los cuatro
// anteriores, como en el conteo público de una mesa. Los trazos tienen una
// variación mínima y determinista para que lean a mano sin usar una fuente
// manuscrita.

export type VoteType = "A_FAVOR" | "EN_CONTRA" | "MAS_DATOS";

export const VOTE_META: Record<VoteType, { label: string; short: string; color: string }> = {
  A_FAVOR: { label: "A favor", short: "A favor", color: esc("fav") },
  EN_CONTRA: { label: "En contra", short: "En contra", color: esc("con") },
  MAS_DATOS: { label: "Más datos", short: "Más datos", color: esc("dat") },
};
export const VOTE_ORDER: VoteType[] = ["A_FAVOR", "EN_CONTRA", "MAS_DATOS"];

const SIZES = {
  sm: { h: 14, s: 4.6, w: 1.7, gap: 7 },
  md: { h: 24, s: 7.5, w: 2.4, gap: 11 },
  xl: { h: 140, s: 36, w: 9, gap: 50 },
};

// Coordenadas a dos decimales: servidor y navegador calculan igual el SVG.
const r2 = (n: number) => Math.round(n * 100) / 100;

function jitter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5; // -0.5..0.5
}

export function Tally({
  count,
  color,
  size = "md",
  ownIndex,
  animateOwn,
  drawFrom,
  label,
  cssHeight,
}: {
  count: number;
  color: string;
  size?: keyof typeof SIZES;
  // Posición del trazo propio (se dibuja en azul pasta).
  ownIndex?: number;
  animateOwn?: boolean;
  // Los trazos desde esta posición se dibujan en vivo (votos recién llegados).
  drawFrom?: number;
  label?: string;
  // Alto fluido (p. ej. según la pantalla); el ancho sigue la proporción.
  cssHeight?: string;
}) {
  const { h, s, w, gap } = SIZES[size];
  if (count <= 0) {
    return (
      <Box
        component="span"
        aria-label={label ? `0 ${label}` : undefined}
        sx={{ display: "inline-block", width: s * 3, height: h, borderBottom: `1px dashed ${esc("rule")}` }}
      />
    );
  }
  const pad = w + 2;
  const strokes: { d: string; i: number }[] = [];
  let x = pad + s * 0.35;
  let maxX = 0;
  for (let i = 0; i < count; i++) {
    if (i % 5 === 4) {
      // Quinto trazo: diagonal que cruza los cuatro anteriores.
      const x0 = x - 4 * s - s * 0.35;
      const x1 = x - s + s * 0.35;
      strokes.push({
        d: `M${r2(x0)} ${r2(h * (0.78 + jitter(i, 1) * 0.08) + pad / 2)} L${r2(x1)} ${r2(h * (0.24 + jitter(i, 2) * 0.08) + pad / 2)}`,
        i,
      });
      maxX = Math.max(maxX, x1);
      x += gap;
    } else {
      const top = h * (0.04 + jitter(i, 3) * 0.08) + pad / 2;
      const bot = h * (0.96 + jitter(i, 4) * 0.06) + pad / 2;
      const lean = jitter(i, 5) * s * 0.22;
      strokes.push({ d: `M${r2(x + lean)} ${r2(top)} L${r2(x - lean)} ${r2(bot)}`, i });
      maxX = Math.max(maxX, x + Math.abs(lean));
      x += s;
    }
  }
  const width = r2(maxX + pad);
  return (
    <Box
      component="svg"
      role="img"
      aria-label={label ? `${count} ${label}` : `${count}`}
      width={width}
      height={h + pad}
      viewBox={`0 0 ${width} ${h + pad}`}
      sx={{
        display: "block",
        overflow: "visible",
        flexShrink: 0,
        ...(cssHeight && { height: cssHeight, width: "auto" }),
        "& .own-draw": {
          strokeDasharray: 200,
          strokeDashoffset: 200,
          animation: "escDraw 520ms cubic-bezier(0.16, 1, 0.3, 1) 80ms forwards",
        },
        "@keyframes escDraw": { to: { strokeDashoffset: 0 } },
        "@media (prefers-reduced-motion: reduce)": {
          "& .own-draw": { animation: "none", strokeDashoffset: 0 },
        },
      }}
    >
      {strokes.map(({ d, i }) => {
        const own = i === ownIndex;
        const draw = (own && animateOwn) || (drawFrom !== undefined && i >= drawFrom);
        return (
          <path
            key={i}
            d={d}
            className={draw ? "own-draw" : undefined}
            pathLength={draw ? 200 : undefined}
            stroke={own ? esc("pen") : color}
            strokeWidth={w}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
    </Box>
  );
}

// Tablero de escrutinio: una fila por opción con su rótulo, sus palotes y el
// total en casilla. `compact` es la versión de la lista de temas.
export function TallyBoard({
  summary,
  myVote,
  animateOwn,
  size = "md",
  compact,
  names,
  drawFrom,
}: {
  summary: Record<VoteType, number>;
  myVote?: string | null;
  animateOwn?: boolean;
  size?: keyof typeof SIZES;
  compact?: boolean;
  names?: Partial<Record<VoteType, string[]>>;
  drawFrom?: Partial<Record<VoteType, number>>;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: compact ? "3px" : size === "xl" ? "min(3.2vh, 32px)" : 1.5 }}>
      {VOTE_ORDER.map((type) => {
        const meta = VOTE_META[type];
        const count = summary[type] ?? 0;
        const own = myVote === type ? count - 1 : undefined;
        if (size === "xl") {
          // Escala de sala: rótulo y total arriba, palotes a todo el ancho.
          return (
            <Box key={type} sx={{ borderBottom: `1px solid ${esc("rule")}`, pb: "min(2vh, 20px)" }}>
              <Box component="span" sx={{ ...labelStyle, display: "block", fontSize: "clamp(1.125rem, 1.5vw, 1.75rem)", color: meta.color, mb: "min(1vh, 10px)" }}>
                {meta.label}
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 3 }}>
                <Tally count={count} color={meta.color} size="xl" drawFrom={drawFrom?.[type]} label={meta.label} cssHeight="min(12.8vh, 140px)" />
                <Casillas value={String(count)} size="lg" />
              </Box>
            </Box>
          );
        }
        return (
          <Box key={type}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: compact ? "64px 1fr" : "92px 1fr auto",
                alignItems: "center",
                columnGap: compact ? 1 : 2,
              }}
            >
              <Box
                component="span"
                sx={{
                  ...labelStyle,
                  fontSize: compact ? "0.6875rem" : "0.75rem",
                  letterSpacing: compact ? "0.04em" : "0.08em",
                  color: meta.color,
                  whiteSpace: "nowrap",
                }}
              >
                {meta.label}
              </Box>
              <Tally count={count} color={meta.color} size={compact ? "sm" : size} ownIndex={own} animateOwn={animateOwn} drawFrom={drawFrom?.[type]} label={meta.label} />
              {!compact && <Casillas value={String(count)} size="sm" />}
            </Box>
            {!compact && names?.[type] && names[type]!.length > 0 && (
              <Box
                sx={{
                  pl: "108px",
                  mt: 0.5,
                  fontSize: "0.8125rem",
                  color: esc("ink2"),
                  lineHeight: 1.45,
                }}
              >
                {names[type]!.join(" · ")}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

const CASILLA = {
  sm: { w: 22, h: 28, f: "0.9375rem" },
  md: { w: 30, h: 40, f: "1.5rem" },
  lg: { w: 56, h: 74, f: "3rem" },
};

// Cifras en casillas, como los campos numéricos de un formulario oficial.
export function Casillas({
  value,
  size = "sm",
  tone = "ink",
  label,
}: {
  value: string;
  size?: keyof typeof CASILLA;
  tone?: "ink" | "stamp" | "pen";
  label?: string;
}) {
  const c = CASILLA[size];
  const color = tone === "ink" ? esc("ink") : esc(tone);
  return (
    <Box
      component="span"
      aria-label={label}
      sx={{ display: "inline-flex", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}
    >
      {value.split("").map((ch, i) => (
        <Box
          key={i}
          component="span"
          aria-hidden={label ? true : undefined}
          sx={{
            width: c.w,
            height: c.h,
            display: "grid",
            placeItems: "center",
            border: `1px solid ${color}`,
            borderLeftWidth: i === 0 ? 1 : 0,
            fontFamily: '"Archivo Narrow", sans-serif',
            fontWeight: 700,
            fontSize: c.f,
            lineHeight: 1,
            color,
            background: esc("surface"),
          }}
        >
          {ch}
        </Box>
      ))}
    </Box>
  );
}

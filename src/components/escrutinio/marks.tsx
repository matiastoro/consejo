"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import BallotOutlinedIcon from "@mui/icons-material/BallotOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import type { SxProps, Theme } from "@mui/material/styles";
import { esc, labelStyle, LABEL_FONT } from "@/lib/theme";

// Piezas del formulario: rótulos, estados, timbres y sellos.

export function FieldLabel({
  children,
  color,
  sx,
  component = "span",
}: {
  children: React.ReactNode;
  color?: string;
  sx?: SxProps<Theme>;
  component?: React.ElementType;
}) {
  return (
    <Box component={component} sx={[{ ...labelStyle, color: color ?? esc("ink3") }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {children}
    </Box>
  );
}

export const TOPIC_STATUS: Record<string, { label: string; color: string }> = {
  PENDING_APPROVAL: { label: "Pendiente de aprobación", color: esc("dat") },
  DISCUSSING: { label: "En discusión", color: esc("ink2") },
  APROBADO: { label: "Aprobado", color: esc("fav") },
  RECHAZADO: { label: "Rechazado", color: esc("con") },
  CERRADO: { label: "Cerrado", color: esc("ink3") },
};

export const SESSION_STATUS: Record<string, { label: string; color: string }> = {
  SCHEDULED: { label: "Programada", color: esc("ink2") },
  IN_PROGRESS: { label: "En curso", color: esc("stamp") },
  COMPLETED: { label: "Completada", color: esc("fav") },
};

export function StatusTag({ label, color }: { label: string; color: string }) {
  return (
    <Box
      component="span"
      sx={{
        ...labelStyle,
        display: "inline-flex",
        alignItems: "center",
        color,
        border: "1px solid currentColor",
        borderRadius: "2px",
        px: "7px",
        py: "4px",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </Box>
  );
}

export function TopicStatusTag({ status }: { status: string }) {
  const s = TOPIC_STATUS[status] ?? TOPIC_STATUS.DISCUSSING;
  return <StatusTag label={s.label} color={s.color} />;
}

// Timbre de goma: doble filete, versal, apenas girado. Cierra lo resuelto.
export function Stamp({
  children,
  color,
  size = "md",
}: {
  children: React.ReactNode;
  color?: string;
  size?: "sm" | "md" | "lg";
}) {
  const c = color ?? esc("stamp");
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        fontFamily: LABEL_FONT,
        fontWeight: 700,
        fontSize: size === "lg" ? "1.375rem" : size === "sm" ? "0.75rem" : "0.9375rem",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        lineHeight: 1,
        color: c,
        border: `${size === "sm" ? 1.5 : 2}px solid ${c}`,
        outline: `1px solid ${c}`,
        outlineOffset: size === "sm" ? "2px" : "3px",
        px: size === "lg" ? 2 : size === "sm" ? 0.75 : 1.25,
        py: size === "lg" ? 1.25 : size === "sm" ? 0.5 : 0.75,
        transform: "rotate(-2deg)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </Box>
  );
}

// Sello de novedad: queda puesto hasta que la persona abre el tema.
export function NewSeal({ count, sx }: { count: number; sx?: SxProps<Theme> }) {
  if (count <= 0) return null;
  return (
    <Box
      component="span"
      sx={[
        {
          ...labelStyle,
          fontSize: "0.6875rem",
          display: "inline-flex",
          alignItems: "center",
          color: esc("stamp"),
          background: esc("stampTint"),
          border: `1px solid ${esc("stamp")}`,
          borderRadius: "2px",
          px: "5px",
          py: "2px",
          whiteSpace: "nowrap",
          verticalAlign: "2px",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {count === 1 ? "1 nuevo" : `${count} nuevos`}
    </Box>
  );
}

const FLAGS = {
  inPerson: { label: "Solo presencial", icon: GroupsOutlinedIcon },
  provisional: { label: "Voto provisorio", icon: BallotOutlinedIcon },
  recused: { label: "Conflicto de interés", icon: GavelOutlinedIcon },
};

export function Flag({ kind, color }: { kind: keyof typeof FLAGS; color?: string }) {
  const { label, icon: Icon } = FLAGS[kind];
  return (
    <Box
      component="span"
      sx={{
        ...labelStyle,
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        color: color ?? esc("ink2"),
        whiteSpace: "nowrap",
      }}
    >
      <Icon sx={{ fontSize: 16 }} />
      {label}
    </Box>
  );
}

// Encabezado de página: título y acciones sobre un filete de tinta.
export function PageHeader({
  title,
  subtitle,
  actions,
  before,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  before?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: { xs: "flex-start", sm: "flex-end" },
        flexDirection: { xs: "column", sm: "row" },
        gap: 2,
        pb: 2,
        borderBottom: `2px solid ${esc("ink")}`,
      }}
    >
      {before}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h1" sx={{ textWrap: "balance" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>{actions}</Box>}
    </Box>
  );
}

// "10 de 13": votos emitidos sobre votantes habilitados.
export function Emitidos({ total, eligible, size = "sm" }: { total: number; eligible?: number; size?: "sm" | "md" }) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 0.5,
        border: `1.5px solid ${esc("ink")}`,
        px: size === "md" ? 1.25 : 1,
        py: size === "md" ? 0.5 : "2px",
        fontFamily: LABEL_FONT,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
    >
      <Box component="span" sx={{ fontWeight: 700, fontSize: size === "md" ? "1.5rem" : "1.125rem", lineHeight: 1.1 }}>
        {total}
      </Box>
      {eligible !== undefined && (
        <Box component="span" sx={{ fontWeight: 600, fontSize: size === "md" ? "1rem" : "0.8125rem", color: esc("ink2") }}>
          de {eligible}
        </Box>
      )}
    </Box>
  );
}

// Fila de casillas, una por punto: marcada si ya se discutió.
export function DiscussedBoxes({ items, size = 12 }: { items: boolean[]; size?: number }) {
  return (
    <Box sx={{ display: "flex", gap: "3px", flexWrap: "wrap" }} aria-hidden>
      {items.map((d, i) => (
        <Box
          key={i}
          sx={{ width: size, height: size, border: `1px solid ${d ? esc("stamp") : esc("ink3")}`, background: d ? esc("stamp") : "transparent" }}
        />
      ))}
    </Box>
  );
}

// Cifra dentro de un texto: figuras tabulares (la cara de cifras ya es global).
export function Num({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ fontVariantNumeric: "tabular-nums" }}>
      {children}
    </Box>
  );
}

// Conteo en casilla, junto a un título o una pestaña.
export function CountBox({ count }: { count: number }) {
  return (
    <Box
      component="span"
      sx={{
        fontFamily: LABEL_FONT,
        fontWeight: 700,
        fontSize: "0.8125rem",
        lineHeight: 1,
        px: "5px",
        py: "3px",
        border: "1px solid currentColor",
        fontVariantNumeric: "tabular-nums",
        display: "inline-block",
      }}
    >
      {count}
    </Box>
  );
}

export function TabLabel({ label, count }: { label: string; count: number }) {
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, whiteSpace: "nowrap" }}>
      {label}
      <CountBox count={count} />
    </Box>
  );
}

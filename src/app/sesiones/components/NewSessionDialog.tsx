"use client";

import { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { FieldLabel } from "@/components/escrutinio/marks";
import { esc, LABEL_FONT } from "@/lib/theme";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

type Parts = { day: string; month: string; year: string; hour: string; minute: string };

const FIELDS: { key: keyof Parts; label: string; len: number; placeholder: string }[] = [
  { key: "day", label: "Día", len: 2, placeholder: "DD" },
  { key: "month", label: "Mes", len: 2, placeholder: "MM" },
  { key: "year", label: "Año", len: 4, placeholder: "AAAA" },
  { key: "hour", label: "Hora", len: 2, placeholder: "HH" },
  { key: "minute", label: "Min", len: 2, placeholder: "MM" },
];

// Fecha local "AAAA-MM-DDTHH:MM" (el mismo formato que enviaba el campo
// datetime-local), o null si las casillas no forman una fecha válida.
function toLocalIso(p: Parts): string | null {
  if (Object.values(p).some((v) => v === "") || p.year.length !== 4) return null;
  const [d, m, y, h, min] = [p.day, p.month, p.year, p.hour, p.minute].map(Number);
  if (h > 23 || min > 59) return null;
  const date = new Date(y, m - 1, d, h, min);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  const two = (n: number) => String(n).padStart(2, "0");
  return `${y}-${two(m)}-${two(d)}T${two(h)}:${two(min)}`;
}

export default function NewSessionDialog({ open, onClose, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [parts, setParts] = useState<Parts>({
    day: "",
    month: "",
    year: String(new Date().getFullYear()),
    hour: "15",
    minute: "00",
  });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const iso = toLocalIso(parts);
  const filled = Object.values(parts).every((v) => v !== "");

  const handleSubmit = async () => {
    if (!title.trim() || !iso) return;
    setLoading(true);
    setFailed(false);

    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), date: iso }),
    }).catch(() => null);

    setLoading(false);
    if (res?.ok) {
      setTitle("");
      setParts((p) => ({ ...p, day: "", month: "" }));
      onCreated();
    } else {
      setFailed(true);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Agendar sesión</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, pt: "8px !important" }}>
        <Box>
          <FieldLabel sx={{ display: "block", mb: 0.75 }}>
            <label htmlFor="session-title">Título de la sesión</label>
          </FieldLabel>
          <TextField
            id="session-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Sesión ordinaria N° 19"
            fullWidth
            autoFocus
          />
        </Box>
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
          <FieldLabel component="legend" sx={{ display: "block", mb: 0.75, p: 0 }}>
            Fecha y hora, formato de 24 horas
          </FieldLabel>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", columnGap: 1.25, rowGap: 1.5 }}>
            {FIELDS.map((f) => (
              <Box key={f.key} sx={{ display: "flex", flexDirection: "column", gap: 0.5, ml: f.key === "hour" ? 1.5 : 0 }}>
                <FieldLabel sx={{ fontSize: "0.6875rem" }}>
                  <label htmlFor={`session-${f.key}`}>{f.label}</label>
                </FieldLabel>
                <Box
                  component="input"
                  id={`session-${f.key}`}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={f.len}
                  value={parts[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setParts((p) => ({ ...p, [f.key]: e.target.value.replace(/\D/g, "").slice(0, f.len) }))
                  }
                  sx={{
                    width: f.len * 24 + 16,
                    height: 44,
                    textAlign: "center",
                    fontFamily: LABEL_FONT,
                    fontWeight: 700,
                    fontSize: "1.375rem",
                    letterSpacing: "0.12em",
                    color: esc("ink"),
                    background: esc("surface"),
                    border: `1px solid ${esc("ink")}`,
                    borderRadius: 0,
                    fontVariantNumeric: "tabular-nums",
                    caretColor: esc("pen"),
                    "&::placeholder": { color: esc("ink3"), opacity: 0.55, fontSize: "1rem", letterSpacing: "0.04em" },
                    "&:focus": { outline: `2px solid ${esc("pen")}`, outlineOffset: 1 },
                  }}
                />
              </Box>
            ))}
          </Box>
          {filled && !iso && (
            <Typography variant="caption" role="alert" sx={{ display: "block", mt: 1, color: esc("con") }}>
              Esa fecha no existe. Revisa el día, el mes y la hora (00 a 23).
            </Typography>
          )}
        </Box>
        {failed && (
          <Typography variant="body2" role="alert" sx={{ color: esc("con") }}>
            No se pudo agendar la sesión. Inténtalo de nuevo.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading || !title.trim() || !iso}>
          Agendar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

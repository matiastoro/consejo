"use client";

import { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FieldLabel } from "@/components/escrutinio/marks";
import { esc } from "@/lib/theme";

interface Props {
  sessionId: string;
  currentTitle: string;
  onClose: () => void;
  onSaved: () => void;
}

// Se monta al abrirse, así el campo parte siempre del nombre vigente.
export default function RenameSessionDialog({ sessionId, currentTitle, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(currentTitle);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const trimmed = title.trim();
  const canSave = trimmed !== "" && trimmed !== currentTitle && !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    setFailed(false);
    const res = await fetch(`/api/sessions/${sessionId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    }).catch(() => null);
    setSaving(false);
    if (res?.ok) onSaved();
    else setFailed(true);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Cambiar nombre de la sesión</DialogTitle>
      <DialogContent sx={{ pt: "8px !important" }}>
        <FieldLabel sx={{ display: "block", mb: 0.75 }}>
          <label htmlFor="session-rename">Nombre de la sesión</label>
        </FieldLabel>
        <TextField
          id="session-rename"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSave();
            }
          }}
          fullWidth
          autoFocus
          error={trimmed === ""}
          helperText={trimmed === "" ? "El nombre no puede quedar vacío." : undefined}
        />
        {failed && (
          <Typography variant="body2" role="alert" sx={{ color: esc("con"), mt: 1.5 }}>
            No se pudo guardar el nombre. Inténtalo de nuevo.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={handleSave} disabled={!canSave}>
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

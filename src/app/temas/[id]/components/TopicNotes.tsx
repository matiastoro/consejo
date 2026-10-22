"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { esc } from "@/lib/theme";
import { CountBox } from "@/components/escrutinio/marks";
import { Composer, Entry, EntryData, postWithFiles } from "./Composer";

interface Props {
  topicId: string;
  notes: EntryData[];
  onNoteAdded: () => void;
}

// Avances: apuntes de trabajo sobre el tema para llevar a la sesión.
export default function TopicNotes({ topicId, notes, onNoteAdded }: Props) {
  const [writing, setWriting] = useState(false);

  return (
    <Box component="section" aria-labelledby="avances-h">
      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, pb: 1.5, borderBottom: `1px solid ${esc("ink")}` }}>
        <Typography id="avances-h" variant="h2">
          Avances
        </Typography>
        <Box sx={{ color: esc("ink2"), flex: 1 }}>
          <CountBox count={notes.length} />
        </Box>
        {!writing && (
          <Button size="small" onClick={() => setWriting(true)}>
            Agregar avance
          </Button>
        )}
      </Box>

      {notes.length === 0 && !writing && (
        <Typography variant="body2" sx={{ color: esc("ink2"), py: 2 }}>
          Sin avances registrados. Úsalos para dejar antecedentes nuevos antes de la sesión.
        </Typography>
      )}
      {notes.map((n) => (
        <Entry key={n.id} entry={n} />
      ))}

      {writing && (
        <Box sx={{ mt: 2 }}>
          <Composer
            minRows={2}
            placeholder="Escribe un avance o apunte para la sesión"
            dropLabel="Suelta para adjuntar al avance"
            submitLabel="Guardar avance"
            onSubmit={async (content, files) => {
              const ok = await postWithFiles(
                `/api/topics/${topicId}/notes`,
                (id) => `/api/notes/${id}/attachments`,
                content,
                files
              );
              if (ok) {
                setWriting(false);
                onNoteAdded();
              }
              return ok;
            }}
          />
          <Button size="small" onClick={() => setWriting(false)} sx={{ mt: 1, color: esc("ink2") }}>
            Cancelar
          </Button>
        </Box>
      )}
    </Box>
  );
}

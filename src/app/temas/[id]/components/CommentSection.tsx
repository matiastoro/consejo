"use client";

import { useRef, useEffect } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { esc } from "@/lib/theme";
import { CountBox } from "@/components/escrutinio/marks";
import { Composer, Entry, EntryData, postWithFiles } from "./Composer";

interface Props {
  topicId: string;
  comments: EntryData[];
  onCommentAdded: () => void;
}

export default function CommentSection({ topicId, comments, onCommentAdded }: Props) {
  const { t } = useI18n();
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  // Enlace desde el correo (/temas/:id#comentar): llevar al cuadro de respuesta.
  useEffect(() => {
    if (window.location.hash !== "#comentar") return;
    const el = textInputRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus({ preventScroll: true });
  }, []);

  return (
    <Box component="section" aria-labelledby="discusion-h">
      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, pb: 1.5, borderBottom: `1px solid ${esc("ink")}` }}>
        <Typography id="discusion-h" variant="h2">
          {t("comments.title")}
        </Typography>
        <Box sx={{ color: esc("ink2") }}>
          <CountBox count={comments.length} />
        </Box>
      </Box>

      {comments.length === 0 ? (
        <Typography variant="body2" sx={{ color: esc("ink2"), py: 3 }}>
          Nadie ha comentado todavía. Lo que escribas aquí lo verán todos los miembros con acceso al tema.
        </Typography>
      ) : (
        comments.map((c) => <Entry key={c.id} entry={c} />)
      )}

      <Box id="comentar" sx={{ mt: 2.5, scrollMarginTop: 80 }}>
        <Composer
          inputRef={textInputRef}
          placeholder={t("comments.placeholder")}
          dropLabel="Suelta para adjuntar al comentario"
          submitLabel={t("comments.send")}
          onSubmit={async (content, files) => {
            const ok = await postWithFiles(
              `/api/topics/${topicId}/comments`,
              (id) => `/api/comments/${id}/attachments`,
              content,
              files
            );
            if (ok) onCommentAdded();
            return ok;
          }}
        />
      </Box>
    </Box>
  );
}

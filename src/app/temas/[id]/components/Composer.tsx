"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { esc, LABEL_FONT } from "@/lib/theme";
import { FieldLabel } from "@/components/escrutinio/marks";
import { fmtDateTime } from "@/components/escrutinio/format";
import { primaryGoverningRole } from "@/lib/acta";
import AttachmentList, { AttachmentItem } from "./AttachmentList";
import { useFileDrop } from "./useFileDrop";
import { useSpellcheck, SpellcheckButtons } from "./useSpellcheck";

// Cuadro para escribir un comentario o un avance, con adjuntos (también por
// arrastrar y soltar) y corrección ortográfica opcional.
export function Composer({
  placeholder,
  dropLabel,
  submitLabel,
  onSubmit,
  inputRef,
  minRows = 3,
}: {
  placeholder: string;
  dropLabel: string;
  submitLabel: string;
  onSubmit: (content: string, files: File[]) => Promise<boolean>;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  minRows?: number;
}) {
  const { t } = useI18n();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const spellcheck = useSpellcheck(content, setContent);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { dragging, dropHandlers } = useFileDrop((dropped) => setFiles((prev) => [...prev, ...dropped]));

  const send = async () => {
    if (!content.trim() && files.length === 0) return;
    setLoading(true);
    setFailed(false);
    const ok = await onSubmit(content.trim(), files);
    if (ok) {
      setContent("");
      spellcheck.reset();
      setFiles([]);
    } else {
      setFailed(true);
    }
    setLoading(false);
  };

  return (
    <Box
      {...dropHandlers}
      sx={{
        position: "relative",
        border: `1px solid ${dragging ? esc("pen") : esc("rule")}`,
        borderStyle: dragging ? "dashed" : "solid",
        borderRadius: "3px",
        background: esc("surface"),
        "&:focus-within": { borderColor: esc("pen") },
      }}
    >
      {dragging && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            display: "grid",
            placeItems: "center",
            background: esc("penTint"),
            pointerEvents: "none",
          }}
        >
          <Typography sx={{ fontWeight: 700, color: esc("pen") }}>{dropLabel}</Typography>
        </Box>
      )}
      <TextField
        inputRef={inputRef}
        fullWidth
        multiline
        minRows={minRows}
        maxRows={16}
        placeholder={placeholder}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          spellcheck.clearError();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        disabled={loading || spellcheck.correcting}
        slotProps={{ htmlInput: { "aria-label": placeholder } }}
        sx={{
          "& .MuiOutlinedInput-root": { background: "transparent", p: 1.5, fontSize: "0.9375rem" },
          "& .MuiOutlinedInput-notchedOutline": { border: 0 },
        }}
      />
      {files.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, px: 1.5, pb: 1 }}>
          {files.map((file, i) => (
            <Chip key={i} label={file.name} size="small" variant="outlined" onDelete={() => setFiles((p) => p.filter((_, j) => j !== i))} />
          ))}
        </Box>
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: 1,
          py: 0.75,
          borderTop: `1px solid ${esc("rule")}`,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
        <Button
          size="small"
          startIcon={<AttachFileOutlinedIcon />}
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          sx={{ color: esc("ink2") }}
        >
          Adjuntar
        </Button>
        <SpellcheckButtons spellcheck={spellcheck} content={content} disabled={loading} size="small" />
        <Typography variant="caption" sx={{ color: esc("ink3"), ml: 1, display: { xs: "none", sm: "block" }, flex: 1 }}>
          Enter envía · Mayús+Enter salto de línea
        </Typography>
        <Box sx={{ flex: { xs: 1, sm: "none" } }} />
        <Button
          variant="contained"
          size="small"
          onClick={send}
          disabled={loading || (!content.trim() && files.length === 0)}
        >
          {submitLabel}
        </Button>
      </Box>
      {(spellcheck.error || failed) && (
        <Typography variant="caption" role="alert" sx={{ display: "block", color: esc("con"), px: 1.5, pb: 1 }}>
          {spellcheck.error ? t("comments.spellcheckError") : "No se pudo enviar. Tu texto sigue aquí; inténtalo de nuevo."}
        </Typography>
      )}
    </Box>
  );
}

export interface EntryData {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; roles: string[]; image?: string | null };
  attachments: AttachmentItem[];
}

// Una intervención: retrato tipo carné, nombre, cargo, fecha y texto.
export function Entry({ entry }: { entry: EntryData }) {
  const { t } = useI18n();
  const cargo = primaryGoverningRole(entry.user.roles);
  return (
    <Box
      component="article"
      sx={{ display: "grid", gridTemplateColumns: "36px 1fr", columnGap: 1.5, py: 2, borderBottom: `1px solid ${esc("rule")}` }}
    >
      <Avatar
        src={entry.user.image ?? undefined}
        alt=""
        sx={{
          width: 36,
          height: 44,
          background: "transparent",
          border: `1px solid ${esc("ink3")}`,
          color: esc("ink2"),
          fontFamily: LABEL_FONT,
          fontWeight: 700,
          fontSize: "1rem",
        }}
      >
        {entry.user.name[0]?.toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", columnGap: 1.25, rowGap: 0.25 }}>
          <Typography component="h3" sx={{ fontWeight: 700, fontSize: "0.9375rem" }}>
            {entry.user.name}
          </Typography>
          {cargo && <FieldLabel color={esc("stamp")}>{t(`roles.${cargo}`)}</FieldLabel>}
          <FieldLabel component="time">{fmtDateTime(entry.createdAt)}</FieldLabel>
        </Box>
        {entry.content && (
          <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word", mt: 0.5, maxWidth: "72ch" }}>
            {entry.content}
          </Typography>
        )}
        <AttachmentList attachments={entry.attachments} sx={{ mt: 1 }} />
      </Box>
    </Box>
  );
}

// Envía el texto y luego sube cada archivo al recurso creado.
export async function postWithFiles(url: string, attachUrl: (id: string) => string, content: string, files: File[]) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, withAttachment: files.length > 0 }),
  }).catch(() => null);
  if (!res?.ok) return false;
  const created = await res.json();
  for (const file of files) {
    const formData = new FormData();
    formData.append("file", file);
    await fetch(attachUrl(created.id), { method: "POST", body: formData });
  }
  return true;
}

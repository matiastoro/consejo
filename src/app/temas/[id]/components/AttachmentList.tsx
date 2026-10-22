"use client";

import Box from "@mui/material/Box";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import { esc } from "@/lib/theme";

export interface AttachmentItem {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
}

interface Props {
  attachments: AttachmentItem[];
  size?: "small" | "medium";
  sx?: object;
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export default function AttachmentList({ attachments, size = "small", sx }: Props) {
  if (attachments.length === 0) return null;

  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: 1, ...sx }}>
      {attachments.map((att) => (
        <Box component="li" key={att.id} sx={{ maxWidth: "100%" }}>
          <Box
            component="a"
            href={`/api/attachments/${att.id}`}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              maxWidth: "100%",
              px: 1.25,
              py: size === "medium" ? 0.75 : 0.5,
              border: `1px solid ${esc("rule")}`,
              borderRadius: "3px",
              background: esc("surface"),
              color: esc("ink"),
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 700,
              "&:hover": { borderColor: esc("pen"), color: esc("pen") },
            }}
          >
            <AttachFileOutlinedIcon sx={{ fontSize: 16, color: esc("ink3") }} />
            <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {att.fileName}
            </Box>
            <Box component="span" sx={{ color: esc("ink3"), fontWeight: 400, whiteSpace: "nowrap" }}>
              {fmtSize(att.fileSize)}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

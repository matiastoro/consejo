"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import CheckIcon from "@mui/icons-material/Check";
import { Casillas, TallyBoard, VOTE_META, VoteType } from "./Tally";
import { Emitidos, FieldLabel, Flag, NewSeal, Num, Stamp, TOPIC_STATUS } from "./marks";
import { currentBallot, isPendingVote, TopicListItem } from "./topics";
import { fmtShort } from "./format";
import { esc } from "@/lib/theme";

type Variant = "discussing" | "pending" | "resolved";

const COLS: Record<Variant, { cols: string; heads: (string | null)[] }> = {
  discussing: {
    cols: "52px minmax(0,1fr) 172px 84px 128px",
    heads: ["Orden", "Tema", "Escrutinio", "Emitidos", "Tu voto"],
  },
  pending: { cols: "minmax(0,1fr) 120px 140px", heads: ["Tema", "Propuesto", null] },
  resolved: { cols: "minmax(0,1fr) 172px 132px 92px", heads: ["Tema", "Escrutinio", "Resultado", "Cierre"] },
};

export default function TopicTable({
  topics,
  variant,
  canVote,
  draggable,
  onReorder,
  ordered = true,
}: {
  topics: TopicListItem[];
  variant: Variant;
  canVote?: boolean;
  draggable?: boolean;
  onReorder?: (orderedIds: string[]) => void;
  ordered?: boolean;
}) {
  const router = useRouter();
  const { cols, heads } = COLS[variant];
  const showOrder = variant === "discussing" && ordered;
  const gridCols = showOrder ? cols : variant === "discussing" ? cols.replace(/^52px /, "") : cols;
  const visibleHeads = showOrder || variant !== "discussing" ? heads : heads.slice(1);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !onReorder) return;
    const from = result.source.index;
    const to = result.destination.index;
    if (from === to) return;
    const ids = topics.map((t) => t.id);
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    onReorder(ids);
  };

  const rowSx = (dragging = false) => ({
    display: "grid",
    gridTemplateColumns: { xs: "1fr", md: `${draggable ? "24px " : ""}${gridCols}` },
    columnGap: 2,
    rowGap: 1.25,
    alignItems: "center",
    py: 2,
    borderBottom: `1px solid ${esc("rule")}`,
    background: dragging ? esc("surface") : "transparent",
    boxShadow: dragging ? "0 10px 28px rgba(10,10,20,0.18)" : "none",
    cursor: "pointer",
    transition: "background-color 120ms ease-out, box-shadow 120ms ease-out",
    "&:hover": { background: esc("sunken"), boxShadow: `-8px 0 0 ${esc("sunken")}, 8px 0 0 ${esc("sunken")}` },
  });

  const renderCells = (t: TopicListItem, index: number, dragHandle?: object) => {
    const ballot = currentBallot(t);
    const pending = canVote && isPendingVote(t);
    const href = `/temas/${t.id}`;
    const titleCell = (
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
          {showOrder && (
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <Casillas value={String(index + 1).padStart(2, "0")} label={`Orden ${index + 1}`} />
            </Box>
          )}
          <Typography component="h3" sx={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.35, textWrap: "pretty" }}>
            <Box
              component={NextLink}
              href={href}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              sx={{ color: esc("ink"), textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
            >
              {t.title}
            </Box>
            {!t.recused && t.unreadComments > 0 && <NewSeal count={t.unreadComments} sx={{ ml: 1 }} />}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, rowGap: 0.5, mt: 0.5 }}>
          <Typography variant="caption" sx={{ color: esc("ink2") }}>
            {t.author.name} · {fmtShort(t.createdAt)}
            {!t.recused && t.totalComments > 0 && (
              <>
                {" · "}
                <Num>{t.totalComments}</Num> {t.totalComments === 1 ? "comentario" : "comentarios"}
              </>
            )}
          </Typography>
          {t.inPersonOnly && <Flag kind="inPerson" />}
          {ballot.provisional && <Flag kind="provisional" color={esc("dat")} />}
          {t.recused && <Flag kind="recused" color={esc("dat")} />}
        </Box>
      </Box>
    );

    const tally =
      t.recused ? (
        <FieldLabel>Sin acceso</FieldLabel>
      ) : t.inPersonOnly && variant === "discussing" ? (
        <FieldLabel color={esc("stamp")}>Se resuelve en sala</FieldLabel>
      ) : (
        <TallyBoard compact summary={ballot.summary} myVote={ballot.myVote} />
      );

    if (variant === "pending") {
      return (
        <>
          {titleCell}
          <Typography variant="body2" sx={{ color: esc("ink2") }}>
            {fmtShort(t.createdAt)}
          </Typography>
          <Box>
            <Button component={NextLink} href={href} variant="outlined" size="small" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
              Revisar
            </Button>
          </Box>
        </>
      );
    }

    if (variant === "resolved") {
      return (
        <>
          {titleCell}
          {tally}
          <Box>
            <Stamp size="sm" color={TOPIC_STATUS[t.status]?.color}>
              {TOPIC_STATUS[t.status]?.label}
            </Stamp>
          </Box>
          <Typography variant="body2" sx={{ color: esc("ink2") }}>
            {t.closedAt ? fmtShort(t.closedAt) : "—"}
          </Typography>
        </>
      );
    }

    return (
      <>
        {showOrder && (
          <Box sx={{ display: { xs: "none", md: "block" } }} {...dragHandle}>
            <Casillas value={String(index + 1).padStart(2, "0")} label={`Orden ${index + 1}`} />
          </Box>
        )}
        {titleCell}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {tally}
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            {!t.recused && !t.inPersonOnly && <Emitidos total={ballot.total} eligible={t.eligibleVoters} />}
          </Box>
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          {!t.recused && !t.inPersonOnly ? <Emitidos total={ballot.total} eligible={t.eligibleVoters} /> : <FieldLabel>—</FieldLabel>}
        </Box>
        <Box>
          {pending ? (
            <Button
              component={NextLink}
              href={`${href}#votar`}
              variant="outlined"
              size="small"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              Votar
            </Button>
          ) : ballot.myVote ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: esc("pen"), fontWeight: 700, fontSize: "0.875rem" }}>
              <CheckIcon sx={{ fontSize: 18 }} />
              {VOTE_META[ballot.myVote as VoteType]?.label}
            </Box>
          ) : null}
        </Box>
      </>
    );
  };

  const header = (
    <Box
      aria-hidden
      sx={{
        display: { xs: "none", md: "grid" },
        gridTemplateColumns: `${draggable ? "24px " : ""}${gridCols}`,
        columnGap: 2,
        pb: 1,
        borderBottom: `1px solid ${esc("ink")}`,
      }}
    >
      {draggable && <span />}
      {visibleHeads.map((h, i) => (
        <FieldLabel key={i}>{h}</FieldLabel>
      ))}
    </Box>
  );

  if (draggable) {
    return (
      <Box>
        {header}
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="topics">
            {(provided) => (
              <Box component="ol" ref={provided.innerRef} {...provided.droppableProps} sx={{ listStyle: "none", m: 0, p: 0 }}>
                {topics.map((t, index) => (
                  <Draggable key={t.id} draggableId={t.id} index={index}>
                    {(p, snap) => (
                      <Box
                        component="li"
                        ref={p.innerRef}
                        {...p.draggableProps}
                        onClick={() => router.push(`/temas/${t.id}`)}
                        sx={rowSx(snap.isDragging)}
                      >
                        <Box
                          {...p.dragHandleProps}
                          aria-label={`Mover ${t.title}`}
                          onClick={(e: React.MouseEvent) => e.stopPropagation()}
                          sx={{ display: { xs: "none", md: "flex" }, color: esc("ink3"), cursor: "grab", "&:hover": { color: esc("stamp") } }}
                        >
                          <DragIndicatorIcon fontSize="small" />
                        </Box>
                        {renderCells(t, index)}
                      </Box>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </DragDropContext>
      </Box>
    );
  }

  return (
    <Box>
      {header}
      <Box component={variant === "discussing" && ordered ? "ol" : "ul"} sx={{ listStyle: "none", m: 0, p: 0 }}>
        {topics.map((t, index) => (
          <Box component="li" key={t.id} onClick={() => router.push(`/temas/${t.id}`)} sx={rowSx()}>
            {renderCells(t, index)}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

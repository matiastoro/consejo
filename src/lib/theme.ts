import { createTheme } from "@mui/material/styles";

// Mundo "Escrutinio": el consejo se lleva como un acta de escrutinio. Papel y
// tinta de base; violeta de timbre para el riel, los sellos y el foco; azul de
// lápiz pasta solo para lo que se puede presionar y para la marca propia; verde,
// rojo y ámbar de tinta solo para los tres tipos de voto.
export interface EscTokens {
  paper: string;
  surface: string;
  sunken: string;
  ink: string;
  ink2: string;
  ink3: string;
  rule: string;
  rail: string;
  railInk: string;
  railMuted: string;
  railLine: string;
  stamp: string;
  stampTint: string;
  pen: string;
  penFill: string;
  penHover: string;
  penTint: string;
  fav: string;
  con: string;
  dat: string;
  favTint: string;
  conTint: string;
  datTint: string;
}

const light: EscTokens = {
  paper: "#f6f6f2",
  surface: "#fbfbf8",
  sunken: "#ecece5",
  ink: "#17181c",
  ink2: "#4f5158",
  ink3: "#686a71",
  rule: "#d3d3cb",
  rail: "#55307f",
  railInk: "#f6f1fb",
  railMuted: "#cfc2e2",
  railLine: "rgba(255,255,255,0.16)",
  stamp: "#55307f",
  stampTint: "#ebe4f3",
  pen: "#2340c8",
  penFill: "#2340c8",
  penHover: "#1b33a3",
  penTint: "#e7ebfb",
  fav: "#1d7a4f",
  con: "#b3301d",
  dat: "#8f5f00",
  favTint: "#e2f0e8",
  conTint: "#f6e3df",
  datTint: "#f4ead6",
};

const dark: EscTokens = {
  paper: "#121317",
  surface: "#18191e",
  sunken: "#202127",
  ink: "#ebeae4",
  ink2: "#bbbab3",
  ink3: "#99988f",
  rule: "#30313a",
  rail: "#22163a",
  railInk: "#eee6f8",
  railMuted: "#b6a8cc",
  railLine: "rgba(255,255,255,0.10)",
  stamp: "#bda1e6",
  stampTint: "#2b2142",
  pen: "#9cadff",
  penFill: "#3d58e0",
  penHover: "#4d68ee",
  penTint: "#1d2346",
  fav: "#62c696",
  con: "#f28b77",
  dat: "#e3b350",
  favTint: "#16291f",
  conTint: "#33191a",
  datTint: "#2e2512",
};

declare module "@mui/material/styles" {
  interface Palette {
    esc: EscTokens;
  }
  interface PaletteOptions {
    esc?: EscTokens;
  }
}

// Referencia a un token como variable CSS; cambia sola entre claro y oscuro.
export const esc = (k: keyof EscTokens) => `var(--mui-palette-esc-${k})`;

export const LABEL_FONT = '"Archivo Narrow", "Arial Narrow", sans-serif';
// "Escrutinio Cifras" cubre solo los dígitos (ver src/app/cifras.css).
const BODY_FONT =
  '"Escrutinio Cifras", "Atkinson Hyperlegible Next", "Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif';

// Rótulo de campo de formulario: versal estrecha, impresa.
export const labelStyle = {
  fontFamily: LABEL_FONT,
  fontWeight: 600,
  fontSize: "0.75rem",
  lineHeight: 1.2,
  letterSpacing: "0.08em",
  textTransform: "uppercase" as const,
};

function palette(t: EscTokens, mode: "light" | "dark") {
  return {
    mode,
    esc: t,
    primary: { main: t.penFill, dark: t.penHover, light: t.pen, contrastText: "#ffffff" },
    secondary: { main: t.stamp, contrastText: mode === "light" ? "#ffffff" : t.paper },
    success: { main: t.fav, contrastText: mode === "light" ? "#ffffff" : t.paper },
    error: { main: t.con, contrastText: mode === "light" ? "#ffffff" : t.paper },
    warning: { main: t.dat, contrastText: mode === "light" ? "#ffffff" : t.paper },
    info: { main: t.pen, contrastText: mode === "light" ? "#ffffff" : t.paper },
    text: { primary: t.ink, secondary: t.ink2, disabled: t.ink3 },
    divider: t.rule,
    background: { default: t.paper, paper: t.surface },
    action: {
      hover: mode === "light" ? "rgba(23,24,28,0.045)" : "rgba(235,234,228,0.06)",
      selected: mode === "light" ? "rgba(85,48,127,0.08)" : "rgba(189,161,230,0.12)",
    },
  };
}

const theme = createTheme({
  cssVariables: { colorSchemeSelector: "data" },
  colorSchemes: {
    light: { palette: palette(light, "light") },
    dark: { palette: palette(dark, "dark") },
  },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: BODY_FONT,
    h1: {
      fontFamily: LABEL_FONT,
      fontWeight: 700,
      fontSize: "2.25rem",
      lineHeight: 1.08,
      letterSpacing: "-0.01em",
      "@media (max-width:600px)": { fontSize: "1.75rem" },
    },
    h2: { fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "1.5rem", lineHeight: 1.15 },
    h3: { fontWeight: 700, fontSize: "1.125rem", lineHeight: 1.3 },
    h4: { fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "1.75rem", lineHeight: 1.1 },
    h5: { fontWeight: 700, fontSize: "1.25rem", lineHeight: 1.25 },
    h6: { fontWeight: 700, fontSize: "1.0625rem", lineHeight: 1.3 },
    subtitle1: { fontWeight: 700, fontSize: "1rem", lineHeight: 1.35 },
    subtitle2: { fontWeight: 700, fontSize: "0.875rem", lineHeight: 1.35 },
    body1: { fontSize: "1rem", lineHeight: 1.55 },
    body2: { fontSize: "0.9375rem", lineHeight: 1.5 },
    caption: { fontSize: "0.8125rem", lineHeight: 1.4 },
    overline: labelStyle,
    button: { fontWeight: 700, fontSize: "0.9375rem", textTransform: "none", letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" },
        body: { caretColor: esc("pen") },
        "::selection": { background: esc("stampTint"), color: esc("ink") },
        "*": { scrollbarColor: `${esc("rule")} transparent`, scrollbarWidth: "thin" },
        ":focus-visible": { outline: `2px solid ${esc("stamp")}`, outlineOffset: 2 },
        a: { color: esc("pen"), textUnderlineOffset: "3px", textDecorationThickness: "1px" },
        "table, .tabular": { fontVariantNumeric: "tabular-nums" },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 3,
          padding: "8px 16px",
          "&.Mui-focusVisible": { outline: `2px solid ${esc("stamp")}`, outlineOffset: 2 },
        },
        sizeSmall: { padding: "5px 12px", fontSize: "0.875rem" },
        sizeLarge: { padding: "12px 22px", fontSize: "1rem" },
        outlined: { borderWidth: 1.5, "&:hover": { borderWidth: 1.5 } },
      },
      variants: [
        {
          props: { variant: "outlined", color: "primary" },
          style: { color: esc("pen"), borderColor: esc("pen"), "&:hover": { background: esc("penTint") } },
        },
        {
          props: { variant: "text", color: "primary" },
          style: { color: esc("pen"), "&:hover": { background: esc("penTint") } },
        },
        {
          props: { variant: "contained", color: "primary" },
          style: { "&:hover": { background: esc("penHover") } },
        },
      ],
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          "&.Mui-focusVisible": { outline: `2px solid ${esc("stamp")}`, outlineOffset: 1 },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44, borderBottom: `1px solid ${esc("rule")}` },
        indicator: { height: 3, background: esc("stamp") },
        list: { gap: 28 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 44,
          minWidth: 0,
          padding: "10px 0",
          fontWeight: 700,
          fontSize: "0.9375rem",
          color: esc("ink2"),
          "&.Mui-selected": { color: esc("ink") },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          background: esc("surface"),
          "& .MuiOutlinedInput-notchedOutline": { borderColor: esc("rule") },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: esc("ink3") },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: esc("pen"), borderWidth: 1.5 },
        },
      },
    },
    MuiTextField: { defaultProps: { variant: "outlined", size: "small" } },
    MuiInputLabel: { styleOverrides: { root: { "&.Mui-focused": { color: esc("pen") } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: `1px solid ${esc("rule")}`, borderRadius: 4 } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 4,
          border: `1px solid ${esc("rule")}`,
          boxShadow: "0 18px 48px rgba(10,10,20,0.22)",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "1.375rem", lineHeight: 1.15, paddingBottom: 8 },
      },
    },
    MuiDialogActions: { styleOverrides: { root: { padding: "12px 24px 20px", gap: 8 } } },
    MuiPopover: {
      styleOverrides: {
        paper: { border: `1px solid ${esc("rule")}`, boxShadow: "0 10px 30px rgba(10,10,20,0.16)" },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { border: `1px solid ${esc("rule")}`, boxShadow: "0 10px 30px rgba(10,10,20,0.16)" },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 3, fontWeight: 600, height: 26 },
        outlined: { borderColor: esc("rule") },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { background: esc("ink"), color: esc("paper"), borderRadius: 3, fontSize: "0.8125rem", padding: "6px 9px" },
        arrow: { color: esc("ink") },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 3, border: "1px solid currentColor", alignItems: "center" },
        message: { color: esc("ink") },
      },
      variants: (
        [
          ["info", "pen", "penTint"],
          ["warning", "dat", "datTint"],
          ["error", "con", "conTint"],
          ["success", "fav", "favTint"],
        ] as const
      ).map(([severity, fg, bg]) => ({
        props: { variant: "standard" as const, severity },
        style: { background: esc(bg), color: esc(fg), "& .MuiAlert-icon": { color: esc(fg) } },
      })),
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${esc("rule")}`, fontVariantNumeric: "tabular-nums" },
        head: { ...labelStyle, color: esc("ink3"), borderBottom: `1px solid ${esc("ink")}` },
      },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: esc("sunken") } } },
    MuiAvatar: { styleOverrides: { root: { borderRadius: 3 } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 3 } } },
    MuiCheckbox: { styleOverrides: { root: { color: esc("ink3") } } },
    // Interruptor de formulario: casilla rectangular con filete de tinta; al
    // activarse se llena de violeta de timbre.
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 46,
          height: 28,
          padding: 4,
          // El tamaño small de MUI trae sus propias medidas; aquí se igualan.
          "&.MuiSwitch-sizeSmall": {
            width: 46,
            height: 28,
            padding: 4,
            "& .MuiSwitch-switchBase": { padding: 8, "&.Mui-checked": { transform: "translateX(18px)" } },
            "& .MuiSwitch-thumb": { width: 12, height: 12 },
          },
        },
        switchBase: {
          padding: 8,
          color: esc("ink3"),
          "&.Mui-checked": {
            transform: "translateX(18px)",
            color: "#ffffff",
            "& + .MuiSwitch-track": { opacity: 1, background: esc("stamp"), borderColor: esc("stamp") },
          },
          "&.Mui-focusVisible + .MuiSwitch-track": { outline: `2px solid ${esc("stamp")}`, outlineOffset: 2 },
        },
        thumb: { width: 12, height: 12, borderRadius: 1, boxShadow: "none", background: "currentColor" },
        track: { borderRadius: 2, opacity: 1, background: "transparent", border: `1.5px solid ${esc("ink3")}`, boxSizing: "border-box" },
      },
      defaultProps: { disableRipple: true },
    },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 0 } } },
  },
});

export default theme;

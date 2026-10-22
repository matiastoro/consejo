"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Tally } from "@/components/escrutinio/Tally";
import { FieldLabel } from "@/components/escrutinio/marks";
import { esc, LABEL_FONT } from "@/lib/theme";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";

function SignInForm() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const authError =
    error === "no_autorizado"
      ? "No tienes acceso a esta plataforma. Contacta a un administrador."
      : error;

  const vtiLoginUrl = process.env.NEXT_PUBLIC_VTI_LOGIN_URL;
  const callbackUrl = searchParams.get("callbackUrl");

  // El SSO vuelve siempre a /api/plogin; el destino viaja en una cookie de corta
  // vida. Solo rutas internas, para no abrir una redirección arbitraria.
  const rememberCallback = () => {
    if (callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")) {
      document.cookie = `post_login_redirect=${encodeURIComponent(callbackUrl)}; path=/; max-age=600; samesite=lax`;
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(320px, 44%) 1fr" },
        background: esc("paper"),
      }}
    >
      <Box
        sx={{
          background: esc("rail"),
          color: esc("railInk"),
          px: { xs: 3, md: 6 },
          py: { xs: 4, md: 6 },
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 4,
        }}
      >
        <Box>
          <Typography
            component="p"
            sx={{ fontFamily: LABEL_FONT, fontWeight: 700, fontSize: { xs: "2.75rem", md: "4.5rem" }, lineHeight: 0.98, letterSpacing: "-0.015em" }}
          >
            Consejo
            <br />
            DCC
          </Typography>
          <Typography sx={{ mt: 2, fontSize: "1.0625rem", color: esc("railMuted"), maxWidth: "28ch" }}>
            {t("auth.title")} · {t("auth.subtitle")}
          </Typography>
          <FieldLabel color={esc("railMuted")} sx={{ display: "block", mt: 1.5 }}>
            Universidad de Chile
          </FieldLabel>
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, color: esc("railInk"), opacity: 0.9 }} aria-hidden>
          <Tally count={13} color="currentColor" size="xl" />
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", px: { xs: 3, md: 8 }, py: 6 }}>
        <Box sx={{ width: "100%", maxWidth: 420 }}>
          <Typography variant="h1" sx={{ pb: 2, borderBottom: `2px solid ${esc("ink")}` }}>
            {t("auth.signIn")}
          </Typography>
          <Typography sx={{ mt: 2.5, color: esc("ink2") }}>
            Entra con tu cuenta institucional. El acceso está habilitado solo para las personas registradas por la administración.
          </Typography>

          {authError && (
            <Box role="alert" sx={{ mt: 3, p: 2, border: `1px solid ${esc("con")}`, background: esc("conTint"), borderRadius: "3px" }}>
              <Typography variant="body2" sx={{ color: esc("ink") }}>
                {authError}
              </Typography>
            </Box>
          )}

          <Button
            variant="contained"
            fullWidth
            size="large"
            href={vtiLoginUrl}
            onClick={rememberCallback}
            disabled={!vtiLoginUrl}
            sx={{ mt: 4, py: 1.75 }}
          >
            {t("auth.signInWith")}
          </Button>
          {!vtiLoginUrl && (
            <Typography variant="caption" sx={{ display: "block", mt: 1.5, color: esc("con") }}>
              Falta configurar NEXT_PUBLIC_VTI_LOGIN_URL en el servidor.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
          <CircularProgress />
        </Box>
      }
    >
      <SignInForm />
    </Suspense>
  );
}

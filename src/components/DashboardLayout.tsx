"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import NextLink from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useColorMode } from "./Providers";
import { useViewer } from "./escrutinio/useViewer";
import { FieldLabel } from "./escrutinio/marks";
import { fmtDateTime } from "./escrutinio/format";
import { esc, labelStyle, LABEL_FONT } from "@/lib/theme";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import Popover from "@mui/material/Popover";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import ButtonBase from "@mui/material/ButtonBase";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  topicId: string | null;
  sessionId: string | null;
  read: boolean;
  createdAt: string;
}

const RAIL = 232;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, update } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { t, toggleLocale, locale } = useI18n();
  const { mode, setMode } = useColorMode();
  const viewer = useViewer();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);
  const [emailNotifications, setEmailNotifications] = useState(true);

  const stopImpersonating = async () => {
    await update({ impersonate: null });
    router.refresh();
  };

  const fetchNotifications = useCallback(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        setNotifications(data.notifications ?? []);
        setUnreadCount(data.unreadCount ?? 0);
        setEmailNotifications(data.emailNotifications ?? true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (session) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [session, fetchNotifications]);

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleEmailToggle = async (checked: boolean) => {
    setEmailNotifications(checked);
    const res = await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailNotifications: checked }),
    });
    if (!res.ok) setEmailNotifications(!checked);
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    setNotifAnchor(null);
    if (notif.topicId) {
      router.push(`/temas/${notif.topicId}`);
    } else if (notif.sessionId) {
      router.push(`/sesiones/${notif.sessionId}`);
    }
    if (!notif.read) {
      fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationIds: [notif.id] }),
      }).then(fetchNotifications);
    }
  };

  const navItems = [
    { label: t("nav.dashboard"), path: "/dashboard" },
    { label: t("nav.topics"), path: "/temas" },
    { label: t("nav.sessions"), path: "/sesiones" },
    ...(viewer.isAdmin ? [{ label: "Administración", path: "/admin" }] : []),
  ];
  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  const bellButton = (sx?: object) => (
    <Tooltip title={t("nav.notifications")}>
      <IconButton
        onClick={(e) => setNotifAnchor(e.currentTarget)}
        aria-label={`${t("nav.notifications")}${unreadCount ? `, ${unreadCount} sin leer` : ""}`}
        sx={{ color: "inherit", position: "relative", ...sx }}
      >
        <NotificationsNoneOutlinedIcon fontSize="small" />
        {unreadCount > 0 && (
          <Box
            component="span"
            sx={{
              position: "absolute",
              top: 2,
              right: 0,
              minWidth: 18,
              height: 18,
              px: "4px",
              display: "grid",
              placeItems: "center",
              background: esc("railInk"),
              color: esc("rail"),
              fontFamily: LABEL_FONT,
              fontWeight: 700,
              fontSize: 11,
              borderRadius: "2px",
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </Box>
        )}
      </IconButton>
    </Tooltip>
  );

  const rail = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: esc("rail"),
        color: esc("railInk"),
      }}
    >
      <Box sx={{ px: 2.75, pt: 3, pb: 2.5, borderBottom: `1px solid ${esc("railLine")}` }}>
        <Box
          component={NextLink}
          href="/dashboard"
          sx={{
            display: "block",
            fontFamily: LABEL_FONT,
            fontWeight: 700,
            fontSize: "1.625rem",
            lineHeight: 1.05,
            color: "inherit",
            textDecoration: "none",
          }}
        >
          Consejo DCC
        </Box>
        <FieldLabel color={esc("railMuted")} sx={{ display: "block", mt: 0.75 }}>
          Universidad de Chile
        </FieldLabel>
      </Box>
      <Box component="nav" aria-label="Principal" sx={{ px: 1.5, py: 2, display: "flex", flexDirection: "column", gap: "2px", flex: 1 }}>
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <ButtonBase
              key={item.path}
              component={NextLink}
              href={item.path}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              sx={{
                justifyContent: "flex-start",
                px: 1.5,
                py: 1.25,
                borderRadius: "3px",
                fontWeight: 700,
                fontSize: "0.9375rem",
                color: active ? esc("rail") : esc("railInk"),
                background: active ? esc("paper") : "transparent",
                transition: "background-color 120ms ease-out",
                "&:hover": { background: active ? esc("paper") : "rgba(255,255,255,0.08)" },
                "&.Mui-focusVisible": { outline: `2px solid ${esc("railInk")}`, outlineOffset: 1 },
                ...(active && { color: mode === "light" ? esc("rail") : esc("stamp") }),
              }}
            >
              {item.label}
            </ButtonBase>
          );
        })}
      </Box>

      <Box sx={{ px: 1.5, pb: 1, display: "flex", alignItems: "center", gap: 0.5, color: esc("railInk") }}>
        {bellButton({ display: { xs: "none", md: "inline-flex" } })}
        <Tooltip title={locale === "es" ? "Cambiar a inglés" : "Switch to Spanish"}>
          <Button
            onClick={toggleLocale}
            size="small"
            sx={{ color: "inherit", minWidth: 0, px: 1, ...labelStyle, fontSize: "0.8125rem" }}
          >
            {locale === "es" ? "ES" : "EN"}
          </Button>
        </Tooltip>
        <Tooltip title={mode === "light" ? "Modo oscuro" : "Modo claro"}>
          <IconButton onClick={() => setMode(mode === "light" ? "dark" : "light")} sx={{ color: "inherit" }}>
            {mode === "light" ? <DarkModeOutlinedIcon fontSize="small" /> : <LightModeOutlinedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>

      {session?.user && (
        <Box
          sx={{
            mx: 1.5,
            px: 1.25,
            py: 2,
            borderTop: `1px solid ${esc("railLine")}`,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: "0.9375rem", lineHeight: 1.3 }} noWrap>
              {session.user.name}
            </Typography>
            {viewer.cargo && (
              <FieldLabel color={esc("railMuted")} sx={{ display: "block", mt: 0.5 }}>
                {t(`roles.${viewer.cargo}`)}
                {viewer.isAdmin && viewer.cargo !== null ? " · Admin" : ""}
              </FieldLabel>
            )}
          </Box>
          <Tooltip title={t("nav.logout")}>
            <IconButton
              onClick={() => signOut({ callbackUrl: "/auth/signin" })}
              aria-label={t("nav.logout")}
              sx={{ color: "inherit" }}
            >
              <LogoutOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", background: esc("paper") }}>
      {/* Barra superior solo en pantallas angostas */}
      <Box
        component="header"
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 56,
          zIndex: 1100,
          alignItems: "center",
          gap: 1,
          px: 1,
          background: esc("rail"),
          color: esc("railInk"),
        }}
      >
        <IconButton aria-label="Abrir menú" onClick={() => setMobileOpen(true)} sx={{ color: "inherit" }}>
          <MenuIcon />
        </IconButton>
        <Box
          component={NextLink}
          href="/dashboard"
          sx={{ fontFamily: LABEL_FONT, fontWeight: 700, fontSize: "1.25rem", color: "inherit", textDecoration: "none", flex: 1 }}
        >
          Consejo DCC
        </Box>
        {bellButton()}
      </Box>

      <Box component="aside" sx={{ width: { md: RAIL }, flexShrink: { md: 0 }, background: { md: esc("rail") } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: RAIL + 24, border: 0 } }}
        >
          {rail}
        </Drawer>
        <Box
          sx={{
            display: { xs: "none", md: "block" },
            position: "sticky",
            top: 0,
            height: "100vh",
            width: RAIL,
          }}
        >
          {rail}
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { md: `calc(100% - ${RAIL}px)` },
          pt: { xs: "56px", md: 0 },
        }}
      >
        {viewer.user?.impersonating && (
          <Box
            role="status"
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1.5,
              px: { xs: 2, md: 5 },
              py: 1.25,
              background: esc("stampTint"),
              borderBottom: `1px solid ${esc("stamp")}`,
              color: esc("ink"),
            }}
          >
            <FieldLabel color={esc("stamp")}>Ver como</FieldLabel>
            <Typography variant="body2" sx={{ flex: 1 }}>
              Estás viendo la aplicación como <strong>{session?.user?.name}</strong>
              {viewer.user.realName ? ` (suplantación desde ${viewer.user.realName})` : ""}.
            </Typography>
            <Button size="small" variant="outlined" color="secondary" onClick={stopImpersonating}>
              Dejar de ver como
            </Button>
          </Box>
        )}
        <Box sx={{ px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 3, md: 4 }, pb: 8, maxWidth: 1360 }}>{children}</Box>
      </Box>

      <Popover
        anchorEl={notifAnchor}
        open={Boolean(notifAnchor)}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { width: 380, maxWidth: "calc(100vw - 24px)", maxHeight: 480, ml: 1 } } }}
      >
        <Box sx={{ px: 2, pt: 2, pb: 1.5, display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
          <Typography variant="h2" component="h2" sx={{ fontSize: "1.25rem" }}>
            {t("notifications.title")}
          </Typography>
          {unreadCount > 0 && (
            <Button size="small" onClick={handleMarkAllRead}>
              {t("notifications.markAllRead")}
            </Button>
          )}
        </Box>
        <Box sx={{ px: 2, pb: 1.5, borderBottom: `1px solid ${esc("rule")}` }}>
          <Box component="label" sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, cursor: "pointer" }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Recibir avisos por correo
            </Typography>
            <Switch size="small" checked={emailNotifications} onChange={(e) => handleEmailToggle(e.target.checked)} />
          </Box>
          <Typography variant="caption" sx={{ color: esc("ink2"), display: "block", mt: 0.25 }}>
            Solo afecta tus correos personales, no los enviados a la lista del consejo.
          </Typography>
        </Box>
        {notifications.length === 0 ? (
          <Typography variant="body2" sx={{ color: esc("ink2"), px: 2, py: 3 }}>
            {t("notifications.noNotifications")}
          </Typography>
        ) : (
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {notifications.slice(0, 15).map((notif) => (
              <Box component="li" key={notif.id} sx={{ borderBottom: `1px solid ${esc("rule")}` }}>
                <ButtonBase
                  onClick={() => handleNotificationClick(notif)}
                  sx={{
                    width: "100%",
                    textAlign: "left",
                    display: "grid",
                    gridTemplateColumns: "10px 1fr",
                    columnGap: 1.25,
                    alignItems: "start",
                    px: 2,
                    py: 1.5,
                    "&:hover": { background: esc("sunken") },
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden
                    sx={{ width: 8, height: 8, mt: "7px", background: notif.read ? "transparent" : esc("stamp") }}
                  />
                  <Box component="span">
                    <Typography component="span" variant="body2" sx={{ display: "block", fontWeight: notif.read ? 400 : 700 }}>
                      {notif.title}
                    </Typography>
                    <Typography component="span" variant="caption" sx={{ display: "block", color: esc("ink2") }}>
                      {notif.message}
                    </Typography>
                    <FieldLabel sx={{ display: "block", mt: 0.5 }}>{fmtDateTime(notif.createdAt)}</FieldLabel>
                  </Box>
                </ButtonBase>
              </Box>
            ))}
          </Box>
        )}
      </Popover>
    </Box>
  );
}

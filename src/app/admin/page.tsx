"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import DashboardLayout from "@/components/DashboardLayout";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Switch from "@mui/material/Switch";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import FormControlLabel from "@mui/material/FormControlLabel";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import PeriodsDialog from "./PeriodsDialog";
import { PageHeader, StatusTag } from "@/components/escrutinio/marks";
import { esc } from "@/lib/theme";

interface UserItem {
  id: string;
  name: string;
  fullName: string | null;
  email: string;
  rut: string | null;
  image: string | null;
  roles: string[];
  currentRoles: string[];
  isAdmin: boolean;
  createdAt: string;
}

interface DeniedLoginItem {
  id: string;
  rut: string | null;
  email: string | null;
  name: string | null;
  identification: string | null;
  reason: string;
  createdAt: string;
}

export default function AdminPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const { t } = useI18n();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [deniedLogins, setDeniedLogins] = useState<DeniedLoginItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [periodsUser, setPeriodsUser] = useState<{ id: string; name: string } | null>(null);

  // Formulario de pre-carga de usuarios.
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRut, setNewRut] = useState("");
  const [newIsAdmin, setNewIsAdmin] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const isAdmin = (session?.user as any)?.isAdmin as boolean | undefined;

  const fetchUsers = useCallback(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const fetchDeniedLogins = useCallback(() => {
    fetch("/api/admin/denied-logins")
      .then((r) => r.json())
      .then((data) => setDeniedLogins(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.replace("/auth/signin");
    if (authStatus === "authenticated" && !isAdmin) router.replace("/dashboard");
  }, [authStatus, isAdmin, router]);

  useEffect(() => {
    if (authStatus === "authenticated" && isAdmin) {
      fetchUsers();
      fetchDeniedLogins();
    }
  }, [authStatus, isAdmin, fetchUsers, fetchDeniedLogins]);

  const updateUser = async (userId: string, body: any) => {
    setSaving(userId);
    setSuccess(null);

    const res = await fetch(`/api/admin/users/${userId}/roles`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSaving(null);
    if (res.ok) {
      const updated = await res.json();
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, roles: updated.roles, isAdmin: updated.isAdmin } : u
        )
      );
      setSuccess(`Usuario actualizado: ${users.find((u) => u.id === userId)?.name}`);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const syncPhoto = async (userId: string) => {
    setSyncing(userId);
    setSuccess(null);
    setError(null);

    const res = await fetch(`/api/admin/users/${userId}/sync-photo`, {
      method: "POST",
    });
    const data = await res.json().catch(() => ({}));
    setSyncing(null);

    const name = users.find((u) => u.id === userId)?.name;
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, image: data.image, name: data.name ?? u.name, fullName: data.fullName ?? u.fullName }
            : u
        )
      );
      setSuccess(`Datos actualizados desde Ucampus: ${data.name ?? name}`);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(`${name}: ${data.error ?? "No se pudo traer los datos"}`);
      setTimeout(() => setError(null), 5000);
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!newEmail.trim() && !newRut.trim()) {
      setCreateError("Debes indicar al menos un RUT o un correo");
      return;
    }

    setCreating(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        rut: newRut,
        roles: ["PROFESOR"],
        isAdmin: newIsAdmin,
      }),
    });
    setCreating(false);

    if (res.ok) {
      const created = await res.json();
      setUsers((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
      );
      setNewName("");
      setNewEmail("");
      setNewRut("");
      setNewIsAdmin(false);
      setSuccess(`Usuario pre-cargado: ${created.name}`);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      const data = await res.json().catch(() => ({}));
      setCreateError(data.error ?? "No se pudo crear el usuario");
    }
  };

  if (authStatus === "loading" || !isAdmin) return null;

  return (
    <DashboardLayout>
      <PageHeader title="Administración" subtitle="Personas habilitadas para entrar, sus cargos por periodo y los accesos rechazados." />

      {(success || error) && (
        <Alert severity={error ? "error" : "success"} sx={{ mt: 3 }} role={error ? "alert" : "status"}>
          {error ?? success}
        </Alert>
      )}

      <Box component="section" aria-labelledby="agregar-h" sx={{ mt: 5, maxWidth: 900 }}>
        <Typography id="agregar-h" variant="h2">
          Agregar usuario
        </Typography>
        <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1, mb: 2.5, maxWidth: "72ch" }}>
          Pre-carga a una persona. Entrará por SSO y se completarán sus datos en el primer acceso. Indica al menos RUT o
          correo. Sus cargos (director, consejero, etc.) se asignan después en &ldquo;Membresía&rdquo;.
        </Typography>

        {createError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {createError}
          </Alert>
        )}

        <Box component="form" onSubmit={createUser}>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField label="Nombre" fullWidth value={newName} onChange={(e) => setNewName(e.target.value)} />
              <TextField label="Correo" type="email" fullWidth value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
              <TextField label="RUT (sin dígito verificador)" fullWidth value={newRut} onChange={(e) => setNewRut(e.target.value)} />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
              <FormControlLabel
                control={<Switch checked={newIsAdmin} onChange={(e) => setNewIsAdmin(e.target.checked)} size="small" />}
                label="Administrador"
              />
              <Box sx={{ flexGrow: 1 }} />
              <Button type="submit" variant="contained" disabled={creating}>
                {creating ? "Agregando…" : "Agregar"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <Box component="section" aria-labelledby="usuarios-h" sx={{ mt: 6 }}>
        <Typography id="usuarios-h" variant="h2" sx={{ mb: 1.5 }}>
          Usuarios <Box component="span" sx={{ color: esc("ink2"), fontSize: "1rem" }}>{users.length}</Box>
        </Typography>
        {loading ? (
          <Skeleton variant="rectangular" height={300} />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Correo</TableCell>
                  <TableCell>RUT</TableCell>
                  <TableCell>Cargo vigente</TableCell>
                  <TableCell>Admin</TableCell>
                  <TableCell align="center">Membresía</TableCell>
                  <TableCell align="center">Ucampus</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => {
                  const cargos = user.currentRoles.filter((r) => r !== "PROFESOR");
                  return (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar
                            src={user.image ?? undefined}
                            alt=""
                            sx={{ width: 28, height: 34, fontSize: 13, background: "transparent", border: `1px solid ${esc("ink3")}`, color: esc("ink2") }}
                          >
                            {(user.name || user.fullName || "?")[0]?.toUpperCase()}
                          </Avatar>
                          <Box component="span" sx={{ fontWeight: 700 }}>
                            {user.name || user.fullName}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.rut ?? "—"}</TableCell>
                      <TableCell>
                        {cargos.length === 0 ? (
                          <Box component="span" sx={{ color: esc("ink3") }}>—</Box>
                        ) : (
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                            {cargos.map((role) => (
                              <StatusTag key={role} label={t(`roles.${role}`)} color={role === "INVITADO" ? esc("ink2") : esc("stamp")} />
                            ))}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={user.isAdmin}
                          onChange={(e) => updateUser(user.id, { isAdmin: e.target.checked })}
                          disabled={saving === user.id}
                          size="small"
                          slotProps={{ input: { "aria-label": `Administrador: ${user.name}` } }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Button size="small" onClick={() => setPeriodsUser({ id: user.id, name: user.name || user.fullName || "" })}>
                          Periodos
                        </Button>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title={user.rut ? "Traer alias y foto desde Ucampus" : "Sin RUT: no se puede consultar Ucampus"}>
                          <span>
                            <Button size="small" onClick={() => syncPhoto(user.id)} disabled={!user.rut || syncing === user.id}>
                              {syncing === user.id ? <CircularProgress size={16} /> : "Sincronizar"}
                            </Button>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <Box component="section" aria-labelledby="denegados-h" sx={{ mt: 6 }}>
        <Typography id="denegados-h" variant="h2">
          Intentos de acceso denegados
        </Typography>
        <Typography variant="body2" sx={{ color: esc("ink2"), mt: 1, mb: 2, maxWidth: "72ch" }}>
          Personas que entraron por SSO pero no están en la lista de usuarios. Revisa el RUT y el correo para detectar
          por qué no coinciden con lo pre-cargado.
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Correo</TableCell>
                <TableCell>RUT</TableCell>
                <TableCell>Identificación VTI</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deniedLogins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ color: esc("ink2"), py: 2.5 }}>
                    Sin intentos denegados registrados.
                  </TableCell>
                </TableRow>
              ) : (
                deniedLogins.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{new Date(d.createdAt).toLocaleString("es-CL", { hourCycle: "h23" })}</TableCell>
                    <TableCell>{d.name ?? "—"}</TableCell>
                    <TableCell>{d.email ?? "—"}</TableCell>
                    <TableCell>{d.rut ?? "—"}</TableCell>
                    <TableCell>{d.identification ?? "—"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {periodsUser && (
        <PeriodsDialog onClose={() => setPeriodsUser(null)} userId={periodsUser.id} userName={periodsUser.name} />
      )}
    </DashboardLayout>
  );
}

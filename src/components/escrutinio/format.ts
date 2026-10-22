// Fechas en español de Chile, en las formas que usa la interfaz.

export function fmtShort(d: string | Date) {
  return new Date(d).toLocaleDateString("es-CL", { day: "numeric", month: "short" }).replace(".", "");
}

export function fmtLong(d: string | Date) {
  return new Date(d).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
}

export function fmtTime(d: string | Date) {
  return new Date(d).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

export function fmtDateTime(d: string | Date) {
  return `${fmtShort(d)}, ${fmtTime(d)}`;
}

// Día, mes y hora a dos dígitos, para las casillas.
export function dateParts(d: string | Date) {
  const x = new Date(d);
  const two = (n: number) => String(n).padStart(2, "0");
  return { day: two(x.getDate()), month: two(x.getMonth() + 1), hour: two(x.getHours()), minute: two(x.getMinutes()) };
}

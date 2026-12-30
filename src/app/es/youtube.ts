/** Convierte cualquier enlace de YouTube en su versión para insertar; '' si no es uno válido. */
export function videoInsertable(enlace: string | null | undefined): string {
  const id = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(enlace ?? '')?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : '';
}

/**
 * Conexión del formulario de alta con el CRM (Supabase de volta-crm).
 * Usa la clave publicable: el cliente solo puede llamar a las funciones formulario_*
 * con su enlace y subir archivos a su propia carpeta (lo controla la base de datos).
 */
import type { Archivo, DatosIniciales, LineaResumen, Modulo, Respuestas } from './preguntas'

// Acepta la URL del proyecto tal cual o la "API URL" que enseña Supabase (acabada en /rest/v1).
export const limpiarUrl = (u: string) => u.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')
const BASE = limpiarUrl(process.env.NEXT_PUBLIC_CRM_SUPABASE_URL ?? '')
const CLAVE = process.env.NEXT_PUBLIC_CRM_SUPABASE_KEY ?? ''
const CARPETA = 'formularios'

export const configurado = () => Boolean(BASE && CLAVE)

const cabeceras = (extra: Record<string, string> = {}) => ({
  apikey: CLAVE,
  Authorization: `Bearer ${CLAVE}`,
  ...extra,
})

async function rpc<T>(funcion: string, args: Record<string, unknown>): Promise<T> {
  const r = await fetch(`${BASE}/rest/v1/rpc/${funcion}`, {
    method: 'POST',
    headers: cabeceras({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(args),
    cache: 'no-store',
  })
  if (!r.ok) throw new Error(`Error ${r.status} en ${funcion}`)
  const texto = await r.text()
  return (texto ? JSON.parse(texto) : null) as T
}

export type Formulario = {
  negocio: string
  modulos: Modulo[]
  datos_iniciales: DatosIniciales
  respuestas: Respuestas
  progreso: number
  enviado: string | null
  archivos: Archivo[]
}

export const abrir = (token: string) => rpc<Formulario | null>('formulario_abrir', { p_token: token })

export const guardar = (token: string, respuestas: Respuestas, resumen: LineaResumen[], progreso: number) =>
  rpc<null>('formulario_guardar', { p_token: token, p_respuestas: respuestas, p_resumen: resumen, p_progreso: progreso })

export const enviar = (token: string) => rpc<null>('formulario_enviar', { p_token: token })

/** Sube el archivo a la carpeta del cliente y lo apunta en el CRM. Devuelve el id. */
export async function subir(token: string, ruta: string, categoria: string, archivo: Blob, nombre: string): Promise<string> {
  const tipo = (archivo.type || 'application/octet-stream').split(';')[0]
  const r = await fetch(`${BASE}/storage/v1/object/${CARPETA}/${ruta.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: cabeceras({ 'Content-Type': tipo, 'x-upsert': 'false' }),
    body: archivo,
  })
  if (!r.ok) throw new Error(r.status === 413 ? 'El archivo es demasiado grande' : `No se pudo subir (${r.status})`)
  return rpc<string>('formulario_archivo', {
    p_token: token, p_categoria: categoria, p_ruta: ruta, p_nombre: nombre, p_bytes: archivo.size, p_tipo: tipo,
  })
}

export async function quitar(token: string, id: string): Promise<void> {
  const ruta = await rpc<string | null>('formulario_archivo_quitar', { p_token: token, p_id: id })
  if (!ruta) return
  await fetch(`${BASE}/storage/v1/object/${CARPETA}`, {
    method: 'DELETE',
    headers: cabeceras({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ prefixes: [ruta] }),
  }).catch(() => undefined)
}

/** Enlaces temporales (1 hora) para ver las miniaturas de lo ya subido. */
export async function miniaturas(rutas: string[]): Promise<Record<string, string>> {
  if (!rutas.length) return {}
  const r = await fetch(`${BASE}/storage/v1/object/sign/${CARPETA}`, {
    method: 'POST',
    headers: cabeceras({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ expiresIn: 3600, paths: rutas }),
  })
  if (!r.ok) return {}
  const lista = (await r.json().catch(() => null)) as { path: string | null; signedURL: string | null }[] | null
  const salida: Record<string, string> = {}
  if (!Array.isArray(lista)) return salida
  for (const x of lista) if (x.path && x.signedURL) salida[x.path] = `${BASE}/storage/v1${x.signedURL}`
  return salida
}

/**
 * Reduce las fotos del móvil (lado largo 2000 px, JPEG 85 %) para que suban rápido.
 * Si el navegador no puede leer la imagen (por ejemplo HEIC en algunos), sube la original.
 */
export async function reducirFoto(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith('image/') || archivo.type === 'image/svg+xml' || archivo.type === 'image/gif') return archivo
  try {
    const img = await createImageBitmap(archivo)
    const escala = Math.min(1, 2000 / Math.max(img.width, img.height))
    if (escala === 1 && archivo.size < 1_500_000) return archivo
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.round(img.width * escala)
    lienzo.height = Math.round(img.height * escala)
    lienzo.getContext('2d')?.drawImage(img, 0, 0, lienzo.width, lienzo.height)
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', 0.85))
    return blob && blob.size < archivo.size ? blob : archivo
  } catch {
    return archivo
  }
}

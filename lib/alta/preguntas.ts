/**
 * Preguntas del formulario de alta de clientes, por bloques.
 * "base" sale siempre; "web", "reservas" y "app" según lo que se active en el CRM.
 * Sin imports: lo usan la página y los tests de Node.
 */

export type Modulo = 'base' | 'web' | 'reservas' | 'app'
export type Categoria = 'logo' | 'local' | 'equipo' | 'trabajos' | 'horario' | 'otros' | 'audio'
export type Fila = Record<string, string>
export type Valor = string | string[] | Fila[] | boolean
export type Respuestas = Record<string, Valor>
export type Archivo = { id: string; categoria: Categoria; ruta: string; nombre: string | null; tipo: string | null }
export type DatosIniciales = Partial<Record<
  'nombre' | 'direccion' | 'pueblo' | 'telefono' | 'email' | 'web' | 'instagram' | 'google_maps_url' | 'contacto', string
>>

/** Valor que se guarda cuando el cliente pulsa "Decídelo tú". */
export const DECIDE = '__decide__'

type Comun = {
  id: string
  etiqueta: string
  ayuda?: string
  /** No cuenta para el avance (preguntas opcionales). */
  opcional?: boolean
  /** Enseña el botón "Decídelo tú". */
  decide?: boolean
}

export type Campo =
  | (Comun & { tipo: 'texto' | 'tel' | 'email'; ejemplo?: string; inicial?: keyof DatosIniciales })
  | (Comun & { tipo: 'largo'; ejemplo?: string; voz?: boolean; alternativa?: Categoria })
  | (Comun & { tipo: 'opciones'; opciones: string[]; multiple?: boolean })
  | (Comun & { tipo: 'lista'; columnas: { id: string; etiqueta: string; ejemplo: string; modulo?: Modulo }[]; alternativa?: Categoria })
  | (Comun & { tipo: 'archivos'; categoria: Categoria; acepta: string; noHay?: string; comprimir?: boolean })

export type Seccion = { id: string; modulo: Modulo; titulo: string; intro: string; campos: Campo[] }

export const SECCIONES: Seccion[] = [
  {
    id: 'negocio', modulo: 'base', titulo: 'Tu negocio',
    intro: 'Esto es lo que ya tengo. Revísalo y corrige lo que haga falta.',
    campos: [
      { tipo: 'texto', id: 'nombre', etiqueta: 'Nombre del negocio, tal como quieres que salga', inicial: 'nombre' },
      { tipo: 'texto', id: 'direccion', etiqueta: 'Dirección', inicial: 'direccion', ejemplo: 'Calle Mayor 12, Dénia' },
      { tipo: 'tel', id: 'telefono', etiqueta: 'Teléfono o WhatsApp para vuestros clientes', inicial: 'telefono' },
      { tipo: 'email', id: 'email', etiqueta: 'Email de contacto', inicial: 'email', opcional: true },
      { tipo: 'largo', id: 'horario', etiqueta: 'Horario', ejemplo: 'Lunes a viernes 9:00-14:00 y 16:00-20:00. Sábados 10:00-14:00.' },
      { tipo: 'texto', id: 'redes', etiqueta: 'Instagram y otras redes', inicial: 'instagram', opcional: true, ejemplo: '@minegocio' },
    ],
  },
  {
    id: 'vosotros', modulo: 'base', titulo: 'Quiénes sois',
    intro: 'Con esto escribo los textos. No hace falta que quede bonito: lo paso yo a limpio.',
    campos: [
      {
        tipo: 'largo', id: 'historia', voz: true,
        etiqueta: 'Cuéntame quiénes sois y qué os hace diferentes',
        ayuda: 'Desde cuándo estáis, quién está detrás y por qué os eligen vuestros clientes. Si te resulta más fácil, grábalo en una nota de voz.',
      },
      {
        tipo: 'opciones', id: 'publico', multiple: true, etiqueta: '¿A quién os dirigís sobre todo?',
        opciones: ['Gente del pueblo', 'Turistas', 'Familias', 'Jóvenes', 'Mayores', 'Deportistas', 'Empresas'],
      },
      {
        tipo: 'opciones', id: 'idiomas', multiple: true, etiqueta: '¿En qué idiomas os hablan vuestros clientes?',
        opciones: ['Castellano', 'Valenciano', 'Inglés', 'Alemán', 'Francés', 'Neerlandés'],
      },
    ],
  },
  {
    id: 'servicios', modulo: 'base', titulo: 'Servicios y precios',
    intro: 'Apunta lo que ofrecéis. Si ya tienes una lista de precios, súbela en foto y listo.',
    campos: [
      {
        tipo: 'lista', id: 'servicios', etiqueta: 'Servicios', alternativa: 'otros',
        columnas: [
          { id: 'nombre', etiqueta: 'Servicio', ejemplo: 'Lifting de pestañas' },
          { id: 'precio', etiqueta: 'Precio', ejemplo: '35 €' },
          { id: 'duracion', etiqueta: 'Duración', ejemplo: '60 min', modulo: 'reservas' },
        ],
      },
      { tipo: 'archivos', id: 'carta', categoria: 'otros', etiqueta: 'O sube una foto de tu lista de precios', acepta: 'image/*,application/pdf', opcional: true },
    ],
  },
  {
    id: 'marca', modulo: 'base', titulo: 'Tu marca',
    intro: 'Para que todo tenga vuestro estilo.',
    campos: [
      {
        tipo: 'archivos', id: 'logo', categoria: 'logo', acepta: 'image/*,application/pdf', comprimir: false,
        etiqueta: 'Tu logo', ayuda: 'En la mejor calidad que tengas (PNG, SVG o PDF).', noHay: 'No tengo logo',
      },
      { tipo: 'texto', id: 'colores', etiqueta: 'Colores de vuestra marca', ejemplo: 'Rosa palo y dorado', decide: true },
      {
        tipo: 'opciones', id: 'estilo', multiple: true, decide: true, etiqueta: '¿Cómo queréis que se sienta?',
        opciones: ['Cercano', 'Elegante', 'Moderno', 'Natural', 'Lujo', 'Divertido', 'Sencillo'],
      },
      { tipo: 'largo', id: 'referencias', opcional: true, etiqueta: 'Webs o cuentas de Instagram que os gusten', ejemplo: 'Me gusta cómo lo hace @...' },
    ],
  },
  {
    id: 'fotos', modulo: 'base', titulo: 'Fotos',
    intro: 'Súbelas desde la galería del móvil: se reducen solas para que suban rápido. Si más adelante tienes más, vuelve a este enlace y añádelas.',
    campos: [
      { tipo: 'archivos', id: 'local', categoria: 'local', acepta: 'image/*', etiqueta: 'El local: fachada e interior', noHay: 'No tengo, necesito ayuda con esto' },
      { tipo: 'archivos', id: 'equipo', categoria: 'equipo', acepta: 'image/*', etiqueta: 'Vosotros: el equipo', noHay: 'No tengo, necesito ayuda con esto' },
      { tipo: 'archivos', id: 'trabajos', categoria: 'trabajos', acepta: 'image/*', etiqueta: 'Vuestro trabajo: resultados, productos, clases...', noHay: 'No tengo, necesito ayuda con esto' },
      { tipo: 'texto', id: 'enlace_fotos', opcional: true, etiqueta: '¿Las tienes en Drive, WeTransfer u otro sitio? Pega el enlace', ejemplo: 'https://...' },
    ],
  },
  {
    id: 'web', modulo: 'web', titulo: 'Tu web',
    intro: 'No necesito ninguna contraseña: si hay que entrar en algún sitio, lo vemos juntos.',
    campos: [
      {
        tipo: 'opciones', id: 'dominio', etiqueta: '¿Tenéis ya un dominio (www...)?',
        opciones: ['Sí, ya tengo uno', 'No, ayúdame a elegirlo', 'No lo sé'],
      },
      { tipo: 'texto', id: 'dominio_cual', opcional: true, etiqueta: 'Si ya lo tienes, ¿cuál es?', ejemplo: 'www.minegocio.es' },
      {
        tipo: 'opciones', id: 'objetivo', multiple: true, etiqueta: '¿Qué quieres que haga la gente al entrar?',
        opciones: ['Llamar', 'Escribir por WhatsApp', 'Reservar', 'Venir al local', 'Pedir presupuesto', 'Ver precios'],
      },
      {
        tipo: 'opciones', id: 'paginas', multiple: true, decide: true, etiqueta: '¿Qué apartados quieres?',
        opciones: ['Servicios', 'Precios', 'Sobre nosotros', 'Galería', 'Reseñas', 'Preguntas frecuentes', 'Blog', 'Contacto'],
      },
    ],
  },
  {
    id: 'reservas', modulo: 'reservas', titulo: 'Reservas online',
    intro: 'Cómo queréis que reserven vuestros clientes. Las duraciones van en "Servicios y precios".',
    campos: [
      { tipo: 'largo', id: 'profesionales', decide: true, etiqueta: '¿Quién atiende? Nombres de las personas que reciben citas', ejemplo: 'Diana y Valeria' },
      { tipo: 'opciones', id: 'elegir_profesional', etiqueta: '¿El cliente elige con quién?', opciones: ['Sí', 'No', 'Me da igual'] },
      {
        tipo: 'opciones', id: 'antelacion', decide: true, etiqueta: '¿Con cuánta antelación mínima se puede reservar?',
        opciones: ['Hasta el último momento', '2 horas antes', 'El día antes'],
      },
      { tipo: 'opciones', id: 'cancelacion', decide: true, etiqueta: 'Cancelaciones', opciones: ['Hasta 24 h antes', 'Hasta 48 h antes', 'Sin límite'] },
      { tipo: 'opciones', id: 'pago', decide: true, etiqueta: '¿Cobrar algo al reservar?', opciones: ['No, se paga en el local', 'Una señal', 'El pago completo'] },
    ],
  },
  {
    id: 'centro', modulo: 'app', titulo: 'Tu centro',
    intro: 'Para montar la app de tus clientes: clases, bonos y cobros.',
    campos: [
      { tipo: 'opciones', id: 'clientes', etiqueta: '¿Cuántos clientes activos tenéis?', opciones: ['Menos de 50', '50-150', '150-300', 'Más de 300'] },
      {
        tipo: 'largo', id: 'clases', alternativa: 'horario', etiqueta: 'Clases y horario semanal',
        ayuda: 'Escríbelo o sube una foto del horario que ya uséis.', ejemplo: 'Funcional L-X-V 9:00 y 19:00 (12 plazas)...',
      },
      { tipo: 'archivos', id: 'horario_foto', categoria: 'horario', acepta: 'image/*,application/pdf', opcional: true, etiqueta: 'Foto del horario' },
      { tipo: 'largo', id: 'bonos', etiqueta: 'Bonos y tarifas', ejemplo: 'Bono 8 sesiones 60 €, caduca al mes. Mensual ilimitado 75 €.' },
      { tipo: 'opciones', id: 'cobro', multiple: true, etiqueta: '¿Cómo cobráis ahora?', opciones: ['Efectivo', 'Bizum', 'Transferencia', 'Tarjeta', 'Domiciliación'] },
      { tipo: 'texto', id: 'app_actual', opcional: true, etiqueta: '¿Usáis alguna app ahora? ¿Cuál?' },
      { tipo: 'largo', id: 'dolor', voz: true, etiqueta: '¿Qué es lo que más tiempo os quita en el día a día?' },
    ],
  },
  {
    id: 'final', modulo: 'base', titulo: 'Para terminar',
    intro: 'Ya casi está.',
    campos: [
      { tipo: 'texto', id: 'persona', etiqueta: 'Persona de contacto para dudas', inicial: 'contacto' },
      { tipo: 'largo', id: 'algo_mas', opcional: true, etiqueta: '¿Algo más que quieras contarme?' },
    ],
  },
]

export function seccionesDe(modulos: Modulo[]): Seccion[] {
  return SECCIONES.filter((s) => modulos.includes(s.modulo))
}

export function columnasDe(campo: Extract<Campo, { tipo: 'lista' }>, modulos: Modulo[]) {
  return campo.columnas.filter((c) => !c.modulo || modulos.includes(c.modulo))
}

/** Rellena con los datos del CRM las preguntas que aún no tienen respuesta. */
export function conDatosIniciales(r: Respuestas, datos: DatosIniciales, modulos: Modulo[]): Respuestas {
  const salida = { ...r }
  for (const s of seccionesDe(modulos)) {
    for (const c of s.campos) {
      if ('inicial' in c && c.inicial && salida[c.id] === undefined && datos[c.inicial]) {
        salida[c.id] = datos[c.inicial] as string
      }
    }
  }
  return salida
}

const hayAudio = (archivos: Archivo[], id: string) =>
  archivos.some((a) => a.categoria === 'audio' && a.ruta.includes(`/audio/${id}-`))

const filasConDatos = (v: Valor | undefined) =>
  Array.isArray(v) ? (v as unknown[]).filter((f) => f && typeof f === 'object' && Object.values(f as Fila).some((x) => String(x).trim())) as Fila[] : []

export function respondida(c: Campo, r: Respuestas, archivos: Archivo[]): boolean {
  const v = r[c.id]
  if (v === DECIDE) return true
  switch (c.tipo) {
    case 'archivos':
      return archivos.some((a) => a.categoria === c.categoria) || r[`${c.id}__nohay`] === true
    case 'lista':
      return filasConDatos(v).length > 0 || (!!c.alternativa && archivos.some((a) => a.categoria === c.alternativa))
    case 'opciones':
      return Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== ''
    case 'largo':
      return (typeof v === 'string' && v.trim() !== '') || (!!c.voz && hayAudio(archivos, c.id))
        || (!!c.alternativa && archivos.some((a) => a.categoria === c.alternativa))
    default:
      return typeof v === 'string' && v.trim() !== ''
  }
}

/** Porcentaje de preguntas no opcionales respondidas (o marcadas "Decídelo tú"). */
export function progreso(modulos: Modulo[], r: Respuestas, archivos: Archivo[]): number {
  const campos = seccionesDe(modulos).flatMap((s) => s.campos).filter((c) => !c.opcional)
  if (!campos.length) return 0
  const hechas = campos.filter((c) => respondida(c, r, archivos)).length
  return Math.round((hechas / campos.length) * 100)
}

/** Preguntas pendientes por sección, para la pantalla final. */
export function pendientes(modulos: Modulo[], r: Respuestas, archivos: Archivo[]) {
  return seccionesDe(modulos)
    .map((s) => ({ seccion: s, faltan: s.campos.filter((c) => !c.opcional && !respondida(c, r, archivos)) }))
    .filter((x) => x.faltan.length > 0)
}

export type LineaResumen = { seccion: string; pregunta: string; respuesta: string }

/** Lista legible de todas las respuestas: es lo que se ve en el CRM. */
export function resumen(modulos: Modulo[], r: Respuestas, archivos: Archivo[]): LineaResumen[] {
  const lineas: LineaResumen[] = []
  for (const s of seccionesDe(modulos)) {
    for (const c of s.campos) {
      const v = r[c.id]
      let texto = ''
      if (v === DECIDE) {
        texto = 'Decídelo tú'
      } else if (c.tipo === 'archivos') {
        const n = archivos.filter((a) => a.categoria === c.categoria).length
        texto = n ? `${n} archivo${n === 1 ? '' : 's'}` : r[`${c.id}__nohay`] === true ? (c.noHay ?? 'No tiene') : ''
      } else if (c.tipo === 'lista') {
        const cols = columnasDe(c, modulos)
        texto = filasConDatos(v).map((f) => cols.map((col) => f[col.id]?.trim()).filter(Boolean).join(' · ')).join('\n')
      } else if (Array.isArray(v)) {
        texto = (v as string[]).join(', ')
      } else if (typeof v === 'string') {
        texto = v.trim()
      }
      if (c.tipo === 'largo' && c.voz && hayAudio(archivos, c.id)) {
        texto = texto ? `${texto}\n(+ nota de voz)` : 'Nota de voz'
      }
      if (texto) lineas.push({ seccion: s.titulo, pregunta: c.etiqueta, respuesta: texto.slice(0, 4000) })
    }
  }
  return lineas
}

/** Ruta del archivo en la carpeta del cliente: <token>/<categoria>/<marca>-<nombre limpio>. */
export function rutaArchivo(token: string, categoria: Categoria, nombreOriginal: string, marca: string): string {
  const nombre = nombreOriginal.split(/[\\/]/).pop() ?? ''
  const punto = nombre.lastIndexOf('.')
  const ext = punto > 0 ? nombre.slice(punto + 1).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) : ''
  const base = (punto > 0 ? nombre.slice(0, punto) : nombre)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'archivo'
  return `${token}/${categoria}/${marca}-${base}${ext ? `.${ext}` : ''}`
}

export const TOKEN_VALIDO = /^[a-z0-9-]{24,80}$/

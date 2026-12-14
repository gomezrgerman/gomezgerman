/**
 * Pantallas del formulario de alta de clientes: una cosa por pantalla.
 * "base" sale siempre; "web", "reservas" y "app" según lo que se active en el CRM.
 * Sin imports: lo usan la página y los tests de Node.
 */

export type Modulo = 'base' | 'web' | 'reservas' | 'app'
export type Categoria = 'logo' | 'local' | 'equipo' | 'trabajos' | 'horario' | 'otros' | 'audio'
export type Valor = string | string[] | boolean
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
  /** No cuenta para el avance. */
  opcional?: boolean
  /** Enseña el botón "Decídelo tú". */
  decide?: boolean
  /** Solo se enseña si otra respuesta tiene este valor. */
  si?: { id: string; valor: string }
}

export type Dato = { id: string; etiqueta: string; inicial?: keyof DatosIniciales; ejemplo?: string; largo?: boolean }
export type Grupo = { categoria: Categoria; etiqueta: string; ayuda: string }

export type Campo =
  | (Comun & { tipo: 'texto'; ejemplo?: string })
  | (Comun & { tipo: 'largo'; ejemplo?: string; voz?: boolean })
  | (Comun & { tipo: 'opciones'; opciones: string[]; multiple?: boolean })
  /** Ficha con lo que ya se sabe del negocio: se confirma de un toque o se corrige. */
  | (Comun & { tipo: 'ficha'; datos: Dato[] })
  /** Subida de archivos. "alternativa": id de un texto que también vale como respuesta. */
  | (Comun & { tipo: 'archivos'; categoria: Categoria; acepta: string; noHay?: string; comprimir?: boolean; alternativa?: string })
  /** Varios bloques de fotos en una pantalla; vale con uno, con el enlace o con "no tengo". */
  | (Comun & { tipo: 'galeria'; grupos: Grupo[]; enlace: string; noHay: string })

export type Seccion = { id: string; modulo: Modulo; titulo: string; intro: string; campos: Campo[] }

export const SECCIONES: Seccion[] = [
  {
    id: 'datos', modulo: 'base', titulo: 'Esto es lo que tengo de tu negocio',
    intro: 'Si algo no está bien o falta algo, cámbialo o añádelo.',
    campos: [{
      tipo: 'ficha', id: 'datos_ok', etiqueta: 'Datos del negocio',
      datos: [
        { id: 'nombre', etiqueta: 'Nombre', inicial: 'nombre' },
        { id: 'direccion', etiqueta: 'Dirección', inicial: 'direccion', ejemplo: 'Calle Mayor 12, Dénia' },
        { id: 'telefono', etiqueta: 'Teléfono o WhatsApp', inicial: 'telefono' },
        { id: 'redes', etiqueta: 'Instagram', inicial: 'instagram', ejemplo: '@minegocio' },
        { id: 'horario', etiqueta: 'Horario', ejemplo: 'L-V 9:00-14:00 y 16:00-20:00', largo: true },
      ],
    }],
  },
  {
    id: 'negocio', modulo: 'base', titulo: 'Cuéntame tu negocio',
    intro: 'Qué hacéis, desde cuándo, a quién os dirigís y por qué os eligen. Como se lo contarías a un cliente nuevo.',
    campos: [{ tipo: 'largo', id: 'historia', voz: true, etiqueta: 'Tu negocio', ejemplo: 'Somos Ana y Laura, abrimos en 2019...' }],
  },
  {
    id: 'servicios', modulo: 'base', titulo: 'Servicios y precios',
    intro: 'Lo más rápido: hazle una foto a tu lista de precios.',
    campos: [
      { tipo: 'archivos', id: 'precios', categoria: 'otros', acepta: 'image/*,application/pdf', etiqueta: 'Lista de precios', alternativa: 'servicios' },
      { tipo: 'largo', id: 'servicios', opcional: true, etiqueta: 'O escríbelos aquí', ejemplo: 'Manicura 20 €\nLifting de pestañas 35 €' },
    ],
  },
  {
    id: 'logo', modulo: 'base', titulo: 'Tu logo',
    intro: 'En la mejor calidad que tengas. Si no tienes, no pasa nada.',
    campos: [{ tipo: 'archivos', id: 'logo', categoria: 'logo', acepta: 'image/*,application/pdf', comprimir: false, etiqueta: 'Logo', noHay: 'No tengo logo' }],
  },
  {
    id: 'fotos', modulo: 'base', titulo: 'Tus fotos',
    intro: 'Elige de la galería del móvil todas las que quieras. Más adelante puedes volver y añadir más.',
    campos: [{
      tipo: 'galeria', id: 'fotos', etiqueta: 'Fotos', enlace: 'enlace_fotos', noHay: 'No tengo fotos, necesito ayuda',
      grupos: [
        { categoria: 'local', etiqueta: 'El local', ayuda: 'Fachada, entrada, interior' },
        { categoria: 'equipo', etiqueta: 'El equipo', ayuda: 'Vosotros trabajando o un retrato' },
        { categoria: 'trabajos', etiqueta: 'Vuestro trabajo', ayuda: 'Resultados, productos, clases' },
      ],
    }],
  },
  {
    id: 'estilo', modulo: 'base', titulo: '¿Cómo queréis que se sienta?',
    intro: 'Elige dos o tres.',
    campos: [{
      tipo: 'opciones', id: 'estilo', multiple: true, decide: true, etiqueta: 'Estilo',
      opciones: ['Cercano', 'Elegante', 'Moderno', 'Natural', 'De lujo', 'Divertido', 'Sencillo', 'Profesional'],
    }],
  },
  {
    id: 'web', modulo: 'web', titulo: '¿Tenéis ya un dominio?',
    intro: 'La dirección de la web, tipo www.minegocio.es. No necesito ninguna contraseña.',
    campos: [
      { tipo: 'opciones', id: 'dominio', etiqueta: 'Dominio', opciones: ['Sí, ya tengo', 'No, ayúdame a elegirlo', 'No lo sé'] },
      { tipo: 'texto', id: 'dominio_cual', opcional: true, etiqueta: '¿Cuál es?', ejemplo: 'www.minegocio.es', si: { id: 'dominio', valor: 'Sí, ya tengo' } },
    ],
  },
  {
    id: 'reservas', modulo: 'reservas', titulo: 'Las reservas',
    intro: 'Lo justo para montarlas. El resto lo ajusto yo.',
    campos: [
      { tipo: 'texto', id: 'profesionales', decide: true, etiqueta: '¿Quién atiende las citas?', ejemplo: 'Ana y Laura' },
      { tipo: 'opciones', id: 'pago', decide: true, etiqueta: '¿Cobrar algo al reservar?', opciones: ['No, se paga allí', 'Una señal', 'Todo por adelantado'] },
    ],
  },
  {
    id: 'centro', modulo: 'app', titulo: 'Clases y bonos',
    intro: 'Una foto del horario y de las tarifas que ya uséis me vale.',
    campos: [
      { tipo: 'archivos', id: 'horario_foto', categoria: 'horario', acepta: 'image/*,application/pdf', etiqueta: 'Horario y tarifas', alternativa: 'clases' },
      { tipo: 'largo', id: 'clases', opcional: true, etiqueta: 'O escríbelo', ejemplo: 'Funcional L-X-V 9:00 y 19:00. Bono 8 sesiones 60 €...' },
    ],
  },
  {
    id: 'final', modulo: 'base', titulo: '¿Algo más?',
    intro: 'Cualquier cosa que quieras que sepa. Si no, envíalo y listo.',
    campos: [{ tipo: 'largo', id: 'algo_mas', opcional: true, voz: true, etiqueta: 'Algo más' }],
  },
]

export function seccionesDe(modulos: Modulo[]): Seccion[] {
  return SECCIONES.filter((s) => modulos.includes(s.modulo))
}

/** Rellena con los datos del CRM los de la ficha que aún no tienen respuesta. */
export function conDatosIniciales(r: Respuestas, datos: DatosIniciales, modulos: Modulo[]): Respuestas {
  const salida = { ...r }
  for (const s of seccionesDe(modulos)) {
    for (const c of s.campos) {
      if (c.tipo !== 'ficha') continue
      for (const d of c.datos) {
        if (d.inicial && salida[d.id] === undefined && datos[d.inicial]) salida[d.id] = datos[d.inicial] as string
      }
    }
  }
  return salida
}

export const visible = (c: Campo, r: Respuestas) => !c.si || r[c.si.id] === c.si.valor

const hayAudio = (archivos: Archivo[], id: string) =>
  archivos.some((a) => a.categoria === 'audio' && a.ruta.includes(`/audio/${id}-`))
const texto = (v: Valor | undefined) => (typeof v === 'string' ? v.trim() : '')

export function respondida(c: Campo, r: Respuestas, archivos: Archivo[]): boolean {
  const v = r[c.id]
  if (v === DECIDE) return true
  switch (c.tipo) {
    case 'ficha':
      return v === true
    case 'archivos':
      return archivos.some((a) => a.categoria === c.categoria) || r[`${c.id}__nohay`] === true
        || (!!c.alternativa && texto(r[c.alternativa]) !== '')
    case 'galeria':
      return c.grupos.some((g) => archivos.some((a) => a.categoria === g.categoria))
        || texto(r[c.enlace]) !== '' || r[`${c.id}__nohay`] === true
    case 'opciones':
      return Array.isArray(v) ? v.length > 0 : texto(v) !== ''
    case 'largo':
      return texto(v) !== '' || (!!c.voz && hayAudio(archivos, c.id))
    default:
      return texto(v) !== ''
  }
}

const obligatorios = (s: Seccion, r: Respuestas) => s.campos.filter((c) => !c.opcional && visible(c, r))

/** Una pantalla está hecha cuando todo lo obligatorio que se ve tiene respuesta. */
export function pantallaHecha(s: Seccion, r: Respuestas, archivos: Archivo[]) {
  return obligatorios(s, r).every((c) => respondida(c, r, archivos))
}

/** Porcentaje de preguntas obligatorias respondidas (o marcadas "Decídelo tú"). */
export function progreso(modulos: Modulo[], r: Respuestas, archivos: Archivo[]): number {
  const campos = seccionesDe(modulos).flatMap((s) => obligatorios(s, r))
  if (!campos.length) return 0
  return Math.round((campos.filter((c) => respondida(c, r, archivos)).length / campos.length) * 100)
}

/** Pantallas que faltan, para la pantalla final y para "seguir donde lo dejaste". */
export function pendientes(modulos: Modulo[], r: Respuestas, archivos: Archivo[]) {
  return seccionesDe(modulos).filter((s) => !pantallaHecha(s, r, archivos))
}

export type LineaResumen = { seccion: string; pregunta: string; respuesta: string }

const n = (k: number) => `${k} archivo${k === 1 ? '' : 's'}`

/** Lista legible de todas las respuestas: es lo que se ve en el CRM. */
export function resumen(modulos: Modulo[], r: Respuestas, archivos: Archivo[]): LineaResumen[] {
  const lineas: LineaResumen[] = []
  const poner = (seccion: string, pregunta: string, respuesta: string) => {
    if (respuesta) lineas.push({ seccion, pregunta, respuesta: respuesta.slice(0, 4000) })
  }
  for (const s of seccionesDe(modulos)) {
    for (const c of s.campos) {
      if (!visible(c, r)) continue
      const v = r[c.id]
      if (v === DECIDE) { poner(s.titulo, c.etiqueta, 'Decídelo tú'); continue }
      switch (c.tipo) {
        case 'ficha':
          for (const d of c.datos) poner(s.titulo, d.etiqueta, texto(r[d.id]))
          break
        case 'archivos': {
          const k = archivos.filter((a) => a.categoria === c.categoria).length
          poner(s.titulo, c.etiqueta, k ? n(k) : r[`${c.id}__nohay`] === true ? (c.noHay ?? 'No tiene') : '')
          break
        }
        case 'galeria': {
          for (const g of c.grupos) {
            const k = archivos.filter((a) => a.categoria === g.categoria).length
            if (k) poner(s.titulo, g.etiqueta, n(k))
          }
          poner(s.titulo, 'Enlace a sus fotos', texto(r[c.enlace]))
          if (r[`${c.id}__nohay`] === true) poner(s.titulo, c.etiqueta, c.noHay)
          break
        }
        case 'opciones':
          poner(s.titulo, c.etiqueta, Array.isArray(v) ? v.join(', ') : texto(v))
          break
        default: {
          let t = texto(v)
          if (c.tipo === 'largo' && c.voz && hayAudio(archivos, c.id)) t = t ? `${t}\n(+ nota de voz)` : 'Nota de voz'
          poner(s.titulo, c.etiqueta, t)
        }
      }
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

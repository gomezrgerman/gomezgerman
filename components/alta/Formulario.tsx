'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, ImagePlus, Link2, Mic, Sparkles, Square, X } from 'lucide-react'
import * as api from '@/lib/alta/api'
import {
  DECIDE, conDatosIniciales, pantallaHecha, pendientes, progreso as calcularProgreso, resumen as calcularResumen,
  rutaArchivo, seccionesDe, visible, type Archivo, type Campo, type Categoria, type Respuestas, type Seccion, type Valor,
} from '@/lib/alta/preguntas'

type Estado = 'cargando' | 'no-existe' | 'listo' | 'error-config'
type Guardado = 'guardado' | 'guardando' | 'pendiente' | 'error'
const INICIO = -1

/** Todo lo que necesitan las pantallas para leer y cambiar respuestas y archivos. */
type Ctx = {
  token: string
  r: Respuestas
  archivos: Archivo[]
  vistas: Record<string, string>
  cambiar: (id: string, v: Valor | undefined) => void
  subir: (categoria: Categoria, ficheros: File[], comprimir: boolean, nombreRuta?: (f: File, i: number) => string) => Promise<number>
  quitar: (a: Archivo) => void
}

export default function Formulario({ token }: { token: string }) {
  const [estado, setEstado] = useState<Estado>('cargando')
  const [form, setForm] = useState<api.Formulario | null>(null)
  const [r, setR] = useState<Respuestas>({})
  const [archivos, setArchivos] = useState<Archivo[]>([])
  const [vistas, setVistas] = useState<Record<string, string>>({})
  const [paso, setPaso] = useState(INICIO)
  const [sentido, setSentido] = useState(1)
  const [guardado, setGuardado] = useState<Guardado>('guardado')
  const [enviado, setEnviado] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [editandoFicha, setEditandoFicha] = useState(false)
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ultimo = useRef<Respuestas>({})
  const archivosRef = useRef<Archivo[]>([])
  const reducido = useReducedMotion()

  useEffect(() => {
    if (!api.configurado()) return setEstado('error-config')
    api.abrir(token)
      .then((f) => {
        if (!f) return setEstado('no-existe')
        const inicial = conDatosIniciales(f.respuestas ?? {}, f.datos_iniciales ?? {}, f.modulos)
        ultimo.current = inicial
        archivosRef.current = f.archivos ?? []
        setForm(f)
        setR(inicial)
        setArchivos(archivosRef.current)
        setEnviado(f.enviado)
        setEstado('listo')
        const imagenes = archivosRef.current.filter((a) => a.tipo?.startsWith('image/')).map((a) => a.ruta)
        api.miniaturas(imagenes).then((m) => setVistas((v) => ({ ...m, ...v }))).catch(() => undefined)
      })
      .catch(() => setEstado('no-existe'))
  }, [token])

  const modulos = useMemo<api.Formulario['modulos']>(() => form?.modulos ?? ['base'], [form])
  const secciones = useMemo(() => seccionesDe(modulos), [modulos])
  const contacto = form?.datos_iniciales?.contacto?.split(' ')[0] ?? null

  const guardarYa = useCallback(async (resp: Respuestas, arch: Archivo[]) => {
    if (!form) return
    setGuardado('guardando')
    try {
      await api.guardar(token, resp, calcularResumen(form.modulos, resp, arch), calcularProgreso(form.modulos, resp, arch))
      setGuardado('guardado')
    } catch {
      setGuardado('error')
    }
  }, [form, token])

  // Guarda 1 s después del último cambio.
  const programar = useCallback((resp: Respuestas, arch: Archivo[]) => {
    setGuardado('pendiente')
    if (temporizador.current) clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => guardarYa(resp, arch), 1000)
  }, [guardarYa])

  const cambiar = useCallback((id: string, v: Valor | undefined) => {
    const sig = { ...ultimo.current }
    if (v === undefined) delete sig[id]
    else sig[id] = v
    ultimo.current = sig
    setR(sig)
    programar(sig, archivosRef.current)
  }, [programar])

  const ponerArchivos = useCallback((a: Archivo[]) => {
    archivosRef.current = a
    setArchivos(a)
    programar(ultimo.current, a)
  }, [programar])

  const subir = useCallback(async (categoria: Categoria, ficheros: File[], comprimir: boolean, nombreRuta?: (f: File, i: number) => string) => {
    let errores = 0
    for (const [i, f] of ficheros.slice(0, 40).entries()) {
      try {
        const blob = comprimir ? await api.reducirFoto(f) : f
        if (blob.size > 25 * 1024 * 1024) throw new Error('grande')
        const nombre = blob !== f ? f.name.replace(/\.[^.]+$/, '') + '.jpg' : f.name
        const ruta = nombreRuta ? nombreRuta(f, i) : rutaArchivo(token, categoria, nombre, `${Date.now().toString(36)}${i}`)
        const tipo = (blob.type || f.type).split(';')[0]
        const id = await api.subir(token, ruta, categoria, blob, f.name || 'Nota de voz')
        if (tipo.startsWith('image/')) {
          const url = URL.createObjectURL(blob)
          setVistas((v) => ({ ...v, [ruta]: url }))
        }
        ponerArchivos([...archivosRef.current, { id, categoria, ruta, nombre: f.name || 'Nota de voz', tipo }])
        if (ultimo.current[`${categoria}__nohay`]) cambiar(`${categoria}__nohay`, undefined)
      } catch {
        errores++
      }
    }
    return errores
  }, [token, ponerArchivos, cambiar])

  const quitar = useCallback((a: Archivo) => {
    ponerArchivos(archivosRef.current.filter((x) => x.id !== a.id))
    api.quitar(token, a.id).catch(() => undefined)
  }, [token, ponerArchivos])

  // Aviso si se cierra con cambios sin guardar.
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => {
      if (guardado === 'pendiente' || guardado === 'guardando') e.preventDefault()
    }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [guardado])

  const irA = useCallback((n: number) => {
    setSentido(n > paso ? 1 : -1)
    setPaso(n)
    setEditandoFicha(false)
    window.scrollTo({ top: 0 })
    if (temporizador.current) {
      clearTimeout(temporizador.current)
      temporizador.current = null
      guardarYa(ultimo.current, archivosRef.current)
    }
  }, [paso, guardarYa])

  const enviarFormulario = async () => {
    setEnviando(true)
    try {
      if (temporizador.current) clearTimeout(temporizador.current)
      await guardarYa(ultimo.current, archivosRef.current)
      await api.enviar(token)
      setEnviado(new Date().toISOString())
      irA(secciones.length)
    } catch {
      setGuardado('error')
    } finally {
      setEnviando(false)
    }
  }

  if (estado === 'cargando') return <Centro><p className="animate-pulse text-cream-dim">Cargando...</p></Centro>
  if (estado === 'error-config') return <Centro><p className="text-cream-dim">El formulario no está disponible ahora mismo. Escríbeme y lo vemos.</p></Centro>
  if (estado === 'no-existe' || !form) {
    return (
      <Centro>
        <h1 className="font-anybody text-4xl font-bold tracking-tight text-cream">Este enlace no funciona</h1>
        <p className="mt-4 text-lg text-cream-dim">Puede que esté mal copiado o que ya no esté activo. Escríbeme y te paso uno nuevo.</p>
      </Centro>
    )
  }

  const ctx: Ctx = { token, r, archivos, vistas, cambiar, subir, quitar }
  const seccion: Seccion | undefined = secciones[paso]
  const hecha = seccion ? pantallaHecha(seccion, r, archivos) : false
  const esFicha = seccion?.campos[0]?.tipo === 'ficha'
  const esFinal = seccion?.id === 'final'
  const faltan = pendientes(modulos, r, archivos).filter((s) => s.id !== 'final')

  // Elegir una sola opción en una pantalla de una pregunta pasa sola a la siguiente.
  const alElegir = (c: Campo, valor: Valor | undefined) => {
    cambiar(c.id, valor)
    const visibles = seccion?.campos.filter((x) => visible(x, { ...ultimo.current }))
    if (valor !== undefined && c.tipo === 'opciones' && !c.multiple && visibles?.length === 1) {
      setTimeout(() => irA(paso + 1), 350)
    }
  }

  const animacion = reducido
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: sentido * 48 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: sentido * -48 },
      }

  return (
    <div className="flex min-h-dvh flex-col bg-bg font-cabinet text-cream">
      {paso >= 0 && paso < secciones.length && (
        <header className="sticky top-0 z-20 bg-bg/90 backdrop-blur">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4 px-5 pt-4 text-sm">
            <span className="tabular-nums text-cream-dim">{paso + 1} <span className="opacity-50">/ {secciones.length}</span></span>
            <EstadoGuardado g={guardado} />
          </div>
          <div className="mx-auto flex max-w-xl gap-1 px-5 pb-3 pt-3" aria-hidden>
            {secciones.map((s, i) => (
              <button key={s.id} type="button" tabIndex={-1} onClick={() => irA(i)}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  i === paso ? 'bg-cream' : (s.id === 'final' ? enviado : pantallaHecha(s, r, archivos)) ? 'bg-green-light' : 'bg-border-subtle'}`} />
            ))}
          </div>
        </header>
      )}

      <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-36">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={paso} {...animacion} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            {paso === INICIO && (
              <Bienvenida negocio={form.negocio} contacto={contacto} enviado={enviado} empezado={Object.keys(form.respuestas ?? {}).length > 0}
                faltan={faltan} secciones={secciones} irA={irA} />
            )}

            {seccion && (
              <section className="pt-6">
                <h1 className="font-anybody text-[2.1rem] font-bold leading-[1.05] tracking-tight sm:text-5xl">{seccion.titulo}</h1>
                <p className="mt-3 text-lg leading-snug text-cream-dim">{seccion.intro}</p>
                <div className="mt-8 space-y-8">
                  {seccion.campos.filter((c) => visible(c, r)).map((c) => (
                    <Pregunta key={c.id} c={c} ctx={ctx} solo={seccion.campos.filter((x) => visible(x, r)).length === 1}
                      editandoFicha={editandoFicha} setEditandoFicha={setEditandoFicha} alElegir={alElegir} />
                  ))}
                </div>
                {esFinal && faltan.length > 0 && (
                  <div className="mt-10">
                    <p className="text-sm text-cream-dim">Te ha quedado sin responder (no pasa nada, lo hablamos):</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {faltan.map((s) => (
                        <button key={s.id} type="button" onClick={() => irA(secciones.indexOf(s))}
                          className="rounded-full border border-border-subtle bg-bg-card px-4 py-2 text-sm text-cream">
                          {s.titulo}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {paso === secciones.length && (
              <Hecho contacto={contacto} irA={() => irA(secciones.findIndex((s) => s.id === 'fotos'))} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {seccion && (
        <footer className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bg via-bg to-bg/0 pt-6" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1rem)' }}>
          <div className="mx-auto flex max-w-xl items-center gap-3 px-5">
            <button type="button" onClick={() => irA(paso - 1)} aria-label="Atrás"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border-subtle text-cream-dim transition-colors active:bg-bg-card">
              <ArrowLeft size={20} />
            </button>
            {esFicha ? (
              <Principal onClick={() => { cambiar('datos_ok', true); irA(paso + 1) }}>
                {editandoFicha ? 'Guardar y seguir' : 'Está todo bien'}
              </Principal>
            ) : esFinal ? (
              enviado
                ? <Principal onClick={() => irA(secciones.length)}>Hecho</Principal>
                : <Principal onClick={enviarFormulario} disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar a Germán'}</Principal>
            ) : hecha ? (
              <Principal onClick={() => irA(paso + 1)}>Siguiente</Principal>
            ) : (
              <button type="button" onClick={() => irA(paso + 1)}
                className="h-14 flex-1 rounded-full border border-border-subtle text-base text-cream-dim transition-colors active:bg-bg-card">
                Saltar por ahora
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  )
}

function Centro({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center bg-bg px-5 font-cabinet">{children}</div>
}

function Principal({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="h-14 min-h-14 flex-1 rounded-full bg-cream text-base font-medium text-bg transition-transform active:scale-[0.98] disabled:opacity-60">
      {children}
    </button>
  )
}

function EstadoGuardado({ g }: { g: Guardado }) {
  const texto = { guardado: 'Guardado', guardando: 'Guardando', pendiente: 'Guardando', error: 'Sin conexión' }[g]
  const color = g === 'error' ? 'bg-[#e08a6d]' : g === 'guardado' ? 'bg-green-light' : 'bg-cream-dim animate-pulse'
  return (
    <span className="flex items-center gap-2 text-cream-dim" aria-live="polite">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />{texto}
    </span>
  )
}

function Bienvenida({ negocio, contacto, enviado, empezado, faltan, secciones, irA }: {
  negocio: string; contacto: string | null; enviado: string | null; empezado: boolean
  faltan: Seccion[]; secciones: Seccion[]; irA: (n: number) => void
}) {
  const seguir = faltan.length ? secciones.indexOf(faltan[0]) : secciones.length - 1
  return (
    <section className="flex min-h-[85dvh] flex-col justify-center pt-10">
      <p className="text-sm uppercase tracking-[0.2em] text-green-light">{negocio}</p>
      <h1 className="mt-4 font-anybody text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">
        {enviado ? 'Ya lo tengo, gracias.' : `Hola${contacto ? `, ${contacto}` : ''}.`}
      </h1>
      {enviado ? (
        <p className="mt-5 text-lg leading-snug text-cream-dim">Si tienes fotos nuevas o quieres cambiar algo, hazlo cuando quieras: lo veo al momento.</p>
      ) : (
        <>
          <p className="mt-5 text-lg leading-snug text-cream-dim">
            Vamos a preparar tu proyecto. Son unos <span className="text-cream">4 minutos</span> y se guarda solo: puedes dejarlo a medias y seguir otro día.
          </p>
          <ul className="mt-8 space-y-3 text-cream">
            {['Fotos del local y de vuestro trabajo', 'Tu logo', 'Tu lista de precios'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green/25 text-green-light"><Check size={15} /></span>{t}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-cream-dim">Tenlo a mano. Lo que no tengas, lo saltas.</p>
        </>
      )}
      <div className="mt-10 flex flex-col gap-3">
        {enviado ? (
          <>
            <Principal onClick={() => irA(secciones.findIndex((s) => s.id === 'fotos'))}>Añadir más fotos</Principal>
            <button type="button" onClick={() => irA(0)} className="h-14 rounded-full border border-border-subtle text-cream-dim">Ver mis respuestas</button>
          </>
        ) : empezado ? (
          <>
            <Principal onClick={() => irA(seguir)}>Seguir donde lo dejé</Principal>
            <button type="button" onClick={() => irA(0)} className="h-14 rounded-full border border-border-subtle text-cream-dim">Empezar desde el principio</button>
          </>
        ) : (
          <Principal onClick={() => irA(0)}>Empezar</Principal>
        )}
      </div>
    </section>
  )
}

function Hecho({ contacto, irA }: { contacto: string | null; irA: () => void }) {
  return (
    <section className="flex min-h-[85dvh] flex-col justify-center pt-10">
      <svg viewBox="0 0 96 96" className="h-24 w-24" aria-hidden>
        <motion.circle cx="48" cy="48" r="44" fill="none" stroke="#4A7C59" strokeWidth="4"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }} />
        <motion.path d="M30 50 L43 62 L67 36" fill="none" stroke="#7DB892" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5, ease: 'easeOut' }} />
      </svg>
      <h1 className="mt-8 font-anybody text-5xl font-bold leading-[0.95] tracking-tight">¡Listo{contacto ? `, ${contacto}` : ''}!</h1>
      <p className="mt-5 text-lg leading-snug text-cream-dim">
        Ya tengo lo que necesito para empezar. Si te acuerdas de algo o tienes más fotos, vuelve a este mismo enlace cuando quieras.
      </p>
      <div className="mt-10">
        <button type="button" onClick={irA} className="h-14 w-full rounded-full border border-border-subtle text-cream-dim">Añadir más fotos</button>
      </div>
    </section>
  )
}

const claseCampo = 'w-full rounded-2xl border border-border-subtle bg-bg-card px-5 py-4 text-lg text-cream placeholder:text-cream-dim/40 transition-colors focus:border-green-light focus:outline-none'

function Pregunta({ c, ctx, solo, editandoFicha, setEditandoFicha, alElegir }: {
  c: Campo; ctx: Ctx; solo: boolean; editandoFicha: boolean; setEditandoFicha: (v: boolean) => void
  alElegir: (c: Campo, v: Valor | undefined) => void
}) {
  const v = ctx.r[c.id]
  if (v === DECIDE) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-green/50 bg-green/15 px-5 py-4">
        <span className="flex items-center gap-3 text-cream"><Sparkles size={18} className="text-green-light" />Perfecto, lo decido yo.</span>
        <button type="button" onClick={() => ctx.cambiar(c.id, undefined)} className="text-sm text-cream-dim underline underline-offset-4">Cambiar</button>
      </div>
    )
  }
  const titulo = !solo && <p className="mb-3 text-lg font-medium text-cream">{c.etiqueta}</p>
  const decide = c.decide && (
    <button type="button" onClick={() => ctx.cambiar(c.id, DECIDE)}
      className="mt-4 flex items-center gap-2 text-sm text-green-light">
      <Sparkles size={15} /> No lo sé, decídelo tú
    </button>
  )

  switch (c.tipo) {
    case 'ficha':
      return <Ficha c={c} ctx={ctx} editando={editandoFicha} setEditando={setEditandoFicha} />
    case 'texto':
      return (
        <div>
          {titulo}
          <input aria-label={c.etiqueta} className={claseCampo} placeholder={c.ejemplo} maxLength={500} autoComplete="off"
            value={typeof v === 'string' ? v : ''} onChange={(e) => ctx.cambiar(c.id, e.target.value)} />
          {decide}
        </div>
      )
    case 'largo':
      return (
        <div>
          {titulo}
          {c.voz && <NotaVoz campoId={c.id} ctx={ctx} />}
          <textarea aria-label={c.etiqueta} rows={c.voz ? 4 : 5} className={`${claseCampo} resize-none ${c.voz ? 'mt-3' : ''}`}
            placeholder={c.voz ? `O escríbelo: ${c.ejemplo ?? ''}`.trim() : c.ejemplo} maxLength={4000}
            value={typeof v === 'string' ? v : ''} onChange={(e) => ctx.cambiar(c.id, e.target.value)} />
          {decide}
        </div>
      )
    case 'opciones': {
      const elegidas = Array.isArray(v) ? v : typeof v === 'string' ? [v] : []
      return (
        <div>
          {titulo}
          <div className={c.multiple ? 'flex flex-wrap gap-2.5' : 'flex flex-col gap-2.5'}>
            {c.opciones.map((o) => {
              const activa = elegidas.includes(o)
              return (
                <motion.button key={o} type="button" aria-pressed={activa} whileTap={{ scale: 0.96 }}
                  onClick={() => (c.multiple
                    ? ctx.cambiar(c.id, activa ? elegidas.filter((x) => x !== o) : [...elegidas, o])
                    : alElegir(c, activa ? undefined : o))}
                  className={`flex items-center justify-between gap-3 rounded-2xl border text-left transition-colors ${
                    c.multiple ? 'px-5 py-3 text-base' : 'px-5 py-4 text-lg'} ${
                    activa ? 'border-green-light bg-green/25 text-cream' : 'border-border-subtle bg-bg-card text-cream-dim'}`}>
                  {o}
                  {activa && !c.multiple && <Check size={18} className="text-green-light" />}
                </motion.button>
              )
            })}
          </div>
          {decide}
        </div>
      )
    }
    case 'archivos':
      return (
        <div>
          {titulo}
          <Subida categoria={c.categoria} acepta={c.acepta} comprimir={c.comprimir !== false} ctx={ctx} grande />
          {c.noHay && <NoTengo id={`${c.id}__nohay`} texto={c.noHay} ctx={ctx} oculto={ctx.archivos.some((a) => a.categoria === c.categoria)} />}
        </div>
      )
    case 'galeria':
      return <Galeria c={c} ctx={ctx} />
  }
}

function Ficha({ c, ctx, editando, setEditando }: {
  c: Extract<Campo, { tipo: 'ficha' }>; ctx: Ctx; editando: boolean; setEditando: (v: boolean) => void
}) {
  const valor = (id: string) => (typeof ctx.r[id] === 'string' ? (ctx.r[id] as string) : '')
  if (editando) {
    return (
      <div className="space-y-4">
        {c.datos.map((d) => (
          <label key={d.id} className="block">
            <span className="mb-1.5 block text-sm text-cream-dim">{d.etiqueta}</span>
            {d.largo
              ? <textarea rows={2} className={`${claseCampo} resize-none`} placeholder={d.ejemplo} maxLength={500}
                  value={valor(d.id)} onChange={(e) => ctx.cambiar(d.id, e.target.value)} />
              : <input className={claseCampo} placeholder={d.ejemplo} maxLength={300} autoComplete="off"
                  value={valor(d.id)} onChange={(e) => ctx.cambiar(d.id, e.target.value)} />}
          </label>
        ))}
      </div>
    )
  }
  return (
    <div>
      <dl className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
        {c.datos.map((d) => (
          <div key={d.id} className="px-5 py-3.5">
            <dt className="text-xs uppercase tracking-wider text-cream-dim">{d.etiqueta}</dt>
            <dd className={`mt-0.5 whitespace-pre-line text-lg ${valor(d.id) ? 'text-cream' : 'italic text-cream-dim/60'}`}>
              {valor(d.id) || 'Falta, añádelo'}
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={() => setEditando(true)} className="mt-4 text-base text-green-light underline underline-offset-4">
        Corregir o añadir algo
      </button>
    </div>
  )
}

function NoTengo({ id, texto, ctx, oculto }: { id: string; texto: string; ctx: Ctx; oculto: boolean }) {
  if (oculto) return null
  const marcado = ctx.r[id] === true
  return (
    <button type="button" onClick={() => ctx.cambiar(id, marcado ? undefined : true)}
      className={`mt-3 flex w-full items-center gap-3 rounded-2xl border px-5 py-3.5 text-left text-base transition-colors ${
        marcado ? 'border-green-light bg-green/20 text-cream' : 'border-transparent text-cream-dim'}`}>
      <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${marcado ? 'border-green-light bg-green-light text-bg' : 'border-cream-dim/50'}`}>
        {marcado && <Check size={14} strokeWidth={3} />}
      </span>
      {texto}
    </button>
  )
}

function Miniaturas({ lista, ctx }: { lista: Archivo[]; ctx: Ctx }) {
  if (!lista.length) return null
  return (
    <ul className="mt-3 grid grid-cols-4 gap-2">
      <AnimatePresence initial={false}>
        {lista.map((a) => (
          <motion.li key={a.id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
            className="relative aspect-square overflow-hidden rounded-xl bg-border-subtle">
            {ctx.vistas[a.ruta]
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={ctx.vistas[a.ruta]} alt={a.nombre ?? ''} className="h-full w-full object-cover" />
              : <span className="flex h-full items-center justify-center break-all p-1.5 text-center text-[10px] text-cream-dim">{a.nombre ?? 'Archivo'}</span>}
            <button type="button" onClick={() => ctx.quitar(a)} aria-label={`Quitar ${a.nombre ?? 'archivo'}`}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-bg/80 text-cream">
              <X size={13} />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

function Subida({ categoria, acepta, comprimir, ctx, grande, etiqueta, ayuda }: {
  categoria: Categoria; acepta: string; comprimir: boolean; ctx: Ctx; grande?: boolean; etiqueta?: string; ayuda?: string
}) {
  const [subiendo, setSubiendo] = useState(0)
  const [fallo, setFallo] = useState<string | null>(null)
  const lista = ctx.archivos.filter((a) => a.categoria === categoria)

  const elegir = async (ficheros: FileList | null) => {
    if (!ficheros?.length) return
    setFallo(null)
    setSubiendo(ficheros.length)
    const errores = await ctx.subir(categoria, Array.from(ficheros), comprimir)
    setSubiendo(0)
    if (errores) setFallo(`${errores === 1 ? 'Una no se ha' : `${errores} no se han`} podido subir. Prueba otra vez o mándamelas por WhatsApp.`)
  }

  const entrada = (
    <input type="file" multiple accept={acepta} className="sr-only" disabled={subiendo > 0}
      onChange={(e) => { elegir(e.target.files); e.target.value = '' }} />
  )

  if (!grande) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-medium text-cream">{etiqueta}</p>
            <p className="text-sm text-cream-dim">{ayuda}</p>
          </div>
          <label className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-cream px-4 text-sm font-medium text-bg">
            {entrada}
            {subiendo ? 'Subiendo...' : <><ImagePlus size={16} />{lista.length ? 'Más' : 'Añadir'}</>}
          </label>
        </div>
        <Miniaturas lista={lista} ctx={ctx} />
        {fallo && <p className="mt-2 text-sm text-[#e08a6d]">{fallo}</p>}
      </div>
    )
  }

  return (
    <div>
      <label className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-5 text-center transition-colors ${
        lista.length ? 'border-border-subtle py-5' : 'border-cream-dim/30 py-12'} bg-bg-card active:border-green-light`}>
        {entrada}
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green/25 text-green-light"><ImagePlus size={22} /></span>
        <span className="text-lg text-cream">{subiendo ? `Subiendo ${subiendo}...` : lista.length ? 'Añadir más' : 'Hacer foto o elegir de la galería'}</span>
      </label>
      <Miniaturas lista={lista} ctx={ctx} />
      {fallo && <p className="mt-2 text-sm text-[#e08a6d]">{fallo}</p>}
    </div>
  )
}

function Galeria({ c, ctx }: { c: Extract<Campo, { tipo: 'galeria' }>; ctx: Ctx }) {
  const enlace = typeof ctx.r[c.enlace] === 'string' ? (ctx.r[c.enlace] as string) : ''
  const [verEnlace, setVerEnlace] = useState(Boolean(enlace))
  const hay = c.grupos.some((g) => ctx.archivos.some((a) => a.categoria === g.categoria))
  return (
    <div className="space-y-3">
      {c.grupos.map((g) => (
        <Subida key={g.categoria} categoria={g.categoria} acepta="image/*" comprimir ctx={ctx} etiqueta={g.etiqueta} ayuda={g.ayuda} />
      ))}
      {verEnlace ? (
        <input aria-label="Enlace a tus fotos" className={claseCampo} placeholder="Pega aquí el enlace de Drive, WeTransfer..." maxLength={500}
          value={enlace} onChange={(e) => ctx.cambiar(c.enlace, e.target.value)} />
      ) : (
        <button type="button" onClick={() => setVerEnlace(true)} className="flex items-center gap-2 px-1 pt-2 text-base text-green-light">
          <Link2 size={17} /> Las tengo en Drive o WeTransfer
        </button>
      )}
      <NoTengo id={`${c.id}__nohay`} texto={c.noHay} ctx={ctx} oculto={hay} />
    </div>
  )
}

function NotaVoz({ campoId, ctx }: { campoId: string; ctx: Ctx }) {
  const [grabando, setGrabando] = useState(false)
  const [segundos, setSegundos] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const [puede, setPuede] = useState(false)
  const grabadora = useRef<MediaRecorder | null>(null)
  const notas = ctx.archivos.filter((a) => a.categoria === 'audio' && a.ruta.includes(`/audio/${campoId}-`))

  useEffect(() => setPuede(typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia), [])
  useEffect(() => {
    if (!grabando) return
    const t = setInterval(() => setSegundos((s) => {
      if (s >= 299) grabadora.current?.stop()
      return s + 1
    }), 1000)
    return () => clearInterval(t)
  }, [grabando])

  if (!puede) return null

  const empezar = async () => {
    setAviso(null)
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(flujo)
      const trozos: Blob[] = []
      rec.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data) }
      rec.onstop = async () => {
        flujo.getTracks().forEach((t) => t.stop())
        setGrabando(false)
        const tipo = (rec.mimeType || 'audio/webm').split(';')[0]
        if (!trozos.length) return
        const ext = tipo.includes('mp4') ? 'm4a' : tipo.includes('ogg') ? 'ogg' : 'webm'
        const fichero = new File(trozos, `nota-de-voz.${ext}`, { type: tipo })
        setAviso('Subiendo la nota...')
        const errores = await ctx.subir('audio', [fichero], false, () => `${ctx.token}/audio/${campoId}-${Date.now().toString(36)}.${ext}`)
        setAviso(errores ? 'No se ha podido subir la nota. Prueba otra vez o mándamela por WhatsApp.' : null)
      }
      grabadora.current = rec
      setSegundos(0)
      rec.start()
      setGrabando(true)
    } catch {
      setAviso('No se ha podido usar el micrófono. Revisa el permiso del navegador.')
    }
  }

  const tiempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
  return (
    <div>
      <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => (grabando ? grabadora.current?.stop() : empezar())}
        className={`flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-colors ${
          grabando ? 'border-[#e08a6d] bg-[#e08a6d]/10' : 'border-green/60 bg-green/15'}`}>
        <span className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${grabando ? 'bg-[#e08a6d] text-bg' : 'bg-green-light text-bg'}`}>
          {grabando && <span className="absolute inset-0 animate-ping rounded-full bg-[#e08a6d] opacity-40" />}
          {grabando ? <Square size={18} fill="currentColor" /> : <Mic size={22} />}
        </span>
        <span>
          <span className="block text-lg text-cream">{grabando ? `Grabando ${tiempo}` : notas.length ? 'Grabar otra nota de voz' : 'Cuéntamelo en una nota de voz'}</span>
          <span className="block text-sm text-cream-dim">{grabando ? 'Pulsa para terminar y enviarla' : 'Como en WhatsApp. Máximo 5 minutos.'}</span>
        </span>
      </motion.button>
      {notas.length > 0 && (
        <p className="mt-2 flex items-center gap-2 text-sm text-green-light">
          <Check size={15} /> {notas.length === 1 ? 'Nota de voz recibida' : `${notas.length} notas de voz recibidas`}
        </p>
      )}
      {aviso && <p className="mt-2 text-sm text-cream-dim">{aviso}</p>}
    </div>
  )
}

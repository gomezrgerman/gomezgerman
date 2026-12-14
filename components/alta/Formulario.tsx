'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from '@/lib/alta/api'
import {
  DECIDE, columnasDe, conDatosIniciales, pendientes, progreso as calcularProgreso, resumen as calcularResumen,
  rutaArchivo, seccionesDe, type Archivo, type Campo, type Categoria, type Fila, type Respuestas, type Valor,
} from '@/lib/alta/preguntas'

type Estado = 'cargando' | 'no-existe' | 'listo' | 'error-config'
type Guardado = 'guardado' | 'guardando' | 'pendiente' | 'error'

export default function Formulario({ token }: { token: string }) {
  const [estado, setEstado] = useState<Estado>('cargando')
  const [form, setForm] = useState<api.Formulario | null>(null)
  const [r, setR] = useState<Respuestas>({})
  const [archivos, setArchivos] = useState<Archivo[]>([])
  const [paso, setPaso] = useState(0)
  const [guardado, setGuardado] = useState<Guardado>('guardado')
  const [enviado, setEnviado] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ultimo = useRef<Respuestas>({})

  useEffect(() => {
    if (!api.configurado()) {
      setEstado('error-config')
      return
    }
    api.abrir(token)
      .then((f) => {
        if (!f) return setEstado('no-existe')
        setForm(f)
        const inicial = conDatosIniciales(f.respuestas ?? {}, f.datos_iniciales ?? {}, f.modulos)
        setR(inicial)
        ultimo.current = inicial
        setArchivos(f.archivos ?? [])
        setEnviado(f.enviado)
        setEstado('listo')
      })
      .catch(() => setEstado('no-existe'))
  }, [token])

  const modulos = useMemo<api.Formulario['modulos']>(() => form?.modulos ?? ['base'], [form])
  const secciones = useMemo(() => seccionesDe(modulos), [modulos])
  const avance = calcularProgreso(modulos, r, archivos)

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

  // Guarda solo 1,2 s después del último cambio.
  const programar = useCallback((resp: Respuestas, arch: Archivo[]) => {
    setGuardado('pendiente')
    if (temporizador.current) clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => guardarYa(resp, arch), 1200)
  }, [guardarYa])

  const cambiar = (id: string, v: Valor | undefined) => {
    setR((prev) => {
      const sig = { ...prev }
      if (v === undefined) delete sig[id]
      else sig[id] = v
      ultimo.current = sig
      programar(sig, archivos)
      return sig
    })
  }

  const cambiarArchivos = (arch: Archivo[]) => {
    setArchivos(arch)
    programar(ultimo.current, arch)
  }

  // Aviso si se cierra con cambios sin guardar.
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => {
      if (guardado === 'pendiente' || guardado === 'guardando') e.preventDefault()
    }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [guardado])

  const irA = (n: number) => {
    setPaso(n)
    window.scrollTo({ top: 0 })
    if (guardado === 'pendiente') {
      if (temporizador.current) clearTimeout(temporizador.current)
      guardarYa(ultimo.current, archivos)
    }
  }

  const enviarFormulario = async () => {
    setEnviando(true)
    try {
      if (temporizador.current) clearTimeout(temporizador.current)
      await guardarYa(ultimo.current, archivos)
      await api.enviar(token)
      setEnviado(new Date().toISOString())
      window.scrollTo({ top: 0 })
    } catch {
      setGuardado('error')
    } finally {
      setEnviando(false)
    }
  }

  if (estado === 'cargando') return <Marco><p className="text-cream-dim">Cargando tu formulario...</p></Marco>
  if (estado === 'error-config') return <Marco><p className="text-cream-dim">El formulario no está disponible ahora mismo. Escríbeme y lo vemos.</p></Marco>
  if (estado === 'no-existe' || !form) {
    return (
      <Marco>
        <h1 className="font-anybody text-3xl font-bold tracking-tight text-cream">Este enlace no funciona</h1>
        <p className="mt-4 text-cream-dim">Puede que esté mal copiado o que ya no esté activo. Escríbeme y te paso uno nuevo.</p>
      </Marco>
    )
  }

  const final = paso >= secciones.length
  const seccion = secciones[paso]

  return (
    <div className="min-h-dvh bg-bg pb-28 font-cabinet text-cream">
      <header className="sticky top-0 z-20 border-b border-border-subtle bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-5 py-3 text-sm">
          <span className="truncate text-cream-dim">{form.negocio}</span>
          <span className={guardado === 'error' ? 'text-[#e08a6d]' : 'text-cream-dim'}>
            {guardado === 'guardado' && 'Guardado'}
            {guardado === 'guardando' && 'Guardando...'}
            {guardado === 'pendiente' && 'Sin guardar'}
            {guardado === 'error' && 'No se ha podido guardar. Revisa la conexión.'}
          </span>
        </div>
        <div className="h-1 bg-border-subtle" role="progressbar" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-green-light transition-all duration-500" style={{ width: `${avance}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-8">
        {paso === 0 && !enviado && (
          <div className="mb-10">
            <h1 className="font-anybody text-4xl font-bold leading-none tracking-tight">Vamos a preparar tu proyecto</h1>
            <p className="mt-4 text-cream-dim">
              Son unos 10 minutos. Se guarda solo: puedes dejarlo a medias y seguir otro día con este mismo enlace.
              Si alguna pregunta no la tienes clara, pulsa &quot;Decídelo tú&quot; y lo resuelvo yo.
            </p>
          </div>
        )}
        {enviado && paso === 0 && (
          <div className="mb-10 rounded-lg border border-green/40 bg-green/10 p-5">
            <p className="font-medium text-cream">Ya me lo has enviado. Gracias.</p>
            <p className="mt-1 text-sm text-cream-dim">Puedes seguir añadiendo fotos o cambiando respuestas cuando quieras: lo veo al momento.</p>
          </div>
        )}

        <nav className="mb-8 flex gap-1.5 overflow-x-auto pb-1" aria-label="Secciones">
          {secciones.map((s, i) => (
            <button key={s.id} type="button" onClick={() => irA(i)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs ${i === paso ? 'border-green-light text-cream' : 'border-border-subtle text-cream-dim'}`}>
              {i + 1}. {s.titulo}
            </button>
          ))}
          <button type="button" onClick={() => irA(secciones.length)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs ${final ? 'border-green-light text-cream' : 'border-border-subtle text-cream-dim'}`}>
            Enviar
          </button>
        </nav>

        {!final && seccion && (
          <section>
            <h2 className="font-anybody text-3xl font-bold tracking-tight">{seccion.titulo}</h2>
            <p className="mt-2 text-cream-dim">{seccion.intro}</p>
            <div className="mt-8 space-y-9">
              {seccion.campos.map((c) => (
                <Pregunta key={c.id} campo={c} r={r} modulos={modulos} archivos={archivos} token={token}
                  cambiar={cambiar} cambiarArchivos={cambiarArchivos} />
              ))}
            </div>
          </section>
        )}

        {final && (
          <Final modulos={modulos} r={r} archivos={archivos} avance={avance} enviado={enviado} enviando={enviando}
            irA={irA} enviar={enviarFormulario} secciones={secciones} />
        )}
      </main>

      {!final && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border-subtle bg-bg/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="mx-auto flex max-w-2xl gap-3 px-5 py-3">
            {paso > 0 && (
              <button type="button" onClick={() => irA(paso - 1)} className="rounded-lg border border-border-subtle px-5 py-3 text-cream-dim">
                Atrás
              </button>
            )}
            <button type="button" onClick={() => irA(paso + 1)} className="flex-1 rounded-lg bg-green px-5 py-3 font-medium text-cream">
              {paso === secciones.length - 1 ? 'Revisar y enviar' : 'Siguiente'}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}

function Marco({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-5 font-cabinet">{children}</div>
}

type PropsPregunta = {
  campo: Campo
  r: Respuestas
  modulos: api.Formulario['modulos']
  archivos: Archivo[]
  token: string
  cambiar: (id: string, v: Valor | undefined) => void
  cambiarArchivos: (a: Archivo[]) => void
}

const claseCampo = 'w-full rounded-lg border border-border-subtle bg-bg-card px-4 py-3 text-base text-cream placeholder:text-cream-dim/50 focus:border-green-light focus:outline-none'

function Pregunta({ campo: c, r, modulos, archivos, token, cambiar, cambiarArchivos }: PropsPregunta) {
  const v = r[c.id]
  const decidido = v === DECIDE
  return (
    <div>
      <label htmlFor={`c-${c.id}`} className="block text-lg font-medium leading-snug text-cream">
        {c.etiqueta}
        {c.opcional && <span className="ml-2 text-sm font-normal text-cream-dim">(opcional)</span>}
      </label>
      {c.ayuda && <p className="mt-1 text-sm text-cream-dim">{c.ayuda}</p>}

      <div className="mt-3">
        {decidido ? (
          <p className="rounded-lg border border-green/40 bg-green/10 px-4 py-3 text-cream">Lo decides tú, Germán.</p>
        ) : (
          <>
            {(c.tipo === 'texto' || c.tipo === 'tel' || c.tipo === 'email') && (
              <input id={`c-${c.id}`} type={c.tipo === 'texto' ? 'text' : c.tipo} className={claseCampo}
                placeholder={c.ejemplo} value={typeof v === 'string' ? v : ''} maxLength={500}
                autoComplete="off" onChange={(e) => cambiar(c.id, e.target.value)} />
            )}
            {c.tipo === 'largo' && (
              <>
                <textarea id={`c-${c.id}`} rows={4} className={claseCampo} placeholder={c.ejemplo}
                  value={typeof v === 'string' ? v : ''} maxLength={4000} onChange={(e) => cambiar(c.id, e.target.value)} />
                {c.voz && <NotaVoz campoId={c.id} token={token} archivos={archivos} cambiarArchivos={cambiarArchivos} />}
              </>
            )}
            {c.tipo === 'opciones' && (
              <div className="flex flex-wrap gap-2">
                {c.opciones.map((o) => {
                  const elegidas = Array.isArray(v) ? (v as string[]) : typeof v === 'string' ? [v] : []
                  const activa = elegidas.includes(o)
                  return (
                    <button key={o} type="button" aria-pressed={activa}
                      onClick={() => {
                        if (c.multiple) cambiar(c.id, activa ? elegidas.filter((x) => x !== o) : [...elegidas, o])
                        else cambiar(c.id, activa ? undefined : o)
                      }}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${activa ? 'border-green-light bg-green text-cream' : 'border-border-subtle bg-bg-card text-cream-dim'}`}>
                      {o}
                    </button>
                  )
                })}
              </div>
            )}
            {c.tipo === 'lista' && <Lista campo={c} v={v} modulos={modulos} cambiar={cambiar} />}
            {c.tipo === 'archivos' && (
              <Subida campoId={c.id} categoria={c.categoria} acepta={c.acepta} comprimir={c.comprimir !== false}
                noHay={c.noHay} marcadoNoHay={r[`${c.id}__nohay`] === true} token={token} archivos={archivos}
                cambiarArchivos={cambiarArchivos} cambiar={cambiar} />
            )}
          </>
        )}
      </div>

      {c.decide && (
        <button type="button" onClick={() => cambiar(c.id, decidido ? undefined : DECIDE)}
          className="mt-2 text-sm text-green-light underline underline-offset-4">
          {decidido ? 'Mejor lo respondo yo' : 'No lo sé, decídelo tú'}
        </button>
      )}
    </div>
  )
}

function Lista({ campo, v, modulos, cambiar }: {
  campo: Extract<Campo, { tipo: 'lista' }>; v: Valor | undefined; modulos: api.Formulario['modulos']; cambiar: PropsPregunta['cambiar']
}) {
  const cols = columnasDe(campo, modulos)
  const filas: Fila[] = Array.isArray(v) && (v.length === 0 || typeof v[0] === 'object') ? (v as Fila[]) : []
  const mostrar = filas.length ? filas : [{}]
  const poner = (i: number, col: string, valor: string) => {
    const sig = mostrar.map((f, j) => (j === i ? { ...f, [col]: valor } : f))
    cambiar(campo.id, sig)
  }
  return (
    <div className="space-y-3">
      {mostrar.map((f, i) => (
        <div key={i} className="flex gap-2">
          {cols.map((col, k) => (
            <input key={col.id} aria-label={col.etiqueta} placeholder={col.ejemplo} maxLength={200}
              className={`${claseCampo} ${k === 0 ? 'flex-[2]' : 'flex-1'} min-w-0`}
              value={f[col.id] ?? ''} onChange={(e) => poner(i, col.id, e.target.value)} />
          ))}
          {mostrar.length > 1 && (
            <button type="button" aria-label="Quitar fila" onClick={() => cambiar(campo.id, mostrar.filter((_, j) => j !== i))}
              className="px-2 text-cream-dim">x</button>
          )}
        </div>
      ))}
      {mostrar.length < 60 && (
        <button type="button" onClick={() => cambiar(campo.id, [...mostrar, {}])}
          className="text-sm text-green-light underline underline-offset-4">Añadir otro</button>
      )}
    </div>
  )
}

type PropsSubida = {
  campoId: string; categoria: Categoria; acepta: string; comprimir: boolean; noHay?: string; marcadoNoHay: boolean
  token: string; archivos: Archivo[]; cambiarArchivos: (a: Archivo[]) => void; cambiar: PropsPregunta['cambiar']
}

function Subida({ campoId, categoria, acepta, comprimir, noHay, marcadoNoHay, token, archivos, cambiarArchivos, cambiar }: PropsSubida) {
  const [subiendo, setSubiendo] = useState<{ hechos: number; total: number } | null>(null)
  const [fallo, setFallo] = useState<string | null>(null)
  const [vistas, setVistas] = useState<Record<string, string>>({})
  const lista = archivos.filter((a) => a.categoria === categoria)
  const listaRef = useRef(archivos)
  listaRef.current = archivos

  // Miniaturas de lo que ya estaba subido de otras visitas.
  const pedidas = useRef(false)
  useEffect(() => {
    if (pedidas.current) return
    const rutas = lista.filter((a) => a.tipo?.startsWith('image/') && !vistas[a.ruta]).map((a) => a.ruta)
    if (!rutas.length) return
    pedidas.current = true
    api.miniaturas(rutas).then((m) => setVistas((v) => ({ ...m, ...v }))).catch(() => undefined)
  }, [lista, vistas])

  const elegir = async (ficheros: FileList | null) => {
    if (!ficheros?.length) return
    setFallo(null)
    const todos = Array.from(ficheros).slice(0, 40)
    setSubiendo({ hechos: 0, total: todos.length })
    let acumulado = listaRef.current
    let errores = 0
    for (const [i, f] of todos.entries()) {
      try {
        const blob = comprimir ? await api.reducirFoto(f) : f
        if (blob.size > 25 * 1024 * 1024) throw new Error('grande')
        const nombre = blob !== f ? f.name.replace(/\.[^.]+$/, '') + '.jpg' : f.name
        const ruta = rutaArchivo(token, categoria, nombre, `${Date.now().toString(36)}${i}`)
        const id = await api.subir(token, ruta, categoria, blob, f.name)
        const nuevo: Archivo = { id, categoria, ruta, nombre: f.name, tipo: blob.type || f.type }
        if (nuevo.tipo?.startsWith('image/')) {
          const url = URL.createObjectURL(blob)
          setVistas((v) => ({ ...v, [ruta]: url }))
        }
        acumulado = [...acumulado, nuevo]
        cambiarArchivos(acumulado)
      } catch {
        errores++
      }
      setSubiendo({ hechos: i + 1, total: todos.length })
    }
    setSubiendo(null)
    if (errores) setFallo(`${errores} archivo${errores === 1 ? '' : 's'} no se ${errores === 1 ? 'ha' : 'han'} podido subir. Prueba otra vez o mándamelos por WhatsApp.`)
    if (marcadoNoHay) cambiar(`${campoId}__nohay`, undefined)
  }

  const borrar = async (a: Archivo) => {
    cambiarArchivos(listaRef.current.filter((x) => x.id !== a.id))
    await api.quitar(token, a.id).catch(() => undefined)
  }

  return (
    <div>
      {lista.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {lista.map((a) => (
            <li key={a.id} className="relative aspect-square overflow-hidden rounded-lg border border-border-subtle bg-bg-card">
              {vistas[a.ruta] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={vistas[a.ruta]} alt={a.nombre ?? ''} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center break-all p-2 text-center text-xs text-cream-dim">{a.nombre ?? 'Archivo'}</span>
              )}
              <button type="button" onClick={() => borrar(a)} aria-label={`Quitar ${a.nombre ?? 'archivo'}`}
                className="absolute right-1 top-1 rounded-full bg-bg/80 px-2 py-0.5 text-xs text-cream">Quitar</button>
            </li>
          ))}
        </ul>
      )}
      {!marcadoNoHay && (
        <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-cream-dim/40 bg-bg-card px-4 py-6 text-center text-cream-dim">
          <input type="file" multiple accept={acepta} className="sr-only" disabled={!!subiendo}
            onChange={(e) => { elegir(e.target.files); e.target.value = '' }} />
          {subiendo ? `Subiendo ${subiendo.hechos} de ${subiendo.total}...` : lista.length ? 'Añadir más' : 'Elegir de la galería o de archivos'}
        </label>
      )}
      {fallo && <p className="mt-2 text-sm text-[#e08a6d]">{fallo}</p>}
      {noHay && lista.length === 0 && (
        <label className="mt-3 flex items-center gap-2 text-sm text-cream-dim">
          <input type="checkbox" checked={marcadoNoHay} className="h-4 w-4 accent-[#4A7C59]"
            onChange={(e) => cambiar(`${campoId}__nohay`, e.target.checked ? true : undefined)} />
          {noHay}
        </label>
      )}
    </div>
  )
}

function NotaVoz({ campoId, token, archivos, cambiarArchivos }: {
  campoId: string; token: string; archivos: Archivo[]; cambiarArchivos: (a: Archivo[]) => void
}) {
  const [grabando, setGrabando] = useState(false)
  const [segundos, setSegundos] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const grabadora = useRef<MediaRecorder | null>(null)
  const listaRef = useRef(archivos)
  listaRef.current = archivos
  const notas = archivos.filter((a) => a.categoria === 'audio' && a.ruta.includes(`/audio/${campoId}-`))

  useEffect(() => {
    if (!grabando) return
    const t = setInterval(() => setSegundos((s) => {
      if (s >= 299) grabadora.current?.stop()
      return s + 1
    }), 1000)
    return () => clearInterval(t)
  }, [grabando])

  if (typeof window !== 'undefined' && typeof MediaRecorder === 'undefined') return null

  const empezar = async () => {
    setAviso(null)
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(flujo)
      const trozos: Blob[] = []
      rec.ondataavailable = (e) => e.data.size && trozos.push(e.data)
      rec.onstop = async () => {
        flujo.getTracks().forEach((t) => t.stop())
        setGrabando(false)
        const tipo = (rec.mimeType || 'audio/webm').split(';')[0]
        const blob = new Blob(trozos, { type: tipo })
        if (!blob.size) return
        const ext = tipo.includes('mp4') ? 'm4a' : tipo.includes('ogg') ? 'ogg' : 'webm'
        const ruta = `${token}/audio/${campoId}-${Date.now().toString(36)}.${ext}`
        try {
          setAviso('Subiendo la nota...')
          const id = await api.subir(token, ruta, 'audio', blob, `nota-${campoId}.${ext}`)
          cambiarArchivos([...listaRef.current, { id, categoria: 'audio', ruta, nombre: `Nota de voz`, tipo }])
          setAviso(null)
        } catch {
          setAviso('No se ha podido subir la nota. Prueba otra vez o mándamela por WhatsApp.')
        }
      }
      grabadora.current = rec
      setSegundos(0)
      rec.start()
      setGrabando(true)
    } catch {
      setAviso('No se ha podido usar el micrófono. Revisa el permiso del navegador.')
    }
  }

  return (
    <div className="mt-3">
      <button type="button" onClick={() => (grabando ? grabadora.current?.stop() : empezar())}
        className={`rounded-full border px-4 py-2 text-sm ${grabando ? 'border-[#e08a6d] text-[#e08a6d]' : 'border-border-subtle text-cream-dim'}`}>
        {grabando ? `Parar y enviar (${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')})` : 'Prefiero grabar una nota de voz'}
      </button>
      {notas.length > 0 && <p className="mt-2 text-sm text-green-light">{notas.length === 1 ? 'Nota de voz recibida' : `${notas.length} notas de voz recibidas`}</p>}
      {aviso && <p className="mt-2 text-sm text-cream-dim">{aviso}</p>}
    </div>
  )
}

function Final({ modulos, r, archivos, avance, enviado, enviando, irA, enviar, secciones }: {
  modulos: api.Formulario['modulos']; r: Respuestas; archivos: Archivo[]; avance: number; enviado: string | null
  enviando: boolean; irA: (n: number) => void; enviar: () => void; secciones: ReturnType<typeof seccionesDe>
}) {
  const faltan = pendientes(modulos, r, archivos)
  return (
    <section>
      <h2 className="font-anybody text-3xl font-bold tracking-tight">{enviado ? 'Recibido' : 'Revisar y enviar'}</h2>
      <p className="mt-2 text-cream-dim">
        {enviado
          ? 'Ya lo tengo todo para empezar. Si te acuerdas de algo más o tienes fotos nuevas, vuelve a este mismo enlace.'
          : `Llevas el ${avance} %. No hace falta que esté todo: lo que falte lo hablamos.`}
      </p>
      {faltan.length > 0 && (
        <div className="mt-6 space-y-3">
          <p className="text-sm uppercase tracking-wide text-cream-dim">Te queda por responder</p>
          {faltan.map(({ seccion, faltan: campos }) => (
            <button key={seccion.id} type="button" onClick={() => irA(secciones.findIndex((s) => s.id === seccion.id))}
              className="block w-full rounded-lg border border-border-subtle bg-bg-card px-4 py-3 text-left">
              <span className="font-medium text-cream">{seccion.titulo}</span>
              <span className="mt-1 block text-sm text-cream-dim">{campos.map((c) => c.etiqueta).join(' · ')}</span>
            </button>
          ))}
        </div>
      )}
      {!enviado && (
        <button type="button" onClick={enviar} disabled={enviando}
          className="mt-8 w-full rounded-lg bg-green px-5 py-4 text-lg font-medium text-cream disabled:opacity-60">
          {enviando ? 'Enviando...' : 'Enviar a Germán'}
        </button>
      )}
      {enviado && (
        <button type="button" onClick={() => irA(0)} className="mt-8 w-full rounded-lg border border-border-subtle px-5 py-4 text-cream-dim">
          Volver al formulario
        </button>
      )}
    </section>
  )
}

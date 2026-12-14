// Tests del formulario de alta: node --test tests/  (Node 22.6+ ejecuta el .ts quitando los tipos)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DECIDE, SECCIONES, conDatosIniciales, pendientes, progreso, resumen, rutaArchivo, seccionesDe, TOKEN_VALIDO,
} from '../lib/alta/preguntas.ts'

const token = 'd-bonita-0123456789abcdef0123456789abcdef'

test('solo salen las secciones de los bloques activados', () => {
  assert.deepEqual(seccionesDe(['base']).map((s) => s.id), ['negocio', 'vosotros', 'servicios', 'marca', 'fotos', 'final'])
  assert.ok(seccionesDe(['base', 'reservas']).some((s) => s.id === 'reservas'))
  assert.ok(!seccionesDe(['base', 'web']).some((s) => s.id === 'centro'))
})

test('los ids de las preguntas no se repiten', () => {
  const ids = SECCIONES.flatMap((s) => s.campos.map((c) => c.id))
  assert.equal(new Set(ids).size, ids.length)
})

test('los datos del CRM rellenan solo lo que está vacío', () => {
  const r = conDatosIniciales({ nombre: 'D Bonita Beauty' }, { nombre: 'D Bonita', telefono: '+34600111222', contacto: 'Diana' }, ['base'])
  assert.equal(r.nombre, 'D Bonita Beauty')
  assert.equal(r.telefono, '+34600111222')
  assert.equal(r.persona, 'Diana')
})

test('el avance cuenta respuestas, "Decídelo tú", fotos, "no tengo" y notas de voz', () => {
  const vacio = progreso(['base'], {}, [])
  assert.equal(vacio, 0)
  const r = {
    nombre: 'X', direccion: 'Y', telefono: '1', horario: DECIDE, publico: ['Turistas'], idiomas: ['Inglés'],
    servicios: [{ nombre: 'Manicura', precio: '20 €' }], colores: DECIDE, estilo: ['Cercano'],
    logo__nohay: true, persona: 'Diana',
  }
  const archivos = [
    { id: '1', categoria: 'local', ruta: `${token}/local/a.jpg`, nombre: 'a.jpg', tipo: 'image/jpeg' },
    { id: '2', categoria: 'audio', ruta: `${token}/audio/historia-1.webm`, nombre: null, tipo: 'audio/webm' },
  ]
  // Faltan equipo y trabajos: 13 de 15.
  assert.equal(progreso(['base'], r, archivos), 87)
  const faltan = pendientes(['base'], r, archivos)
  assert.deepEqual(faltan.map((f) => f.faltan.map((c) => c.id)), [['equipo', 'trabajos']])
})

test('una foto de la lista de precios vale como servicios', () => {
  const archivos = [{ id: '1', categoria: 'otros', ruta: `${token}/otros/precios.jpg`, nombre: null, tipo: 'image/jpeg' }]
  const f = pendientes(['base'], {}, archivos).find((x) => x.seccion.id === 'servicios')
  assert.equal(f, undefined)
})

test('el resumen es legible y la duración solo sale con reservas', () => {
  const r = { servicios: [{ nombre: 'Manicura', precio: '20 €', duracion: '45 min' }, { nombre: '', precio: '' }], estilo: DECIDE, logo__nohay: true }
  const sin = resumen(['base'], r, [])
  assert.equal(sin.find((l) => l.pregunta === 'Servicios').respuesta, 'Manicura · 20 €')
  assert.equal(sin.find((l) => l.pregunta === '¿Cómo queréis que se sienta?').respuesta, 'Decídelo tú')
  assert.equal(sin.find((l) => l.pregunta === 'Tu logo').respuesta, 'No tengo logo')
  const con = resumen(['base', 'reservas'], r, [])
  assert.equal(con.find((l) => l.pregunta === 'Servicios').respuesta, 'Manicura · 20 € · 45 min')
})

test('la ruta del archivo queda dentro de la carpeta del cliente y sin caracteres raros', () => {
  assert.equal(rutaArchivo(token, 'local', 'Fachada Señorial (1).JPG', '17'), `${token}/local/17-fachada-senorial-1.jpg`)
  assert.equal(rutaArchivo(token, 'logo', '../../x', '1'), `${token}/logo/1-x`)
  assert.ok(TOKEN_VALIDO.test(token))
  assert.ok(!TOKEN_VALIDO.test('../otro'))
})

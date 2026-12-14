// Tests del formulario de alta: npm test  (Node ejecuta el .ts quitando los tipos)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DECIDE, SECCIONES, conDatosIniciales, pantallaHecha, pendientes, progreso, resumen, rutaArchivo, seccionesDe, TOKEN_VALIDO,
} from '../lib/alta/preguntas.ts'

const token = 'estudio-0123456789abcdef0123456789abcdef'
const foto = (categoria, i = 1) => ({ id: `${categoria}${i}`, categoria, ruta: `${token}/${categoria}/${i}.jpg`, nombre: `${i}.jpg`, tipo: 'image/jpeg' })

test('base son 7 pantallas y cada bloque añade una', () => {
  assert.deepEqual(seccionesDe(['base']).map((s) => s.id), ['datos', 'negocio', 'servicios', 'logo', 'fotos', 'estilo', 'final'])
  assert.equal(seccionesDe(['base', 'web', 'reservas', 'app']).length, 10)
})

test('los ids no se repiten', () => {
  const ids = SECCIONES.flatMap((s) => s.campos.flatMap((c) => [c.id, ...(c.tipo === 'ficha' ? c.datos.map((d) => d.id) : [])]))
  assert.equal(new Set(ids).size, ids.length)
})

test('la ficha se rellena con el CRM sin pisar lo que corrigió el cliente', () => {
  const r = conDatosIniciales({ nombre: 'Estudio Bonito' }, { nombre: 'Estudio', telefono: '+34600000000', instagram: '@estudio' }, ['base'])
  assert.equal(r.nombre, 'Estudio Bonito')
  assert.equal(r.telefono, '+34600000000')
  assert.equal(r.redes, '@estudio')
})

test('cada pantalla vale con una forma de responder', () => {
  const s = Object.fromEntries(seccionesDe(['base', 'app']).map((x) => [x.id, x]))
  assert.ok(!pantallaHecha(s.datos, { nombre: 'X' }, []), 'la ficha hay que confirmarla')
  assert.ok(pantallaHecha(s.datos, { datos_ok: true }, []))
  assert.ok(pantallaHecha(s.servicios, {}, [foto('otros')]), 'foto de precios')
  assert.ok(pantallaHecha(s.servicios, { servicios: 'Manicura 20 €' }, []), 'o escritos')
  assert.ok(pantallaHecha(s.fotos, {}, [foto('equipo')]), 'con un bloque basta')
  assert.ok(pantallaHecha(s.fotos, { enlace_fotos: 'https://drive' }, []), 'o el enlace')
  assert.ok(pantallaHecha(s.fotos, { fotos__nohay: true }, []), 'o "no tengo"')
  assert.ok(pantallaHecha(s.estilo, { estilo: DECIDE }, []))
  assert.ok(pantallaHecha(s.final, {}, []), 'algo más es opcional')
  assert.ok(pantallaHecha(s.centro, { clases: 'Funcional L-X' }, []))
})

test('el avance y lo que falta', () => {
  assert.equal(progreso(['base'], {}, []), 0)
  const r = { datos_ok: true, historia: 'Hola', estilo: ['Cercano'], logo__nohay: true }
  assert.equal(progreso(['base'], r, [foto('local')]), 83)
  assert.deepEqual(pendientes(['base'], r, [foto('local')]).map((s) => s.id), ['servicios'])
})

test('el dominio solo se pregunta si dice que lo tiene', () => {
  const web = seccionesDe(['base', 'web']).find((s) => s.id === 'web')
  assert.ok(pantallaHecha(web, { dominio: 'No lo sé' }, []))
  const l = resumen(['base', 'web'], { dominio: 'No lo sé', dominio_cual: 'www.viejo.es' }, [])
  assert.ok(!l.some((x) => x.pregunta === '¿Cuál es?'), 'no sale si no aplica')
})

test('el resumen del CRM es legible', () => {
  const r = { datos_ok: true, nombre: 'Estudio', horario: 'L-V 10-20', estilo: DECIDE, logo__nohay: true, enlace_fotos: 'https://drive.google.com/x' }
  const l = resumen(['base'], r, [foto('local', 1), foto('local', 2), { ...foto('audio'), ruta: `${token}/audio/historia-a.webm`, tipo: 'audio/webm' }])
  const de = (p) => l.find((x) => x.pregunta === p)?.respuesta
  assert.equal(de('Horario'), 'L-V 10-20')
  assert.equal(de('Tu negocio'), 'Nota de voz')
  assert.equal(de('Estilo'), 'Decídelo tú')
  assert.equal(de('Logo'), 'No tengo logo')
  assert.equal(de('El local'), '2 archivos')
  assert.equal(de('Enlace a sus fotos'), 'https://drive.google.com/x')
})

test('la ruta del archivo queda dentro de la carpeta del cliente', () => {
  assert.equal(rutaArchivo(token, 'local', 'Fachada Señorial (1).JPG', '17'), `${token}/local/17-fachada-senorial-1.jpg`)
  assert.equal(rutaArchivo(token, 'logo', '../../x', '1'), `${token}/logo/1-x`)
  assert.ok(TOKEN_VALIDO.test(token))
  assert.ok(!TOKEN_VALIDO.test('../otro'))
})

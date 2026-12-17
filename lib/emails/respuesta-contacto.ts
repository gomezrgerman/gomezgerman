/**
 * Correo automático a quien rellena el formulario de contacto, con el estilo del portfolio:
 * fondo negro, crema y verde, Anybody para el título y Cabinet Grotesk para el texto.
 *
 * Gmail no carga fuentes propias: el título "Recibido." va como imagen incrustada en el correo
 * (se ve igual en todos y sin "mostrar imágenes") y el texto cae a Helvetica/Arial donde
 * Cabinet Grotesk no se pueda cargar.
 * Sin SVG ni CSS moderno: tablas y estilos en línea, que es lo que entienden todos los clientes.
 */
import { RECIBIDO_PNG_BASE64 } from './recibido-imagen'

const SITIO = 'https://www.german-gomez.es'

/** Adjunto en línea para nodemailer: el <img src="cid:recibido"> del correo apunta a él. */
export const ADJUNTO_RECIBIDO = {
  filename: 'recibido.png',
  content: RECIBIDO_PNG_BASE64,
  encoding: 'base64' as const,
  cid: 'recibido',
  contentType: 'image/png',
}

const C = {
  fondo: '#0a0a0a',
  tarjeta: '#111111',
  borde: '#1E1E1E',
  crema: '#F5F0E8',
  cremaDim: '#A89F8C',
  verde: '#7DB892',
  verdeOscuro: '#4A7C59',
}

const TEXTO = `'Cabinet Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif`
const TITULO = `'Anybody','Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif`

export function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

/** Solo el nombre de pila, para el saludo ("Laura Pérez" -> "Laura"). */
export function nombreDePila(nombre: string): string {
  return nombre.trim().split(/\s+/)[0] ?? ''
}

export function respuestaContactoHtml({ nombre }: { nombre: string }): string {
  const hola = escapeHtml(nombreDePila(nombre))
  const parrafo = (texto: string, color = C.crema, abajo = 20) =>
    `<p style="margin:0 0 ${abajo}px;font-family:${TEXTO};font-size:16px;line-height:1.7;color:${color}">${texto}</p>`

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>Recibido</title>
  <style>
    @font-face { font-family: 'Cabinet Grotesk'; font-weight: 400; src: url('${SITIO}/fonts/CabinetGrotesk-Regular.otf') format('opentype'); }
    @font-face { font-family: 'Cabinet Grotesk'; font-weight: 500; src: url('${SITIO}/fonts/CabinetGrotesk-Medium.otf') format('opentype'); }
    @font-face { font-family: 'Cabinet Grotesk'; font-weight: 700; src: url('${SITIO}/fonts/CabinetGrotesk-Bold.otf') format('opentype'); }
    @media (max-width: 620px) {
      .caja { padding: 36px 24px 32px !important; }
      .cabecera { padding: 0 4px 24px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${C.fondo}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">He recibido tu mensaje. En menos de 24 horas te respondo con algo útil para tu caso.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${C.fondo}">
    <tr>
      <td align="center" style="padding:40px 16px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%">

          <tr>
            <td class="cabecera" style="padding:0 4px 28px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-family:${TITULO};font-size:22px;font-weight:800;letter-spacing:-0.04em;color:${C.crema}">GG</td>
                  <td align="right" style="font-family:${TEXTO};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${C.cremaDim}">Marina Alta · Alicante</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="caja" style="background-color:${C.tarjeta};border:1px solid ${C.borde};border-radius:6px;padding:48px 44px 40px">
              <p style="margin:0 0 22px;font-family:${TEXTO};font-size:11px;font-weight:500;letter-spacing:0.16em;text-transform:uppercase;color:${C.verde}">Mensaje recibido</p>
              <img src="cid:recibido" width="470" alt="Recibido." style="display:block;width:100%;max-width:470px;height:auto;border:0;margin:0 0 18px;font-family:${TITULO};font-size:56px;font-weight:800;color:${C.crema}">
              <p style="margin:0 0 28px;font-family:${TEXTO};font-size:22px;font-weight:700;letter-spacing:-0.01em;color:${C.verde}">Hola, ${hola}.</p>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px"><tr><td style="width:48px;height:2px;background-color:${C.verdeOscuro};font-size:0;line-height:0">&nbsp;</td></tr></table>
              ${parrafo('Ya he leído lo que necesitas. Ahora toca la parte importante: ver si realmente merece la pena hacerlo y cómo hacerlo bien.')}
              ${parrafo('En menos de 24 horas te responderé con algo útil para tu caso. No con una plantilla reciclada. Ni con una videollamada eterna para &#8220;entender tu negocio&#8221;.', C.crema, 32)}
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 32px">
                <tr>
                  <td style="border:1px solid ${C.verdeOscuro};border-radius:4px">
                    <a href="${SITIO}/work" style="display:inline-block;padding:13px 22px;font-family:${TEXTO};font-size:14px;font-weight:500;letter-spacing:0.04em;color:${C.verde};text-decoration:none">Ver proyectos reales &rarr;</a>
                  </td>
                </tr>
              </table>
              ${parrafo('Si tienes prisa, responde a este correo. Aquí no responde un equipo de soporte. Respondo yo.', C.cremaDim, 0)}
            </td>
          </tr>

          <tr>
            <td style="padding:32px 4px 0">
              <p style="margin:0 0 4px;font-family:${TITULO};font-size:16px;font-weight:800;letter-spacing:-0.02em;color:${C.crema}">Germán Gómez</p>
              <p style="margin:0 0 14px;font-family:${TEXTO};font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:${C.cremaDim}">Automatización y desarrollo web</p>
              <a href="${SITIO}" style="font-family:${TEXTO};font-size:13px;color:${C.verde};text-decoration:none">german-gomez.es</a>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 4px 0;border-top:1px solid ${C.borde}">
              <p style="margin:20px 0 0;font-family:${TEXTO};font-size:11px;line-height:1.6;color:#5e584e">Has recibido este correo porque escribiste en el formulario de german-gomez.es.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

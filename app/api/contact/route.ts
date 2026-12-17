import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { checkRateLimit, clientIp } from '@/lib/rate-limit'
import { submissionsUrl, supabaseConfigured, supabaseHeaders } from '@/lib/supabase-rest'
import { enviarAlCrm } from '@/lib/crm-contacto'
import { respuestaContactoHtml, ADJUNTO_RECIBIDO } from '@/lib/emails/respuesta-contacto'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? 'smtp.hostinger.com',
  port: Number(process.env.SMTP_PORT ?? 465),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

async function saveToSupabase(data: Record<string, unknown>) {
  if (!supabaseConfigured()) {
    console.log('Supabase not configured - skipping save')
    return
  }

  const response = await fetch(submissionsUrl(), {
    method: 'POST',
    headers: supabaseHeaders(),
    body: JSON.stringify({
      type: 'contact',
      lead_status: 'new',
      created_at: new Date().toISOString(),
      data,
    }),
  })
  if (!response.ok) {
    // Solo el estado: el cuerpo de respuesta puede contener datos personales del contacto
    throw new Error(`Supabase error ${response.status}`)
  }
}

export async function POST(req: NextRequest) {
  if (!await checkRateLimit(clientIp(req))) {
    return NextResponse.json({ error: 'Demasiados intentos.' }, { status: 429 })
  }

  try {
    const body = await req.json()
    const { nombre, email, telefono, negocio, problema, presupuesto, timing, _trap, _ts } = body

    // Honeypot
    if (_trap) return NextResponse.json({ ok: true })

    // Time check: bots envían en milisegundos, humanos tardan al menos 5 segundos
    if (_ts && Date.now() - Number(_ts) < 5000) return NextResponse.json({ ok: true })

    // Gibberish check: texto sin espacios con menos del 20% de vocales = caracteres aleatorios
    if (isGibberish(nombre) || isGibberish(negocio) || isGibberish(problema)) {
      return NextResponse.json({ ok: true })
    }

    if (!nombre?.trim() || !email?.trim() || !negocio?.trim() || !problema?.trim()) {
      return NextResponse.json({ error: 'Faltan campos requeridos.' }, { status: 400 })
    }

    const submissionData = {
      nombre: nombre.trim(),
      email: email.trim(),
      telefono: telefono?.trim() || '',
      negocio: negocio.trim(),
      problema: problema.trim(),
      presupuesto: presupuesto?.trim() || '',
      timing: timing?.trim() || '',
    }

    await Promise.all([
      saveToSupabase(submissionData).catch(err => {
        console.error('Supabase save failed:', err)
      }),
      enviarAlCrm(submissionData).catch(err => {
        console.error('CRM save failed:', err)
      }),
    ])

    const safeNombre = sanitizeHeader(nombre)
    const safeNegocio = negocio?.trim() ? sanitizeHeader(negocio) : ''

    await Promise.all([
      transporter.sendMail({
        from: `"Portfolio" <${process.env.SMTP_USER}>`,
        to: 'contacto@german-gomez.es',
        replyTo: email,
        subject: `Portfolio: mensaje de ${safeNombre}${safeNegocio ? ` (${safeNegocio})` : ''}`,
        html: buildNotificationHtml({ nombre, email, telefono, negocio, problema, presupuesto, timing }),
      }),
      transporter.sendMail({
        from: `"Germán Gómez" <${process.env.SMTP_USER}>`,
        to: email,
        subject: `Recibido, ${safeNombre} — te respondo pronto`,
        html: respuestaContactoHtml({ nombre }),
        attachments: [ADJUNTO_RECIBIDO],
      }),
    ])

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('Contact API error:', e)
    return NextResponse.json({ error: 'Error al enviar el mensaje.' }, { status: 500 })
  }
}

function buildNotificationHtml({
  nombre, email, telefono, negocio, problema, presupuesto, timing,
}: {
  nombre: string; email: string; telefono?: string; negocio: string; problema: string; presupuesto?: string; timing?: string
}): string {
  const row = (label: string, value: string, last = false) => `
    <tr><td style="padding:20px 0;${last ? '' : 'border-bottom:1px solid #1E1E1E'}">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#A89F8C">${label}</p>
      <p style="margin:0;font-size:15px;color:#F5F0E8;line-height:1.7;white-space:pre-wrap">${escapeHtml(value)}</p>
    </td></tr>`

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:Georgia,serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%">
        <tr><td style="background:#152B1C;border-radius:4px 4px 0 0;padding:28px 40px;border-bottom:1px solid rgba(125,184,146,0.2)">
          <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#7DB892">Nuevo mensaje del portfolio</p>
        </td></tr>
        <tr><td style="background:#111;padding:32px 40px;border-radius:0 0 4px 4px;border:1px solid #1E1E1E;border-top:none">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${row('Nombre', nombre)}
            <tr><td style="padding:20px 0;border-bottom:1px solid #1E1E1E">
              <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#A89F8C">Email</p>
              <p style="margin:0;font-size:15px"><a href="mailto:${escapeHtml(email)}" style="color:#7DB892;text-decoration:none">${escapeHtml(email)}</a></p>
            </td></tr>
            ${telefono?.trim() ? row('Teléfono', telefono) : ''}
            ${row('Negocio', negocio)}
            ${presupuesto?.trim() ? row('Presupuesto', presupuesto) : ''}
            ${timing?.trim() ? row('Timing', timing) : ''}
            ${row('¿Qué quiere resolver?', problema, true)}
          </table>
        </td></tr>
        <tr><td style="padding:16px 0 0;text-align:center">
          <p style="margin:0;font-size:11px;color:rgba(168,159,140,0.4);letter-spacing:0.08em">german-gomez.es</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function sanitizeHeader(str: string): string {
  return str.replace(/[\r\n\t\0]/g, ' ').trim().slice(0, 100)
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function isGibberish(text: string): boolean {
  if (!text) return false
  const t = text.trim()
  if (t.length < 10) return false
  // Texto sin espacios: comprobamos ratio de vocales
  if (!/\s/.test(t)) {
    const vowels = (t.match(/[aeiouáéíóúüAEIOUÁÉÍÓÚÜ]/g) ?? []).length
    if (vowels / t.length < 0.20) return true
  }
  // Entropía de Shannon: texto aleatorio tiene entropía muy alta
  const freq: Record<string, number> = {}
  for (const c of t.toLowerCase()) freq[c] = (freq[c] ?? 0) + 1
  const entropy = -Object.values(freq).reduce((s, n) => {
    const p = n / t.length
    return s + p * Math.log2(p)
  }, 0)
  return t.length > 15 && entropy > 4.2
}
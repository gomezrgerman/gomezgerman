/**
 * Manda un contacto del formulario al CRM de Volta como lead "Inbound".
 * Solo servidor: usa la contraseña CRM_PORTFOLIO_CLAVE, que nunca llega al navegador.
 * Si falta la configuración o el CRM falla, no rompe el formulario (el email sigue saliendo).
 */
import { limpiarUrl } from '@/lib/alta/api'

export type DatosContacto = {
  nombre: string
  email: string
  telefono: string
  negocio: string
  problema: string
  presupuesto: string
  timing: string
}

export function crmConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CRM_SUPABASE_URL && process.env.NEXT_PUBLIC_CRM_SUPABASE_KEY && process.env.CRM_PORTFOLIO_CLAVE)
}

export async function enviarAlCrm(datos: DatosContacto): Promise<void> {
  if (!crmConfigurado()) {
    console.warn('CRM no configurado: contacto no enviado al CRM')
    return
  }
  const base = limpiarUrl(process.env.NEXT_PUBLIC_CRM_SUPABASE_URL ?? '')
  const clave = process.env.NEXT_PUBLIC_CRM_SUPABASE_KEY ?? ''
  const r = await fetch(`${base}/rest/v1/rpc/portfolio_contacto`, {
    method: 'POST',
    headers: { apikey: clave, Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_clave: process.env.CRM_PORTFOLIO_CLAVE, p_datos: datos }),
    cache: 'no-store',
  })
  // Solo el estado: el cuerpo puede llevar datos personales del contacto.
  if (!r.ok) throw new Error(`CRM error ${r.status}`)
}

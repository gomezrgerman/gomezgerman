import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Formulario from '@/components/alta/Formulario'
import { TOKEN_VALIDO } from '@/lib/alta/preguntas'

export const metadata: Metadata = {
  title: 'Formulario de alta',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function Alta({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_VALIDO.test(token)) notFound()
  return <Formulario token={token} />
}

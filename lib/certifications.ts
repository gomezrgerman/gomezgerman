import { PROJECTS } from '@/lib/projects'

/**
 * Credenciales mostradas en /about.
 * Para añadir una nueva: añade un objeto en CERTIFICATIONS justo después del
 * máster (que va siempre primero); el resto, de la más reciente a la más
 * antigua. El orden del array es el orden en pantalla y el grid se adapta solo.
 */
export interface Certification {
  readonly title: string
  readonly issuer: string
  readonly verifyUrl: string
  /** Temas que cubre, mostrados como tags */
  readonly skills: readonly string[]
  /** Slugs de lib/projects.ts donde se aplica lo aprendido */
  readonly appliedIn: readonly string[]
  /** Aplicación que no es un proyecto del portfolio (p. ej. "Este portfolio") */
  readonly appliedNote?: string
  /** Insignia oficial del emisor (WebP cuadrado en /public/img/certs/) */
  readonly badge?: { readonly src: string; readonly alt: string }
}

export const CERTIFICATIONS: readonly Certification[] = [
  {
    title: 'Máster de Inteligencia Artificial',
    issuer: 'BIG school · 240 horas',
    verifyUrl: 'https://credsverse.com/credentials/1104c384-4210-4bf1-b42d-88c0df64218e',
    skills: ['LLMs y agentes', 'Automatización (n8n, Make)', 'Vibe coding', 'Chatbots', 'IA generativa'],
    appliedIn: ['nutricion-ia', 'g2fit', 'elefitness', 'd-bonita', 'bensburger', 'esclitec'],
    badge: { src: '/img/certs/big-school.webp', alt: 'Logo de BIG school' },
  },
  {
    title: 'Microsoft 365 Copilot and Agent Administration Fundamentals',
    issuer: 'Microsoft',
    verifyUrl: 'https://www.credly.com/badges/24a35848-9464-4aef-b9a3-335752ee1813/public_url',
    skills: ['Microsoft 365 Copilot', 'Gestión de agentes', 'Protección de datos', 'Gobernanza de datos'],
    appliedIn: [],
    badge: { src: '/img/certs/ms365-copilot-agent-admin.webp', alt: 'Insignia Microsoft 365 Certified: Copilot and Agent Administration Fundamentals' },
  },
  {
    title: 'Especialista en TI: Python',
    issuer: 'Certiport · Pearson VUE',
    verifyUrl: 'https://www.credly.com/badges/e26b2531-7843-4afc-99e1-b598a31318e1/public_url',
    skills: ['Python', 'Estructuras de datos', 'Control de flujo', 'Manejo de errores'],
    appliedIn: ['nutricion-ia'],
    appliedNote: 'CRM de prospección propio',
    badge: { src: '/img/certs/it-specialist-python.webp', alt: 'Insignia IT Specialist Python de Pearson' },
  },
  {
    title: 'Building with the Claude API',
    issuer: 'Anthropic Academy',
    verifyUrl: 'https://academy.claude.com/verify/923d889d791d51a7e82ed04019ca1200',
    skills: ['Claude API', 'Tool use', 'RAG', 'Prompting'],
    appliedIn: ['g2fit', 'nutricion-ia'],
  },
  {
    title: 'Model Context Protocol: Advanced Topics',
    issuer: 'Anthropic Academy',
    verifyUrl: 'https://academy.claude.com/verify/53f9040f04f0f8ccbacb5fa0762efc07',
    skills: ['MCP', 'Servidores', 'Integraciones'],
    appliedIn: [],
    appliedNote: 'Mi flujo de desarrollo',
  },
  {
    title: 'Claude Code 101',
    issuer: 'Anthropic Academy',
    verifyUrl: 'https://academy.claude.com/verify/6ad154dc754b8f2d54a7282621822858',
    skills: ['Claude Code', 'Agentes', 'Desarrollo asistido'],
    appliedIn: ['g2fit', 'elefitness', 'nutricion-ia', 'd-bonita', 'bensburger', 'esclitec'],
    appliedNote: 'Este portfolio',
  },
]

export interface AppliedLink {
  readonly slug: string
  readonly name: string
}

/** Resuelve los slugs a nombres cortos de proyecto, ignorando los que no existan */
export function resolveAppliedProjects(slugs: readonly string[]): readonly AppliedLink[] {
  return slugs.flatMap((slug) => {
    const project = PROJECTS.find((p) => p.slug === slug)
    return project ? [{ slug, name: project.title.split(' — ')[0] }] : []
  })
}

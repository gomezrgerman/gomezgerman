export interface Metric {
  value: string
  label: string
}

export interface MediaItem {
  src: string
  type: 'image' | 'video'
  label: string
  frame?: 'phone' | 'browser'
}

export interface Project {
  number: string
  slug: string
  title: string
  tagline: string
  shortDescription: string
  context: string
  problem: string
  solution: string
  result: string
  tags: string[]
  metrics: Metric[]
  accentColor: string
  placeholderColor: string
  media?: MediaItem[]
  liveUrl?: string
  // Home-section display fields
  homeSubtitle?: string
  homeVideo?: string
  homePosterImg?: string
  homeDualImages?: string[]
  homeHasPipeline?: boolean
  homeMetric?: string
  homeMetricLabel?: string
  homeProblem?: string
  homeSolution?: string
  homeResult?: string
}

export const PROJECTS: Project[] = [
  {
    number: '01',
    slug: 'g2fit',
    title: 'G2Fit — Ecosistema Digital',
    tagline: 'De papel y WhatsApp a sistema digital completo',
    shortDescription:
      'Sistema de gestión integral para un centro de entrenamiento personal. Web pública, control de bonos de sesiones, pagos y PWA para trainers y clientes.',
    context:
      'Gimnasio boutique en Gata de Gorgos (Alicante) con dos modalidades de entrenamiento, 250 m² de instalaciones y una comunidad fiel desde 2018. Sin presencia digital, captaban clientes únicamente por recomendaciones.',
    problem:
      'Quien no conocía a alguien que entrenara allí, no sabía que existían. Sin web y sin Google, no podían mostrar sus planes, sus instalaciones ni lo que les diferenciaba de las grandes cadenas. Y en el día a día: bonos en papel, asistencias anotadas a mano y sin visibilidad sobre qué clientes tenían sesiones pendientes.',
    solution:
      'Web profesional con presentación de las dos modalidades (Musculación y G2Engine), galería de instalaciones, testimonios y botón directo a WhatsApp. Panel de gestión con control de bonos, asistencias y renovaciones — todo accesible desde el móvil o la tablet mientras entrenan. PWA instalable para trainers y clientes sin necesidad de app store.',
    result:
      'Quien busca "gimnasio Gata de Gorgos" en Google los encuentra directamente. En el día a día, los trainers saben en todo momento qué clientes tienen bono activo, cuántas sesiones les quedan y cuándo renovar. Sin papel, sin hojas de cálculo.',
    tags: ['Next.js', 'Supabase', 'PWA', 'Claude API'],
    metrics: [
      { value: '150+', label: 'clientes activos' },
      { value: '24/7', label: 'captación pasiva' },
      { value: '0', label: 'papel en el proceso' },
    ],
    accentColor: '#4A7C59',
    placeholderColor: '#0d1f12',
    homeSubtitle: 'Ecosistema Digital',
    homeMetric: '150+',
    homeMetricLabel: 'clientes gestionados',
    homeVideo: '/img/g2fit-demo-web.mp4',
    homePosterImg: '/img/g2fit-mobile.jpg',
    homeDualImages: ['/img/pwa-g2fit1.png', '/img/pwa-g2fit2.png'],
    homeProblem: '150+ clientes y 3 trainers gestionados con papel y WhatsApp. Sin control de bonos, sin pagos online, sin visibilidad real del negocio.',
    homeSolution: 'Web pública con chatbot IA, gestión de bonos en tiempo real, sistema de pagos y PWA instalable para que trainers y clientes accedan sin fricción.',
    homeResult: 'De caos operativo a sistema digital completo. Control total del negocio desde el móvil.',
    media: [
      { src: '/img/g2fit-demo-web.mp4',          type: 'video', label: 'Web pública',          frame: 'phone'    },
      { src: '/img/pwa-g2fit1.png',             type: 'image', label: 'Control de asistencia', frame: 'browser' },
      { src: '/img/pwa-g2fit2.png',             type: 'image', label: 'Gestión de bonos',      frame: 'browser' },
      { src: '/img/pwa-g2fit3.png',             type: 'image', label: 'Horario semanal',       frame: 'browser' },
    ],
    liveUrl: 'https://g2fit.es/',
  },
  {
    number: '02',
    slug: 'elefitness',
    title: 'Elefitness — Reservas y Gestión',
    tagline: 'De un SaaS genérico que no encajaba a un sistema hecho a su medida',
    shortDescription:
      'Sistema de reservas, bonos y pagos a medida para un centro de entrenamiento en Valencia, migrado desde un SaaS genérico que no se adaptaba a sus reglas de negocio.',
    context:
      'Centro de entrenamiento personal y en grupos reducidos en Valencia. Clases con aforo limitado y seguimiento individual dentro de cada grupo, gestionado con un software de gestión genérico, pensado para cualquier gimnasio, no para las reglas propias del negocio.',
    problem:
      'Su software anterior no dejaba copiar el horario semanal: Elena lo recreaba a mano cada semana. No aplicaba la política de cancelación de 24h, así que las clientas recuperaban sesiones que no deberían y el negocio perdía ingresos. El calendario no mostraba nombres de clientes, y la lista de cancelados se llenaba de histórico irrelevante hasta hacerse inútil. Cero margen para adaptar el sistema a cómo funcionaba realmente el centro.',
    solution:
      'App propia sobre el mismo stack que G2Fit y NutriFlow. Calendario con aforo oculto al cliente (solo ve "Libre" o "Completo"), lista de espera automática y horario semanal copiable con un clic. Dos formas de pago conviven: cuota mensual recurrente por Stripe para horario fijo, bonos de sesiones sueltas (Stripe, efectivo o transferencia) para horario rotativo. Cancelar con 24h de antelación genera un bono de recuperación con caducidad y tope propios; cancelar tarde descuenta automáticamente del siguiente bono. Elena, la dueña, tiene control total; Iván, el entrenador, gestiona sus propios grupos sin tocar los del resto. Emails transaccionales con dominio propio verificado y PWA instalable, sin pasar por tiendas de apps.',
    result:
      'Sistema en producción real en app.elefitness.es, con las 153 clientas del centro ya migradas desde su sistema anterior. El horario semanal ya no se recrea a mano, la política de cancelación se aplica sola, y cada regla del negocio — antes imposible de configurar en un SaaS genérico — vive ahora en el propio sistema.',
    tags: ['Next.js', 'Supabase', 'Stripe', 'PWA'],
    metrics: [
      { value: '153', label: 'clientas migradas al nuevo sistema' },
      { value: '5,0★', label: '32 reseñas en Google' },
      { value: '0', label: 'horarios recreados a mano cada semana' },
    ],
    accentColor: '#7AB0A8',
    placeholderColor: '#0f1817',
    homeSubtitle: 'Reservas y Gestión',
    homeMetric: '153',
    homeMetricLabel: 'clientas migradas',
    homeDualImages: ['/img/elefitness-hero.jpg', '/img/elefitness-filosofia.jpg'],
    homeProblem: 'Su software anterior no dejaba copiar el horario semanal ni aplicar su política de cancelación de 24h. Recreación manual cada semana, ingresos perdidos por recuperaciones indebidas.',
    homeSolution: 'App propia con aforo oculto, lista de espera, bono de recuperación con reglas automáticas y dos roles de staff con permisos propios — cada regla del negocio, ahora configurable de verdad.',
    homeResult: 'En producción real, con las 153 clientas del centro ya migradas al nuevo sistema.',
    media: [
      { src: '/img/elefitness-hero.jpg',       type: 'image', label: 'Web pública',        frame: 'browser' },
      { src: '/img/elefitness-calendario.jpg', type: 'image', label: 'Calendario semanal',  frame: 'browser' },
      { src: '/img/elefitness-clientes.jpg',   type: 'image', label: 'Gestión de clientas', frame: 'browser' },
      { src: '/img/elefitness-login.jpg',      type: 'image', label: 'Acceso a la app',     frame: 'browser' },
    ],
  },
  {
    number: '03',
    slug: 'nutricion-ia',
    title: 'NutriFlow — Dietas a medida en minutos',
    tagline: 'De 3 horas por paciente a minutos de revisión',
    shortDescription:
      'Pipeline de automatización que captura datos del cliente, genera un plan nutricional personalizado con IA y lo entrega listo para revisión. De horas a minutos.',
    context:
      'Nutricionista en Dénia con lista de espera que gestionaba cada cliente de forma completamente manual: mensajes de ida y vuelta, coordinar el pago, calcular macros a mano, redactar el plan semanal y enviarlo por email.',
    problem:
      'Cada cliente nuevo le costaba entre 2 y 3 horas antes de entregarle nada. Con la demanda que tenía, era insostenible seguir gestionando así. El tiempo limitaba el número de clientes y hacía el servicio imposible de escalar.',
    solution:
      'El cliente paga la primera consulta por Stripe y recibe un enlace de bienvenida para completar su perfil (objetivos, alergias, preferencias). Claude API genera en menos de un minuto un plan semanal de 7 días sin repetir plato, pensado para seguir igual durante todo el mes (lunes-lunes, martes-martes), con macros calculados y PDF con branding propio al instante. Lydia revisa y ajusta desde su panel de administración — y cada edición que hace alimenta un sistema de aprendizaje que mejora los planes que Claude genera después. Recordatorios automáticos a los 14 y 28 días mantienen el seguimiento sin que ella tenga que acordarse.',
    result:
      'Lo que antes eran 2–3 horas se reduce a menos de un minuto de generación con IA. El plan llega con una semana completa de menús sin repetir, lista para seguir todo el mes, y una app instalable para el cliente. Cada edición que hace Lydia entrena al sistema — cuanto más lo usa, menos tiene que corregir.',
    tags: ['Next.js', 'Claude API', 'Supabase', 'Stripe', 'PWA'],
    metrics: [
      { value: '-95%', label: 'tiempo por cliente' },
      { value: '<1 min', label: 'generación del plan con IA' },
      { value: '∞', label: 'escalabilidad' },
    ],
    accentColor: '#A89F8C',
    placeholderColor: '#1a160e',
    homeSubtitle: 'Dietas a medida en minutos',
    homeMetric: '−95%',
    homeMetricLabel: 'tiempo por cliente',
    homeDualImages: ['/img/nutri-dieta-editor.png', '/img/nutri-cliente-detalle.png'],
    homeHasPipeline: true,
    homeProblem: '2–3 horas por paciente creando planes nutricionales a mano. Tiempo que no se puede escalar ni rentabilizar.',
    homeSolution: 'Claude genera una semana completa de menús, sin repetir plato, en menos de un minuto. Lydia revisa desde su panel, ajusta si hace falta, y cada cambio entrena al sistema para la próxima vez.',
    homeResult: 'De 2–3 horas a menos de un minuto de generación. Un sistema propio que aprende de cada edición, sin depender de herramientas externas.',
  },
  {
    number: '04',
    slug: 'd-bonita',
    title: 'D Bonita — Web + Reservas + Panel',
    tagline: 'De WhatsApp y papel a reservas online con señal y panel en el móvil',
    shortDescription:
      'Web con reserva online y pago de señal para un centro de estética en Dénia, y un panel instalable en el móvil desde el que las dueñas llevan la agenda, las clientas y los cobros.',
    context:
      'Centro de estética en Dénia de Diana y Valeria: uñas, pestañas y cejas, faciales y corporales. Más de 200 clientas, más de 15 años de experiencia y 5.0 en Google, con la agenda llevada por teléfono y WhatsApp.',
    problem:
      'Una llamada perdida era una cita perdida. Sin precios ni huecos visibles en internet, sin confirmaciones ni recordatorios, y sin señal que frenara las ausencias y las cancelaciones de última hora.',
    solution:
      'Web propia en español e inglés con vídeo de portada y reserva en cuatro pasos: la clienta combina tratamientos, ve solo los huecos libres, deja sus datos y paga una señal con tarjeta. Al elegir, la web sugiere el complemento que encaja (una francesa con la manicura). Recibe la confirmación por email al momento, un recordatorio el día antes y un enlace para cancelar gratis hasta 24 h antes. Las dueñas tienen un panel instalable en el móvil: citas del día con lo cobrado y lo que falta por cobrar, citas añadidas a mano, historial de cada clienta, bloqueos de horario y aviso cuando se pisan dos citas.',
    result:
      'Las clientas reservan y pagan la señal solas, a cualquier hora, y las ausencias tienen coste. La web aparece en Google con su catálogo y preguntas frecuentes, y las dueñas llevan todo el negocio desde el móvil.',
    tags: ['Next.js', 'Supabase', 'Stripe', 'Resend', 'PWA', 'Vercel'],
    metrics: [
      { value: '24/7', label: 'reservas online con señal' },
      { value: '35', label: 'tratamientos reservables' },
      { value: '5.0', label: 'valoración en Google' },
    ],
    accentColor: '#C17B5A',
    placeholderColor: '#1f1212',
    homeSubtitle: 'Web + Reservas + Panel',
    homeMetric: '24/7',
    homeMetricLabel: 'reservas online',
    homeVideo: '/img/dbonita-reel.mp4',
    homePosterImg: '/img/dbonita-web.webp',
    homeDualImages: ['/img/dbonita-web.webp', '/img/dbonita-panel-citas.webp'],
    homeProblem: 'Agenda por teléfono y WhatsApp. Sin precios ni huecos visibles en internet, sin recordatorios y sin señal contra las ausencias.',
    homeSolution: 'Web bilingüe con reserva online y señal con tarjeta, emails automáticos y panel en el móvil con agenda, clientas y cobros.',
    homeResult: 'Reservas 24/7 con señal pagada. Las dueñas llevan la agenda y los cobros desde el móvil.',
    liveUrl: 'https://www.dbonita.es',
    media: [
      { src: '/img/dbonita-reel.mp4',              type: 'video', label: 'Reserva desde el móvil', frame: 'phone'   },
      { src: '/img/dbonita-panel-citas.webp',      type: 'image', label: 'Panel: citas y cobros',  frame: 'browser' },
      { src: '/img/dbonita-panel-clientas.webp',   type: 'image', label: 'Panel: clientas',        frame: 'browser' },
    ],
  },
  {
    number: '05',
    slug: 'bensburger',
    title: "Ben's Burger — Presencia Digital",
    tagline: 'De boca en boca a marca con web propia',
    shortDescription:
      'Web bilingüe con identidad de marca, storytelling y carta digital completa para una hamburguesería de Dénia. Por debajo, un sistema completo de pedidos y reservas ya construido, listo para activar.',
    context:
      'Hamburguesería de gama alta en Dénia (Alicante): smash burgers con carne de vaca rubia gallega maduración 45-75 días. Buena reputación local — 180 reseñas en Google, 4.3/5 — pero sin web propia, dependiendo solo de redes sociales y del boca a boca.',
    problem:
      'Sin web, no había forma de mostrar la carta, el producto o la marca sin abrir Instagram. En el local, las mesas no tenían más que al camarero para explicar cada hamburguesa, los alérgenos o el precio. Cero presencia para quien buscara el sitio en Google.',
    solution:
      'Web bilingüe (ES/EN) con identidad propia: hero con fotografía de producto a medida, storytelling de marca, reseñas de Google integradas y carta digital completa con foto, alérgenos y precio de cada plato. Códigos QR en las mesas llevan directo a la carta desde el móvil. Por debajo, se construyó un sistema completo de pedido online y reservas — personalización de punto de cocción, pantalla de cocina con PIN, checkout — que el cliente decidió no lanzar todavía: queda listo para activarse cuando lo necesite.',
    result:
      'La hamburguesería tiene presencia digital propia por primera vez: una carta que cualquiera consulta desde la mesa o desde casa, en su idioma, con SEO local trabajado. Y el salto a pedidos online o reservas, cuando llegue, no exige construir nada nuevo — ya está hecho.',
    tags: ['React', 'Vite', 'Framer Motion', 'SEO Local'],
    metrics: [
      { value: '22', label: 'platos en la carta · ES/EN' },
      { value: '180+', label: 'reseñas en Google · 4.3★' },
      { value: 'Listo', label: 'pedidos y reservas, listos para activar' },
    ],
    accentColor: '#D99A3B',
    placeholderColor: '#20130a',
    homeSubtitle: 'Web + Carta Digital',
    homeMetric: '180+',
    homeMetricLabel: 'reseñas en Google',
    homeDualImages: ['/img/bensburger-hero.png', '/img/bensburger-carta.png'],
    homeProblem: 'Sin web propia. Solo redes sociales y boca a boca para una marca con producto y reputación real (4.3★ en Google).',
    homeSolution: 'Web bilingüe con identidad propia, storytelling y carta digital con QR en mesa. Sistema de pedidos y reservas ya construido, listo para activar.',
    homeResult: 'Presencia digital propia por primera vez. El salto a pedidos online, cuando llegue, no exige construir nada nuevo.',
    liveUrl: 'https://bensburger.es/',
  },
  {
    number: '06',
    slug: 'esclitec',
    title: 'Esclitec — Web Corporativa',
    tagline: 'Una empresa técnica con 8 años de obras y clientes de peso, por fin con una web a su altura',
    shortDescription:
      'Web de presencia premium para empresa de climatización e instalaciones técnicas en la Marina Alta. Tipografía editorial, galería de proyectos reales y captación directa por formulario y WhatsApp.',
    context:
      'Esclitec Systems lleva 8 años instalando climatización, aerotermia, suelo radiante y biomasa en la Comunidad Valenciana. Entre sus clientes: Bioparc Valencia, Hotel Boutique La Casita Jávea, Restaurante Flo y Tiendas Tezenis. CAT-I certificada, SAT oficial ECOFOREST. Con más de 100 proyectos ejecutados, la empresa funcionaba únicamente por reputación y boca a boca.',
    problem:
      'Una empresa con ese nivel de trabajo y esos clientes no tenía web. Los presupuestos llegaban solo por teléfono, no había forma de mostrar proyectos reales ni diferenciar la oferta técnica frente a la competencia local. Sin presencia digital, el crecimiento dependía exclusivamente del boca a boca.',
    solution:
      'Web corporativa de nivel premium con tipografía editorial Fraunces (serif de pantalla gigante), scroll cinematográfico para los 7 servicios con foto en movimiento, galería de obras reales con antes/después de aerotermia, sección de clientes con logos y formulario de captación que llega directamente a su email vía Resend. WhatsApp flotante para contacto inmediato. SEO local trabajado con sitemap y datos estructurados.',
    result:
      'Esclitec tiene por primera vez una presencia online que refleja su nivel real. La web posiciona en búsquedas locales de climatización en la Marina Alta y convierte visitas en presupuestos directamente.',
    tags: ['Next.js', 'Framer Motion', 'Resend', 'SEO Local'],
    metrics: [
      { value: '+100', label: 'proyectos instalados · 8 años' },
      { value: '7', label: 'servicios con scroll editorial' },
      { value: 'CAT-I', label: 'instaladora certificada RITE' },
    ],
    accentColor: '#C9A227',
    placeholderColor: '#051f3a',
    homeSubtitle: 'Web Corporativa + SEO Local',
    homeMetric: '+100',
    homeMetricLabel: 'proyectos · 8 años',
    homeDualImages: ['/img/esclitec-hero.png', '/img/esclitec-servicios.png'],
    homeProblem: 'Empresa técnica con 8 años de proyectos reales y clientes de nivel (Bioparc Valencia, Tezenis) sin presencia digital.',
    homeSolution: 'Web editorial con tipografía gigante, scroll cinematográfico de 7 servicios, galería de obras reales y captación por formulario y WhatsApp.',
    homeResult: 'Posicionamiento local en Google y una presencia que por fin refleja el nivel real de la empresa.',
    liveUrl: 'https://www.esclitec.com',
  },
]

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}

export function getNextProject(slug: string): { slug: string; title: string } | null {
  const index = PROJECTS.findIndex((p) => p.slug === slug)
  if (index === -1 || index === PROJECTS.length - 1) return null
  const next = PROJECTS[index + 1]
  return { slug: next.slug, title: next.title }
}

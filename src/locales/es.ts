import type { Locale } from './types';

export const es: Locale = {
  lang: 'es',
  meta: {
    title: 'Sistema de alertas de facturación · Demo',
    description:
      'Simulador del sistema de alertas: vigila el padrón de cobro recurrente y redacta el aviso correcto por WhatsApp o correo antes de que el cliente se pierda.',
  },
  header: {
    product: 'Sistema de alertas de facturación',
    badge: 'Demo',
    backLabel: 'Ver el proyecto',
    backHref: 'https://ctgcode.com/proyectos#alertas-facturacion',
    sectorGroupLabel: 'Tipo de negocio',
  },
  page: {
    title: 'Panel de cobranza preventiva',
    lead: 'La mayor fuga de ingresos no es el cliente que se va: es el cobro que falla en silencio. Elige un cliente para ver el mensaje que le saldría, o ejecuta el ciclo del planificador.',
  },
  kpis: {
    clients: 'Clientes',
    due: 'Con aviso hoy',
    queued: 'Alertas encoladas',
    highPriority: 'Prioridad alta',
  },
  sectorLabels: { gimnasio: 'Gimnasio', coworking: 'Coworking', saas: 'Software' },
  roster: {
    title: 'Padrón de cobro recurrente',
    lead: 'Cada cliente define por qué canales quiere recibir sus avisos.',
    columns: {
      client: 'Cliente',
      amount: 'Monto',
      channels: 'Canales',
      rule: 'Regla de hoy',
    },
    upToDate: 'Al día',
    detail: {
      charge_failed: () => 'El último cobro fue rechazado',
      subscription_expired: (days) =>
        `La suscripción venció hace ${days} ${days === 1 ? 'día' : 'días'}`,
      card_expiring: (days) =>
        days === 0
          ? 'La tarjeta vence hoy'
          : `La tarjeta vence en ${days} ${days === 1 ? 'día' : 'días'}`,
    },
  },
  rules: {
    charge_failed: 'Cargo rechazado',
    subscription_expired: 'Suscripción vencida',
    card_expiring: 'Tarjeta por vencer',
  },
  priorities: {
    high: 'Alta',
    medium: 'Media',
  },
  channels: {
    whatsapp: 'WhatsApp',
    email: 'Correo',
  },
  preview: {
    title: 'Mensaje que se enviaría',
    lead: 'El mismo evento se redacta distinto según el canal: WhatsApp va al grano y sin asunto; el correo lleva asunto y firma.',
    subject: 'Asunto',
    noSubject: 'WhatsApp no usa asunto.',
    upToDate: 'Este cliente está al día: hoy no le corresponde ningún aviso.',
    run: 'Ejecutar ciclo del planificador',
    runHint: (n) =>
      n === 0
        ? 'Hoy no hay ningún cliente con regla activa.'
        : `Encolaría ${n} ${n === 1 ? 'mensaje' : 'mensajes'} —uno por cada canal de cada cliente con regla activa.`,
  },
  queue: {
    title: 'Cola de mensajería',
    lead: 'Lo que un worker entregaría a WhatsApp o al proveedor de correo.',
    empty: 'La cola está vacía. Ejecuta el ciclo para llenarla.',
    clear: 'Vaciar cola',
    columns: {
      time: 'Hora',
      client: 'Cliente',
      channel: 'Canal',
      event: 'Evento',
      priority: 'Prioridad',
      message: 'Mensaje',
    },
  },
  messages: {
    charge_failed: {
      whatsapp: ({ name, amount }) => ({
        subject: null,
        body: `Hola ${name}, intentamos cobrar tu plan${amount} y el pago fue rechazado. Actualiza tu medio de pago para no perder el servicio.`,
      }),
      email: ({ name, business, amount }) => ({
        subject: 'No pudimos procesar tu pago',
        body: `Hola ${name}:\n\nIntentamos procesar el cobro de tu plan${amount} y fue rechazado por la entidad. Para mantener tu servicio activo, actualiza tu medio de pago.\n\nSi ya lo resolviste, puedes ignorar este mensaje.\n\nEquipo de ${business}.`,
      }),
    },
    subscription_expired: {
      whatsapp: ({ name }) => ({
        subject: null,
        body: `Hola ${name}, tu suscripción venció. Renuévala hoy y sigue disfrutando de tus beneficios sin interrupciones.`,
      }),
      email: ({ name, business }) => ({
        subject: 'Tu suscripción venció',
        body: `Hola ${name}:\n\nTu suscripción llegó a su fecha de vencimiento. Renuévala para no perder el acceso a tu servicio.\n\nEquipo de ${business}.`,
      }),
    },
    card_expiring: {
      whatsapp: ({ name }) => ({
        subject: null,
        body: `Hola ${name}, la tarjeta registrada para tu plan está por vencer. Actualízala para evitar que se interrumpa el cobro.`,
      }),
      email: ({ name, business }) => ({
        subject: 'Tu tarjeta está por vencer',
        body: `Hola ${name}:\n\nLa tarjeta asociada a tu plan está próxima a vencer. Actualiza tus datos de pago para evitar rechazos en el próximo cobro.\n\nEquipo de ${business}.`,
      }),
    },
  },
  footer: {
    note: 'Demostración interactiva. Los clientes y los montos son de ejemplo y la simulación corre en el navegador: no se envía ningún mensaje ni existe el negocio que los firma.',
    by: 'Una pieza de CTG Code',
    href: 'https://ctgcode.com',
  },
};

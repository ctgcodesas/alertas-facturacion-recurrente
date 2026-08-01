import type { Channel } from '@/data/roster';

export type EventType = 'charge_failed' | 'subscription_expired' | 'card_expiring';

export type Priority = 'high' | 'medium';

/** Redacción del mensaje: cambia con el evento y con el canal. */
export type MessageBuilder = (ctx: {
  name: string;
  business: string;
  /** Monto ya formateado, con su moneda y un espacio delante; vacío si no aplica. */
  amount: string;
}) => { subject: string | null; body: string };

export interface Locale {
  lang: 'es' | 'en';
  meta: { title: string; description: string };
  header: {
    product: string;
    badge: string;
    backLabel: string;
    backHref: string;
    sectorGroupLabel: string;
  };
  page: { title: string; lead: string };
  kpis: { clients: string; due: string; queued: string; highPriority: string };
  /** Rótulo de cada rubro del padrón, por su clave. */
  sectorLabels: Record<string, string>;
  roster: {
    title: string;
    lead: string;
    columns: { client: string; amount: string; channels: string; rule: string };
    upToDate: string;
    /** Detalle bajo el nombre: qué disparó la regla. */
    detail: Record<EventType, (days: number) => string>;
  };
  rules: Record<EventType, string>;
  priorities: Record<Priority, string>;
  channels: Record<Channel, string>;
  preview: {
    title: string;
    lead: string;
    subject: string;
    noSubject: string;
    upToDate: string;
    run: string;
    runHint: (n: number) => string;
  };
  queue: {
    title: string;
    lead: string;
    empty: string;
    clear: string;
    columns: {
      time: string;
      client: string;
      channel: string;
      event: string;
      priority: string;
      message: string;
    };
  };
  messages: Record<EventType, Record<Channel, MessageBuilder>>;
  footer: { note: string; by: string; href: string };
}

export type { Channel };

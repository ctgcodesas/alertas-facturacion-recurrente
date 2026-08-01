import type { Locale } from './types';

export const en: Locale = {
  lang: 'en',
  meta: {
    title: 'Billing alert system · Demo',
    description:
      'Simulator for the billing alert system: it watches the recurring-payment roster and writes the right notice over WhatsApp or email before the customer is lost.',
  },
  header: {
    product: 'Billing alert system',
    badge: 'Demo',
    backLabel: 'View the project',
    backHref: 'https://ctgcode.com/en/projects#billing-alerts',
    sectorGroupLabel: 'Business type',
  },
  page: {
    title: 'Preventive collections dashboard',
    lead: 'The biggest revenue leak is not the customer who leaves: it is the charge that fails in silence. Pick a customer to see the notice they would get, or run the scheduler cycle.',
  },
  kpis: {
    clients: 'Customers',
    due: 'Notices due today',
    queued: 'Alerts queued',
    highPriority: 'High priority',
  },
  sectorLabels: { gimnasio: 'Gym', coworking: 'Coworking', saas: 'Software' },
  roster: {
    title: 'Recurring-payment roster',
    lead: 'Each customer decides which channels their notices go out on.',
    columns: {
      client: 'Customer',
      amount: 'Amount',
      channels: 'Channels',
      rule: 'Rule today',
    },
    upToDate: 'Up to date',
    detail: {
      charge_failed: () => 'The last charge was declined',
      subscription_expired: (days) =>
        `The subscription expired ${days} ${days === 1 ? 'day' : 'days'} ago`,
      card_expiring: (days) =>
        days === 0
          ? 'The card expires today'
          : `The card expires in ${days} ${days === 1 ? 'day' : 'days'}`,
    },
  },
  rules: {
    charge_failed: 'Charge declined',
    subscription_expired: 'Subscription expired',
    card_expiring: 'Card expiring',
  },
  priorities: {
    high: 'High',
    medium: 'Medium',
  },
  channels: {
    whatsapp: 'WhatsApp',
    email: 'Email',
  },
  preview: {
    title: 'Message that would go out',
    lead: 'The same event reads differently per channel: WhatsApp gets to the point and carries no subject; email has a subject line and a sign-off.',
    subject: 'Subject',
    noSubject: 'WhatsApp does not use a subject line.',
    upToDate: 'This customer is up to date: no notice is due today.',
    run: 'Run the scheduler cycle',
    runHint: (n) =>
      n === 0
        ? 'No customer has an active rule today.'
        : `Would queue ${n} ${n === 1 ? 'message' : 'messages'} — one per channel of every customer with an active rule.`,
  },
  queue: {
    title: 'Delivery queue',
    lead: 'What a worker would hand over to WhatsApp or the email provider.',
    empty: 'The queue is empty. Run the cycle to fill it.',
    clear: 'Clear queue',
    columns: {
      time: 'Time',
      client: 'Customer',
      channel: 'Channel',
      event: 'Event',
      priority: 'Priority',
      message: 'Message',
    },
  },
  messages: {
    charge_failed: {
      whatsapp: ({ name, amount }) => ({
        subject: null,
        body: `Hi ${name}, we tried to charge your plan${amount} and the payment was declined. Update your payment method so you do not lose the service.`,
      }),
      email: ({ name, business, amount }) => ({
        subject: 'We could not process your payment',
        body: `Hi ${name},\n\nWe tried to process the charge for your plan${amount} and it was declined by your bank. To keep your service active, please update your payment method.\n\nIf you have already sorted it out, you can ignore this message.\n\nThe ${business} team.`,
      }),
    },
    subscription_expired: {
      whatsapp: ({ name }) => ({
        subject: null,
        body: `Hi ${name}, your subscription has expired. Renew it today and keep your benefits running without interruption.`,
      }),
      email: ({ name, business }) => ({
        subject: 'Your subscription has expired',
        body: `Hi ${name},\n\nYour subscription reached its expiry date. Renew it so you do not lose access to your service.\n\nThe ${business} team.`,
      }),
    },
    card_expiring: {
      whatsapp: ({ name }) => ({
        subject: null,
        body: `Hi ${name}, the card on file for your plan is about to expire. Update it to keep the charge from failing.`,
      }),
      email: ({ name, business }) => ({
        subject: 'Your card is about to expire',
        body: `Hi ${name},\n\nThe card linked to your plan is close to expiring. Update your payment details to avoid a declined charge next cycle.\n\nThe ${business} team.`,
      }),
    },
  },
  footer: {
    note: 'Interactive demo. The customers and amounts are fictional and the simulation runs in your browser: no message is sent and the business signing them does not exist.',
    by: 'A CTG Code module',
    href: 'https://ctgcode.com/en',
  },
};

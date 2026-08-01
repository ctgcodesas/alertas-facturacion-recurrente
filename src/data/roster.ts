export type Channel = 'whatsapp' | 'email';

export interface Client {
  id: string;
  name: string;
  channels: Channel[];
  /** Monto del cobro recurrente, en la moneda del rubro. */
  amount: number;
  /** Días hasta el fin de la suscripción; negativo si ya venció. */
  subscriptionEndsInDays: number;
  /** Días hasta el vencimiento de la tarjeta, o `null` si no hay tarjeta. */
  cardExpiresInDays: number | null;
  /** El último cobro fue rechazado por la entidad. */
  chargeFailed: boolean;
}

export interface Sector {
  key: string;
  /** Nombre del comercio que firma los mensajes. */
  business: string;
  currency: string;
  clients: Client[];
}

/**
 * Padrón de ejemplo. No vive en los archivos de idioma porque son nombres
 * propios y cifras: idénticos en español y en inglés, y duplicarlos solo
 * abriría la puerta a que los dos padrones se separaran con el tiempo.
 *
 * Las fechas se guardan como días relativos, no absolutos: así el panel dice
 * lo mismo el día que se compila y seis meses después, y el HTML generado en
 * el build coincide con lo que pinta el navegador al hidratar.
 *
 * Cada rubro trae los tres casos que disparan una regla —cobro rechazado,
 * suscripción vencida y tarjeta por vencer— más clientes al día, para que la
 * demo pueda enseñar tanto lo que avisa como lo que calla.
 */
export const SECTORS: Sector[] = [
  {
    key: 'gimnasio',
    business: 'FitZone',
    currency: 'COP',
    clients: [
      { id: 'C-204', name: 'Ana Restrepo', channels: ['whatsapp'], amount: 80000, subscriptionEndsInDays: 20, cardExpiresInDays: 40, chargeFailed: true },
      { id: 'C-118', name: 'Carlos Mora', channels: ['email'], amount: 128000, subscriptionEndsInDays: -1, cardExpiresInDays: null, chargeFailed: false },
      { id: 'C-377', name: 'Luisa Peña', channels: ['whatsapp', 'email'], amount: 64000, subscriptionEndsInDays: 30, cardExpiresInDays: 5, chargeFailed: false },
      { id: 'C-090', name: 'Pedro Gómez', channels: ['email'], amount: 160000, subscriptionEndsInDays: 15, cardExpiresInDays: 60, chargeFailed: true },
      { id: 'C-251', name: 'Sofía Lara', channels: ['whatsapp'], amount: 96000, subscriptionEndsInDays: 25, cardExpiresInDays: 90, chargeFailed: false },
      { id: 'C-432', name: 'Andrés Ruiz', channels: ['whatsapp', 'email'], amount: 48000, subscriptionEndsInDays: -2, cardExpiresInDays: null, chargeFailed: false },
    ],
  },
  {
    key: 'coworking',
    business: 'Nodo Central',
    currency: 'COP',
    clients: [
      { id: 'M-011', name: 'Estudio Lienzo', channels: ['email'], amount: 450000, subscriptionEndsInDays: 12, cardExpiresInDays: 3, chargeFailed: false },
      { id: 'M-024', name: 'Marcela Ibáñez', channels: ['whatsapp', 'email'], amount: 210000, subscriptionEndsInDays: 18, cardExpiresInDays: 55, chargeFailed: true },
      { id: 'M-037', name: 'Taller Ánfora', channels: ['email'], amount: 680000, subscriptionEndsInDays: -5, cardExpiresInDays: null, chargeFailed: false },
      { id: 'M-042', name: 'Julián Ferrer', channels: ['whatsapp'], amount: 180000, subscriptionEndsInDays: 40, cardExpiresInDays: 120, chargeFailed: false },
      { id: 'M-058', name: 'Colectivo Norte', channels: ['whatsapp', 'email'], amount: 520000, subscriptionEndsInDays: 7, cardExpiresInDays: 6, chargeFailed: false },
      { id: 'M-063', name: 'Rocío Salgado', channels: ['email'], amount: 195000, subscriptionEndsInDays: 60, cardExpiresInDays: 200, chargeFailed: false },
    ],
  },
  {
    key: 'saas',
    business: 'Helio',
    currency: 'USD',
    clients: [
      { id: 'S-1042', name: 'Talleres Bravo', channels: ['email'], amount: 79, subscriptionEndsInDays: 22, cardExpiresInDays: 2, chargeFailed: false },
      { id: 'S-1067', name: 'ServiTec Caribe', channels: ['whatsapp', 'email'], amount: 149, subscriptionEndsInDays: 9, cardExpiresInDays: 88, chargeFailed: true },
      { id: 'S-1103', name: 'Móvil Express', channels: ['email'], amount: 39, subscriptionEndsInDays: -3, cardExpiresInDays: null, chargeFailed: false },
      { id: 'S-1118', name: 'Electro Sur', channels: ['whatsapp'], amount: 99, subscriptionEndsInDays: 33, cardExpiresInDays: 45, chargeFailed: false },
      { id: 'S-1140', name: 'RepaMotos', channels: ['whatsapp', 'email'], amount: 59, subscriptionEndsInDays: 14, cardExpiresInDays: 7, chargeFailed: false },
      { id: 'S-1155', name: 'Duarte y Cía.', channels: ['email'], amount: 249, subscriptionEndsInDays: 50, cardExpiresInDays: 150, chargeFailed: false },
    ],
  },
];

import { useMemo, useState } from 'react';
import {
  AtSign,
  BellRing,
  CalendarClock,
  CircleAlert,
  MessageCircle,
  Play,
  Trash2,
  Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/dashboard/StatCard';
import { SECTORS, type Channel, type Client } from '@/data/roster';
import { t } from '@/locales';
import type { EventType, Priority } from '@/locales/types';
import { cn } from '@/lib/utils';

/** Días de anticipación con los que se avisa que una tarjeta está por vencer. */
const CARD_NOTICE_DAYS = 7;

const PRIORITY: Record<EventType, Priority> = {
  charge_failed: 'high',
  subscription_expired: 'high',
  card_expiring: 'medium',
};

const CHANNEL_ICONS: Record<Channel, typeof AtSign> = {
  whatsapp: MessageCircle,
  email: AtSign,
};

interface QueuedAlert {
  key: number;
  time: string;
  clientName: string;
  channel: Channel;
  event: EventType;
  priority: Priority;
  subject: string | null;
  body: string;
}

/**
 * Qué evento aplica hoy a un cliente, por prioridad: cargo rechazado →
 * suscripción vencida → tarjeta por vencer. Si nada aplica, está al día y no
 * se le envía nada — que el sistema calle también es parte de lo que enseña.
 */
function dueEvent(client: Client): EventType | null {
  if (client.chargeFailed) return 'charge_failed';
  if (client.subscriptionEndsInDays < 0) return 'subscription_expired';
  if (client.cardExpiresInDays !== null && client.cardExpiresInDays <= CARD_NOTICE_DAYS) {
    return 'card_expiring';
  }
  return null;
}

/** Días que se muestran junto a la regla, según cuál se disparó. */
function ruleDays(client: Client, event: EventType): number {
  if (event === 'subscription_expired') return Math.abs(client.subscriptionEndsInDays);
  if (event === 'card_expiring') return client.cardExpiresInDays ?? 0;
  return 0;
}

export function BillingAlertsDashboard() {
  const [sectorKey, setSectorKey] = useState(SECTORS[0]!.key);
  const sector = SECTORS.find((s) => s.key === sectorKey) ?? SECTORS[0]!;

  const [clientId, setClientId] = useState(sector.clients[0]!.id);
  const [channel, setChannel] = useState<Channel>(sector.clients[0]!.channels[0]!);
  const [queue, setQueue] = useState<QueuedAlert[]>([]);

  const client = sector.clients.find((c) => c.id === clientId) ?? sector.clients[0]!;
  const event = dueEvent(client);

  const money = useMemo(
    () =>
      new Intl.NumberFormat(t.lang === 'en' ? 'en-US' : 'es-CO', {
        style: 'currency',
        currency: sector.currency,
        maximumFractionDigits: 0,
      }),
    [sector.currency],
  );

  const dueClients = useMemo(
    () => sector.clients.filter((c) => dueEvent(c) !== null),
    [sector],
  );

  const pendingMessages = useMemo(
    () => dueClients.reduce((n, c) => n + c.channels.length, 0),
    [dueClients],
  );

  function build(target: Client, targetChannel: Channel, targetEvent: EventType) {
    return t.messages[targetEvent][targetChannel]({
      name: target.name,
      business: sector.business,
      amount: ` ${money.format(target.amount)}`,
    });
  }

  function changeSector(key: string) {
    const next = SECTORS.find((s) => s.key === key) ?? SECTORS[0]!;
    setSectorKey(key);
    setClientId(next.clients[0]!.id);
    setChannel(next.clients[0]!.channels[0]!);
    setQueue([]);
  }

  function selectClient(next: Client) {
    setClientId(next.id);
    // El canal elegido puede no existir en el cliente nuevo: se cae al primero
    // que ese cliente sí tenga configurado.
    if (!next.channels.includes(channel)) setChannel(next.channels[0]!);
  }

  /**
   * Un ciclo del planificador: recorre el padrón, evalúa la regla del día y
   * encola un mensaje por cada canal que el cliente configuró (quien tiene los
   * dos recibe ambos).
   */
  function runCycle() {
    const time = new Date().toLocaleTimeString(t.lang === 'en' ? 'en-US' : 'es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const generated: QueuedAlert[] = [];
    for (const c of sector.clients) {
      const e = dueEvent(c);
      if (!e) continue;
      for (const ch of c.channels) {
        const { subject, body } = build(c, ch, e);
        generated.push({
          key: Date.now() + generated.length,
          time,
          clientName: c.name,
          channel: ch,
          event: e,
          priority: PRIORITY[e],
          subject,
          body,
        });
      }
    }

    setQueue((prev) => [...generated, ...prev].slice(0, 60));
  }

  const preview = event ? build(client, channel, event) : null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.page.title}</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{t.page.lead}</p>
        </div>
        <Tabs value={sectorKey} onValueChange={changeSector}>
          <TabsList aria-label={t.header.sectorGroupLabel}>
            {SECTORS.map((s) => (
              <TabsTrigger key={s.key} value={s.key}>
                {t.sectorLabels[s.key] ?? s.key}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t.kpis.clients} value={sector.clients.length} icon={Users} />
        <StatCard
          label={t.kpis.due}
          value={dueClients.length}
          icon={CalendarClock}
          tone="warning"
        />
        <StatCard label={t.kpis.queued} value={queue.length} icon={BellRing} />
        <StatCard
          label={t.kpis.highPriority}
          value={queue.filter((a) => a.priority === 'high').length}
          icon={CircleAlert}
          tone="destructive"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="gap-0 pb-0 lg:col-span-3">
          <CardHeader className="pb-4">
            <CardTitle>{t.roster.title}</CardTitle>
            <CardDescription>{t.roster.lead}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">{t.roster.columns.client}</TableHead>
                  <TableHead>{t.roster.columns.amount}</TableHead>
                  <TableHead>{t.roster.columns.channels}</TableHead>
                  <TableHead className="pr-6">{t.roster.columns.rule}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sector.clients.map((c) => {
                  const e = dueEvent(c);
                  const selected = c.id === client.id;
                  return (
                    <TableRow
                      key={c.id}
                      onClick={() => selectClient(c)}
                      className={cn('cursor-pointer', selected && 'bg-primary/5')}
                    >
                      <TableCell className="pl-6">
                        {/*
                          El clic en toda la fila es comodidad de ratón; quien
                          navega con teclado o lector de pantalla necesita un
                          control de verdad, así que el nombre es el botón.
                        */}
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            selectClient(c);
                          }}
                          className="focus-visible:ring-ring/50 rounded text-left font-medium outline-none focus-visible:ring-[3px]"
                        >
                          {c.name}
                        </button>
                        <span className="text-muted-foreground ml-2 font-mono text-xs">{c.id}</span>
                        {e ? (
                          <p className="text-muted-foreground mt-0.5 text-xs whitespace-normal">
                            {t.roster.detail[e](ruleDays(c, e))}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="tabular">{money.format(c.amount)}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5">
                          {c.channels.map((ch) => {
                            const Icon = CHANNEL_ICONS[ch];
                            return (
                              <span
                                key={ch}
                                title={t.channels[ch]}
                                className="text-muted-foreground inline-flex items-center"
                              >
                                <Icon className="size-4" aria-hidden="true" />
                                <span className="sr-only">{t.channels[ch]}</span>
                              </span>
                            );
                          })}
                        </span>
                      </TableCell>
                      <TableCell className="pr-6">
                        {e ? (
                          <Badge variant={PRIORITY[e] === 'high' ? 'destructive' : 'warning'}>
                            {t.rules[e]}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">{t.roster.upToDate}</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t.preview.title}</CardTitle>
            <CardDescription>{t.preview.lead}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {client.channels.map((ch) => {
                const Icon = CHANNEL_ICONS[ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    aria-pressed={ch === channel}
                    onClick={() => setChannel(ch)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                      'focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]',
                      ch === channel
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'text-muted-foreground hover:bg-accent/60',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t.channels[ch]}
                  </button>
                );
              })}
            </div>

            {preview && event ? (
              <div className="bg-muted/40 rounded-lg border p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge variant={PRIORITY[event] === 'high' ? 'destructive' : 'warning'}>
                    {t.rules[event]}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {t.priorities[PRIORITY[event]]}
                  </span>
                </div>
                {preview.subject ? (
                  <p className="mb-2 text-sm">
                    <span className="text-muted-foreground text-xs tracking-wide uppercase">
                      {t.preview.subject}
                    </span>
                    <br />
                    <span className="font-medium">{preview.subject}</span>
                  </p>
                ) : (
                  <p className="text-muted-foreground mb-2 text-xs">{t.preview.noSubject}</p>
                )}
                <Separator className="my-3" />
                <p className="text-sm leading-relaxed whitespace-pre-line">{preview.body}</p>
              </div>
            ) : (
              <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-sm">
                {t.preview.upToDate}
              </p>
            )}

            <Separator />

            <div>
              <Button className="w-full" onClick={runCycle} disabled={pendingMessages === 0}>
                <Play aria-hidden="true" />
                {t.preview.run}
              </Button>
              <p className="text-muted-foreground mt-2 text-xs">
                {t.preview.runHint(pendingMessages)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 pb-0">
        <CardHeader className="pb-4">
          <CardTitle>{t.queue.title}</CardTitle>
          <CardDescription>{t.queue.lead}</CardDescription>
          {queue.length > 0 ? (
            <CardAction>
              <Button variant="ghost" size="sm" onClick={() => setQueue([])}>
                <Trash2 aria-hidden="true" />
                {t.queue.clear}
              </Button>
            </CardAction>
          ) : null}
        </CardHeader>
        <CardContent className="px-0">
          {queue.length === 0 ? (
            <p className="text-muted-foreground border-t px-6 py-8 text-center text-sm">
              {t.queue.empty}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">{t.queue.columns.time}</TableHead>
                  <TableHead>{t.queue.columns.client}</TableHead>
                  <TableHead>{t.queue.columns.channel}</TableHead>
                  <TableHead>{t.queue.columns.event}</TableHead>
                  <TableHead>{t.queue.columns.priority}</TableHead>
                  <TableHead className="pr-6">{t.queue.columns.message}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queue.map((a) => (
                  <TableRow key={a.key}>
                    <TableCell className="text-muted-foreground tabular pl-6">{a.time}</TableCell>
                    <TableCell>{a.clientName}</TableCell>
                    <TableCell className="text-muted-foreground">{t.channels[a.channel]}</TableCell>
                    <TableCell>{t.rules[a.event]}</TableCell>
                    <TableCell>
                      <Badge variant={a.priority === 'high' ? 'destructive' : 'warning'}>
                        {t.priorities[a.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-md truncate pr-6">
                      {a.subject ? `${a.subject} — ` : ''}
                      {a.body.replace(/\s+/g, ' ')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

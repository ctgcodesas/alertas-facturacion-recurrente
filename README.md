# alertas-facturacion-recurrente

Demo pública del **sistema de alertas de facturación** de CTG Code: un panel de
cobranza preventiva que vigila un padrón de cobro recurrente, decide qué aviso
corresponde hoy a cada cliente y redacta el mensaje para el canal que ese
cliente eligió.

> **Esto es la demo, no el servicio.** La lógica de producción —el backend, el
> planificador que corre por cron, la cola de mensajería y la integración con
> WhatsApp y el proveedor de correo— vive en un repositorio privado. Aquí solo
> está la pieza que se enseña: una simulación que corre entera en el navegador.
> **No se envía ningún mensaje.**

## Qué enseña

Tres reglas, evaluadas en este orden de prioridad:

| Regla               | Se dispara cuando…                          | Prioridad |
| ------------------- | ------------------------------------------- | --------- |
| Cargo rechazado     | El último cobro falló.                      | Alta      |
| Suscripción vencida | La fecha de fin de suscripción ya pasó.     | Alta      |
| Tarjeta por vencer  | La tarjeta vence dentro de 7 días o menos.  | Media     |

Si ninguna aplica, el cliente está **al día** y no recibe nada: que el sistema
también sepa callarse es parte de lo que hay que enseñar.

El mismo evento se redacta distinto según el canal —WhatsApp va al grano y sin
asunto; el correo lleva asunto y firma—, y el botón de ciclo del planificador
encola un mensaje por **cada** canal que el cliente configuró: quien tiene los
dos recibe los dos.

El selector de rubro (gimnasio, coworking, software) cambia el padrón, la
moneda y el negocio que firma, sin tocar las reglas.

## Stack

- **Astro 5** en modo estático, una sola página.
- **Tailwind CSS 4** con la paleta de **shadcn/ui** en variables CSS. El tema
  claro y el oscuro salen de la preferencia del sistema.
- **React 19** solo para la isla del panel (`client:load`); el encabezado, el
  pie y el resto de la página son HTML estático.
- Los componentes de `src/components/ui/` son de shadcn/ui, copiados al
  repositorio como manda su modelo: son código propio y editable, no una
  dependencia.

## Estructura

```
src/
  components/
    ui/                         primitivas de shadcn/ui
    dashboard/                  piezas compartidas (tarjetas de métrica)
    BillingAlertsDashboard.tsx  la isla: reglas, previsualización y cola
  data/roster.ts                padrón de ejemplo por rubro
  locales/{es,en}.ts            texto de la interfaz y plantillas de mensaje
  layouts/Layout.astro          <head>, fuentes y la marca `noindex`
  pages/index.astro             encabezado, pie y montaje de la isla
```

El padrón vive en `data/`, fuera de los archivos de idioma: son nombres propios
y cifras, idénticos en los dos idiomas, y duplicarlos solo abriría la puerta a
que los dos padrones se separaran con el tiempo. Las fechas se guardan como
**días relativos**, nunca absolutas: así el panel dice lo mismo el día que se
compila y seis meses después, y el HTML del build coincide con lo que pinta el
navegador al hidratar.

## Variables de entorno

| Variable        | Para qué                                                           |
| --------------- | ------------------------------------------------------------------ |
| `BASE_PATH`     | Subdirectorio del que cuelga la demo. Sin ella, cuelga de la raíz. |
| `PUBLIC_LOCALE` | `es` (por defecto) o `en`. Se fija en el build, no en ejecución.   |
| `PUBLIC_DEMO`   | Con `true`, la página sale con `noindex, follow`.                  |

`PUBLIC_DEMO` existe porque la demo simula un negocio que no existe: sin
`noindex`, un buscador podría tomarla por una ficha legítima.

## Desarrollo

```bash
bun install
bun run dev
```

Para reproducir el build que se publica:

```bash
BASE_PATH="/automatizacion-alertas-facturacion" PUBLIC_LOCALE="es" PUBLIC_DEMO="true" bun run build
```

## Despliegue

La construye el `deploy.yml` de [ctgcode.com](https://github.com/ctgcode-com/ctgcode.com),
dos veces —una por idioma—, igual que las tres plantillas web. Un push a `main`
dispara ahí un `repository_dispatch` que rehace el sitio.

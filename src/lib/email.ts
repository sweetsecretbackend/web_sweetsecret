import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { publicUrl, uploadBuffer } from "@/lib/r2";
import { formatEuros } from "@/lib/format";
import { cardBrandName, orderNumber } from "@/lib/order-status";
import type { Order, OrderItem } from "@/generated/prisma/client";

// Emails de la tienda (Resend), con la estética de la web: fondo crema, el
// logo oficial (el de la admin), titulares en mayúsculas con su línea en
// cursiva. Maquetados con tablas y estilos en línea (lo único que entienden
// todos los clientes de correo, Outlook incluido).
//
// Remitente: RESEND_FROM_EMAIL (dominio verificado en Resend). Sin él se usa
// el de pruebas de Resend, que SOLO entrega al dueño de la cuenta de Resend.

const C = {
  crema: "#f3ebdf",
  papel: "#fbf7f0",
  tinta: "#2e2a22",
  suave: "#6b6151",
  cordel: "#d9ccb4",
  avellana: "#9b8667",
};
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const INSTAGRAM = "https://www.instagram.com/sweetsecret.atelier";

export const siteUrl = () => (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function sendEmail(to: string, subject: string, html: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Sweet Secret <onboarding@resend.dev>",
    to,
    subject,
    html,
  });
  if (error) {
    console.error(`[email] No se pudo mandar «${subject}» a ${to}:`, error);
    throw new Error(`No se pudo enviar el correo: ${error.message}`);
  }
  console.log(`[email] «${subject}» → ${to} (${data?.id})`);
}

// ── Fotos para el correo ────────────────────────────────────────────────
//
// Las fotos de la web son WebP y el logo es tinta negra sobre transparente (en
// la web se pinta como máscara del color del texto). En un email llegarían
// tal cual: el logo en negro y, en algunos clientes (Gmail en el móvil,
// Outlook), lo transparente como un recuadro negro; Outlook tampoco abre WebP.
// Así que cada foto tiene su versión para el correo, sin transparencias y en
// PNG/JPEG: el logo, con la tinta del color de la web sobre el fondo del email.
// Se crea la primera vez y se guarda en `email/` de R2 (fuera de la galería),
// con un nombre que sale de la foto original: si la admin cambia el logo, sale
// otra versión.
//
// En el correo no se enlazan a R2 sino a nuestro dominio (`/email-foto/…`,
// src/app/email-foto/[file]/route.ts): en España los bloqueos de LaLiga cortan
// a ratos Cloudflare y, quien abriera el correo durante un partido, no vería
// el logo ni las fotos. En local (localhost no se ve desde fuera) van a R2.

const EMAIL_IMAGES_VERSION = "1";
const madeImages = new Map<string, string>();

function emailImageUrl(key: string): string {
  const site = siteUrl();
  const local = /^https?:\/\/(localhost|127\.|192\.168\.|10\.)/.test(site);
  return local ? publicUrl(key) : `${site}/email-foto/${key.slice("email/".length)}`;
}

async function emailImage(src: string, kind: "logo" | "thumb"): Promise<string | null> {
  if (!src.startsWith("http")) return null;
  const id = `${kind}:${src}`;
  const known = madeImages.get(id);
  if (known) return known;
  try {
    const hash = createHash("sha1").update(`${id}:${EMAIL_IMAGES_VERSION}`).digest("hex").slice(0, 16);
    const key = kind === "logo" ? `email/logo-${hash}.png` : `email/foto-${hash}.jpg`;
    const exists = await fetch(publicUrl(key), { method: "HEAD" }).then((r) => r.ok, () => false);
    if (!exists) {
      const input = Buffer.from(await (await fetch(src)).arrayBuffer());
      if (kind === "logo") {
        // La tinta, del color de la web (conserva la forma: el canal alfa).
        const { data, info } = await sharp(input).resize({ width: 480, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(C.tinta.slice(i, i + 2), 16));
        for (let i = 0; i < data.length; i += 4) [data[i], data[i + 1], data[i + 2]] = [r, g, b];
        const png = await sharp(data, { raw: info }).flatten({ background: C.papel }).png({ compressionLevel: 9 }).toBuffer();
        await uploadBuffer(key, png, "image/png");
      } else {
        const jpg = await sharp(input).resize(112, 112, { fit: "cover" }).flatten({ background: C.crema }).jpeg({ quality: 82 }).toBuffer();
        await uploadBuffer(key, jpg, "image/jpeg");
      }
    }
    const url = emailImageUrl(key);
    madeImages.set(id, url);
    return url;
  } catch (err) {
    console.error(`[email] No se pudo preparar la foto ${src}:`, err);
    return null;
  }
}

// ── Piezas ──────────────────────────────────────────────────────────────

async function logoHtml() {
  const logo = await db.siteImage.findUnique({ where: { key: "logo" } }).catch(() => null);
  const url = logo ? await emailImage(logo.url, "logo") : null;
  return url
    ? `<img src="${esc(url)}" alt="Sweet Secret" width="200" style="display:block;margin:0 auto;width:200px;max-width:60%;height:auto;border:0;">`
    : `<span style="font-family:${SERIF};font-style:italic;font-size:30px;color:${C.tinta};">Sweet Secret</span>`;
}

/** Marco común. `title` en mayúsculas; `italic`, la línea en cursiva debajo. */
async function shell({ preheader, title, italic, body }: { preheader: string; title: string; italic?: string; body: string }) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.crema};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.crema};">
<tr><td align="center" style="padding:28px 12px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.papel};border-radius:18px;">
<tr><td align="center" style="padding:36px 28px 8px;">${await logoHtml()}</td></tr>
<tr><td align="center" style="padding:20px 28px 0;font-family:${SANS};color:${C.tinta};">
<div style="font-size:26px;line-height:1.05;font-weight:500;letter-spacing:-0.3px;text-transform:uppercase;">${esc(title)}</div>
${italic ? `<div style="font-family:${SERIF};font-style:italic;font-size:30px;line-height:1.15;">${esc(italic)}</div>` : ""}
</td></tr>
<tr><td style="padding:24px 28px 32px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.tinta};">${body}</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td align="center" style="padding:20px 28px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.suave};">
Sweet Secret Atelier · <a href="${siteUrl()}" style="color:${C.suave};">Tienda</a> · <a href="${INSTAGRAM}" style="color:${C.suave};">Instagram</a>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function button(url: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:26px auto 6px;"><tr>
<td style="background:${C.tinta};border-radius:999px;">
<a href="${esc(url)}" style="display:inline-block;padding:15px 30px;font-family:${SANS};font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:${C.papel};text-decoration:none;">${esc(label)}</a>
</td></tr></table>`;
}

const small = (html: string) => `<p style="margin:18px 0 0;font-size:13px;line-height:1.55;color:${C.suave};">${html}</p>`;
const label = (text: string) =>
  `<div style="font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:${C.suave};margin:0 0 6px;">${esc(text)}</div>`;

const devLink = (what: string, url: string) => {
  // En desarrollo, el enlace también en la terminal: el remitente de pruebas
  // de Resend solo entrega al dueño de la cuenta.
  if (process.env.NODE_ENV === "development") console.log(`[email] ${what}: ${url}`);
};

// ── Cuenta ──────────────────────────────────────────────────────────────

export async function sendVerificationEmail(to: string, name: string, url: string) {
  devLink("confirmar cuenta", url);
  await sendEmail(
    to,
    "Confirma tu email · Sweet Secret",
    await shell({
      preheader: "Un clic y tu cuenta queda lista.",
      title: "Confirma",
      italic: "tu email",
      body: `<p style="margin:0;">Hola ${esc(name)}, gracias por crear tu cuenta en Sweet Secret.</p>
<p style="margin:12px 0 0;">Para terminar, confirma que este email es tuyo:</p>
${button(url, "Confirmar mi email")}
${small("El enlace caduca en 24 horas. Si no has creado tú la cuenta, ignora este correo.")}`,
    }),
  );
}

/** Alguien intentó registrarse con un email que ya tiene cuenta (la web no
 *  dice si existe, para no desvelar quién está registrado). */
export async function sendAlreadyRegisteredEmail(to: string, name: string) {
  await sendEmail(
    to,
    "Ya tienes cuenta · Sweet Secret",
    await shell({
      preheader: "Tu email ya tiene una cuenta en Sweet Secret.",
      title: "Ya tienes",
      italic: "cuenta",
      body: `<p style="margin:0;">Hola ${esc(name)}, alguien (seguramente tú) ha intentado crear una cuenta con este email, pero ya tienes una.</p>
${button(`${siteUrl()}/login`, "Entrar")}
${small(`¿No recuerdas la contraseña? <a href="${siteUrl()}/forgot-password" style="color:${C.tinta};">Elige otra</a>. Si no has sido tú, ignora este correo.`)}`,
    }),
  );
}

export async function sendResetPasswordEmail(to: string, url: string) {
  devLink("restablecer contraseña", url);
  await sendEmail(
    to,
    "Elige otra contraseña · Sweet Secret",
    await shell({
      preheader: "El enlace para elegir otra contraseña.",
      title: "Elige otra",
      italic: "contraseña",
      body: `<p style="margin:0;">Has pedido cambiar la contraseña de tu cuenta. Pulsa el botón para elegir una nueva:</p>
${button(url, "Elegir contraseña")}
${small("El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo: tu contraseña no cambia.")}`,
    }),
  );
}

// ── Pedidos ─────────────────────────────────────────────────────────────

type FullOrder = Order & { items: OrderItem[]; user: { email: string; name: string } };

/** Su página en el historial de pedidos (/pedidos/7; pide entrar si hace falta). */
const orderUrl = (order: FullOrder) => `${siteUrl()}/pedidos/${order.number}`;

const selectionsOf = (item: OrderItem) =>
  Array.isArray(item.selections) ? (item.selections as { label: string; value: string }[]) : [];

async function itemsTable(order: FullOrder) {
  const thumbs = await Promise.all(order.items.map((item) => (item.imageUrl ? emailImage(item.imageUrl, "thumb") : null)));
  const rows = order.items
    .map((item, k) => {
      const sel = selectionsOf(item)
        .map((s) => esc(s.value))
        .join(" · ");
      const thumb = thumbs[k];
      const img = thumb
        ? `<img src="${esc(thumb)}" alt="" width="56" height="56" style="display:block;width:56px;height:56px;background:${C.crema};border:0;">`
        : `<div style="width:56px;height:56px;background:${C.crema};"></div>`;
      return `<tr>
<td width="56" valign="top" style="padding:12px 14px 12px 0;border-bottom:1px solid ${C.cordel};">${img}</td>
<td valign="top" style="padding:12px 0;border-bottom:1px solid ${C.cordel};font-size:14px;line-height:1.45;">
<div style="font-weight:600;">${esc(item.name)}</div>
${sel ? `<div style="color:${C.suave};font-size:13px;">${sel}</div>` : ""}
${item.backorder ? `<div style="color:${C.suave};font-size:12px;">Por encargo</div>` : ""}
<div style="color:${C.suave};font-size:13px;">${item.quantity} × ${formatEuros(Number(item.unitPrice))}</div>
</td>
<td valign="top" align="right" style="padding:12px 0 12px 10px;border-bottom:1px solid ${C.cordel};font-size:14px;white-space:nowrap;">${formatEuros(Number(item.unitPrice) * item.quantity)}</td>
</tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:${SANS};color:${C.tinta};">${rows}</table>`;
}

function totalsTable(order: FullOrder) {
  const shipping = Number(order.shippingCost ?? 0);
  const total = Number(order.total);
  const row = (k: string, v: string, strong = false) =>
    `<tr><td style="padding:3px 0;font-size:${strong ? 16 : 14}px;${strong ? "font-weight:600;" : `color:${C.suave};`}">${k}</td><td align="right" style="padding:3px 0;font-size:${strong ? 16 : 14}px;${strong ? "font-weight:600;" : `color:${C.suave};`}">${v}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-family:${SANS};color:${C.tinta};">
${row("Subtotal", formatEuros(total - shipping))}
${row("Envío", shipping === 0 ? "Gratis" : formatEuros(shipping))}
${row("Total", formatEuros(total), true)}
</table>`;
}

function addressHtml(order: FullOrder) {
  return [
    esc(order.shippingFullName),
    esc(order.shippingAddress),
    `${esc(order.shippingPostalCode)} ${esc(order.shippingCity)} (${esc(order.shippingProvince)})`,
    esc(order.shippingPhone),
  ]
    .filter(Boolean)
    .join("<br>");
}

function numberPill(order: FullOrder) {
  const date = order.createdAt.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 22px;"><tr>
<td style="border:1px solid ${C.tinta};border-radius:999px;padding:7px 16px;font-family:${SANS};font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Pedido ${orderNumber(order.number)}</td>
</tr></table>
<p style="margin:0 0 18px;text-align:center;font-size:13px;color:${C.suave};">${date}</p>`;
}

export async function sendOrderConfirmation(order: FullOrder) {
  const to = order.email ?? order.user.email;
  const backorder = order.items.some((i) => i.backorder);
  await sendEmail(
    to,
    `Pedido ${orderNumber(order.number)} confirmado · Sweet Secret`,
    await shell({
      preheader: `Hemos recibido tu pedido ${orderNumber(order.number)}. Te avisaremos cuando salga.`,
      title: "Gracias por",
      italic: "tu pedido",
      body: `${numberPill(order)}
<p style="margin:0;">Hola ${esc(order.shippingFullName || order.user.name)}, el pago se ha completado y ya tenemos tu pedido. Lo preparamos a mano y te escribiremos en cuanto salga.</p>
${backorder ? `<p style="margin:12px 0 0;">Algunas cajas van <strong>por encargo</strong>: se preparan en unos días.</p>` : ""}
<div style="margin-top:24px;">${label("Lo que has pedido")}${await itemsTable(order)}${totalsTable(order)}</div>
<div style="margin-top:24px;">${label("Se envía a")}<p style="margin:0;font-size:14px;">${addressHtml(order)}</p></div>
${order.notes ? `<div style="margin-top:20px;">${label("Tus notas")}<p style="margin:0;font-size:14px;">${esc(order.notes)}</p></div>` : ""}
${button(orderUrl(order), "Ver tu pedido")}
${order.paymentCardLast4 ? small(`Pagado con tarjeta ${esc(cardBrandName(order.paymentCardBrand))} acabada en ${esc(order.paymentCardLast4)}.`) : ""}
${small(`¿Alguna duda? Escríbenos por <a href="${INSTAGRAM}" style="color:${C.tinta};">Instagram</a> con tu número de pedido.`)}`,
    }),
  );
}

export async function sendOrderShipped(order: FullOrder) {
  const to = order.email ?? order.user.email;
  await sendEmail(
    to,
    `Tu pedido ${orderNumber(order.number)} va de camino · Sweet Secret`,
    await shell({
      preheader: "Tu pedido ya ha salido.",
      title: "Tu pedido va",
      italic: "de camino",
      body: `${numberPill(order)}
<p style="margin:0;">Hola ${esc(order.shippingFullName || order.user.name)}, tu pedido ya ha salido hacia:</p>
<p style="margin:12px 0 0;font-size:14px;">${addressHtml(order)}</p>
<div style="margin-top:24px;">${label("Lo que va dentro")}${await itemsTable(order)}</div>
${button(orderUrl(order), "Ver tu pedido")}
${small(`Si tienes cualquier duda, escríbenos por <a href="${INSTAGRAM}" style="color:${C.tinta};">Instagram</a>.`)}`,
    }),
  );
}

/** Aviso a la tienda de un pedido nuevo (solo si ORDERS_NOTIFY_EMAIL está puesto). */
export async function sendNewOrderNotice(order: FullOrder) {
  const to = process.env.ORDERS_NOTIFY_EMAIL;
  if (!to) return;
  await sendEmail(
    to,
    `Nuevo pedido ${orderNumber(order.number)} · ${formatEuros(Number(order.total))}`,
    await shell({
      preheader: `${order.shippingFullName ?? order.user.email} · ${formatEuros(Number(order.total))}`,
      title: "Nuevo",
      italic: "pedido",
      body: `${numberPill(order)}
${await itemsTable(order)}${totalsTable(order)}
<div style="margin-top:24px;">${label("Envío")}<p style="margin:0;font-size:14px;">${addressHtml(order)}<br>${esc(order.email ?? order.user.email)}</p></div>
${order.notes ? `<div style="margin-top:20px;">${label("Notas")}<p style="margin:0;font-size:14px;">${esc(order.notes)}</p></div>` : ""}
${button(`${siteUrl()}/admin/pedidos?pedido=${order.number}`, "Ver en el panel")}`,
    }),
  );
}


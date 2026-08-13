import { Resend } from "resend";

async function sendEmail(to: string, subject: string, html: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Sweet Secret Atelier <onboarding@resend.dev>",
    to,
    subject,
    html,
  });

  if (error) {
    console.error(`[resend] Failed to send email to ${to}:`, error);
    throw new Error(`No se pudo enviar el correo: ${error.message}`);
  }

  console.log(`[resend] Email sent to ${to} (id: ${data?.id})`);
}

function emailShell(bodyHtml: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #40382d;">
      <h1 style="font-size: 20px;">Sweet Secret Atelier</h1>
      ${bodyHtml}
      <p style="color:#8a7a6a; font-size:13px; margin-top:24px;">
        Si no fuiste tú quien lo pidió, puedes ignorar este correo.
      </p>
    </div>
  `;
}

function actionButton(url: string, label: string) {
  return `
    <p>
      <a
        href="${url}"
        style="display:inline-block; background:#d99188; color:#ffffff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:600;"
      >
        ${label}
      </a>
    </p>
  `;
}

export async function sendVerificationEmail(to: string, url: string) {
  await sendEmail(
    to,
    "Confirma tu cuenta — Sweet Secret Atelier",
    emailShell(`
      <p>Gracias por registrarte. Confirma tu cuenta haciendo clic en el siguiente botón:</p>
      ${actionButton(url, "Confirmar mi cuenta")}
    `),
  );
}

export async function sendResetPasswordEmail(to: string, url: string) {
  await sendEmail(
    to,
    "Restablece tu contraseña — Sweet Secret Atelier",
    emailShell(`
      <p>Pediste restablecer tu contraseña. Haz clic en el siguiente botón para elegir una nueva (el enlace caduca en un rato, por seguridad):</p>
      ${actionButton(url, "Restablecer contraseña")}
    `),
  );
}

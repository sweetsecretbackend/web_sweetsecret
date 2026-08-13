import { Resend } from "resend";

export async function sendVerificationEmail(to: string, url: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Sweet Secret Atelier <onboarding@resend.dev>",
    to,
    subject: "Confirma tu cuenta — Sweet Secret Atelier",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #40382d;">
        <h1 style="font-size: 20px;">Sweet Secret Atelier</h1>
        <p>Gracias por registrarte. Confirmá tu cuenta haciendo clic en el siguiente botón:</p>
        <p>
          <a
            href="${url}"
            style="display:inline-block; background:#d99188; color:#ffffff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:600;"
          >
            Confirmar mi cuenta
          </a>
        </p>
        <p style="color:#8a7a6a; font-size:13px; margin-top:24px;">
          Si no creaste esta cuenta, podés ignorar este correo.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error(`[resend] Failed to send verification email to ${to}:`, error);
    throw new Error(`No se pudo enviar el correo de verificación: ${error.message}`);
  }

  console.log(`[resend] Verification email sent to ${to} (id: ${data?.id})`);
}

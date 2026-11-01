import Link from "next/link";
import { requestPasswordReset } from "./actions";

// Esqueleto sin diseño (Fase 0). Rediseño en la Fase 8.
export default function ForgotPasswordPage() {
  return (
    <div className="pieza pieza-estano p-6">
      <h1>Olvidé mi contraseña</h1>
      <p>Escribe tu email y te mandamos un enlace para elegir una contraseña nueva.</p>
      <form action={requestPasswordReset}>
        <input name="email" type="email" placeholder="Email" required />
        <button type="submit">Enviar enlace</button>
      </form>
      <Link href="/login">Volver a iniciar sesión</Link>
    </div>
  );
}

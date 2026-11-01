import Link from "next/link";
import { resetPassword } from "./actions";

// Esqueleto sin diseño (Fase 0). Rediseño en la Fase 8.
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token) {
    return (
      <div className="pieza pieza-estano p-6">
        <h1>Enlace inválido</h1>
        <p className="pieza pieza-estano p-6">
          Este enlace no es válido o ha caducado.{" "}
          <Link href="/forgot-password">Pide uno nuevo</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="pieza pieza-estano p-6">
      <h1>Elige una contraseña nueva</h1>
      {error && <p role="alert">{error}</p>}
      <form action={resetPassword}>
        <input type="hidden" name="token" value={token} />
        <input name="newPassword" type="password" placeholder="Contraseña nueva" required minLength={6} />
        <input name="confirmPassword" type="password" placeholder="Confirma la contraseña" required minLength={6} />
        <button type="submit">Guardar contraseña</button>
      </form>
    </div>
  );
}

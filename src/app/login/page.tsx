import Link from "next/link";
import { login } from "./actions";

// Esqueleto sin diseño (Fase 0). Rediseño en la Fase 8.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <div className="pieza pieza-estano p-6">
      <h1>Iniciar sesión</h1>
      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}
      <form action={login}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Contraseña" required />
        <button type="submit">Entrar</button>
      </form>
      <p className="pieza pieza-estano p-6">
        <Link href="/forgot-password">¿Olvidaste tu contraseña?</Link> ·{" "}
        <Link href="/signup">Crear cuenta</Link>
      </p>
    </div>
  );
}

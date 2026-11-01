import Link from "next/link";
import { signup } from "../login/actions";

// Esqueleto sin diseño (Fase 0). Rediseño en la Fase 8.
export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="pieza pieza-estano p-6">
      <h1>Crear cuenta</h1>
      {error && <p role="alert">{error}</p>}
      <form action={signup}>
        <input name="fullName" type="text" placeholder="Nombre" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Contraseña" required minLength={6} />
        <button type="submit">Registrarme</button>
      </form>
      <p className="pieza pieza-estano p-6">
        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
      </p>
    </div>
  );
}

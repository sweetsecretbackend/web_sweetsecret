import type { NextConfig } from "next";

const r2PublicHostname = process.env.R2_PUBLIC_URL
  ? new URL(process.env.R2_PUBLIC_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  // Allows testing the dev server from other devices on the local network
  // (e.g. a phone) without Next.js blocking hot-reload/client assets as
  // cross-origin requests.
  // *.ts.net: abrir el servidor de desarrollo desde el móvil por Tailscale
  // (`tailscale serve --bg 3000`, ver COMANDOS.md).
  allowedDevOrigins: ["192.168.56.1", "**.ts.net"],
  // La cesta se llamaba /cart (enlaces antiguos).
  async redirects() {
    return [{ source: "/cart", destination: "/cesta", permanent: true }];
  },
  images: {
    // 90: las fotos del sitio (fondos a pantalla completa), que a 75 se
    // notaban blandas; 75 para el resto (tarjetas, miniaturas).
    qualities: [75, 90],
    // Todas las fotos pasan por el optimizador (/_next/image): el navegador
    // nunca las pide a R2 directamente, solo a nuestro dominio. Así se ven
    // aunque el acceso a Cloudflare esté cortado en la red del visitante
    // (los bloqueos de LaLiga en España).
    remotePatterns: [
      // Default Cloudflare R2 public bucket domain.
      { protocol: "https", hostname: "*.r2.dev" },
      // Custom domain, if R2_PUBLIC_URL points to one instead.
      ...(r2PublicHostname
        ? [{ protocol: "https" as const, hostname: r2PublicHostname }]
        : []),
    ],
  },
};

export default nextConfig;

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function buildCspHeader({ isDev }) {
  // Note: Spline currently requires `unsafe-eval` (uses `new Function(...)`).
  // In dev we allow it so the app can run; in prod we keep CSP strict and rely on
  // an in-app error boundary fallback (so the site still renders if Spline is blocked).
  const scriptSrc = ["'self'", "'unsafe-inline'", 'https://api.emailjs.com'];
  if (isDev) scriptSrc.push("'unsafe-eval'");

  const connectSrc = ["'self'", 'https://api.emailjs.com', 'https://prod.spline.design'];
  // Vite HMR uses WebSocket; `self` does not match ws:// for http origins.
  if (isDev) connectSrc.push('ws:', 'wss:');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    `connect-src ${connectSrc.join(' ')}`,
    'frame-src https://my.spline.design https://prod.spline.design',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve' || mode === 'development';
  const cspHeader = buildCspHeader({ isDev });

  return {
    plugins: [react()],
    server: {
      headers: {
        'Content-Security-Policy': cspHeader,
      },
    },
    preview: {
      headers: {
        'Content-Security-Policy': cspHeader,
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            router: ['react-router-dom'],
            gsap: ['gsap', 'gsap/ScrollTrigger'],
          },
        },
      },
    },
  };
});

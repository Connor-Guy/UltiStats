import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Content Security Policy: tells the browser which sources it may load
// scripts, styles, fonts, and data from. If an attacker ever managed to
// inject a <script> into the page (XSS), the browser would refuse to run
// it, which protects users' login sessions.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'", // only our own bundled JavaScript
  "style-src 'self' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data:",
  'connect-src https://*.supabase.co wss://*.supabase.co', // only talk to Supabase
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

// Adds the policy to index.html, but only in the production build
// ("apply: 'build'"), because the dev server needs inline scripts for hot reload.
function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<head>',
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
});

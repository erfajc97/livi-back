#!/usr/bin/env node
// Sube a Render las variables de producción de `.env.render` (no se versiona).
// Se ejecuta solo en cada `git push` (hook .githooks/pre-push) o a mano:
//   npm run render:env
//
// .env.render:
//   RENDER_API_KEY=rnd_...        (Render → Account Settings → API Keys)
//   RENDER_SERVICE_ID=srv-...     (Render → servicio → Settings, arriba)
//   CLAVE=valor                   (todo lo demás se sube al servicio tal cual)
//
// Solo toca las claves listadas: DATABASE_URL, JWT_SECRET y las demás que
// Render genera o enlaza quedan intactas. No hace falta pegar nada en el
// dashboard. Si falta el archivo o las credenciales, el push sigue normal.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FILE = resolve(process.cwd(), '.env.render');
const CONFIG_KEYS = new Set(['RENDER_API_KEY', 'RENDER_SERVICE_ID']);

if (!existsSync(FILE)) {
  console.log('[render-env] no hay .env.render, se omite la sincronización.');
  process.exit(0);
}

const vars = {};
for (const raw of readFileSync(FILE, 'utf8').split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const eq = line.indexOf('=');
  if (eq < 1) continue;
  const key = line.slice(0, eq).trim();
  let value = line.slice(eq + 1).trim();
  if (/^(".*"|'.*')$/.test(value)) value = value.slice(1, -1);
  vars[key] = value;
}

const apiKey = vars.RENDER_API_KEY || process.env.RENDER_API_KEY;
const serviceId = vars.RENDER_SERVICE_ID || process.env.RENDER_SERVICE_ID;
if (!apiKey || !serviceId) {
  console.log('[render-env] faltan RENDER_API_KEY / RENDER_SERVICE_ID, se omite.');
  process.exit(0);
}

const entries = Object.entries(vars).filter(
  ([k, v]) => !CONFIG_KEYS.has(k) && v !== '',
);
let failed = 0;
for (const [key, value] of entries) {
  const res = await fetch(
    `https://api.render.com/v1/services/${serviceId}/env-vars/${encodeURIComponent(key)}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ value }),
    },
  );
  if (!res.ok) {
    failed++;
    console.error(`[render-env] ${key}: HTTP ${res.status} ${await res.text()}`);
  }
}
console.log(
  `[render-env] ${entries.length - failed}/${entries.length} variables subidas a ${serviceId}.`,
);
// Nunca bloquea el push: Render sigue desplegando con lo que ya tenga.
process.exit(0);

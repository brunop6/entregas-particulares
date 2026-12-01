/**
 * Starts the Auth and Firestore emulators with the developer account already authorized (RNF-DEV-1).
 *
 *   npm run emulators                          clean session (only the authorized user)
 *   npm run emulators -- --import              loads the last export
 *   npm run emulators -- --export              saves the data when the session ends (overwrites the last export)
 *   npm run emulators -- --import --export     continues from the last export and saves again
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const AUTHORIZED_EMAIL = 'peresbruno6@gmail.com';
const PROJECT_ID = 'entregas-particulares';
const DATA_DIR = '.emulator-data';
const AUTH_URL = 'http://127.0.0.1:9099';
const FIRESTORE_URL = 'http://127.0.0.1:8080';
const STARTUP_TIMEOUT_MS = 90_000;
/** Accepted by both emulators as an administrator credential (bypasses Security Rules). */
const ADMIN_HEADERS = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

const log = (message) => console.log(`[emulators] ${message}`);

function fail(message) {
  console.error(`[emulators] ${message}`);
  process.exit(1);
}

function readOptions() {
  try {
    return parseArgs({ options: { import: { type: 'boolean' }, export: { type: 'boolean' } } }).values;
  } catch (error) {
    return fail(`${error.message}\nUso: npm run emulators -- [--import] [--export]`);
  }
}

async function isUp(url) {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

async function waitUntilUp(url) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;
  while (!(await isUp(url))) {
    if (Date.now() > deadline) throw new Error(`o emulador em ${url} não respondeu a tempo`);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

async function request(url, init) {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${init.method} ${url} → ${response.status} ${await response.text()}`);
  return response.json();
}

/** Google account in the Auth emulator, so it shows up in the sign-in popup. Keeps an existing one. */
async function ensureAuthUser() {
  const { users } = await request(`${AUTH_URL}/identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts:lookup`, {
    method: 'POST',
    headers: ADMIN_HEADERS,
    body: JSON.stringify({ email: [AUTHORIZED_EMAIL] }),
  });
  if (users?.length) return;
  const claims = { sub: 'dev-authorized-user', email: AUTHORIZED_EMAIL, email_verified: true };
  await request(`${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=emulator`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestUri: 'http://localhost',
      postBody: new URLSearchParams({ providerId: 'google.com', id_token: JSON.stringify(claims) }).toString(),
      returnSecureToken: true,
    }),
  });
}

/** `authorizedUsers/{email}`. Keeps the document that came from an import. */
async function ensureAuthorizedDoc() {
  const collection = `${FIRESTORE_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/authorizedUsers`;
  const existing = await fetch(`${collection}/${AUTHORIZED_EMAIL}`, { headers: ADMIN_HEADERS });
  if (existing.ok) return;
  await request(`${collection}?documentId=${encodeURIComponent(AUTHORIZED_EMAIL)}`, {
    method: 'POST',
    headers: ADMIN_HEADERS,
    body: JSON.stringify({
      fields: { email: { stringValue: AUTHORIZED_EMAIL }, createdAt: { integerValue: String(Date.now()) } },
    }),
  });
}

const options = readOptions();
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const hasExport = existsSync(`${DATA_DIR}/firebase-export-metadata.json`);

if (options.import && !hasExport) fail(`não há export em ${DATA_DIR}/. Rode primeiro com --export.`);
// Seeding must never land on emulators started by someone else.
if ((await isUp(AUTH_URL)) || (await isUp(FIRESTORE_URL))) {
  fail('as portas 9099/8080 já estão em uso. Encerre os emuladores abertos e tente de novo.');
}
if (options.export && !options.import && hasExport) {
  log(`ATENÇÃO: --export sem --import vai sobrescrever o export existente em ${DATA_DIR}/ com os dados desta sessão.`);
}

const args = ['emulators:start', '--only', 'auth,firestore', '--project', PROJECT_ID];
if (options.import) args.push('--import', DATA_DIR);
if (options.export) args.push('--export-on-exit', DATA_DIR);

const child = spawn('firebase', args, { stdio: 'inherit' });
child.on('error', (error) => fail(`não consegui executar o Firebase CLI (${error.message}).`));
child.on('exit', (code) => process.exit(code ?? 1));

// Ctrl+C already reaches the Firebase CLI through the terminal's process group. Forwarding it would count
// as a second Ctrl+C, which forces the shutdown and loses the export. So just wait for the CLI to finish.
process.on('SIGINT', () => {});
process.on('SIGTERM', () => child.kill('SIGTERM'));

try {
  await Promise.all([waitUntilUp(AUTH_URL), waitUntilUp(FIRESTORE_URL)]);
  await ensureAuthUser();
  await ensureAuthorizedDoc();
  log(`${AUTHORIZED_EMAIL} autorizado. Em outro terminal: npm start`);
  log(options.export ? `Ao encerrar (Ctrl+C), os dados serão salvos em ${DATA_DIR}/.` : 'Os dados desta sessão NÃO serão salvos.');
} catch (error) {
  console.error(`[emulators] falha ao preparar o usuário autorizado: ${error.message}`);
  child.kill('SIGINT');
  process.exitCode = 1;
}

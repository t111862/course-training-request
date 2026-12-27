import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync(join(import.meta.dirname, 'package.json'), 'utf8'));

export default {
  appName: 'Training Requests',
  // The footer label follows the major version in package.json: 1.0.0 shows "Version 1".
  versionLabel: `Version ${pkg.version.split('.')[0]}`,
  currency: 'KWD',
  currencyDecimals: 3,
  port: Number(process.env.PORT) || 4100,
  // Only this computer can connect by default. Set HOST=0.0.0.0 to allow others on the network.
  host: process.env.HOST || '127.0.0.1',
  // Set SECURE_COOKIES=1 when the app is served over HTTPS.
  secureCookies: process.env.SECURE_COOKIES === '1',
  dbFile: process.env.DB_FILE || join(import.meta.dirname, 'data', 'training.db'),
  sessionDays: 7,
};

import { pathToFileURL } from 'node:url';
import { readConfig } from './config.mjs';
import { createApp } from './app.mjs';

const config = readConfig();
const app = createApp();

export function startServer() {
  return app.listen(config.port, () => {
    console.log(`GradStudio API listening on port ${config.port}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer();
}

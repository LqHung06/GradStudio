import { pathToFileURL } from 'node:url';
import { assertValidStartupConfig, readConfig } from './config.mjs';
import { createApp } from './app.mjs';

export function startServer() {
  const config = readConfig();
  assertValidStartupConfig(config);

  const app = createApp({ config });
  return app.listen(config.port, () => {
    console.log(`GradStudio API listening on port ${config.port}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    startServer();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

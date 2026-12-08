import { pathToFileURL } from 'node:url';
import { assertValidStartupConfig, readConfig } from './config.mjs';

export async function startServer() {
  const config = readConfig();
  assertValidStartupConfig(config);

  const { createApp } = await import('./app.mjs');
  const app = createApp({ config });
  return app.listen(config.port, () => {
    console.log(`GradStudio API listening on port ${config.port}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await startServer();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

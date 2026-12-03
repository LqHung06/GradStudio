// Minimal seed entry skeleton; table seeding will be implemented after schema/M2 confirmation.
import { pathToFileURL } from 'node:url';

export async function seedDatabase() {
  throw new Error('Seed is not implemented yet.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDatabase().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

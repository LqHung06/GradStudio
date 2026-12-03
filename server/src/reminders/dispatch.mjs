// Minimal reminder dispatcher skeleton; SMTP delivery for R9 will be implemented after red tests.
import { pathToFileURL } from 'node:url';

export async function dispatchDueReminders() {
  throw new Error('Reminder dispatcher is not implemented yet.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  dispatchDueReminders().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

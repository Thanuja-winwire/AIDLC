import { createApp } from './app';
import { config } from './config';

createApp().listen(config.port, (error?: Error) => {
  if (error) {
    console.error(`Could not start the API on port ${config.port}:`, error.message);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${config.port}`);
});

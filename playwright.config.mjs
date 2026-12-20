import { defineConfig } from '@playwright/test';

// Simultaneous cold starts can exhaust the Python static server's connection
// backlog on Windows. Keep all assertions and run one browser file at a time.
export default defineConfig({ workers: 1 });

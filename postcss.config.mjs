import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Tailwind resolves its config file relative to the process cwd by default,
// which breaks the moment Next is started from a parent or monorepo root: the
// config is silently not found, `content` comes back empty, and every custom
// utility fails with a confusing "class does not exist" error. Pointing at the
// config by absolute path removes that whole failure mode.
const here = dirname(fileURLToPath(import.meta.url));

const config = {
  plugins: {
    tailwindcss: { config: join(here, 'tailwind.config.ts') },
    autoprefixer: {}
  }
};

export default config;

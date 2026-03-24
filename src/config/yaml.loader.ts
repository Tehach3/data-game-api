import { readFileSync } from 'fs';
import { join } from 'path';
import { load } from 'js-yaml';

/**
 * Interpola variables de entorno en el contenido YAML.
 * Soporta la sintaxis ${VAR_NAME:-default_value}.
 */
function interpolateEnv(content: string): string {
  return content.replace(
    /\$\{(\w+)(?::-(.*?))?\}/g,
    (_, key: string, defaultValue: string = '') =>
      process.env[key] ?? defaultValue,
  );
}

export default (): Record<string, unknown> => {
  const filePath = join(__dirname, '..', 'application.yml');
  const raw = readFileSync(filePath, 'utf8');
  const interpolated = interpolateEnv(raw);
  return load(interpolated) as Record<string, unknown>;
};

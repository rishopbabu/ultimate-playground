// The API Explorer's "Headers" box: one "Name: value" per line. Blank lines and lines starting with # are ignored.
export interface ParsedHeaders { pairs: [string, string][]; errors: string[] }

export function parseHeaders(text: string): ParsedHeaders {
  const pairs: [string, string][] = []; const errors: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const at = line.indexOf(':');
    const name = at > 0 ? line.slice(0, at).trim() : '';
    if (!name || !/^[A-Za-z0-9!#$%&'*+.^_`|~-]+$/.test(name)) { errors.push(`Line ${i + 1}: write a header as  Name: value`); return; }
    const value = line.slice(at + 1).trim();
    if (/[\u0000-\u001f\u007f]/.test(value)) { errors.push(`Line ${i + 1}: the value has a control character`); return; }
    pairs.push([name.toLowerCase(), value]);
  });
  return { pairs, errors };
}

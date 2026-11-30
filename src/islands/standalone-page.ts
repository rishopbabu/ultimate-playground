// A clean, standalone page (no playground console shim) that opens straight from disk or deploys as-is.
export function standalonePage(name: string, f: { html: string; css: string; js: string }): string {
  const title = name.replace(/\.html$/, '').replace(/[<&]/g, '');
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<style>\n${f.css}\n</style>\n</head>\n<body>\n${f.html}\n<script>\n${f.js}\n</` + `script>\n</body>\n</html>\n`;
}

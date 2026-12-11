import { z } from 'zod';
export function parseCSV(text: string): Record<string, string>[] {
  if (text.length > 60000) throw Error('CSV must be smaller than 60 KB.');
  const rows: string[][] = [];
  let row: string[] = [],
    field = '',
    quoted = false,
    closed = false;
  for (let index = 0; index < text.length; index++) {
    const c = text[index];
    if (quoted) {
      if (c === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index++;
        } else {
          quoted = false;
          closed = true;
        }
      } else field += c;
      continue;
    }
    if (c === '"') {
      if (field || closed) throw Error('Unexpected quote in CSV.');
      quoted = true;
    } else if (c === ',' || c === '\n' || c === '\r') {
      row.push(field);
      field = '';
      closed = false;
      if (c !== ',') {
        if (row.some((v) => v.length)) rows.push(row);
        row = [];
        if (c === '\r' && text[index + 1] === '\n') index++;
      }
    } else {
      if (closed && c.trim()) throw Error('Unexpected text after a quoted CSV field.');
      if (!closed) field += c;
    }
  }
  if (quoted) throw Error('Unclosed CSV quote.');
  row.push(field);
  if (row.some((v) => v.length)) rows.push(row);
  const headers = rows.shift()?.map((h) => h.replace(/^\uFEFF/, '').trim());
  if (!headers || new Set(headers).size !== headers.length)
    throw Error('CSV needs unique column headers.');
  if (rows.some((r) => r.length !== headers.length))
    throw Error('CSV rows have inconsistent column counts.');
  return rows.map((row) => Object.fromEntries(headers.map((key, index) => [key, row[index]])));
}
const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
export const menuRow = z.object({
  id: z.uuid(),
  name: z.string().min(2).max(100),
  description: z.string().min(3).max(500),
  category: z.enum(['Breakfast', 'Meals', 'Rice', 'Snacks', 'Drinks', 'Sweets']),
  price: z.coerce.number().int().min(100).max(100000),
  stock: z.coerce.number().int().min(0).max(10000),
  vegetarian: bool,
  active: bool,
  station: z.enum(['hot', 'griddle', 'drinks']),
  minutes: z.coerce.number().int().min(1).max(20),
  image: z.string().regex(/^[a-z0-9-]{1,80}$/),
});
export function parseMenuCSV(text: string) {
  return z.array(menuRow).min(1).max(100).parse(parseCSV(text));
}

import { it, expect } from 'vitest';
import { parseCSV, parseMenuCSV } from '../../src/lib/domain/csv.ts';
it('CSV handles quoted commas, quotes, CRLF and embedded newlines', () => {
  expect(parseCSV('a,b\r\n"one,two","say ""hi""\nnext"\r\n')).toEqual([
    { a: 'one,two', b: 'say "hi"\nnext' },
  ]);
});
it('CSV rejects broken rows and malformed quotations', () => {
  expect(() => parseCSV('a,b\n1,2,3')).toThrow();
  expect(() => parseCSV('a,b\n"unterminated,2')).toThrow();
  expect(() => parseCSV('a,b\n"x"suffix,y')).toThrow();
});
it('menu schema rejects missing and invalid commercial fields', () => {
  expect(() => parseMenuCSV('id,name\nx,foo')).toThrow();
});

import assert from 'node:assert/strict';
import { csvText } from '../client/src/lib/csv-generator';
import { insertUserSchema } from '../shared/schema';
import * as XLSX from 'xlsx';

assert.equal(csvText('A,"B"'), '"A,""B""' + '"');
assert.equal(csvText(' =1+1'), '"\' =1+1"');
assert.equal(insertUserSchema.safeParse({}).success, false);
assert.equal(insertUserSchema.safeParse({username:'fixture', password:'synthetic'}).success, true);
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([['Amount'], [123.45]]), 'Test');
const bytes = XLSX.write(book, { type: 'buffer', bookType: 'xlsx' });
assert.equal(XLSX.read(bytes).Sheets.Test.A2.v, 123.45);

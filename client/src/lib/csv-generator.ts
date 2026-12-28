import { Transaction } from '@/types/transaction';

// Treat imported PDF text as text, even when opened in a spreadsheet.
export function csvText(value: string): string {
  const text = /^[\s\u0000-\u001f]*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replace(/"/g, '""') + '"';
}

export class CSVGenerator {
  static generate(transactions: Transaction[], fileName: string): void {
    const headers = ['Date', 'Description', 'Amount', 'Type'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(transaction => [
        csvText(transaction.date),
        csvText(transaction.description),
        transaction.type === 'DEBIT' ? `-${transaction.amount}` : transaction.amount,
        transaction.type
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${fileName.replace('.pdf', '')}_transactions.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }
}

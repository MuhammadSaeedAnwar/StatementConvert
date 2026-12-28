import * as XLSX from 'xlsx';
import { Transaction, TableData } from '@/types/transaction';

export class ExcelGenerator {
  static generateFromTransactions(transactions: Transaction[], fileName: string): void {
    const workbook = XLSX.utils.book_new();
    
    // Create worksheet data
    const wsData = [
      ['Date', 'Description', 'Amount', 'Type'],
      ...transactions.map(transaction => [
        transaction.date,
        transaction.description,
        transaction.type === 'DEBIT' ? -transaction.amount : transaction.amount,
        transaction.type
      ])
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    
    // Set column widths
    worksheet['!cols'] = [
      { width: 12 }, // Date
      { width: 50 }, // Description
      { width: 15 }, // Amount
      { width: 10 }  // Type
    ];

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

    // Generate and download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.downloadFile(excelBuffer, `${fileName.replace('.pdf', '')}_transactions.xlsx`);
  }

  static generateFromTables(tables: TableData[], fileName: string): void {
    const workbook = XLSX.utils.book_new();

    tables.forEach((table, index) => {
      // Create worksheet from table data
      const wsData = [table.columns, ...table.rows];
      const worksheet = XLSX.utils.aoa_to_sheet(wsData);
      
      // Set column widths based on content
      const maxWidths = table.columns.map((col, colIndex) => {
        const columnData = [col, ...table.rows.map(row => row[colIndex] || '')];
        return Math.min(Math.max(...columnData.map(cell => cell.toString().length)), 50);
      });
      
      worksheet['!cols'] = maxWidths.map(width => ({ width: width + 2 }));
      
      // Add worksheet with descriptive name
      const sheetName = `Table_${index + 1}_Page_${table.pageNumber}`;
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    });

    // Generate and download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.downloadFile(excelBuffer, `${fileName.replace('.pdf', '')}_tables.xlsx`);
  }

  private static downloadFile(buffer: ArrayBuffer, fileName: string): void {
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }
}
import * as pdfjsLib from 'pdfjs-dist';
import { Transaction, TableData } from '@/types/transaction';

import workerURL from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerURL;

export class PDFProcessor {
  private static instance: PDFProcessor;
  
  static getInstance(): PDFProcessor {
    if (!PDFProcessor.instance) {
      PDFProcessor.instance = new PDFProcessor();
    }
    return PDFProcessor.instance;
  }

  async processFile(file: File, onProgress?: (progress: number) => void): Promise<Transaction[]> {
    try {
      onProgress?.(10);
      
      const arrayBuffer = await file.arrayBuffer();
      onProgress?.(20);
      
      // Add more detailed error handling for PDF loading
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        useSystemFonts: true,
        disableFontFace: false,
        cMapUrl: '/cmaps/',
        cMapPacked: true
      });
      
      const pdf = await loadingTask.promise;
      onProgress?.(30);
      
      const transactions: Transaction[] = [];
      const numPages = pdf.numPages;
      
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        const pageTransactions = this.extractTransactionsFromText(textContent);
        transactions.push(...pageTransactions);
        
        onProgress?.(30 + (pageNum / numPages) * 60);
      }
      
      onProgress?.(95);
      
      // Clean and validate transactions
      const cleanedTransactions = this.cleanTransactions(transactions);
      onProgress?.(100);
      
      return cleanedTransactions;
    } catch (error) {
      console.error('Error processing PDF:', error);
      throw new Error('Failed to process PDF file. Please ensure it\'s a valid bank statement.');
    }
  }

  async processFileWithTables(file: File, onProgress?: (progress: number) => void): Promise<{ transactions: Transaction[], tables: TableData[] }> {
    try {
      onProgress?.(10);
      
      const arrayBuffer = await file.arrayBuffer();
      onProgress?.(20);
      
      // Add more detailed error handling for PDF loading
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        useSystemFonts: true,
        disableFontFace: false,
        cMapUrl: '/cmaps/',
        cMapPacked: true
      });
      
      const pdf = await loadingTask.promise;
      onProgress?.(30);
      
      const transactions: Transaction[] = [];
      const tables: TableData[] = [];
      const numPages = pdf.numPages;
      
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        // Extract both transactions and tables
        const pageTransactions = this.extractTransactionsFromText(textContent);
        const pageTables = this.detectTables(textContent, pageNum);
        
        transactions.push(...pageTransactions);
        tables.push(...pageTables);
        
        onProgress?.(30 + (pageNum / numPages) * 60);
      }
      
      onProgress?.(95);
      
      // Clean and validate transactions
      const cleanedTransactions = this.cleanTransactions(transactions);
      onProgress?.(100);
      
      return { transactions: cleanedTransactions, tables };
    } catch (error) {
      console.error('Error processing PDF:', error);
      throw new Error('Failed to process PDF file. Please ensure it\'s a valid bank statement.');
    }
  }

  private extractTransactionsFromText(textContent: any): Transaction[] {
    const transactions: Transaction[] = [];
    const items = textContent.items;
    
    // This is a simplified extraction algorithm
    // In a real implementation, you'd need more sophisticated pattern matching
    let currentLine: string[] = [];
    let currentY = 0;
    
    for (const item of items) {
      // Group items by line (same Y coordinate)
      if (currentY === 0) {
        currentY = item.transform[5];
      }
      
      if (Math.abs(item.transform[5] - currentY) > 2) {
        // New line detected
        if (currentLine.length > 0) {
          const transaction = this.parseTransactionLine(currentLine.join(' '));
          if (transaction) {
            transactions.push(transaction);
          }
        }
        currentLine = [item.str];
        currentY = item.transform[5];
      } else {
        currentLine.push(item.str);
      }
    }
    
    // Process the last line
    if (currentLine.length > 0) {
      const transaction = this.parseTransactionLine(currentLine.join(' '));
      if (transaction) {
        transactions.push(transaction);
      }
    }
    
    return transactions;
  }

  private parseTransactionLine(line: string): Transaction | null {
    // Basic patterns for different bank statement formats
    const patterns = [
      // Pattern 1: Date Description Amount
      /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+(.+?)\s+([\-\+]?\$?[\d,]+\.?\d*)\s*(CR|DR|DEBIT|CREDIT)?$/i,
      // Pattern 2: Date Amount Description
      /^(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s+([\-\+]?\$?[\d,]+\.?\d*)\s+(.+?)\s*(CR|DR|DEBIT|CREDIT)?$/i,
      // Add more patterns as needed
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        try {
          const [, dateStr, descOrAmount, amountOrDesc, typeStr] = match;
          
          // Determine which is description and which is amount
          let description: string;
          let amountStr: string;
          
          if (this.isAmountString(descOrAmount)) {
            amountStr = descOrAmount;
            description = amountOrDesc;
          } else {
            description = descOrAmount;
            amountStr = amountOrDesc;
          }
          
          const amount = this.parseAmount(amountStr);
          if (isNaN(amount)) return null;
          
          const date = this.parseDate(dateStr);
          if (!date) return null;
          
          const type = this.determineTransactionType(amountStr, typeStr);
          
          return {
            date: date.toISOString().split('T')[0],
            description: description.trim(),
            amount: Math.abs(amount),
            type
          };
        } catch (error) {
          continue;
        }
      }
    }
    
    return null;
  }

  private isAmountString(str: string): boolean {
    return /^[\-\+]?\$?[\d,]+\.?\d*$/.test(str.trim());
  }

  private parseAmount(amountStr: string): number {
    // Remove currency symbols and commas
    const cleaned = amountStr.replace(/[\$,]/g, '');
    return parseFloat(cleaned);
  }

  private parseDate(dateStr: string): Date | null {
    try {
      // Handle various date formats
      const formats = [
        /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
        /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})$/,
        /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/
      ];

      for (const format of formats) {
        const match = dateStr.match(format);
        if (match) {
          let [, part1, part2, part3] = match;
          
          // Determine year, month, day based on format
          let year: number, month: number, day: number;
          
          if (part3.length === 4) {
            // MM/DD/YYYY or DD/MM/YYYY
            year = parseInt(part3);
            month = parseInt(part1);
            day = parseInt(part2);
          } else if (part1.length === 4) {
            // YYYY/MM/DD
            year = parseInt(part1);
            month = parseInt(part2);
            day = parseInt(part3);
          } else {
            // MM/DD/YY or DD/MM/YY
            year = 2000 + parseInt(part3);
            month = parseInt(part1);
            day = parseInt(part2);
          }
          
          // Create date (month is 0-indexed in JavaScript)
          const date = new Date(year, month - 1, day);
          
          // Validate date
          if (date.getFullYear() === year && 
              date.getMonth() === month - 1 && 
              date.getDate() === day) {
            return date;
          }
        }
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  private determineTransactionType(amountStr: string, typeStr?: string): 'DEBIT' | 'CREDIT' {
    if (typeStr) {
      const type = typeStr.toUpperCase();
      if (type.includes('CR') || type.includes('CREDIT')) return 'CREDIT';
      if (type.includes('DR') || type.includes('DEBIT')) return 'DEBIT';
    }
    
    // If amount is negative or has minus sign, it's typically a debit
    if (amountStr.includes('-')) return 'DEBIT';
    if (amountStr.includes('+')) return 'CREDIT';
    
    // Default to debit if uncertain
    return 'DEBIT';
  }

  private cleanTransactions(transactions: Transaction[]): Transaction[] {
    return transactions
      .filter(t => t.description && t.description.length > 2)
      .filter(t => t.amount > 0)
      .filter(t => t.date)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  private detectTables(textContent: any, pageNumber: number): TableData[] {
    const items = textContent.items;
    const tables: TableData[] = [];
    
    // Group text items by rows (Y coordinate) and columns (X coordinate)
    const rows = new Map<number, any[]>();
    
    // Group items by Y coordinate (rows)
    items.forEach((item: any) => {
      const y = Math.round(item.transform[5]);
      if (!rows.has(y)) {
        rows.set(y, []);
      }
      rows.get(y)!.push(item);
    });
    
    // Sort rows by Y coordinate (top to bottom)
    const sortedRows = Array.from(rows.entries())
      .sort(([a], [b]) => b - a) // Reverse sort (PDF coordinates start from bottom)
      .map(([y, items]) => ({ y, items: items.sort((a: any, b: any) => a.transform[4] - b.transform[4]) }));
    
    // Detect table patterns
    let potentialTable: any[][] = [];
    let tableStartY = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    
    for (let i = 0; i < sortedRows.length; i++) {
      const row = sortedRows[i];
      const rowText = row.items.map((item: any) => item.str.trim()).filter((str: string) => str.length > 0);
      
      // Skip empty rows
      if (rowText.length === 0) continue;
      
      // Detect if this looks like a table row (multiple columns with consistent spacing)
      if (rowText.length >= 2) {
        if (potentialTable.length === 0) {
          tableStartY = row.y;
          minX = Math.min(...row.items.map((item: any) => item.transform[4]));
          maxX = Math.max(...row.items.map((item: any) => item.transform[4] + item.width));
        }
        
        potentialTable.push(rowText);
        
        // Check if we have enough rows to constitute a table
        if (potentialTable.length >= 3) {
          // Validate that this is actually a table structure
          const columnCounts = potentialTable.map(row => row.length);
          const avgColumns = columnCounts.reduce((sum, count) => sum + count, 0) / columnCounts.length;
          
          // If most rows have similar column counts, it's likely a table
          const consistentColumns = columnCounts.filter(count => Math.abs(count - avgColumns) <= 1).length;
          
          if (consistentColumns / columnCounts.length >= 0.6) {
            // This looks like a table - continue collecting rows
            continue;
          }
        }
      } else {
        // End of table detected or single column row
        if (potentialTable.length >= 3) {
          // Create table data
          const tableId = `table_${pageNumber}_${tables.length + 1}`;
          const maxColumns = Math.max(...potentialTable.map(row => row.length));
          
          // Normalize rows to have the same number of columns
          const normalizedRows = potentialTable.map(row => {
            const normalized = [...row];
            while (normalized.length < maxColumns) {
              normalized.push('');
            }
            return normalized;
          });
          
          // First row as headers, rest as data
          const columns = normalizedRows[0];
          const rows = normalizedRows.slice(1);
          
          const tableData: TableData = {
            id: tableId,
            columns,
            rows,
            pageNumber,
            bounds: {
              x: minX,
              y: tableStartY,
              width: maxX - minX,
              height: Math.abs(tableStartY - row.y)
            }
          };
          
          tables.push(tableData);
        }
        
        // Reset for next potential table
        potentialTable = [];
        if (rowText.length >= 2) {
          potentialTable.push(rowText);
          tableStartY = row.y;
          minX = Math.min(...row.items.map((item: any) => item.transform[4]));
          maxX = Math.max(...row.items.map((item: any) => item.transform[4] + item.width));
        }
      }
    }
    
    // Handle last table if exists
    if (potentialTable.length >= 3) {
      const tableId = `table_${pageNumber}_${tables.length + 1}`;
      const maxColumns = Math.max(...potentialTable.map(row => row.length));
      
      const normalizedRows = potentialTable.map(row => {
        const normalized = [...row];
        while (normalized.length < maxColumns) {
          normalized.push('');
        }
        return normalized;
      });
      
      const columns = normalizedRows[0];
      const rows = normalizedRows.slice(1);
      
      const tableData: TableData = {
        id: tableId,
        columns,
        rows,
        pageNumber,
        bounds: {
          x: minX,
          y: tableStartY,
          width: maxX - minX,
          height: 100 // Default height for last table
        }
      };
      
      tables.push(tableData);
    }
    
    return tables;
  }
}

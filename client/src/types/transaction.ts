export interface Transaction {
  date: string;
  description: string;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
}

export interface TableData {
  id: string;
  rows: string[][];
  columns: string[];
  pageNumber: number;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface ProcessingResult {
  transactions: Transaction[];
  tables: TableData[];
  totalCount: number;
  fileName: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number;
  error: string | null;
  result: ProcessingResult | null;
  selectedTables: string[];
  outputFormat: 'csv' | 'excel';
}

export type ExportFormat = 'csv' | 'excel';

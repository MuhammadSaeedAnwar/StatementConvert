import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Download, FileSpreadsheet, Table2 } from 'lucide-react';
import { Transaction, TableData, ExportFormat } from '@/types/transaction';
import { CSVGenerator } from '@/lib/csv-generator';
import { ExcelGenerator } from '@/lib/excel-generator';

interface ResultsPanelProps {
  transactions: Transaction[];
  tables: TableData[];
  fileName: string;
  selectedTables?: string[];
  outputFormat?: ExportFormat;
}

export function ResultsPanel({ 
  transactions, 
  tables, 
  fileName, 
  selectedTables = [], 
  outputFormat = 'csv' 
}: ResultsPanelProps) {
  const handleDownloadTransactions = () => {
    if (outputFormat === 'excel') {
      ExcelGenerator.generateFromTransactions(transactions, fileName);
    } else {
      CSVGenerator.generate(transactions, fileName);
    }
  };

  const handleDownloadTables = () => {
    const selectedTableData = tables.filter(table => selectedTables.includes(table.id));
    if (selectedTableData.length === 0) return;

    if (outputFormat === 'excel') {
      ExcelGenerator.generateFromTables(selectedTableData, fileName);
    } else {
      // For CSV, we'll export the first selected table only
      const firstTable = selectedTableData[0];
      const csvData = [firstTable.columns, ...firstTable.rows];
      const csvContent = csvData.map(row => 
        row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
      ).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${fileName.replace('.pdf', '')}_table.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const previewTransactions = transactions.slice(0, 3);
  const hasTransactions = transactions.length > 0;
  const hasTables = tables.length > 0;

  return (
    <Card className="rounded-xl p-8 border border-border" data-testid="results-panel">
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="text-green-600 text-2xl w-8 h-8" />
        </div>
        
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Processing Complete!
        </h3>
        
        <p className="text-muted-foreground mb-6">
          Found{' '}
          {hasTransactions && (
            <>
              <span className="font-medium" data-testid="transaction-count">
                {transactions.length}
              </span>{' '}
              transaction{transactions.length > 1 ? 's' : ''}
            </>
          )}
          {hasTransactions && hasTables && ' and '}
          {hasTables && (
            <>
              <span className="font-medium" data-testid="tables-count">
                {tables.length}
              </span>{' '}
              table{tables.length > 1 ? 's' : ''}
            </>
          )}
          {' '}in your PDF
        </p>

        {/* Data Type Tabs or Sections */}
        <div className="space-y-6">
          {/* Transactions Section */}
          {hasTransactions && (
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileSpreadsheet className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground">Bank Transactions</h4>
                </div>
                <Button 
                  onClick={handleDownloadTransactions}
                  size="sm"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-download-transactions"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download {outputFormat.toUpperCase()}
                </Button>
              </div>
              
              {/* Full Transaction Data Display - Square Container */}
              <div className="w-full max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 max-h-96 overflow-auto">
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Transaction Data ({transactions.length} rows)
                  </div>
                  <table className="w-full text-sm" data-testid="full-table-display">
                    <thead className="sticky top-0 bg-gray-50 dark:bg-gray-700">
                      <tr className="border-b border-gray-200 dark:border-gray-600">
                        <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-gray-100">Date</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-gray-100">Description</th>
                        <th className="text-right py-2 px-3 font-semibold text-gray-900 dark:text-gray-100">Amount</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-gray-100">Type</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-600 dark:text-gray-300">
                      {transactions.map((transaction, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-600 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="py-2 px-3" data-testid={`transaction-date-${index}`}>
                            {transaction.date}
                          </td>
                          <td className="py-2 px-3" data-testid={`transaction-description-${index}`}>
                            {transaction.description}
                          </td>
                          <td 
                            className={`py-2 px-3 text-right font-medium ${
                              transaction.type === 'CREDIT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}
                            data-testid={`transaction-amount-${index}`}
                          >
                            {transaction.type === 'DEBIT' ? '-' : '+'}${transaction.amount.toFixed(2)}
                          </td>
                          <td className="py-2 px-3" data-testid={`transaction-type-${index}`}>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              transaction.type === 'CREDIT' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {transaction.type}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tables Section */}
          {hasTables && (
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Table2 className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground">Detected Tables</h4>
                </div>
                <Button 
                  onClick={handleDownloadTables}
                  size="sm"
                  disabled={selectedTables.length === 0}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-download-tables"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Selected as {outputFormat.toUpperCase()}
                </Button>
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">
                {tables.length} table{tables.length > 1 ? 's' : ''} detected. 
                {selectedTables.length > 0 && ` ${selectedTables.length} selected for export.`}
              </p>

              {/* Quick table preview */}
              {tables.length > 0 && (
                <div className="text-sm text-muted-foreground">
                  Tables found on page{tables.length > 1 ? 's' : ''}: {' '}
                  {Array.from(new Set(tables.map(t => t.pageNumber))).join(', ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

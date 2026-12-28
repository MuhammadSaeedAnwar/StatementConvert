import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { TableData, ExportFormat } from '@/types/transaction';
import { Table2, FileSpreadsheet, Download } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface TableSelectionProps {
  tables: TableData[];
  selectedTables: string[];
  outputFormat: ExportFormat;
  onTableSelect: (tableIds: string[]) => void;
  onFormatChange: (format: ExportFormat) => void;
  onExport: () => void;
  autoDetected?: boolean;
}

export function TableSelection({ 
  tables, 
  selectedTables, 
  outputFormat, 
  onTableSelect, 
  onFormatChange, 
  onExport,
  autoDetected = true
}: TableSelectionProps) {
  const [showPreview, setShowPreview] = useState<string | null>(null);

  const handleTableToggle = (tableId: string) => {
    const newSelection = selectedTables.includes(tableId)
      ? selectedTables.filter(id => id !== tableId)
      : [...selectedTables, tableId];
    onTableSelect(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedTables.length === tables.length) {
      onTableSelect([]);
    } else {
      onTableSelect(tables.map(t => t.id));
    }
  };

  const togglePreview = (tableId: string) => {
    setShowPreview(showPreview === tableId ? null : tableId);
  };

  if (tables.length === 0) {
    return (
      <Card className="rounded-xl p-8 border border-border" data-testid="no-tables-found">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Table2 className="text-muted-foreground text-2xl w-8 h-8" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">No Tables Detected</h3>
          <p className="text-muted-foreground">
            No structured tables were found in this PDF. The document might contain only text or unstructured data.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl p-8 border border-border" data-testid="table-selection">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {autoDetected ? 'Auto-Detected Tables' : 'Select Tables to Export'}
            </h3>
            <p className="text-muted-foreground">
              Found {tables.length} table{tables.length > 1 ? 's' : ''} in your PDF
            </p>
          </div>
          <Badge variant="secondary" data-testid="tables-count">
            {tables.length} table{tables.length > 1 ? 's' : ''}
          </Badge>
        </div>

        {/* Format Selection */}
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-foreground">Output Format:</label>
          <Select value={outputFormat} onValueChange={(value: ExportFormat) => onFormatChange(value)}>
            <SelectTrigger className="w-32" data-testid="format-selector">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Select All */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="select-all"
            checked={selectedTables.length === tables.length}
            onCheckedChange={handleSelectAll}
            data-testid="checkbox-select-all"
          />
          <label htmlFor="select-all" className="text-sm font-medium text-foreground cursor-pointer">
            Select All Tables
          </label>
        </div>

        {/* Table List */}
        <div className="space-y-4">
          {tables.map((table, index) => (
            <div key={table.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id={`table-${table.id}`}
                    checked={selectedTables.includes(table.id)}
                    onCheckedChange={() => handleTableToggle(table.id)}
                    data-testid={`checkbox-table-${index}`}
                  />
                  <div>
                    <label 
                      htmlFor={`table-${table.id}`} 
                      className="font-medium text-foreground cursor-pointer"
                    >
                      Table {index + 1}
                    </label>
                    <p className="text-sm text-muted-foreground">
                      Page {table.pageNumber} • {table.rows.length} rows • {table.columns.length} columns
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => togglePreview(table.id)}
                  data-testid={`button-preview-${index}`}
                >
                  {showPreview === table.id ? 'Hide' : 'Preview'}
                </Button>
              </div>

              {/* Table Preview */}
              {showPreview === table.id && (
                <div className="bg-muted/50 rounded-lg p-4 overflow-x-auto">
                  <table className="w-full text-sm" data-testid={`preview-table-${index}`}>
                    <thead>
                      <tr className="border-b border-border">
                        {table.columns.map((column, colIndex) => (
                          <th key={colIndex} className="text-left py-2 px-3 font-semibold text-foreground">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      {table.rows.slice(0, 3).map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-b border-border last:border-b-0">
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="py-2 px-3">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {table.rows.length > 3 && (
                    <div className="text-center mt-4 text-xs text-muted-foreground">
                      Showing first 3 rows of {table.rows.length}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Export Button */}
        <Button 
          onClick={onExport}
          disabled={selectedTables.length === 0}
          className="w-full bg-primary text-primary-foreground px-6 py-4 text-lg hover:bg-primary/90"
          data-testid="button-export-tables"
        >
          <Download className="mr-2 h-5 w-5" />
          Export {selectedTables.length} Table{selectedTables.length > 1 ? 's' : ''} as {outputFormat.toUpperCase()}
        </Button>
      </div>
    </Card>
  );
}
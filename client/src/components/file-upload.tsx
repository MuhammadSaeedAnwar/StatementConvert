import { useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CloudUpload, FolderOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export function FileUpload({ onFileSelect, isProcessing }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (!pdfFile) {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file.",
        variant: "destructive"
      });
      return;
    }

    if (pdfFile.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }

    onFileSelect(pdfFile);
  }, [onFileSelect, toast]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file.",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }

    onFileSelect(file);
  }, [onFileSelect, toast]);

  return (
    <Card 
      className={`
        rounded-xl border-2 border-dashed p-12 text-center transition-all duration-200 cursor-pointer
        ${isDragOver ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/50'}
        ${isProcessing ? 'pointer-events-none opacity-50' : 'group hover:bg-muted/30'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="file-upload-area"
    >
      <div className="max-w-md mx-auto">
        <div className={`
          w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 transition-colors
          ${isDragOver ? 'bg-primary/20' : 'bg-primary/10 group-hover:bg-primary/20'}
        `}>
          <CloudUpload className="text-primary text-2xl w-8 h-8" />
        </div>
        
        <h3 className="text-xl font-semibold text-foreground mb-3">
          Drop your PDF statement here
        </h3>
        
        <p className="text-muted-foreground mb-6">
          Or click to browse and select your file
        </p>
        
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          id="file-input"
          data-testid="file-input"
          disabled={isProcessing}
        />
        
        <label htmlFor="file-input">
          <Button 
            asChild
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isProcessing}
            data-testid="button-choose-file"
          >
            <span>
              <FolderOpen className="mr-2 h-4 w-4" />
              Choose File
            </span>
          </Button>
        </label>
        
        <div className="mt-6 text-sm text-muted-foreground space-y-1">
          <p>Supports PDF files up to 10MB</p>
          <p>Compatible with major banks worldwide</p>
        </div>
      </div>
    </Card>
  );
}

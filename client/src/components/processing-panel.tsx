import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Settings } from 'lucide-react';

interface ProcessingPanelProps {
  progress: number;
}

export function ProcessingPanel({ progress }: ProcessingPanelProps) {
  return (
    <Card className="rounded-xl p-8 border border-border" data-testid="processing-panel">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Settings className="text-primary text-2xl w-8 h-8 animate-spin" />
        </div>
        
        <h3 className="text-xl font-semibold text-foreground mb-2">
          Processing your statement...
        </h3>
        
        <p className="text-muted-foreground mb-6">
          Analyzing PDF structure and extracting transaction data
        </p>
        
        <div className="w-full mb-4">
          <Progress value={progress} className="h-3" data-testid="progress-bar" />
        </div>
        
        <p className="text-sm text-muted-foreground">
          <span data-testid="progress-percentage">{Math.round(progress)}</span>% complete
        </p>
      </div>
    </Card>
  );
}

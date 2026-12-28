import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, Shield, Zap, Download, Smartphone, Settings, DollarSign, Play, Menu, HelpCircle, Lightbulb, Handshake, Twitter, Github, Linkedin, University, Plus } from 'lucide-react';
import { FileUpload } from '@/components/file-upload';
import { ProcessingPanel } from '@/components/processing-panel';
import { ResultsPanel } from '@/components/results-panel';
import { ContactForm } from '@/components/contact-form';
import { FAQSection } from '@/components/faq-section';
import { PricingSection } from '@/components/pricing-section';
import { TableSelection } from '@/components/table-selection';
import { PDFProcessor } from '@/lib/pdf-processor';
import { ExcelGenerator } from '@/lib/excel-generator';
import { ProcessingState } from '@/types/transaction';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [processingState, setProcessingState] = useState<ProcessingState>({
    isProcessing: false,
    progress: 0,
    error: null,
    result: null,
    selectedTables: [],
    outputFormat: 'csv'
  });
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    setProcessingState(prev => ({
      ...prev,
      isProcessing: true,
      progress: 0,
      error: null,
      result: null
    }));

    try {
      const processor = PDFProcessor.getInstance();
      const { transactions, tables } = await processor.processFileWithTables(file, (progress) => {
        setProcessingState(prev => ({ ...prev, progress }));
      });

      if (transactions.length === 0 && tables.length === 0) {
        throw new Error('No data found in the PDF. Please ensure it\'s a valid bank statement or document with tables.');
      }

      setProcessingState(prev => ({
        ...prev,
        isProcessing: false,
        progress: 100,
        error: null,
        result: {
          transactions,
          tables,
          totalCount: transactions.length,
          fileName: file.name
        }
      }));

      toast({
        title: "Success!",
        description: `Successfully extracted ${transactions.length} transactions.`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      setProcessingState(prev => ({
        ...prev,
        isProcessing: false,
        progress: 0,
        error: errorMessage,
        result: null
      }));

      toast({
        title: "Conversion Failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const resetConverter = () => {
    setProcessingState(prev => ({
      ...prev,
      isProcessing: false,
      progress: 0,
      error: null,
      result: null
    }));
  };

  const handleTableSelect = (tableIds: string[]) => {
    setProcessingState(prev => ({
      ...prev,
      selectedTables: tableIds
    }));
  };

  const handleFormatChange = (format: 'csv' | 'excel') => {
    setProcessingState(prev => ({
      ...prev,
      outputFormat: format
    }));
  };

  const handleExportTables = () => {
    if (!processingState.result || processingState.selectedTables.length === 0) return;
    
    const selectedTableData = processingState.result.tables.filter(
      table => processingState.selectedTables.includes(table.id)
    );
    
    if (processingState.outputFormat === 'excel') {
      // Use Excel generator to export tables
      ExcelGenerator.generateFromTables(selectedTableData, processingState.result.fileName);
    } else {
      // Use CSV generator for first table
      const firstTable = selectedTableData[0];
      const csvData = [firstTable.columns, ...firstTable.rows];
      const csvContent = csvData.map(row => 
        row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
      ).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${processingState.result.fileName.replace('.pdf', '')}_tables.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <FileSpreadsheet className="text-primary-foreground text-sm" />
              </div>
              <span className="text-xl font-bold text-foreground">StatementConvert</span>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <button 
                onClick={() => scrollToSection('features')}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-features"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-how-it-works"
              >
                How it Works
              </button>
              <button 
                onClick={() => scrollToSection('contact')}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-contact"
              >
                Contact
              </button>
            </nav>

            <button className="md:hidden p-2 text-muted-foreground hover:text-foreground" data-testid="mobile-menu-toggle">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-background via-muted/20 to-primary/5 pt-16 pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Convert Bank Statements to{' '}
              <span className="text-primary">CSV Files</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Upload your PDF bank statements and get clean, structured CSV files instantly. 
              No backend required - everything happens in your browser for maximum privacy.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => scrollToSection('converter')}
                className="bg-primary text-primary-foreground px-8 py-4 text-lg hover:bg-primary/90 shadow-lg"
                data-testid="button-start-converting"
              >
                <FileSpreadsheet className="mr-2 h-5 w-5" />
                Start Converting
              </Button>
              <Button 
                variant="outline"
                className="border border-border text-foreground px-8 py-4 text-lg hover:bg-muted"
                data-testid="button-see-demo"
              >
                <Play className="mr-2 h-5 w-5" />
                See Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Why Choose StatementConvert?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Fast, secure, and private bank statement conversion with no server-side processing
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                <Shield className="text-primary text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">100% Private</h3>
              <p className="text-muted-foreground">Your statements never leave your device. All processing happens locally in your browser for maximum security.</p>
            </Card>

            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-accent/30 rounded-lg flex items-center justify-center mb-6">
                <Zap className="text-accent-foreground text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Lightning Fast</h3>
              <p className="text-muted-foreground">No upload delays or server queues. Process your statements instantly with our client-side technology.</p>
            </Card>

            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                <Download className="text-green-600 text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Instant Download</h3>
              <p className="text-muted-foreground">Get your clean CSV files immediately. No waiting, no email deliveries - just direct download.</p>
            </Card>

            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
                <Smartphone className="text-purple-600 text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Mobile Ready</h3>
              <p className="text-muted-foreground">Works perfectly on phones, tablets, and desktops. Convert statements anywhere, anytime.</p>
            </Card>

            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                <Settings className="text-orange-600 text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Smart Detection</h3>
              <p className="text-muted-foreground">Advanced table detection automatically identifies transaction data in various bank statement formats.</p>
            </Card>

            <Card className="p-8 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-6">
                <DollarSign className="text-red-600 text-xl" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Completely Free</h3>
              <p className="text-muted-foreground">No subscriptions, no limits, no hidden costs. Convert unlimited files for free.</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Converter Tool */}
      <section id="converter" className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Convert Your Statement</h2>
              <p className="text-lg text-muted-foreground">Upload your bank statement PDF and get a clean CSV file in seconds</p>
            </div>

            {/* Conversion Steps */}
            <div className="mb-12">
              <div className="flex flex-col md:flex-row justify-center items-center md:space-x-8 space-y-4 md:space-y-0">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">1</div>
                  <span className="text-foreground font-medium">Upload PDF</span>
                </div>
                <div className="text-muted-foreground text-2xl hidden md:block">→</div>
                <div className="text-muted-foreground text-2xl md:hidden">↓</div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground font-bold">2</div>
                  <span className="text-muted-foreground font-medium">AI Processing</span>
                </div>
                <div className="text-muted-foreground text-2xl hidden md:block">→</div>
                <div className="text-muted-foreground text-2xl md:hidden">↓</div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground font-bold">3</div>
                  <span className="text-muted-foreground font-medium">Download CSV</span>
                </div>
              </div>
            </div>

            {/* Upload Area or Processing/Results */}
            {!processingState.isProcessing && !processingState.result && !processingState.error && (
              <FileUpload onFileSelect={handleFileSelect} isProcessing={false} />
            )}

            {processingState.isProcessing && (
              <ProcessingPanel progress={processingState.progress} />
            )}

            {processingState.result && (
              <div className="space-y-8">
                <ResultsPanel 
                  transactions={processingState.result.transactions}
                  tables={processingState.result.tables}
                  fileName={processingState.result.fileName}
                  selectedTables={processingState.selectedTables}
                  outputFormat={processingState.outputFormat}
                />
                
                {/* Manual Selection and Download Section - Positioned Downward */}
                <div className="mt-12 space-y-6">
                  {processingState.result.tables.length > 0 && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                      <div className="text-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                          Manual Table Selection
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Select specific tables from your PDF for custom export
                        </p>
                      </div>
                      <TableSelection
                        tables={processingState.result.tables}
                        selectedTables={processingState.selectedTables}
                        outputFormat={processingState.outputFormat}
                        onTableSelect={handleTableSelect}
                        onFormatChange={handleFormatChange}
                        onExport={handleExportTables}
                        autoDetected={true}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {processingState.error && (
              <Card className="rounded-xl p-8 border border-destructive/20 bg-destructive/10">
                <div className="text-center">
                  <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Settings className="text-destructive text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-destructive mb-2">Conversion Failed</h3>
                  <p className="text-muted-foreground mb-6">{processingState.error}</p>
                  
                  <Button 
                    onClick={resetConverter}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-try-another-file"
                  >
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Try Another File
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our advanced client-side processing makes statement conversion simple and secure
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="flex space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">PDF Analysis</h3>
                  <p className="text-muted-foreground">Our JavaScript engine reads your PDF file using PDF.js and identifies table structures containing transaction data.</p>
                </div>
              </div>

              <div className="flex space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
                  <Settings className="text-accent-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Smart Extraction</h3>
                  <p className="text-muted-foreground">Advanced algorithms detect transaction patterns, dates, descriptions, and amounts from various bank statement formats.</p>
                </div>
              </div>

              <div className="flex space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Download className="text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Clean CSV Output</h3>
                  <p className="text-muted-foreground">Extracted data is formatted into a clean, structured CSV file ready for Excel, Google Sheets, or accounting software.</p>
                </div>
              </div>
            </div>

            <div className="bg-muted/50 rounded-xl p-8">
              <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <FileSpreadsheet className="w-16 h-16 text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">PDF → AI Processing → CSV</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Formats */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Supported Bank Formats</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Works with statements from major banks worldwide
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {['Chase Bank', 'Bank of America', 'Wells Fargo', 'HDFC Bank', 'ICICI Bank'].map((bank) => (
              <Card key={bank} className="p-6 text-center hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <University className="text-primary" />
                </div>
                <p className="font-medium text-foreground">{bank}</p>
              </Card>
            ))}
            <Card className="p-6 text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Plus className="text-primary" />
              </div>
              <p className="font-medium text-foreground">+Many More</p>
            </Card>
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground">Don't see your bank? Our smart detection works with most PDF statement formats.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <PricingSection onSelectPlan={(tierId) => {
        console.log('Selected plan:', tierId);
        // TODO: Implement plan selection logic
      }} />

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Get in Touch</h2>
              <p className="text-lg text-muted-foreground">
                Have questions or need help? We're here to assist you.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-4">Why Contact Us?</h3>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-1">
                        <HelpCircle className="text-primary text-sm" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Technical Support</h4>
                        <p className="text-muted-foreground text-sm">Get help with conversion issues or unsupported formats</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-1">
                        <Lightbulb className="text-primary text-sm" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Feature Requests</h4>
                        <p className="text-muted-foreground text-sm">Suggest new features or improvements</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-1">
                        <Handshake className="text-primary text-sm" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Business Inquiries</h4>
                        <p className="text-muted-foreground text-sm">Partnership opportunities and enterprise solutions</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">Frequently Asked Questions</h2>
              <p className="text-lg text-muted-foreground">Common questions about StatementConvert</p>
            </div>

            <FAQSection />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="text-primary-foreground text-sm" />
                </div>
                <span className="text-xl font-bold text-foreground">StatementConvert</span>
              </div>
              <p className="text-muted-foreground mb-6 max-w-md">
                The fastest and most secure way to convert your bank statements to CSV format. 
                Completely free and privacy-focused.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <Twitter className="text-lg" />
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <Github className="text-lg" />
                </a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <Linkedin className="text-lg" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-4">Product</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><button onClick={() => scrollToSection('features')} className="hover:text-foreground transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('how-it-works')} className="hover:text-foreground transition-colors">How it Works</button></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><button onClick={() => scrollToSection('contact')} className="hover:text-foreground transition-colors">Contact Us</button></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Status Page</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-sm">
              © 2024 StatementConvert. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <Badge variant="secondary" className="flex items-center">
                <Shield className="mr-2 h-3 w-3 text-green-600" />
                100% Client-Side Processing
              </Badge>
              <Badge variant="secondary" className="flex items-center">
                <Shield className="mr-2 h-3 w-3 text-green-600" />
                Your Data Stays Private
              </Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

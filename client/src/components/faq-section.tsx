import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "Is my data secure?",
    answer: "Absolutely! Your bank statements never leave your device. All processing happens locally in your browser using JavaScript, ensuring complete privacy and security."
  },
  {
    question: "What file formats are supported?",
    answer: "Currently, we support PDF bank statements. The tool works with most standard bank statement formats from major financial institutions worldwide."
  },
  {
    question: "Are there any file size limits?",
    answer: "Yes, we support PDF files up to 10MB in size. This should be sufficient for most bank statements, which are typically much smaller."
  },
  {
    question: "How accurate is the conversion?",
    answer: "Our AI-powered extraction algorithms are designed to accurately identify transaction data in various bank statement formats. However, accuracy may vary depending on the PDF format and quality. We recommend reviewing the preview before downloading."
  }
];

export function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([0]); // First item open by default

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <div className="space-y-4">
      {faqData.map((item, index) => (
        <Card key={index} className="rounded-lg border border-border">
          <button
            className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
            onClick={() => toggleItem(index)}
            data-testid={`faq-button-${index}`}
          >
            <span className="font-semibold text-foreground">{item.question}</span>
            <ChevronDown 
              className={`text-muted-foreground transition-transform duration-200 ${
                openItems.includes(index) ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openItems.includes(index) && (
            <div 
              className="px-6 pb-4 text-muted-foreground"
              data-testid={`faq-answer-${index}`}
            >
              {item.answer}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

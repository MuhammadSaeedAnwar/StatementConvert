export interface PricingTier {
  id: string;
  name: string;
  price: number; // 0 for free tiers
  period: 'month' | 'year' | 'lifetime';
  description: string;
  features: string[];
  limits: {
    filesPerMonth: number;
    maxFileSize: number; // in MB
    storageSpace: number; // in MB
    exportFormats: string[];
    priority: 'low' | 'normal' | 'high';
    support: 'community' | 'email' | 'priority';
  };
  popular?: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
}

export const PRICING_TIERS: PricingTier[] = [
  // Free Tiers
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    period: 'month',
    description: 'Perfect for trying out the service',
    features: [
      '3 PDF conversions per month',
      'Basic CSV export',
      'Up to 5MB file size',
      'Community support',
      'Standard processing speed'
    ],
    limits: {
      filesPerMonth: 3,
      maxFileSize: 5,
      storageSpace: 50,
      exportFormats: ['csv'],
      priority: 'low',
      support: 'community'
    }
  },
  {
    id: 'basic',
    name: 'Basic',
    price: 0,
    period: 'month',
    description: 'For personal use and small projects',
    features: [
      '10 PDF conversions per month',
      'CSV & Excel export',
      'Up to 10MB file size',
      'Email support',
      'Standard processing speed'
    ],
    limits: {
      filesPerMonth: 10,
      maxFileSize: 10,
      storageSpace: 100,
      exportFormats: ['csv', 'excel'],
      priority: 'normal',
      support: 'email'
    }
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 0,
    period: 'month',
    description: 'For regular users and small businesses',
    features: [
      '25 PDF conversions per month',
      'CSV & Excel export',
      'Up to 20MB file size',
      'Manual table selection',
      'Email support',
      'Standard processing speed'
    ],
    limits: {
      filesPerMonth: 25,
      maxFileSize: 20,
      storageSpace: 200,
      exportFormats: ['csv', 'excel'],
      priority: 'normal',
      support: 'email'
    }
  },
  // Paid Tiers
  {
    id: 'professional',
    name: 'Professional',
    price: 9.99,
    period: 'month',
    description: 'For professionals and growing businesses',
    features: [
      'Unlimited PDF conversions',
      'All export formats (CSV, Excel, JSON)',
      'Up to 100MB file size',
      'Batch processing',
      'Advanced table detection',
      'Priority processing',
      'Priority email support',
      'API access',
      '1GB cloud storage'
    ],
    limits: {
      filesPerMonth: -1, // unlimited
      maxFileSize: 100,
      storageSpace: 1024,
      exportFormats: ['csv', 'excel', 'json'],
      priority: 'high',
      support: 'priority'
    },
    popular: true,
    stripeProductId: 'prod_professional',
    stripePriceId: 'price_professional_monthly'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 29.99,
    period: 'month',
    description: 'For large organizations and high-volume users',
    features: [
      'Unlimited PDF conversions',
      'All export formats',
      'Unlimited file size',
      'Bulk batch processing',
      'Custom AI models',
      'White-label option',
      'Dedicated processing queue',
      'Premium support with SLA',
      'Advanced API with webhooks',
      '10GB cloud storage',
      'Team collaboration tools'
    ],
    limits: {
      filesPerMonth: -1, // unlimited
      maxFileSize: -1, // unlimited
      storageSpace: 10240,
      exportFormats: ['csv', 'excel', 'json', 'xml'],
      priority: 'high',
      support: 'priority'
    },
    stripeProductId: 'prod_enterprise',
    stripePriceId: 'price_enterprise_monthly'
  }
];

export function getTierById(id: string): PricingTier | undefined {
  return PRICING_TIERS.find(tier => tier.id === id);
}

export function getFreeTiers(): PricingTier[] {
  return PRICING_TIERS.filter(tier => tier.price === 0);
}

export function getPaidTiers(): PricingTier[] {
  return PRICING_TIERS.filter(tier => tier.price > 0);
}
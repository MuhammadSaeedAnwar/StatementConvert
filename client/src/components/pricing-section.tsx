import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Zap, Crown } from 'lucide-react';
import { PRICING_TIERS, type PricingTier } from '@shared/pricing';

interface PricingSectionProps {
  onSelectPlan?: (tierId: string) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const freeTiers = PRICING_TIERS.filter(tier => tier.price === 0);
  const paidTiers = PRICING_TIERS.filter(tier => tier.price > 0);

  const handleSelectPlan = (tierId: string) => {
    if (onSelectPlan) {
      onSelectPlan(tierId);
    } else {
      // Default behavior - scroll to converter or show sign up
      const converterSection = document.getElementById('converter');
      if (converterSection) {
        converterSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const renderTierCard = (tier: PricingTier, isFree: boolean = false) => (
    <Card 
      key={tier.id}
      className={`relative p-6 ${
        tier.popular 
          ? 'border-2 border-primary shadow-lg scale-105' 
          : 'border border-border'
      } ${isFree ? 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20' : ''}`}
      data-testid={`pricing-card-${tier.id}`}
    >
      {tier.popular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1">
          <Star className="w-3 h-3 mr-1" />
          Most Popular
        </Badge>
      )}
      
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-2">
          {isFree && <Zap className="w-5 h-5 text-green-600 mr-2" />}
          {!isFree && tier.id === 'professional' && <Crown className="w-5 h-5 text-yellow-600 mr-2" />}
          {!isFree && tier.id === 'enterprise' && <Crown className="w-5 h-5 text-purple-600 mr-2" />}
          <h3 className="text-xl font-bold text-foreground">{tier.name}</h3>
        </div>
        
        <div className="mb-3">
          {tier.price === 0 ? (
            <span className="text-3xl font-bold text-green-600">Free</span>
          ) : (
            <div>
              <span className="text-3xl font-bold text-foreground">${tier.price}</span>
              <span className="text-muted-foreground">/{tier.period}</span>
            </div>
          )}
        </div>
        
        <p className="text-sm text-muted-foreground">{tier.description}</p>
      </div>

      <div className="space-y-3 mb-6">
        {tier.features.map((feature, index) => (
          <div key={index} className="flex items-start space-x-2">
            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-foreground">{feature}</span>
          </div>
        ))}
      </div>

      <Button 
        onClick={() => handleSelectPlan(tier.id)}
        className={`w-full ${
          tier.popular 
            ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
            : tier.price === 0
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        }`}
        data-testid={`button-select-${tier.id}`}
      >
        {tier.price === 0 ? 'Start Free' : 'Upgrade Now'}
      </Button>
    </Card>
  );

  return (
    <section id="pricing" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Choose Your Perfect Plan
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Start with our generous free tiers or upgrade for unlimited access and premium features
          </p>
        </div>

        {/* Free Tiers Section */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold text-foreground mb-2">
              Free Plans
            </h3>
            <p className="text-muted-foreground">
              No credit card required • No hidden fees • Cancel anytime
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {freeTiers.map(tier => renderTierCard(tier, true))}
          </div>
        </div>

        {/* Paid Tiers Section */}
        <div>
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold text-foreground mb-2">
              Premium Plans
            </h3>
            <p className="text-muted-foreground">
              Unlock unlimited conversions and advanced features
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {paidTiers.map(tier => renderTierCard(tier, false))}
          </div>
        </div>

        {/* Features Comparison Note */}
        <div className="text-center mt-12">
          <p className="text-sm text-muted-foreground">
            All plans include secure client-side processing • No data stored on our servers
          </p>
        </div>
      </div>
    </section>
  );
}
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { CalculatorRunner } from '@/components/calculator/CalculatorRunner';
import { useCalculator } from '@/hooks/useCalculators';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Share2, Code, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function CalculatorPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: calculator, isLoading, error } = useCalculator(slug || '');

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleEmbed = () => {
    const embedCode = `<iframe src="${window.location.href}?embed=true" width="100%" height="500" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied!');
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="max-w-3xl mx-auto">
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-8" />
            <Skeleton className="h-96 rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !calculator) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Calculator Not Found</h1>
          <p className="text-muted-foreground">The calculator you're looking for doesn't exist.</p>
        </div>
      </Layout>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: calculator.name,
    description: calculator.description,
    applicationCategory: 'CalculatorApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <Layout>
      <Helmet>
        <title>{calculator.meta_title || calculator.name} | Calculator Studio</title>
        <meta name="description" content={calculator.meta_description || calculator.description || ''} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {calculator.calculator_categories && (
                    <Badge variant="outline">{calculator.calculator_categories.name}</Badge>
                  )}
                  {calculator.is_premium && (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="h-3 w-3" />
                      Premium
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold">{calculator.name}</h1>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={handleEmbed}>
                  <Code className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {calculator.description && (
              <p className="text-muted-foreground">{calculator.description}</p>
            )}
          </div>

          {/* Calculator */}
          <CalculatorRunner calculator={calculator} />

          {/* Info Section */}
          <Card className="mt-8 p-6">
            <h2 className="font-semibold mb-3">How to Use</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>Enter your values in the input fields above</li>
              <li>Click the "Calculate" button to see results</li>
              <li>Use the reset button to start over</li>
            </ol>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
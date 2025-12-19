import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { CalculatorCard } from '@/components/calculator/CalculatorCard';
import { useCategories, useCalculators } from '@/hooks/useCalculators';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calculator, DollarSign, Heart, Dumbbell, Home, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';

const categoryIcons: Record<string, React.ReactNode> = {
  DollarSign: <DollarSign className="h-6 w-6" />,
  Heart: <Heart className="h-6 w-6" />,
  Dumbbell: <Dumbbell className="h-6 w-6" />,
  Home: <Home className="h-6 w-6" />,
  GraduationCap: <GraduationCap className="h-6 w-6" />,
  Calculator: <Calculator className="h-6 w-6" />,
};

export default function HomePage() {
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: calculators, isLoading: calculatorsLoading } = useCalculators();

  return (
    <Layout>
      <Helmet>
        <title>Calculator Studio - 300+ Free Online Calculators</title>
        <meta name="description" content="Access 300+ free online calculators for finance, health, fitness, real estate, education, and more. Fast, accurate, and easy to use." />
      </Helmet>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              300+ Free Calculators
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Calculate{' '}
              <span className="gradient-text">Anything</span>
              <br />
              Instantly
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              From loans to BMI, mortgages to grades — find the perfect calculator for any task. 
              Fast, accurate, and completely free.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/category/finance">
                  Explore Calculators
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/auth">Create Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Browse by Category</h2>
            <p className="text-muted-foreground">Find calculators organized by topic</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoriesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))
            ) : (
              categories?.map((category) => (
                <Link key={category.id} to={`/category/${category.slug}`}>
                  <Card className="h-full p-6 text-center hover:shadow-medium transition-all hover:-translate-y-1 group">
                    <div className="h-12 w-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors mb-3">
                      {categoryIcons[category.icon || 'Calculator']}
                    </div>
                    <h3 className="font-semibold">{category.name}</h3>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Popular Calculators */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Popular Calculators</h2>
              <p className="text-muted-foreground mt-1">Most used calculators this month</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/category/all">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {calculatorsLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))
            ) : (
              calculators?.slice(0, 8).map((calculator) => (
                <CalculatorCard key={calculator.id} calculator={calculator} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Calculator Studio?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 text-center">
              <div className="h-12 w-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">Instant Results</h3>
              <p className="text-muted-foreground text-sm">
                Get accurate calculations in real-time as you type. No waiting, no page reloads.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="h-12 w-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <Calculator className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">300+ Calculators</h3>
              <p className="text-muted-foreground text-sm">
                From simple math to complex financial calculations, we've got you covered.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <div className="h-12 w-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">100% Free</h3>
              <p className="text-muted-foreground text-sm">
                All calculators are completely free to use. No hidden fees, no subscriptions.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </Layout>
  );
}
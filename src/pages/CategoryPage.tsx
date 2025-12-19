import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { CalculatorCard } from '@/components/calculator/CalculatorCard';
import { useCategories, useCalculators } from '@/hooks/useCalculators';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Calculator, DollarSign, Heart, Dumbbell, Home, GraduationCap } from 'lucide-react';

const categoryIcons: Record<string, React.ReactNode> = {
  DollarSign: <DollarSign className="h-8 w-8" />,
  Heart: <Heart className="h-8 w-8" />,
  Dumbbell: <Dumbbell className="h-8 w-8" />,
  Home: <Home className="h-8 w-8" />,
  GraduationCap: <GraduationCap className="h-8 w-8" />,
  Calculator: <Calculator className="h-8 w-8" />,
};

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: categories } = useCategories();
  const { data: calculators, isLoading } = useCalculators(slug === 'all' ? undefined : slug);

  const category = categories?.find((c) => c.slug === slug);
  const isAllCategory = slug === 'all';

  const title = isAllCategory ? 'All Calculators' : category?.name || 'Category';
  const description = isAllCategory
    ? 'Browse all 300+ calculators'
    : category?.description || `${title} calculators`;

  return (
    <Layout>
      <Helmet>
        <title>{title} Calculators | Calculator Studio</title>
        <meta name="description" content={description} />
      </Helmet>

      <div className="container py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {!isAllCategory && category?.icon && (
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                {categoryIcons[category.icon]}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 mt-6">
            <Button
              variant={isAllCategory ? 'default' : 'outline'}
              size="sm"
              asChild
            >
              <Link to="/category/all">All</Link>
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.id}
                variant={cat.slug === slug ? 'default' : 'outline'}
                size="sm"
                asChild
              >
                <Link to={`/category/${cat.slug}`}>{cat.name}</Link>
              </Button>
            ))}
          </div>
        </div>

        {/* Calculator Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))
          ) : calculators?.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">No calculators found in this category.</p>
            </div>
          ) : (
            calculators?.map((calculator) => (
              <CalculatorCard key={calculator.id} calculator={calculator} />
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
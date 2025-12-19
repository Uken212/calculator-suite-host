import { Link } from 'react-router-dom';
import { Calculator, DollarSign, Heart, Dumbbell, Home, GraduationCap, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator as CalcType } from '@/types/calculator';

const categoryIcons: Record<string, React.ReactNode> = {
  DollarSign: <DollarSign className="h-5 w-5" />,
  Heart: <Heart className="h-5 w-5" />,
  Dumbbell: <Dumbbell className="h-5 w-5" />,
  Home: <Home className="h-5 w-5" />,
  GraduationCap: <GraduationCap className="h-5 w-5" />,
  Calculator: <Calculator className="h-5 w-5" />,
};

interface CalculatorCardProps {
  calculator: CalcType & { calculator_categories: { name: string; slug: string; icon: string } | null };
}

export function CalculatorCard({ calculator }: CalculatorCardProps) {
  const icon = calculator.calculator_categories?.icon || 'Calculator';

  return (
    <Link to={`/calculator/${calculator.slug}`}>
      <Card className="h-full hover:shadow-medium transition-all duration-200 hover:-translate-y-1 group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              {categoryIcons[icon]}
            </div>
            <div className="flex gap-1">
              {calculator.is_premium && (
                <Badge variant="secondary" className="gap-1">
                  <Star className="h-3 w-3" />
                  Premium
                </Badge>
              )}
            </div>
          </div>
          <CardTitle className="text-lg mt-3">{calculator.name}</CardTitle>
          <CardDescription className="line-clamp-2">
            {calculator.description || 'Calculate and get instant results.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {calculator.calculator_categories && (
            <Badge variant="outline" className="text-xs">
              {calculator.calculator_categories.name}
            </Badge>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
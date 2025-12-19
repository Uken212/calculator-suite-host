import { Link } from 'react-router-dom';
import { Calculator, DollarSign, Heart, Dumbbell, Home, GraduationCap, Menu, Search, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';
import { useSearchCalculators } from '@/hooks/useCalculators';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const categoryIcons: Record<string, React.ReactNode> = {
  DollarSign: <DollarSign className="h-4 w-4" />,
  Heart: <Heart className="h-4 w-4" />,
  Dumbbell: <Dumbbell className="h-4 w-4" />,
  Home: <Home className="h-4 w-4" />,
  GraduationCap: <GraduationCap className="h-4 w-4" />,
  Calculator: <Calculator className="h-4 w-4" />,
};

const navLinks = [
  { name: 'Finance', slug: 'finance', icon: 'DollarSign' },
  { name: 'Health', slug: 'health', icon: 'Heart' },
  { name: 'Fitness', slug: 'fitness', icon: 'Dumbbell' },
  { name: 'Real Estate', slug: 'real-estate', icon: 'Home' },
  { name: 'Education', slug: 'education', icon: 'GraduationCap' },
  { name: 'General', slug: 'general', icon: 'Calculator' },
];

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { data: searchResults } = useSearchCalculators(searchQuery);
  const { user, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <nav className="flex flex-col gap-4 mt-8">
              {navLinks.map((link) => (
                <Link
                  key={link.slug}
                  to={`/category/${link.slug}`}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  {categoryIcons[link.icon]}
                  <span>{link.name}</span>
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Calculator className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg hidden sm:inline">Calculator Studio</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 ml-6">
          {navLinks.map((link) => (
            <Link
              key={link.slug}
              to={`/category/${link.slug}`}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary transition-colors"
            >
              {categoryIcons[link.icon]}
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search calculators..."
              className="w-48 sm:w-64 pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
              onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
            />
          </div>
          
          {isSearchOpen && searchResults && searchResults.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-popover border rounded-lg shadow-medium p-2 animate-fade-in">
              {searchResults.map((calc) => (
                <Link
                  key={calc.id}
                  to={`/calculator/${calc.slug}`}
                  className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-secondary transition-colors"
                >
                  <Calculator className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{calc.name}</p>
                    <p className="text-xs text-muted-foreground">{calc.calculator_categories?.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin">Admin</Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" asChild>
              <Link to="/profile">
                <User className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" asChild>
            <Link to="/auth">Sign In</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
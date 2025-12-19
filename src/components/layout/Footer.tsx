import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';

const footerLinks = {
  categories: [
    { name: 'Finance', href: '/category/finance' },
    { name: 'Health', href: '/category/health' },
    { name: 'Fitness', href: '/category/fitness' },
    { name: 'Real Estate', href: '/category/real-estate' },
    { name: 'Education', href: '/category/education' },
    { name: 'General', href: '/category/general' },
  ],
  popular: [
    { name: 'Loan Calculator', href: '/calculator/loan-calculator' },
    { name: 'BMI Calculator', href: '/calculator/bmi-calculator' },
    { name: 'Mortgage Calculator', href: '/calculator/mortgage-calculator' },
    { name: 'Tip Calculator', href: '/calculator/tip-calculator' },
  ],
  company: [
    { name: 'About', href: '/about' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t bg-secondary/30">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Calculator className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">Calculator Studio</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              300+ free online calculators for finance, health, education, and more.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              {footerLinks.categories.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Popular</h3>
            <ul className="space-y-2">
              {footerLinks.popular.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Calculator Studio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
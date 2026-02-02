import { Package, Heart, Github, Twitter, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card/50">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-hero shadow-glow">
                <Package className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold">
                Lost<span className="text-gradient">&</span>Found
              </span>
            </Link>
            <p className="text-muted-foreground max-w-sm leading-relaxed">
              Our school's official lost and found platform. Helping students and staff reconnect with their belongings.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-3">
              <Link to="/browse" className="text-muted-foreground hover:text-primary transition-colors">
                Browse Found Items
              </Link>
              <Link to="/lost" className="text-muted-foreground hover:text-primary transition-colors">
                Lost Items
              </Link>
              <Link to="/report" className="text-muted-foreground hover:text-primary transition-colors">
                Report Found
              </Link>
              <Link to="/report-lost" className="text-muted-foreground hover:text-primary transition-colors">
                Report Lost
              </Link>
            </div>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-display font-semibold mb-4">Need Help?</h4>
            <div className="flex flex-col gap-3">
              <Link to="/auth" className="text-muted-foreground hover:text-primary transition-colors">
                Admin Login
              </Link>
              <a href="mailto:help@school.edu" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Contact Support
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            Made with <Heart className="h-4 w-4 text-destructive fill-destructive" /> for our school community
          </p>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Lost & Found. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
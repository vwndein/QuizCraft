import React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import Logo from "./Logo";

export const CONTACT_EMAIL = "vpham128@asu.edu";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-300 dark:border-zinc-800">
      <div className="flex flex-col items-center justify-between gap-4 px-8 py-4 mx-auto text-xs max-w-7xl md:flex-row">
        <div className="flex items-center gap-3">
          <Logo withText={false} className="[&_svg]:w-6 [&_svg]:h-6" />
          <p className="text-muted-foreground">
            © {year} Van Den Pham. All rights reserved.
          </p>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-muted-foreground">
          <Link
            href="/terms"
            className="transition-colors hover:text-foreground"
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="transition-colors hover:text-foreground"
          >
            Privacy
          </Link>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Mail className="w-4 h-4" />
            Contact: {CONTACT_EMAIL}
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;

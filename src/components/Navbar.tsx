import { getAuthSession } from "@/lib/nextauth";
import React from "react";
import Link from "next/link";
import SignInButton from "./SignInButton";
import UserAccountNav from "./UserAccountNav";
import { ThemeToggle } from "./ThemeToggle";
import Logo from "./Logo";

const Navbar = async () => {
  const session = await getAuthSession();

  return (
    <div className="fixed inset-x-0 top-0 bg-white dark:bg-gray-950 z-[10] h-fit border-b border-zinc-300 dark:border-zinc-800 py-2">
      <div className="flex items-center justify-between h-full gap-2 px-8 mx-auto max-w-7xl">
        {/* Logo */}
        <Link
          href="/"
          className="transition-transform hover:-translate-y-[2px]"
          aria-label="QuizCraft home"
        >
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          {session?.user && (
            <nav className="items-center hidden gap-4 mr-2 text-sm font-medium sm:flex">
              <Link
                href="/dashboard"
                className="transition-colors text-muted-foreground hover:text-foreground"
              >
                Dashboard
              </Link>
              <Link
                href="/quiz"
                className="transition-colors text-muted-foreground hover:text-foreground"
              >
                New Quiz
              </Link>
              <Link
                href="/history"
                className="transition-colors text-muted-foreground hover:text-foreground"
              >
                History
              </Link>
            </nav>
          )}
          <ThemeToggle />
          {session?.user ? (
            <UserAccountNav user={session.user} />
          ) : (
            <>
              <Link
                href="/try"
                className="hidden text-sm font-medium transition-colors sm:block text-muted-foreground hover:text-foreground"
              >
                Try it free
              </Link>
              <SignInButton text="Sign In" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;

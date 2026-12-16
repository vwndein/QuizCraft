import React from "react";

type Props = {
  title: string;
  updated: string;
  children: React.ReactNode;
};

/** Shared layout for the Terms and Privacy pages. */
const LegalPage = ({ title, updated, children }: Props) => {
  return (
    <main className="w-full max-w-3xl px-8 py-12 mx-auto">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: {updated}
      </p>
      <div className="mt-8 space-y-8 leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </main>
  );
};

export default LegalPage;

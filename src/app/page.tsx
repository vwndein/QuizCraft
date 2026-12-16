import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  CopyCheck,
  Flame,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import SignInButton from "@/components/SignInButton";
import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAuthSession } from "@/lib/nextauth";
import { GUEST_MAX_QUESTIONS } from "@/lib/guest";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI-generated questions",
    text: "Type any topic, from photosynthesis to React hooks, and get a fresh quiz in seconds.",
  },
  {
    icon: CopyCheck,
    title: "Multiple choice",
    text: "Four options, instant right-or-wrong feedback, and keyboard shortcuts for speed.",
  },
  {
    icon: BookOpen,
    title: "Fill in the blanks",
    text: "Recall the key words yourself. Every answer is scored by how close you got.",
  },
  {
    icon: BarChart3,
    title: "Track your progress",
    text: "History and statistics for every quiz, with your answers next to the correct ones.",
  },
  {
    icon: Flame,
    title: "Hot topics",
    text: "See what everyone is studying and jump into a popular topic in one click.",
  },
  {
    icon: CheckCircle2,
    title: "Quiz Me",
    text: "Not sure what to study? Get a quiz suggested from your own history.",
  },
];

const STEPS = [
  { title: "Pick a topic", text: "Anything you want to learn or review." },
  {
    title: "Choose a format",
    text: "Multiple choice or fill in the blanks, 1 to 10 questions.",
  },
  {
    title: "Play and improve",
    text: "Get your score, review mistakes, and try again.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const session = await getAuthSession();
  if (session?.user) {
    redirect("/dashboard");
  }
  const { deleted } = await searchParams;

  return (
    <main className="w-full px-8 mx-auto max-w-7xl">
      {deleted === "1" && (
        <div
          role="status"
          className="px-4 py-3 mt-6 text-sm border rounded-lg border-green-500/40 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300"
        >
          Your account and all of its data have been deleted. Thanks for
          trying QuizCraft!
        </div>
      )}

      {/* Hero */}
      <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 text-sm font-medium border rounded-full text-muted-foreground">
            <Sparkles className="w-4 h-4 text-green-600" />
            AI-powered quizzes on any topic
          </div>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Learn anything,
            <br />
            one{" "}
            <span className="text-green-600 dark:text-green-500">quiz</span> at
            a time.
          </h1>
          <p className="max-w-xl mt-6 text-lg text-muted-foreground">
            QuizCraft turns any topic into a quiz in seconds. Test yourself
            with multiple choice or fill-in-the-blank questions, then track
            how you improve over time.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            {[
              "Free to use",
              "No setup: sign in with Google",
              "Or try it right now, no account needed",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Get started */}
        <Card className="w-full max-w-md mx-auto border-2 border-b-[6px] border-r-[6px] border-slate-900 dark:border-white lg:ml-auto">
          <CardHeader className="items-center text-center">
            <LogoMark className="mb-2 w-14 h-14" />
            <CardTitle className="text-2xl">New to QuizCraft?</CardTitle>
            <CardDescription>
              Create a free account to save your quizzes, history and
              statistics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SignInButton
              text="Sign up with Google"
              withGoogleIcon
              size="lg"
              className="w-full"
            />
            <div className="flex items-center gap-3 text-xs uppercase text-muted-foreground">
              <span className="flex-1 h-px bg-border" />
              or
              <span className="flex-1 h-px bg-border" />
            </div>
            <Button asChild variant="outline" size="lg" className="w-full">
              <Link href="/try">
                <PlayCircle className="w-4 h-4" />
                Try without signing in
              </Link>
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Guest quizzes have up to {GUEST_MAX_QUESTIONS} questions and are
              not saved.
            </p>
            <p className="pt-2 text-sm text-center border-t text-muted-foreground">
              Already have an account?{" "}
              <SignInButton
                text="Sign in"
                variant="link"
                className="h-auto p-0 font-semibold"
              />
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Features */}
      <section className="py-12 border-t">
        <h2 className="text-3xl font-bold tracking-tight text-center">
          Everything you need to study smarter
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          QuizCraft does the question writing, so you can focus on learning.
        </p>
        <div className="grid gap-4 mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title}>
              <CardHeader>
                <div className="flex items-center justify-center w-10 h-10 mb-2 rounded-lg bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                  <Icon className="w-5 h-5" />
                </div>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 border-t">
        <h2 className="text-3xl font-bold tracking-tight text-center">
          How it works
        </h2>
        <ol className="grid gap-6 mt-10 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex items-center justify-center text-lg font-bold rounded-full w-10 h-10 shrink-0 bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap justify-center gap-3 mt-12">
          <SignInButton text="Get started free" withGoogleIcon size="lg" />
          <Button asChild variant="ghost" size="lg">
            <Link href="/try">
              Try a quiz first
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/components/Footer";

export const metadata = {
  title: "Terms of Service - QuizCraft",
};

const TermsPage = () => {
  return (
    <LegalPage title="Terms of Service" updated="December 16, 2026">
      <section>
        <h2>1. About QuizCraft</h2>
        <p>
          QuizCraft is a free web app, made by Van Den Pham, that generates
          quizzes on topics you choose using artificial intelligence. By using
          QuizCraft you agree to these terms. If you do not agree, please do
          not use the service.
        </p>
      </section>

      <section>
        <h2>2. Your account</h2>
        <ul>
          <li>
            You can sign in with your Google account, or try QuizCraft as a
            guest without an account. Guest quizzes are not saved.
          </li>
          <li>You are responsible for activity that happens under your account.</li>
          <li>
            You can delete your account at any time from the account menu.
            This permanently deletes your quizzes and results.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>
            Enter topics meant to produce hateful, harassing, sexual or
            otherwise harmful content.
          </li>
          <li>
            Overload, scrape or attack the service, or try to get around its
            limits.
          </li>
          <li>Use QuizCraft to break any law.</li>
        </ul>
        <p className="mt-2">
          We may limit or remove access for anyone who breaks these rules.
        </p>
      </section>

      <section>
        <h2>4. AI-generated content</h2>
        <p>
          Questions and answers are written by an AI model and can be wrong,
          incomplete or out of date. QuizCraft is a study aid: do not rely on
          it as your only source for exams, professional or important
          decisions.
        </p>
      </section>

      <section>
        <h2>5. Availability</h2>
        <p>
          QuizCraft is provided &quot;as is&quot;, without warranties of any
          kind. We may change, pause or stop the service at any time, and we
          are not liable for any loss that comes from using it, to the extent
          the law allows.
        </p>
      </section>

      <section>
        <h2>6. Privacy</h2>
        <p>
          How we handle your data is described in our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>

      <section>
        <h2>7. Changes and contact</h2>
        <p>
          We may update these terms; the date at the top shows the latest
          version. Questions? Contact{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
};

export default TermsPage;

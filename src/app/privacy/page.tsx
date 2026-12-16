import LegalPage from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy - QuizCraft",
};

const PrivacyPage = () => {
  return (
    <LegalPage title="Privacy Policy" updated="December 16, 2026">
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>From your Google account</strong>, when you sign in: your
            name, email address and profile picture.
          </li>
          <li>
            <strong>Your quizzes</strong>: the topics you choose, the generated
            questions, your answers, scores and when you played.
          </li>
          <li>
            <strong>As a guest</strong>: nothing is saved to your name. We keep
            your IP address in memory for a short time only to limit how many
            guest quizzes can be created.
          </li>
        </ul>
      </section>

      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To sign you in and keep you signed in.</li>
          <li>
            To show your history, statistics and personal suggestions such as
            &quot;Quiz Me&quot;.
          </li>
          <li>
            To show the most popular topics in &quot;Hot Topics&quot;. Only
            topic names are shown, never who played them.
          </li>
        </ul>
        <p className="mt-2">
          We do not sell your data and we do not show advertising.
        </p>
      </section>

      <section>
        <h2>Services we rely on</h2>
        <ul>
          <li>
            <strong>Google</strong> for sign-in.
          </li>
          <li>
            <strong>Supabase</strong> to store accounts and quiz data.
          </li>
          <li>
            <strong>Groq</strong> to generate questions. The topic and the
            number of questions you ask for are sent to Groq; your name and
            email are not.
          </li>
        </ul>
      </section>

      <section>
        <h2>Deleting your data</h2>
        <p>
          You can delete your account at any time: open the account menu (your
          profile picture, top right) and choose <em>Delete account</em>. This
          permanently deletes your account, your quizzes and your results.
        </p>
      </section>

      <section>
        <h2>Cookies</h2>
        <p>
          We only use the cookies needed to keep you signed in, and local
          storage to remember your light or dark theme.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions about your data? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
};

export default PrivacyPage;

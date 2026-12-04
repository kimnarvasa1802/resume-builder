import { Hero } from "home/Hero";
import { Steps } from "home/Steps";
import { Features } from "home/Features";
import { TemplatesStrip } from "home/TemplatesStrip";
import { Tools } from "home/Tools";
import { QuestionsAndAnswers, faqJsonLd } from "home/QuestionsAndAnswers";
import { SITE_URL } from "lib/constants";

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Resume Builder",
  url: SITE_URL + "/",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (runs in the browser)",
  browserRequirements: "Requires JavaScript",
  description:
    "Free, private resume builder with five ATS-friendly templates, a step-by-step editor, a matching cover letter builder, a resume checker, job description keyword matching, JSON Resume import/export and a resume parser.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  isAccessibleForFree: true,
  license: "https://www.gnu.org/licenses/agpl-3.0.html",
  author: { "@type": "Person", name: "Kim Gabriel", url: "https://portfolio.kimpose.com" },
  isBasedOn: "https://github.com/xitanggg/open-resume",
};

export default function Home() {
  return (
    <main className="mx-auto max-w-screen-xl px-6 pb-24 lg:px-12">
      {[appJsonLd, faqJsonLd].map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          // Static data from this file, not user input
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
      <Hero />
      <Steps />
      <TemplatesStrip />
      <Tools />
      <Features />
      <QuestionsAndAnswers />
    </main>
  );
}

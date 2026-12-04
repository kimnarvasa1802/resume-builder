import { Hero } from "home/Hero";
import { Steps } from "home/Steps";
import { Features } from "home/Features";
import { QuestionsAndAnswers } from "home/QuestionsAndAnswers";

export default function Home() {
  return (
    <main className="mx-auto max-w-screen-xl px-6 pb-24 lg:px-12">
      <Hero />
      <Steps />
      <Features />
      <QuestionsAndAnswers />
    </main>
  );
}

import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TRIAL_DAYS } from "@/config/pricing";

// No legal wording here: the answers point to the policies instead.
const questions: { question: string; answer: React.ReactNode }[] = [
  {
    question: "How long is the free trial?",
    answer: `${TRIAL_DAYS} days, on any plan.`,
  },
  {
    question: "What counts as a connected account?",
    answer:
      "One Instagram account, Facebook Page, Threads profile, YouTube channel, LinkedIn profile or Page, or X account. Each counts once.",
  },
  {
    question: "Which platforms are included?",
    answer:
      "All six, on every plan: Instagram, Facebook, Threads, YouTube, LinkedIn and X.",
  },
  {
    question: "Can I switch plans?",
    answer:
      "Yes. Upgrade at any time and pay only the prorated difference. Downgrades apply from your next billing cycle.",
  },
  {
    question: "How does cancellation work?",
    answer: (
      <>
        Cancel in Settings → Billing. Your plan stays active until the end of
        the cycle you have paid for. See the{" "}
        <Link href="/refund">Refund and Cancellation Policy</Link>.
      </>
    ),
  },
  {
    question: "Is GST included?",
    answer: "No. GST is added at checkout for prices in rupees.",
  },
  {
    question: "What happens when I reach my reply limit?",
    answer:
      "Automated replies pause until next month. Add a top-up of 1,000 replies or upgrade to keep going.",
  },
  {
    question: "Is my account safe with automation?",
    answer: (
      <>
        Automation runs only on your own accounts and posts, through each
        platform&apos;s official API, and review mode is on by default. The{" "}
        <Link href="/privacy">Privacy Policy</Link> explains how each platform&apos;s
        data is handled.
      </>
    ),
  },
];

export function PricingFaq() {
  return (
    <section aria-labelledby="pricing-faq-title" className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <h2 id="pricing-faq-title" className="font-display text-3xl leading-tight tracking-display sm:text-4xl">
        Questions about plans
      </h2>
      <Accordion hiddenUntilFound>
        {questions.map(({ question, answer }) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="items-center gap-4 py-5 text-base sm:text-lg">
              {question}
            </AccordionTrigger>
            <AccordionContent className="pb-6 text-base leading-7 text-muted-foreground [&_a]:text-primary-strong [&_a]:underline [&_a]:underline-offset-4">
              <p>{answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

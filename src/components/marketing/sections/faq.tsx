import Link from "next/link";

import { Section, SectionHeading } from "@/components/marketing/section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Keep these in step with the policies in src/content/legal.
const questions: { question: string; answer: React.ReactNode }[] = [
  {
    question: "Which platforms does Murmur support?",
    answer:
      "Instagram, LinkedIn and YouTube for planning and publishing. Automated comment replies work on Instagram and LinkedIn. More platforms are coming.",
  },
  {
    question: "Is auto-commenting safe for my account?",
    answer:
      "Murmur replies only to comments on your own posts, and never comments on anyone else's. It uses the platforms' official APIs, limits replies per hour and adds natural delays. Review mode is on by default, so nothing is sent until you approve it. Each platform sets its own rules on automation, so no tool can promise how an account will be treated.",
  },
  {
    question: "Do I need an Instagram Business account?",
    answer:
      "You need an Instagram professional account, which can be Business or Creator. For LinkedIn, you need to be an admin of the Company Page you connect.",
  },
  {
    question: "Can my team collaborate?",
    answer:
      "Yes. Invite teammates to your workspace and give each one a role. The number of people depends on your plan.",
  },
  {
    question: "How does the free trial work?",
    answer:
      "You get [TRIAL LENGTH] days without being charged. Cancel before the trial ends and you will not be billed. If you do not cancel, your paid plan starts automatically.",
  },
  {
    question: "Can I cancel anytime?",
    answer: (
      <>
        Yes, from Settings → Billing. You keep access until the end of the
        cycle you have paid for. Fees already paid are generally not refunded;
        the <Link href="/refund">Refund Policy</Link> lists the exceptions.
      </>
    ),
  },
  {
    question: "Is my data secure?",
    answer: (
      <>
        Data is encrypted in transit, and sensitive data such as platform
        access tokens is encrypted at rest. We do not sell platform data or use
        your content to train AI models. You can disconnect an account at any
        time. The <Link href="/privacy">Privacy Policy</Link> has the details.
      </>
    ),
  },
];

export function Faq() {
  return (
    <Section id="faq" labelledBy="faq-title" className="border-t">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading id="faq-title" title="Questions, answered" />
        <Accordion hiddenUntilFound>
          {questions.map(({ question, answer }) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger className="items-center gap-4 py-5 text-base sm:text-lg">
                {question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-7 text-muted-foreground">
                <p>{answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}

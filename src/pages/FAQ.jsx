import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PageHero from '../components/PageHero';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { FAQS } from '../data/siteData';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="FREQUENTLY ASKED QUESTIONS"
        title="Custom Coin FAQs."
        description="Answers to the most common questions about custom artwork proofs, zero mold fees, bulk pricing, finishes, and production timelines."
        image="/images/col-firefighter.jpg"
        imageAlt="Firefighter helmet detail"
        compact
      />

      <section className="py-16 sm:py-24">
        <div className="site-container max-w-4xl space-y-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="border border-[#252A31]/15 bg-[#F8F8F7] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-serif-display text-lg sm:text-xl font-bold text-[#101C2B]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C49A4A] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-sm sm:text-base text-[#5A626E] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <FinalCtaBanner />
    </main>
  );
}

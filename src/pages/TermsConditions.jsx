import { LEGAL_DOCUMENTS } from '../data/siteData';

export default function TermsConditions() {
  const { effectiveDate, intro, sections } = LEGAL_DOCUMENTS.terms;
  return (
    <main className="bg-white py-16 sm:py-24">
      <div className="site-container max-w-3xl space-y-8">
        <div className="border-b border-[#252A31]/10 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
            Effective Date: {effectiveDate}
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101C2B]">
            Terms &amp; Conditions
          </h1>
        </div>
        <p className="text-base text-[#252A31] leading-relaxed">{intro}</p>
        <div className="space-y-6">
          {sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                {sec.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#5A626E] leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

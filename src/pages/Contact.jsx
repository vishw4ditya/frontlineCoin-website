import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import PageHero from '../components/PageHero';
import { BRAND_INFO } from '../data/siteData';

export default function Contact() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: '',
    consentNonMarketing: true,
    consentMarketing: false,
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="CONTACT FRONTLINE COINS USA"
        title="24/7 Support From Real Coin Specialists."
        description="Whether you are ready to launch a custom department coin, need bulk fundraising pricing, or have questions about an active order, our team is ready."
        image="/images/tactical-gear.png"
        imageAlt="Frontline Coins USA support desk"
        primaryCta={{ label: 'Get a Free Quote', to: '/get-a-quote' }}
        compact
      />

      <section className="py-16 sm:py-24">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Verified Contact Info & Large Supporting Photo */}
          <div className="lg:col-span-5 space-y-8">
            <div className="aspect-[4/3] overflow-hidden bg-[#101C2B]">
              <img
                src="/images/col-law-enforcement.jpg"
                alt="Serving law enforcement and emergency responders nationwide"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-[#F8F8F7] p-8 space-y-5">
              <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                Get in Touch Directly
              </h2>
              <div className="space-y-4 text-sm text-[#252A31]">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#C49A4A] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#101C2B]">Availability</strong>
                    <span className="text-[#5A626E]">24/7 Customer Support</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#C49A4A] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#101C2B]">Phone</strong>
                    <a href={BRAND_INFO.phoneHref} className="text-[#C49A4A] font-semibold hover:underline">
                      {BRAND_INFO.phoneDisplay}
                    </a>
                    <span className="block text-xs text-[#5A626E]">{BRAND_INFO.phoneAlt}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#C49A4A] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#101C2B]">Email</strong>
                    <a href={`mailto:${BRAND_INFO.email}`} className="text-[#C49A4A] font-semibold hover:underline">
                      {BRAND_INFO.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#C49A4A] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#101C2B]">Verified Office</strong>
                    <span className="text-[#5A626E]">{BRAND_INFO.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7 bg-[#F8F8F7] p-7 sm:p-10">
            <h2 className="font-serif-display text-3xl font-bold text-[#101C2B] mb-2">
              Send Us a Message
            </h2>
            <p className="text-sm text-[#5A626E] mb-8">
              Looking for custom artwork and pricing? You can also jump directly to our{' '}
              <Link to="/get-a-quote" className="text-[#C49A4A] font-semibold underline">
                Multi-Step Quote Builder
              </Link>.
            </p>

            {sent ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                <h3 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                  Message Sent!
                </h3>
                <p className="text-sm text-[#5A626E]">
                  Thank you, {form.firstName}. Our team will respond shortly at {form.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-6 py-2.5 bg-[#101C2B] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                      First Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm focus:outline-none focus:border-[#C49A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                      Last Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm focus:outline-none focus:border-[#C49A4A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm focus:outline-none focus:border-[#C49A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm focus:outline-none focus:border-[#C49A4A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we help with your custom coin, badge, or order?"
                    className="w-full p-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm focus:outline-none focus:border-[#C49A4A]"
                  />
                </div>

                <div className="space-y-2 text-xs text-[#5A626E]">
                  <label className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={form.consentNonMarketing}
                      onChange={(e) =>
                        setForm({ ...form, consentNonMarketing: e.target.checked })
                      }
                      className="mt-0.5 accent-[#C49A4A]"
                    />
                    <span>
                      I consent to receive non-marketing text messages from Frontline Coins USA about my quote request, design proofs, order updates, and shipping notifications. Reply STOP to opt out.
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={form.consentMarketing}
                      onChange={(e) =>
                        setForm({ ...form, consentMarketing: e.target.checked })
                      }
                      className="mt-0.5 accent-[#C49A4A]"
                    />
                    <span>
                      I consent to receive promotional updates and special offers from Frontline Coins USA.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-8 py-4 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px] transition-colors cursor-pointer"
                >
                  Send Message →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

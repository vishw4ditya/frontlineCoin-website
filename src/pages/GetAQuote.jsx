import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import { BRAND_INFO, CUSTOM_PRODUCT_CATEGORIES } from '../data/siteData';
import { METAL_FINISHES } from '../data/coinStudioConfig';

const STEPS_3D_RETURN = [
  'Contact & Organization',
  'Specifications & Finish',
  'Artwork & Delivery',
];

const STEPS_DESCRIBE = [
  'Describe Your Coin Idea',
  'Specifications & Finish',
  'Contact & Delivery',
];

/** @type {Record<string, string>} */
const PRODUCT_TYPE_MAP = {
  'challenge-coin': 'Custom Challenge Coins',
  'lapel-pin': 'Custom Lapel Pins',
  'duty-badge': 'Police, Fire & EMS Badges',
  'medal-ribbon': 'Custom Medals & Awards',
  'bottle-opener': 'Custom Bottle Openers',
  'vehicle-badge': 'Trail / Vehicle Badges',
};

function readInitial3DSubmission() {
  try {
    const raw = sessionStorage.getItem('frontline_submitted_3d_design');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function GetAQuote() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isFrom3DStudio = searchParams.get('from') === '3d-studio';
  const isDescribeMode = searchParams.get('mode') === 'describe';
  const showChooser = !isFrom3DStudio && !isDescribeMode;

  const [attached3D] = useState(() =>
    isFrom3DStudio ? readInitial3DSubmission() : null
  );

  const spec = attached3D?.spec;
  /** @type {Record<string, { label?: string }>} */
  const metalFinishMap = METAL_FINISHES;
  const finishLabel =
    spec?.finish && metalFinishMap[spec.finish] ? metalFinishMap[spec.finish].label : null;
  const steps = isDescribeMode ? STEPS_DESCRIBE : STEPS_3D_RETURN;

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(
    /** @type {{ refId: string, submittedAt: string } | null} */ (null)
  );

  const [form, setForm] = useState(() => ({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    productCategory: spec?.productType
      ? PRODUCT_TYPE_MAP[spec.productType] || 'Custom Challenge Coins'
      : 'Custom Challenge Coins',
    quantity: '100',
    productSize: '2.0" (50.8 mm)',
    material: 'Solid Brass (Die-Struck)',
    finish: finishLabel || 'Antique Gold',
    designDescription: spec
      ? `3D Studio Design: "${spec.title}" | Shape: ${spec.shape} | Edge: ${spec.edgeStyle} | Front Emblem: ${spec.frontEmblem} ("${spec.frontTopText}" / "${spec.frontBottomText}") | Back Emblem: ${spec.backEmblem} ("${spec.backTopText}" / "${spec.backBottomText}") | Enamel: ${spec.enamel?.names?.join(', ')}${spec.epoxyDome ? ' | Epoxy Dome' : ''}${spec.glowInDark ? ' | Glow-in-Dark' : ''}`
      : '',
    uploadedFileName: spec
      ? `${spec.title.toLowerCase().replace(/\s+/g, '-')}-3d.png (Attached from 3D Studio)`
      : '',
    targetDeliveryDate: '',
    shippingDetails: '',
  }));

  /** @param {import('react').ChangeEvent<HTMLInputElement>} e */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, uploadedFileName: file.name }));
    }
  };

  const nextStep = () => {
    setError('');
    if (isDescribeMode) {
      if (step === 1 && !form.designDescription.trim()) {
        setError('Please describe your coin idea before continuing.');
        return;
      }
      if (step === 2 && (!form.quantity || !form.productSize || !form.finish)) {
        setError('Please select your quantity, product size, and finish.');
        return;
      }
    } else {
      if (step === 1) {
        if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
          setError('Please complete your full name, email address, and phone number.');
          return;
        }
      }
      if (step === 2) {
        if (!form.quantity || !form.productSize || !form.finish) {
          setError('Please select your quantity, product size, and finish.');
          return;
        }
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  /** @param {import('react').FormEvent<HTMLFormElement>} e */
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (isDescribeMode) {
      if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
        setError('Please complete your full name, email address, and phone number.');
        return;
      }
    } else if (!form.designDescription.trim()) {
      setError('Please provide a brief description of your coin or badge design.');
      return;
    }
    const refId = `FC-${Date.now().toString().slice(-6)}`;
    const submittedAt = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    setSubmittedRef({ refId, submittedAt });
  };

  const progressWidthClass =
    step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full';

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="GET A FREE QUOTE"
        title="Start Your Custom Commission."
        description="Free unlimited design revisions, zero mold fees, and a transparent upfront quote within 24 hours."
        image="/images/col-custom.jpg"
        imageAlt="Custom challenge coin die engraving"
        compact
      />

      <section className="py-16 sm:py-24">
        {showChooser ? (
          <div className="site-container space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A]">
                Choose Your Quote Path
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#101C2B]">
                How Would You Like to Create Your Coin?
              </h2>
              <p className="text-sm sm:text-base text-[#5A626E] leading-relaxed">
                Launch our interactive 3D Coin Studio to sculpt and preview a 3D model, or describe
                your idea directly for our graphic artists to illustrate for free.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Option 1: 3D Coin Generation Studio */}
              <Link
                to="/design-your-coin"
                className="group bg-[#101C2B] text-white rounded-xl overflow-hidden border border-[#C49A4A]/40 hover:border-[#C49A4A] transition-all flex flex-col justify-between"
              >
                <div className="aspect-video overflow-hidden relative bg-[#0D1622]">
                  <img
                    src="/images/portfolio/portfolio-hero.webp"
                    alt="Interactive 3D Challenge Coin Studio"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#101C2B] via-[#101C2B]/40 to-transparent" />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C49A4A] text-[#101C2B] text-[11px] font-bold uppercase tracking-wider">
                    <Box className="w-3.5 h-3.5" />
                    <span>Option 1 &bull; 3D Coin</span>
                  </span>
                </div>
                <div className="p-7 sm:p-8 space-y-4">
                  <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
                    3D Coin Generator Studio
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    Choose your coin type, enter an AI concept prompt, rotate a live 3D metal model,
                    customize finishes, edges, and front/back lettering, then submit directly for a quote.
                  </p>
                  <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D0AC69] group-hover:gap-3 transition-all">
                    <span>Open 3D Coin Page</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>

              {/* Option 2: Describe Your Coin Idea */}
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError('');
                  setSubmittedRef(null);
                  setSearchParams({ mode: 'describe' });
                }}
                className="group text-left bg-[#F8F8F7] text-[#101C2B] rounded-xl overflow-hidden border border-[#252A31]/15 hover:border-[#C49A4A] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="aspect-video overflow-hidden relative bg-[#101C2B]">
                  <img
                    src="/images/col-custom.jpg"
                    alt="Describe your custom coin concept"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#101C2B]/80 via-[#101C2B]/25 to-transparent" />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#101C2B] text-[11px] font-bold uppercase tracking-wider">
                    <FileText className="w-3.5 h-3.5 text-[#C49A4A]" />
                    <span>Option 2 &bull; Describe Model</span>
                  </span>
                </div>
                <div className="p-7 sm:p-8 space-y-4">
                  <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#101C2B]">
                    Describe Your Coin Idea
                  </h3>
                  <p className="text-sm text-[#5A626E] leading-relaxed">
                    Tell our veteran art team about your vision, unit crest, motto, quantity, and
                    upload a rough sketch or logo. We send free digital proofs within 24 hours.
                  </p>
                  <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C49A4A] group-hover:gap-3 transition-all">
                    <span>Describe Your Coin Idea</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Attached 3D Design Snapshot or Editorial Visual */}
            <div className="lg:col-span-5 space-y-8">
              {attached3D ? (
                <div className="bg-[#101C2B] text-white p-6 rounded-xl border border-[#C49A4A]/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D0AC69]">
                      <Sparkles className="w-4 h-4" />
                      <span>3D Studio Design Attached</span>
                    </span>
                    <Link
                      to="/design-your-coin"
                      className="text-xs font-semibold text-white/80 hover:text-[#D0AC69] underline"
                    >
                      Edit in 3D
                    </Link>
                  </div>
                  {attached3D.previewPng && (
                    <div className="aspect-square bg-[#F8F8F7] rounded-lg overflow-hidden">
                      <img
                        src={attached3D.previewPng}
                        alt={spec?.title || '3D Coin Preview'}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  {spec && (
                    <div className="text-xs space-y-1 text-white/80 pt-2 border-t border-white/10">
                      <p className="font-bold text-white text-sm">{spec.title}</p>
                      <p>
                        Finish: {finishLabel} &bull; Shape: {spec.shape} &bull; Edge: {spec.edgeStyle}
                      </p>
                      <p>
                        Front: {spec.frontEmblem} (&ldquo;{spec.frontTopText}&rdquo;) &bull; Back: {spec.backEmblem}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-4/3 overflow-hidden bg-[#101C2B]">
                  <img
                    src="/images/portfolio/portfolio-hero.webp"
                    alt="Completed custom coins and bottle openers"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="bg-[#F8F8F7] p-8 space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Why Start With Frontline</span>
                </div>
                <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                  No Artwork Ready? No Problem.
                </h2>
                <p className="text-sm text-[#5A626E] leading-relaxed">
                  Send us a rough sketch, unit patch photo, or launch our{' '}
                  <Link to="/design-your-coin" className="text-[#C49A4A] font-semibold underline">
                    3D Coin Studio
                  </Link>
                  . Our designers prepare full-color front and back digital proofs before any mold is made.
                </p>
                <div className="pt-3 border-t border-[#252A31]/10 space-y-1.5 text-xs text-[#252A31]">
                  <p>
                    <strong>24/7 Phone:</strong> {BRAND_INFO.phoneDisplay}
                  </p>
                  <p>
                    <strong>Email:</strong> {BRAND_INFO.email}
                  </p>
                  <p>
                    <strong>Headquarters:</strong> {BRAND_INFO.address}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Multi-Step Inquiry Form */}
            <div className="lg:col-span-7 bg-[#F8F8F7] p-7 sm:p-10">
              {submittedRef ? (
                <div className="py-10 text-center space-y-5">
                  <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                  <h2 className="font-serif-display text-3xl font-bold text-[#101C2B]">
                    Quote Request Submitted!
                  </h2>
                  <p className="text-sm text-[#5A626E] max-w-lg mx-auto">
                    Thank you, <strong>{form.fullName}</strong>. Reference{' '}
                    <strong className="text-[#101C2B]">{submittedRef.refId}</strong> ({submittedRef.submittedAt}) has been logged for{' '}
                    <strong>
                      {form.quantity} {form.productCategory}
                    </strong>{' '}
                    ({form.productSize}, {form.finish}). Our design team will send your proof to{' '}
                    <strong>{form.email}</strong>.
                  </p>

                  <div className="bg-white border border-[#252A31]/12 rounded-lg p-5 text-left text-xs space-y-1.5 max-w-lg mx-auto">
                    <p><strong>Submission Reference:</strong> {submittedRef.refId}</p>
                    <p><strong>Submission Date:</strong> {submittedRef.submittedAt}</p>
                    <p><strong>Specifications:</strong> {form.productCategory} &bull; {form.quantity} pcs &bull; {form.productSize} &bull; {form.material} &bull; {form.finish}</p>
                    {form.uploadedFileName && <p><strong>Attached Asset:</strong> {form.uploadedFileName}</p>}
                    <p><strong>Design Notes:</strong> {form.designDescription}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setStep(1);
                    }}
                    className="mt-4 px-6 py-3 bg-[#101C2B] text-white text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                  >
                    Submit Another Quote
                  </button>
                </div>
              ) : (
                <div>
                  {isDescribeMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep(1);
                        setSearchParams({});
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C49A4A] hover:text-[#101C2B] mb-5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Switch Quote Method (3D Coin or Describe)</span>
                    </button>
                  )}

                  <div className="mb-8">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5A626E] mb-3">
                      <span>
                        Step {step} of 3: {steps[step - 1]}
                      </span>
                      <span className="text-[#C49A4A]">{Math.round((step / 3) * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#EEEEEE] overflow-hidden">
                      <div
                        className={`h-full bg-[#C49A4A] transition-all duration-300 ${progressWidthClass}`}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-sm">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {((isDescribeMode && step === 3) || (!isDescribeMode && step === 1)) && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="quote-full-name"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Full Name *
                            </label>
                            <input
                              id="quote-full-name"
                              type="text"
                              value={form.fullName}
                              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                              placeholder="Capt. Sarah Jenkins"
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-email"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Email *
                            </label>
                            <input
                              id="quote-email"
                              type="email"
                              value={form.email}
                              onChange={(e) => setForm({ ...form, email: e.target.value })}
                              placeholder="name@organization.org"
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="quote-phone"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Phone *
                            </label>
                            <input
                              id="quote-phone"
                              type="tel"
                              value={form.phone}
                              onChange={(e) => setForm({ ...form, phone: e.target.value })}
                              placeholder="(443) 555-0190"
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-organization"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Organization / Unit / Agency
                            </label>
                            <input
                              id="quote-organization"
                              type="text"
                              value={form.organization}
                              onChange={(e) => setForm({ ...form, organization: e.target.value })}
                              placeholder="Department, Command, or Company"
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            />
                          </div>
                        </div>

                        {isDescribeMode && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="quote-delivery-date-describe"
                                className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                              >
                                Target Delivery Date
                              </label>
                              <input
                                id="quote-delivery-date-describe"
                                type="date"
                                value={form.targetDeliveryDate}
                                onChange={(e) =>
                                  setForm({ ...form, targetDeliveryDate: e.target.value })
                                }
                                className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="quote-shipping-describe"
                                className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                              >
                                Shipping City / State / ZIP
                              </label>
                              <input
                                id="quote-shipping-describe"
                                type="text"
                                value={form.shippingDetails}
                                onChange={(e) =>
                                  setForm({ ...form, shippingDetails: e.target.value })
                                }
                                placeholder="Baltimore, MD 21201"
                                className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="quote-category"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Product Category
                            </label>
                            <select
                              id="quote-category"
                              value={form.productCategory}
                              onChange={(e) => setForm({ ...form, productCategory: e.target.value })}
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            >
                              {CUSTOM_PRODUCT_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.title}>
                                  {c.title}
                                </option>
                              ))}
                              <option value="Custom Patches (Embroidered / PVC)">
                                Custom Patches (Embroidered / PVC)
                              </option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="quote-quantity"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Quantity
                            </label>
                            <select
                              id="quote-quantity"
                              value={form.quantity}
                              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            >
                              {['50', '100', '200', '300', '500', '1000+'].map((q) => (
                                <option key={q} value={q}>
                                  {q} Pieces
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label
                              htmlFor="quote-size"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Product Size
                            </label>
                            <select
                              id="quote-size"
                              value={form.productSize}
                              onChange={(e) => setForm({ ...form, productSize: e.target.value })}
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            >
                              {[
                                '1.5" (38.1 mm)',
                                '1.75" (44.5 mm)',
                                '2.0" (50.8 mm)',
                                '2.25" (57.2 mm)',
                                '2.5" (63.5 mm)',
                                '3.0" (76.2 mm)',
                              ].map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="quote-material"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Material
                            </label>
                            <select
                              id="quote-material"
                              value={form.material}
                              onChange={(e) => setForm({ ...form, material: e.target.value })}
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            >
                              {[
                                'Solid Brass (Die-Struck)',
                                'Zinc Alloy (3D Die-Cast)',
                                'Stainless Steel',
                                'Embroidered / PVC',
                              ].map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="quote-finish"
                              className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                            >
                              Finish
                            </label>
                            <select
                              id="quote-finish"
                              value={form.finish}
                              onChange={(e) => setForm({ ...form, finish: e.target.value })}
                              className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                            >
                              {[
                                'Antique Brass',
                                'Antique Gold',
                                'Polished Gold',
                                'Antique Silver',
                                'Dual Plated',
                                'Tactical Black',
                                'Rose Copper',
                              ].map((f) => (
                                <option key={f} value={f}>
                                  {f}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {((isDescribeMode && step === 1) || (!isDescribeMode && step === 3)) && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="quote-design-description"
                            className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                          >
                            Describe Your Coin Idea *
                          </label>
                          <textarea
                            id="quote-design-description"
                            rows={5}
                            value={form.designDescription}
                            onChange={(e) =>
                              setForm({ ...form, designDescription: e.target.value })
                            }
                            placeholder="Describe your front and back coin concept, unit crest or emblem, motto/lettering, edge style, and colors..."
                            className="w-full p-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                          />
                        </div>

                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                            Reference Image Upload (Logo, Patch, or Sketch)
                          </span>
                          <label
                            htmlFor="quote-reference-upload"
                            className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-dashed border-[#252A31]/30 hover:border-[#C49A4A] rounded-sm cursor-pointer text-sm"
                          >
                            <span className="inline-flex items-center gap-2 text-[#5A626E]">
                              <Upload className="w-4 h-4 text-[#C49A4A]" />
                              <span>
                                {form.uploadedFileName
                                  ? `Uploaded: ${form.uploadedFileName}`
                                  : 'Choose file (PNG, JPG, PDF, AI, SVG)'}
                              </span>
                            </span>
                            <input
                              id="quote-reference-upload"
                              type="file"
                              accept="image/*,.pdf,.ai,.svg"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {!isDescribeMode && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="quote-delivery-date"
                                className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                              >
                                Target Delivery Date
                              </label>
                              <input
                                id="quote-delivery-date"
                                type="date"
                                value={form.targetDeliveryDate}
                                onChange={(e) =>
                                  setForm({ ...form, targetDeliveryDate: e.target.value })
                                }
                                className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="quote-shipping"
                                className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                              >
                                Shipping City / State / ZIP
                              </label>
                              <input
                                id="quote-shipping"
                                type="text"
                                value={form.shippingDetails}
                                onChange={(e) =>
                                  setForm({ ...form, shippingDetails: e.target.value })
                                }
                                placeholder="Baltimore, MD 21201"
                                className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-sm text-sm focus:outline-none focus:border-[#C49A4A]"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-4 flex items-center justify-between gap-4">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={() => setStep((s) => s - 1)}
                          className="inline-flex items-center gap-2 px-5 py-3 border border-[#252A31]/20 text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      {step < 3 ? (
                        <button
                          type="button"
                          onClick={nextStep}
                          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                        >
                          <span>Continue</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                        >
                          <span>Submit Quote Request</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

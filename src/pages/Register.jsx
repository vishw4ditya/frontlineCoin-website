import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

const ACCOUNT_TYPES = [
  'Individual / Collector',
  'Law Enforcement / First Responder',
  'Military Unit / Command',
  'Corporate / Organization',
];

export default function Register() {
  const { totalCount } = useCart();
  const { register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from || '';

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    accountType: ACCOUNT_TYPES[0],
    organization: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [registeredUser, setRegisteredUser] = useState(null);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim().toLowerCase();

    if (!firstName || !lastName) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please re-enter and confirm.');
      return;
    }
    if (!form.acceptTerms) {
      setError('Please accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }

    const profile = register({
      firstName,
      lastName,
      accountType: form.accountType,
      organization: form.organization.trim(),
      email,
      phone: form.phone.trim(),
    });

    if (returnTo) {
      navigate(returnTo, { replace: true });
      return;
    }

    setRegisteredUser(profile);
  };

  return (
    <main className="bg-[#F8F8F7] min-h-[80vh] py-14 sm:py-20">
      <div className="site-container max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Brand & Account Benefits Panel */}
          <aside className="lg:col-span-5 bg-[#101C2B] text-white p-8 sm:p-10 flex flex-col justify-between border border-[#C49A4A]/20">
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D0AC69] mb-2">
                  FRONTLINE COINS USA
                </p>
                <h1 className="font-serif-display text-3xl sm:text-4xl font-bold leading-tight">
                  Create Your Customer &amp; Agency Account
                </h1>
              </div>

              <p className="text-sm text-white/75 leading-relaxed">
                Register to manage collector orders, save custom 3D challenge coin designs, and streamline repeat agency or unit reorders.
              </p>

              <ul className="space-y-4 pt-2">
                <li className="flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-[#D0AC69] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-white/85">
                    Save &amp; revisit interactive 3D coin concepts in the Coin Studio
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Award className="w-4 h-4 text-[#D0AC69] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-white/85">
                    Zero mold fees &amp; free unlimited custom artwork revisions
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#D0AC69] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-white/85">
                    Law enforcement owned, veteran rooted &amp; Approved U.S. Federal Vendor
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-8 mt-8 border-t border-white/10 text-xs text-white/70">
              Already registered?{' '}
              <Link to="/account" state={location.state} className="text-[#D0AC69] font-semibold hover:underline">
                Sign in to your account &rarr;
              </Link>
            </div>
          </aside>

          {/* Right: Registration Form or Confirmation */}
          <section className="lg:col-span-7 bg-white border border-[#252A31]/10 p-8 sm:p-10 shadow-sm">
            {registeredUser ? (
              <div className="h-full flex flex-col justify-center space-y-6 py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A] mb-1.5">
                    Registration Complete
                  </p>
                  <h2 className="font-serif-display text-3xl font-bold text-[#101C2B] mb-2">
                    Welcome, {registeredUser.firstName}!
                  </h2>
                  <p className="text-sm text-[#5A626E] leading-relaxed">
                    Your {registeredUser.accountType} profile for{' '}
                    <strong className="text-[#101C2B]">{registeredUser.email}</strong> is ready.
                    {registeredUser.organization ? ` (${registeredUser.organization})` : ''}
                  </p>
                </div>

                <div className="bg-[#F8F8F7] border border-[#252A31]/10 p-4 text-xs text-[#5A626E] flex flex-wrap items-center justify-between gap-2">
                  <span>Current cart items: <strong className="text-[#101C2B]">{totalCount}</strong></span>
                  <Link to="/account" className="font-bold text-[#C49A4A] hover:underline">
                    Go to My Account &rarr;
                  </Link>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <span>Browse Challenge Coins</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/design-your-coin"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <span>Design Your Coin in 3D</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3.5 mb-7">
                  <div className="w-11 h-11 rounded-full bg-[#101C2B] text-[#D0AC69] flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                      Register an Account
                    </h2>
                    <p className="text-xs text-[#5A626E]">
                      Fill out your details below to get started.
                    </p>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-[4px] bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-first-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        First Name *
                      </label>
                      <input
                        id="reg-first-name"
                        required
                        type="text"
                        value={form.firstName}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        placeholder="John"
                        className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-last-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Last Name *
                      </label>
                      <input
                        id="reg-last-name"
                        required
                        type="text"
                        value={form.lastName}
                        onChange={(e) => updateField('lastName', e.target.value)}
                        placeholder="Miller"
                        className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-account-type"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Account Type
                      </label>
                      <select
                        id="reg-account-type"
                        value={form.accountType}
                        onChange={(e) => updateField('accountType', e.target.value)}
                        className="w-full h-11 px-3.5 text-sm bg-white border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      >
                        {ACCOUNT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="reg-organization"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Agency / Unit / Organization
                      </label>
                      <input
                        id="reg-organization"
                        type="text"
                        value={form.organization}
                        onChange={(e) => updateField('organization', e.target.value)}
                        placeholder="Optional (e.g. Baltimore PD)"
                        className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="reg-email"
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="officer@department.gov"
                        className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="Optional (e.g. 410-555-0192)"
                        className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          required
                          minLength={8}
                          type={showPassword ? 'text' : 'password'}
                          value={form.password}
                          onChange={(e) => updateField('password', e.target.value)}
                          placeholder="Min. 8 characters"
                          className="w-full h-11 pl-3.5 pr-10 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A626E] hover:text-[#101C2B] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-confirm-password"
                        className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5"
                      >
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-confirm-password"
                          required
                          minLength={8}
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={form.confirmPassword}
                          onChange={(e) => updateField('confirmPassword', e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full h-11 pl-3.5 pr-10 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((s) => !s)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A626E] hover:text-[#101C2B] cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 text-xs text-[#5A626E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.acceptTerms}
                      onChange={(e) => updateField('acceptTerms', e.target.checked)}
                      className="mt-0.5 accent-[#101C2B] rounded"
                    />
                    <span>
                      I agree to the{' '}
                      <Link to="/terms-conditions" className="text-[#101C2B] font-semibold underline hover:text-[#C49A4A]">
                        Terms &amp; Conditions
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy-policy" className="text-[#101C2B] font-semibold underline hover:text-[#C49A4A]">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Create Account
                  </button>

                  <p className="text-center text-xs text-[#5A626E] pt-1">
                    Already have an account?{' '}
                    <Link to="/account" state={location.state} className="font-bold text-[#101C2B] hover:text-[#C49A4A]">
                      Sign In
                    </Link>
                  </p>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

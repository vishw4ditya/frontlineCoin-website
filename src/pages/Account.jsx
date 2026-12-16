import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Package, ShieldCheck, User } from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

export default function Account() {
  const { totalCount } = useCart();
  const { user, isAuthenticated, signIn, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');

  const returnTo = location.state?.from || '';
  const reason = location.state?.reason || '';

  const handleSubmit = (e) => {
    e.preventDefault();
    signIn(email);
    setPassword('');
    if (returnTo) {
      navigate(returnTo, { replace: true });
    }
  };

  return (
    <main className="bg-[#F8F8F7] min-h-[75vh] py-16 sm:py-24">
      <div className="site-container max-w-2xl">
        <div className="bg-white border border-[#252A31]/10 p-8 sm:p-10 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-full bg-[#101C2B] text-[#D0AC69] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif-display text-3xl font-bold text-[#101C2B]">
                Customer &amp; Agency Account
              </h1>
              <p className="text-xs text-[#5A626E]">
                Manage custom coin proofs, agency orders, and saved items.
              </p>
            </div>
          </div>

          {!isAuthenticated && reason && (
            <div className="mb-6 p-4 rounded-[4px] bg-[#101C2B]/5 border border-[#C49A4A]/40 flex items-start gap-3 text-xs text-[#101C2B]">
              <Lock className="w-4 h-4 text-[#C49A4A] shrink-0 mt-0.5" />
              <span>
                {reason === 'checkout'
                  ? 'Sign in or create an account to proceed to checkout and complete your order.'
                  : 'Sign in or create an account to add challenge coins to your cart and proceed.'}
              </span>
            </div>
          )}

          {isAuthenticated && user ? (
            <div className="space-y-6">
              <div className="bg-[#F8F8F7] p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#101C2B]">
                    Signed in as{' '}
                    {user.firstName
                      ? `${user.firstName} ${user.lastName || ''} (${user.email})`.trim()
                      : user.email}
                  </p>
                  <p className="text-xs text-[#5A626E]">
                    {user.accountType ? `${user.accountType} • ` : ''}
                    Current cart items: {totalCount}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="text-xs font-bold uppercase tracking-wider text-[#C49A4A] hover:underline cursor-pointer shrink-0"
                >
                  Sign Out
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  to="/shop"
                  className="border border-[#252A31]/15 hover:border-[#C49A4A] p-5 flex items-start gap-3"
                >
                  <ShieldCheck className="w-5 h-5 text-[#C49A4A] shrink-0" />
                  <div>
                    <h2 className="text-sm font-bold text-[#101C2B]">Shop Challenge Coins</h2>
                    <p className="text-xs text-[#5A626E]">Add coins to cart and order online</p>
                  </div>
                </Link>
                <Link
                  to="/cart"
                  className="border border-[#252A31]/15 hover:border-[#C49A4A] p-5 flex items-start gap-3"
                >
                  <Package className="w-5 h-5 text-[#C49A4A] shrink-0" />
                  <div>
                    <h2 className="text-sm font-bold text-[#101C2B]">View Cart ({totalCount})</h2>
                    <p className="text-xs text-[#5A626E]">Free shipping on orders $75+</p>
                  </div>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@department.gov"
                  className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C2B] mb-1.5">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 text-sm border border-[#252A31]/15 rounded-[4px] focus:outline-none focus:border-[#C49A4A]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-[4px] bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Sign In to Account
              </button>
              <p className="text-center text-xs text-[#5A626E] pt-1">
                New to Frontline Coins USA?{' '}
                <Link
                  to="/register"
                  state={location.state}
                  className="font-bold text-[#C49A4A] hover:underline"
                >
                  Create an Account
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

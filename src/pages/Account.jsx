import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShieldCheck, User } from 'lucide-react';
import { useCart } from '../context/useCart';

export default function Account() {
  const { totalCount } = useCart();
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');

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

          {signedIn ? (
            <div className="space-y-6">
              <div className="bg-[#F8F8F7] p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#101C2B]">Signed in as {email}</p>
                  <p className="text-xs text-[#5A626E]">Current cart items: {totalCount}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSignedIn(false)}
                  className="text-xs font-bold uppercase tracking-wider text-[#C49A4A] hover:underline"
                >
                  Sign Out
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  to="/get-a-quote"
                  className="border border-[#252A31]/15 hover:border-[#C49A4A] p-5 flex items-start gap-3"
                >
                  <ShieldCheck className="w-5 h-5 text-[#C49A4A] shrink-0" />
                  <div>
                    <h2 className="text-sm font-bold text-[#101C2B]">Request Custom Proof</h2>
                    <p className="text-xs text-[#5A626E]">Free unlimited design revisions</p>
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
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSignedIn(true);
              }}
              className="space-y-5"
            >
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
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

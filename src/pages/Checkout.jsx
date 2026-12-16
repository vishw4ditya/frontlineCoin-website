import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

export default function Checkout() {
  const { items, subtotal, amountToFreeShipping, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [placed, setPlaced] = useState(false);
  const [form, setForm] = useState(() => ({
    fullName: user?.firstName
      ? `${user.firstName} ${user.lastName || ''}`.trim()
      : '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    zip: '',
  }));

  const shippingCost = subtotal === 0 || amountToFreeShipping === 0 ? 0 : 6.95;
  const total = subtotal + shippingCost;

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    clearCart();
    setPlaced(true);
  };

  return (
    <main className="bg-white min-h-[75vh] py-16 sm:py-24">
      <div className="site-container max-w-5xl">
        <div className="mb-10 pb-6 border-b border-[#252A31]/10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
            SECURE CHECKOUT
          </p>
          <h1 className="font-serif-display text-4xl font-bold text-[#101C2B]">
            Complete Your Order
          </h1>
        </div>

        {!isAuthenticated ? (
          <div className="bg-[#F8F8F7] p-12 text-center space-y-5 border border-[#252A31]/10">
            <Lock className="w-10 h-10 text-[#C49A4A] mx-auto" />
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#101C2B]">
              Sign In Required to Proceed
            </h2>
            <p className="text-sm text-[#5A626E] max-w-md mx-auto">
              Please sign in or create an account before completing your challenge coin checkout.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                to="/account"
                state={{ from: '/checkout', reason: 'checkout' }}
                className="px-7 py-3.5 bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                state={{ from: '/checkout', reason: 'checkout' }}
                className="px-7 py-3.5 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : placed ? (
          <div className="bg-[#F8F8F7] p-12 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
            <h2 className="font-serif-display text-3xl font-bold text-[#101C2B]">
              Order Confirmed!
            </h2>
            <p className="text-base text-[#5A626E] max-w-md mx-auto">
              Thank you, {form.fullName}. Confirmation details have been prepared for {form.email}.
            </p>
            <Link
              to="/shop"
              className="inline-block px-7 py-3.5 bg-[#101C2B] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
            >
              Return to Shop
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#F8F8F7] p-12 text-center space-y-4">
            <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
              No items in cart
            </h2>
            <Link
              to="/shop"
              className="inline-block px-7 py-3.5 bg-[#C49A4A] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 bg-[#F8F8F7] p-8 space-y-5">
              <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                Shipping Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <input
                  required
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                />
                <input
                  required
                  type="text"
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                />
                <input
                  required
                  type="text"
                  placeholder="ZIP"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                  className="h-11 px-3.5 bg-white border border-[#252A31]/15 rounded-[4px] text-sm"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F8F8F7] p-8 space-y-5 h-fit">
              <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                Order Summary
              </h2>
              <div className="space-y-2 text-sm border-b border-[#252A31]/10 pb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="truncate pr-2">
                      {item.name} &times; {item.quantity}
                    </span>
                    <span className="font-semibold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5A626E]">Shipping</span>
                  <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#101C2B] pt-2">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Place Order (${total.toFixed(2)})</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

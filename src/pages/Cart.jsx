import { Link } from 'react-router-dom';
import { ArrowRight, Lock, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const {
    items,
    subtotal,
    freeShippingThreshold,
    amountToFreeShipping,
    updateQuantity,
    removeItem,
  } = useCart();

  const shippingCost = subtotal === 0 || amountToFreeShipping === 0 ? 0 : 6.95;
  const total = subtotal + shippingCost;

  return (
    <main className="bg-white min-h-[75vh] py-16 sm:py-24">
      <div className="site-container">
        <div className="mb-10 pb-6 border-b border-[#252A31]/10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C49A4A] mb-2">
            YOUR ORDER
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#101C2B]">
            Shopping Cart
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#F8F8F7] p-14 text-center space-y-5">
            <ShoppingBag className="w-12 h-12 text-[#C49A4A] mx-auto" />
            <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-[#5A626E] max-w-md mx-auto">
              Browse ready-to-ship challenge coins or start a custom commission with zero mold fees.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#101C2B] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Shop Coins →
              </Link>
              <Link
                to="/get-a-quote"
                className="px-7 py-3.5 bg-[#C49A4A] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
              >
                Create Custom Coin
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-[#F8F8F7] p-5 flex items-center gap-4">
                <Truck className="w-5 h-5 text-[#C49A4A] shrink-0" />
                <div className="flex-1 text-xs text-[#252A31]">
                  {amountToFreeShipping > 0 ? (
                    <span>
                      Add <strong>${amountToFreeShipping.toFixed(2)}</strong> more to unlock{' '}
                      <strong>FREE Shipping</strong>.
                    </span>
                  ) : (
                    <span className="font-semibold text-emerald-800">
                      Free Shipping unlocked on your order.
                    </span>
                  )}
                  <div className="w-full h-1.5 bg-[#EEEEEE] mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#C49A4A] transition-all"
                      style={{
                        width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#252A31]/10 border-t border-b border-[#252A31]/10">
                {items.map((item) => (
                  <div key={item.id} className="py-6 flex items-center gap-5">
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-24 h-24 bg-[#F8F8F7] shrink-0 overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-serif-display text-lg font-bold text-[#101C2B] hover:text-[#C49A4A] block truncate"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#5A626E] mt-1">{item.size}</p>
                      <p className="text-base font-bold text-[#101C2B] mt-2">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center border border-[#252A31]/20 rounded-[4px] h-10">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="px-3 h-full text-sm font-semibold hover:bg-[#F8F8F7]"
                      >
                        −
                      </button>
                      <span className="px-3 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="px-3 h-full text-sm font-semibold hover:bg-[#F8F8F7]"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#5A626E] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#F8F8F7] p-8 space-y-5">
                <h2 className="font-serif-display text-2xl font-bold text-[#101C2B]">
                  Order Summary
                </h2>
                <div className="space-y-3 text-sm border-b border-[#252A31]/10 pb-5">
                  <div className="flex justify-between">
                    <span className="text-[#5A626E]">Subtotal</span>
                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5A626E]">Shipping</span>
                    <span className="font-semibold">
                      {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#101C2B]">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                {isAuthenticated ? (
                  <Link
                    to="/checkout"
                    className="w-full py-4 bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px] flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="p-3 bg-white border border-[#C49A4A]/40 text-xs text-[#101C2B] flex items-start gap-2">
                      <Lock className="w-4 h-4 text-[#C49A4A] shrink-0 mt-0.5" />
                      <span>Sign in or register to proceed with your order.</span>
                    </div>
                    <Link
                      to="/account"
                      state={{ from: '/checkout', reason: 'checkout' }}
                      className="w-full py-4 bg-[#101C2B] hover:bg-[#19283A] text-white text-xs font-bold uppercase tracking-wider rounded-[4px] flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Sign In to Proceed</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/register"
                      state={{ from: '/checkout', reason: 'checkout' }}
                      className="w-full py-3 border border-[#252A31]/20 hover:border-[#C49A4A] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px] flex items-center justify-center transition-colors"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

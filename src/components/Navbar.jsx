import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import SearchBar from './SearchBar';
import { ALL_COLLECTION_CATEGORIES, FEATURED_COLLECTIONS } from '../data/collections';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const { totalCount, cartPulse } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [openMenu, setOpenMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isShopActive =
    location.pathname.startsWith('/shop') || location.pathname.startsWith('/product');
  const isCollectionsActive = location.pathname.startsWith('/collections');
  const isCustomActive =
    location.pathname.startsWith('/custom-coins') ||
    location.pathname.startsWith('/services') ||
    location.pathname.startsWith('/swag');

  const navLinkClass = (active) =>
    `text-[13.5px] font-medium tracking-[0.01em] py-2 inline-flex items-center gap-1 whitespace-nowrap transition-colors ${active ? 'text-[#D0AC69]' : 'text-white/90 hover:text-[#D0AC69]'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#101C2B]/96 backdrop-blur-md text-white border-b border-white/10">
      <div className="site-container h-20 flex items-center justify-between gap-4">
        {/* Left: Frontline Logo */}
        <Link to="/" data-brand-logo-header className="shrink-0 focus:outline-none">
          <BrandLogo light />
        </Link>

        {/* Center: Clean Editorial Navigation with Mega Menus */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
            Home
          </NavLink>

          {/* Shop Coins Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('shop')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'shop' ? null : 'shop')}
              className={navLinkClass(isShopActive)}
              aria-expanded={openMenu === 'shop'}
            >
              <span>Shop Coins</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {openMenu === 'shop' && (
              <div className="absolute left-0 top-full pt-3 w-[440px] z-50">
                <div className="bg-white text-[#252A31] border border-[#252A31]/10 rounded-md shadow-2xl p-5 grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#C49A4A] mb-2">
                      Retail Catalog
                    </p>
                    <Link
                      to="/shop"
                      onClick={() => setOpenMenu(null)}
                      className="block py-1.5 text-sm font-semibold text-[#101C2B] hover:text-[#C49A4A]"
                    >
                      All Challenge Coins
                    </Link>
                    <Link
                      to="/shop?collection=police-coins"
                      onClick={() => setOpenMenu(null)}
                      className="block py-1.5 text-sm text-[#252A31] hover:text-[#C49A4A]"
                    >
                      Law Enforcement Coins
                    </Link>
                    <Link
                      to="/shop?collection=military-coins"
                      onClick={() => setOpenMenu(null)}
                      className="block py-1.5 text-sm text-[#252A31] hover:text-[#C49A4A]"
                    >
                      Military &amp; Armed Forces
                    </Link>
                    <Link
                      to="/shop?collection=ems-coins"
                      onClick={() => setOpenMenu(null)}
                      className="block py-1.5 text-sm text-[#252A31] hover:text-[#C49A4A]"
                    >
                      First Responder &amp; EMS
                    </Link>
                  </div>
                  <div className="bg-[#F8F8F7] rounded p-3.5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#101C2B] mb-1">
                        Free Shipping $75+
                      </p>
                      <p className="text-[11.5px] text-[#5A626E] leading-relaxed">
                        In-stock commemorative and law enforcement protection coins ready to ship.
                      </p>
                    </div>
                    <Link
                      to="/get-a-quote"
                      onClick={() => setOpenMenu(null)}
                      className="mt-3 text-xs font-bold text-[#C49A4A] hover:underline"
                    >
                      Need Custom Bulk Order →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Collections Mega Menu */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('collections')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'collections' ? null : 'collections')}
              className={navLinkClass(isCollectionsActive)}
              aria-expanded={openMenu === 'collections'}
            >
              <span>Collections</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {openMenu === 'collections' && (
              <div className="absolute -left-24 top-full pt-3 w-[560px] z-50">
                <div className="bg-white text-[#252A31] border border-[#252A31]/10 rounded-md shadow-2xl p-6">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EEEEEE]">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C49A4A]">
                      All 13 Craft &amp; Heritage Collections
                    </span>
                    <Link
                      to="/collections"
                      onClick={() => setOpenMenu(null)}
                      className="text-xs font-semibold text-[#101C2B] hover:text-[#C49A4A]"
                    >
                      View All Collections →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                    {ALL_COLLECTION_CATEGORIES.map((col) => (
                      <Link
                        key={col.id}
                        to={`/collections/${col.slug}`}
                        onClick={() => setOpenMenu(null)}
                        className="py-1 text-[13px] text-[#252A31] hover:text-[#C49A4A] transition-colors"
                      >
                        {col.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Custom Coins Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('custom')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'custom' ? null : 'custom')}
              className={navLinkClass(isCustomActive)}
              aria-expanded={openMenu === 'custom'}
            >
              <span>Custom Coins</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {openMenu === 'custom' && (
              <div className="absolute left-0 top-full pt-3 w-64 z-50">
                <div className="bg-white text-[#252A31] border border-[#252A31]/10 rounded-md shadow-2xl py-2.5">
                  <Link
                    to="/custom-coins"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm font-semibold text-[#101C2B] hover:bg-[#F8F8F7] hover:text-[#C49A4A]"
                  >
                    Custom Challenge Coins
                  </Link>
                  <Link
                    to="/design-your-coin"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm font-bold text-[#C49A4A] hover:bg-[#F8F8F7]"
                  >
                    3D Coin Customizer Studio →
                  </Link>
                  <Link
                    to="/services"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-[#252A31] hover:bg-[#F8F8F7] hover:text-[#C49A4A]"
                  >
                    Custom Manufacturing &amp; Services
                  </Link>
                  <Link
                    to="/portfolio"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-[#252A31] hover:bg-[#F8F8F7] hover:text-[#C49A4A]"
                  >
                    Custom Work Portfolio
                  </Link>
                  <Link
                    to="/swag"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-[#252A31] hover:bg-[#F8F8F7] hover:text-[#C49A4A]"
                  >
                    Custom Swag &amp; Merchandise
                  </Link>
                  <Link
                    to="/faq"
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-[#252A31] hover:bg-[#F8F8F7] hover:text-[#C49A4A]"
                  >
                    Custom Coin FAQs
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/portfolio" className={({ isActive }) => navLinkClass(isActive)}>
            Portfolio
          </NavLink>

          <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>
            About Us
          </NavLink>

          <NavLink to="/contact" className={({ isActive }) => navLinkClass(isActive)}>
            Contact
          </NavLink>
        </nav>

        {/* Right: Search + Account + Cart + Get a Quote CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Toggle search"
            className="p-2 text-white/85 hover:text-[#D0AC69] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            to="/account"
            aria-label={isAuthenticated ? `Account (${user?.email || 'Signed in'})` : 'Account'}
            title={isAuthenticated ? `Signed in as ${user?.email}` : 'Sign in or Register'}
            className="relative hidden sm:inline-flex p-2 text-white/85 hover:text-[#D0AC69] transition-colors"
          >
            <User className="w-[18px] h-[18px]" />
            {isAuthenticated && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C49A4A]" />
            )}
          </Link>

          <Link
            to="/cart"
            data-cart-target-header
            aria-label={`Shopping cart with ${totalCount} items`}
            className="relative p-2 text-white/85 hover:text-[#D0AC69] transition-colors"
          >
            <AnimatePresence>
              {cartPulse > 0 && (
                <motion.span
                  key={`cart-ring-${cartPulse}`}
                  initial={{ opacity: 0.78, scale: 0.72 }}
                  animate={{ opacity: 0, scale: 1.55 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.48, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-[#D0AC69] bg-[#D0AC69]/20"
                />
              )}
            </AnimatePresence>
            <motion.span
              key={`cart-icon-${cartPulse}`}
              initial={false}
              animate={
                cartPulse > 0
                  ? { scale: [1, 1.24, 0.94, 1.04, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.44, ease: 'easeOut' }}
              className="relative inline-flex"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
            </motion.span>
            <motion.span
              key={`cart-badge-${cartPulse}`}
              initial={false}
              animate={cartPulse > 0 ? { scale: [1, 1.28, 1] } : { scale: 1 }}
              transition={{ duration: 0.34, ease: 'easeOut' }}
              className="absolute top-0.5 right-0 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C49A4A] text-[#101C2B] text-[10px] font-extrabold flex items-center justify-center leading-none"
            >
              {totalCount}
            </motion.span>
          </Link>

          <Link
            to="/get-a-quote"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-[4px] bg-[#C49A4A] hover:bg-[#D0AC69] text-[#101C2B] text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            Get a Quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 text-white hover:text-[#D0AC69]"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="bg-[#19283A] border-t border-white/10 py-3">
          <div className="site-container max-w-2xl">
            <SearchBar onNavigate={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#101C2B] border-t border-white/10 px-5 py-6 space-y-5 max-h-[82vh] overflow-y-auto">
          <SearchBar onNavigate={() => setMobileOpen(false)} />
          <div className="flex flex-col divide-y divide-white/10">
            {[
              { label: 'Home', to: '/' },
              { label: 'Shop Coins', to: '/shop' },
              { label: 'Collections', to: '/collections' },
              { label: 'Custom Coins', to: '/custom-coins' },
              { label: 'Services', to: '/services' },
              { label: 'Portfolio', to: '/portfolio' },
              { label: 'About Us', to: '/about' },
              { label: 'Testimonials', to: '/testimonials' },
              { label: 'Blog & Guides', to: '/blog' },
              { label: 'FAQs', to: '/faq' },
              { label: 'Contact', to: '/contact' },
              { label: isAuthenticated ? 'Account (Signed In)' : 'Account', to: '/account' },
              ...(!isAuthenticated ? [{ label: 'Register', to: '/register' }] : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-white/90 hover:text-[#D0AC69]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            {FEATURED_COLLECTIONS.map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-1.5 rounded bg-[#19283A] text-xs text-white/85"
              >
                {col.title}
              </Link>
            ))}
          </div>
          <Link
            to="/get-a-quote"
            onClick={() => setMobileOpen(false)}
            className="block w-full py-3 text-center rounded-[4px] bg-[#C49A4A] text-[#101C2B] text-sm font-bold uppercase tracking-wider"
          >
            Get a Free Quote
          </Link>
        </div>
      )}
    </header>
  );
}

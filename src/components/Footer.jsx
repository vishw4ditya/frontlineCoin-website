import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { BRAND_INFO } from '../data/siteData';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-[#101C2B] text-white border-t border-white/10">
      <div className="site-container py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <BrandLogo light />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {BRAND_INFO.tagline} Crafted for military units, law enforcement agencies, firefighters, EMS, veterans, and organizations nationwide.
            </p>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[4px] bg-[#19283A] border border-[#C49A4A]/40 text-xs text-[#D0AC69]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{BRAND_INFO.federalBadge}</span>
            </div>
          </div>

          {/* Shop & Collections */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D0AC69] mb-4">
              Shop &amp; Craft
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/design-your-coin" className="text-[#D0AC69] font-semibold hover:underline transition-colors">
                  Design Your Own Coin (3D)
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#D0AC69] transition-colors">
                  Shop All Coins
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#D0AC69] transition-colors">
                  All 13 Collections
                </Link>
              </li>
              <li>
                <Link to="/custom-coins" className="hover:text-[#D0AC69] transition-colors">
                  Custom Coins
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#D0AC69] transition-colors">
                  Custom Services
                </Link>
              </li>
              <li>
                <Link to="/swag" className="hover:text-[#D0AC69] transition-colors">
                  Custom Swag
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-[#D0AC69] transition-colors">
                  Portfolio
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Resources */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D0AC69] mb-4">
              Company &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/about" className="hover:text-[#D0AC69] transition-colors">
                  About Frontline Coins USA
                </Link>
              </li>
              <li>
                <Link to="/get-a-quote" className="hover:text-[#D0AC69] transition-colors">
                  Get a Free Custom Quote
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-[#D0AC69] transition-colors">
                  Client Testimonials
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#D0AC69] transition-colors">
                  Custom Coin FAQs
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#D0AC69] transition-colors">
                  Blog &amp; Ordering Guides
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D0AC69] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Business Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D0AC69] mb-4">
              Direct Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D0AC69] shrink-0 mt-1" />
                <span>{BRAND_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D0AC69] shrink-0" />
                <a href={BRAND_INFO.phoneHref} className="hover:text-[#D0AC69] transition-colors">
                  {BRAND_INFO.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D0AC69] shrink-0" />
                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="hover:text-[#D0AC69] transition-colors"
                >
                  {BRAND_INFO.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D0AC69] shrink-0" />
                <span>{BRAND_INFO.availability}</span>
              </li>
            </ul>

            <div className="flex items-center gap-2 pt-2">
              {Object.entries(BRAND_INFO.socials).map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-[4px] bg-[#19283A] hover:bg-[#C49A4A] hover:text-[#101C2B] text-xs font-semibold capitalize transition-colors"
                >
                  {platform}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#0B1420]">
        <div className="site-container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>&copy; {CURRENT_YEAR} Frontline Coins USA. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/register" className="hover:text-white transition-colors">
              Register
            </Link>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to="/cart" className="hover:text-white transition-colors">
              Cart
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

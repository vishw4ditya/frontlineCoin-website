import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { useCart } from './context/useCart';
import { CartCoinFlightController } from './components/CartCoinFlightController';
import { ProductViewerController } from './components/ProductViewerController';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Collections from './pages/Collections';
import CustomCoins from './pages/CustomCoins';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import GetAQuote from './pages/GetAQuote';
import About from './pages/About';
import Contact from './pages/Contact';
import Swag from './pages/Swag';
import Testimonials from './pages/Testimonials';
import FAQ from './pages/FAQ';
import Blog from './pages/Blog';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import Account from './pages/Account';
import Register from './pages/Register';

const DesignYourCoin = lazy(() => import('./pages/DesignYourCoin'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ToastBanner() {
  const { toastMessage } = useCart();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 bg-[#101C2B] text-white text-xs sm:text-sm font-medium px-5 py-3.5 rounded-[4px] shadow-2xl border border-[#C49A4A]/70 flex items-center gap-2.5"
    >
      <span className="w-2 h-2 rounded-full bg-[#D0AC69]" />
      <span>{toastMessage}</span>
    </div>
  );
}

function StudioLoader() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#F8F8F7] p-8 text-center">
      <div className="w-12 h-12 rounded-full border-4 border-[#101C2B]/20 border-t-[#C49A4A] animate-spin mb-4" />
      <p className="font-serif-display text-xl font-bold text-[#101C2B]">
        Loading Frontline 3D Coin Studio...
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <CartCoinFlightController>
            <ProductViewerController>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-white">
              <Navbar />
              <div className="flex-1">
                <Suspense fallback={<StudioLoader />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/design-your-coin" element={<DesignYourCoin />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:slug" element={<ProductDetails />} />
                    <Route path="/collections" element={<Collections />} />
                    <Route path="/collections/:slug" element={<Collections />} />
                    <Route path="/custom-coins" element={<CustomCoins />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/portfolio" element={<Portfolio />} />
                    <Route path="/get-a-quote" element={<GetAQuote />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/swag" element={<Swag />} />
                    <Route path="/testimonials" element={<Testimonials />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms-conditions" element={<TermsConditions />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/register" element={<Register />} />
                  </Routes>
                </Suspense>
              </div>
              <Footer />
              <ToastBanner />
            </div>
            </ProductViewerController>
          </CartCoinFlightController>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

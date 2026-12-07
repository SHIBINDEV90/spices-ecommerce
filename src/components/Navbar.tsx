"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Menu, X, ChevronDown, MapPin, Zap, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useLocation } from '@/context/LocationContext';
import { useState } from 'react';
import CartDrawer from './CartDrawer';
import LocationPickerModal from './LocationPickerModal';
import { PWAHeaderInstall } from './pwa/PWAHeaderInstall';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export const NAVBAR_PRODUCTS = [
  'Cardamom',
  'Black Cardamom',
  'Saffron',
  'Vanilla',
  'Pepper',
  'Cinnamon',
  'Nutmeg',
  'Mace flower',
  'Star anise',
  'Bay leafe',
  'Honey',
  'Coffee beans',
];

export const SAFFRON_WEIGHT_OPTIONS = [
  { label: '1g', grams: 1 },
  { label: '2g', grams: 2 },
  { label: '5g', grams: 5 },
  { label: '10g', grams: 10 },
  { label: '25g', grams: 25 },
  { label: '50g', grams: 50 },
  { label: '100g', grams: 100 },
  { label: '200g', grams: 200 },
  { label: '250g', grams: 250 },
  { label: '500g', grams: 500 },
  { label: '1kg', grams: 1000 },
] as const;

export function parseWeightGrams(weightLabel?: string | null): number {
  if (!weightLabel) return 1000;
  const trimmed = weightLabel.trim().toLowerCase();
  if (trimmed === '1kg' || trimmed === '1000g') return 1000;
  const kgMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*kg$/);
  if (kgMatch) {
    return Math.min(1000, Math.max(1, Math.round(parseFloat(kgMatch[1]) * 1000)));
  }
  const gMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*g?$/);
  if (gMatch) {
    return Math.min(1000, Math.max(1, Math.round(parseFloat(gMatch[1]))));
  }
  return 1000;
}

export function formatWeightLabel(grams: number): string {
  const clamped = Math.min(1000, Math.max(1, Math.round(grams || 1)));
  return clamped === 1000 ? '1kg' : `${clamped}g`;
}

export function isSaffronProduct(productOrName: any): boolean {
  if (!productOrName) return false;
  const matchesSaffron = (str: string) => /saff?ron/i.test(str);
  if (typeof productOrName === 'string') {
    return matchesSaffron(productOrName);
  }
  return [productOrName.name, productOrName.productType, productOrName.category, productOrName.slug].some(
    (v) => typeof v === 'string' && matchesSaffron(v)
  );
}

export default function Navbar() {
  const { cartItems, isCartOpen, setIsCartOpen } = useCart();
  const { location, setIsModalOpen, isQuickMode } = useLocation();
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileProductsOpen, setIsMobileProductsOpen] = useState(false);
  const pathname = usePathname();

  // Hide the standard user navbar completely on all admin routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Calculate total items
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsMobileProductsOpen(false);
  };

  return (
    <>
      <nav className="bg-surface/80 dark:bg-zinc-900/80 backdrop-blur-md px-3 sm:px-4 py-3 sticky top-0 z-40 shadow-sm border-b border-black/5 dark:border-white/10 transition-all duration-300">
        <div className="container mx-auto flex justify-between items-center gap-3 relative">
          {/* Left + Center: Logo, Location Button, and Navigation Links grouped closely */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 xl:gap-5 shrink-0">
            <Link href="/" className="flex items-center hover:opacity-90 transition-opacity shrink-0" onClick={closeMobileMenu}>
              <Image src="/images/logo.jpeg" alt="Spicewizz Logo" width={240} height={72} className="object-cover h-11 sm:h-13 md:h-14 w-auto rounded shadow-sm" priority />
            </Link>

            {/* Delivery Location Pill */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 text-xs font-semibold transition whitespace-nowrap shrink-0"
              title={`Delivering to: ${location.city || 'Select Delivery Location'} (Within 35 km)`}
            >
              <MapPin size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="max-w-[85px] sm:max-w-[115px] xl:max-w-[130px] truncate">
                {(location.city || 'Select Location').replace(/\s*\(.*?\)\s*/g, '').trim()}
              </span>
              <ChevronDown size={11} className="opacity-70 shrink-0" />
            </button>

            {/* Desktop Navigation List — Larger font size & positioned close to Location Pill */}
            <div className="hidden lg:flex items-center gap-4 xl:gap-5 text-[15px] xl:text-base whitespace-nowrap pl-1 xl:pl-2">
              <Link href="/" className="text-foreground/85 font-medium hover:text-primary transition-colors">Home</Link>
              <Link href="/about" className="text-foreground/85 font-medium hover:text-primary transition-colors">About</Link>
              <div className="relative group">
                <Link href="/products" className="text-foreground/85 font-medium hover:text-primary transition-colors py-4 flex items-center gap-1">
                  Products
                  <ChevronDown size={16} className="transition-transform duration-200 group-hover:-rotate-180" />
                </Link>
                <div className="absolute top-full left-0 w-56 bg-surface dark:bg-zinc-900 rounded-xl shadow-lg border border-black/5 dark:border-white/5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 flex flex-col py-2 mt-[-8px]">
                  {NAVBAR_PRODUCTS.map((item) => (
                    <Link 
                      key={item} 
                      href={`/products?filter=${encodeURIComponent(item.toLowerCase())}`}
                      className="px-4 py-2 text-[15px] text-foreground/85 hover:text-primary hover:bg-foreground/5 transition-colors font-medium"
                    >
                      {item}
                    </Link>
                  ))}
                </div>
              </div>
              <Link href="/certifications" className="text-foreground/85 font-medium hover:text-primary transition-colors">Certifications</Link>
              <Link href="/blog" className="text-foreground/85 font-medium hover:text-primary transition-colors">Journal</Link>
              <Link href="/contact" className="text-foreground/85 font-medium hover:text-primary transition-colors">Contact</Link>
              <Link href="/track-order" className="text-foreground/85 font-medium hover:text-primary transition-colors flex items-center gap-1.5 whitespace-nowrap">
                <Truck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Track Order</span>
              </Link>
              <div className="relative group">
                <button className="text-foreground/85 font-medium hover:text-primary transition-colors py-4 flex items-center gap-1">
                  Vendors
                  <ChevronDown size={16} className="transition-transform duration-200 group-hover:-rotate-180" />
                </button>
                <div className="absolute top-full left-0 w-56 bg-surface dark:bg-zinc-900 rounded-xl shadow-lg border border-black/5 dark:border-white/5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 flex flex-col py-2 mt-[-8px]">
                  <Link 
                    href="/vendors"
                    className="px-4 py-2 text-[15px] text-foreground/85 hover:text-primary hover:bg-foreground/5 transition-colors font-bold text-emerald-600 dark:text-emerald-400"
                  >
                    Browse Vendor Marketplace
                  </Link>
                  <div className="border-t border-black/5 dark:border-white/5 my-1" />
                  <Link 
                    href="/vendor/login"
                    className="px-4 py-2 text-[15px] text-foreground/85 hover:text-primary hover:bg-foreground/5 transition-colors font-medium"
                  >
                    Vendor Portal Login
                  </Link>
                  <Link 
                    href="/vendor/register"
                    className="px-4 py-2 text-[15px] text-foreground/85 hover:text-primary hover:bg-foreground/5 transition-colors font-medium"
                  >
                    Register as Vendor / Farmer
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 xl:gap-3 shrink-0">
            {/* Quick Commerce 35km Link */}
            <Link 
              href="/quick"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shadow-sm whitespace-nowrap shrink-0 ${
                pathname === '/quick' || isQuickMode
                  ? 'bg-amber-500 text-white shadow-amber-500/25 ring-2 ring-amber-400'
                  : 'bg-amber-500/10 text-amber-900 dark:text-amber-300 hover:bg-amber-500/20 border border-amber-500/30'
              }`}
              title="Explore Quick Spices (Same Day Delivery within 35 km in Wayanad • Orders after 5 PM delivered next day)"
            >
              <Zap size={14} className={`shrink-0 ${pathname === '/quick' || isQuickMode ? 'fill-current' : 'text-amber-600 dark:text-amber-400'}`} />
              <span className="hidden 2xl:inline">⚡ Explore Quick Spices</span>
              <span className="2xl:hidden">⚡ Quick Spices</span>
            </Link>

            <PWAHeaderInstall />

            <div className="hidden lg:flex items-center gap-3 border-r border-black/10 dark:border-white/10 pr-3 whitespace-nowrap shrink-0">
              {session && (session.user as any)?.role === 'Customer' ? (
                <button onClick={() => signOut()} className="text-[15px] font-bold text-foreground/85 hover:text-primary transition-colors whitespace-nowrap">Log Out</button>
              ) : (
                <>
                  <Link href="/login" className="text-[15px] font-bold text-foreground/85 hover:text-primary transition-colors whitespace-nowrap">Log In</Link>
                  <Link href="/signup" className="text-[15px] font-bold bg-primary text-primary-foreground px-4 py-1.5 rounded-full shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap">Sign Up</Link>
                </>
              )}
            </div>

            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative text-foreground hover:text-primary bg-foreground/5 hover:bg-foreground/10 px-3 md:px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 border border-black/5 dark:border-white/5 whitespace-nowrap shrink-0"
            >
              <ShoppingCart size={19} strokeWidth={2} />
              <span className="text-[15px] font-semibold hidden md:inline">Cart</span>
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.div
                    key={totalItems}
                    initial={{ scale: 0, y: 5 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute -top-2 -right-2 bg-moss-deep text-white text-xs font-bold h-[22px] w-[22px] rounded-full flex items-center justify-center shadow-sm"
                  >
                    {totalItems}
                  </motion.div>
                )}
              </AnimatePresence>
            </button>


            <button 
              className="lg:hidden text-foreground p-2 hover:bg-foreground/5 rounded-full transition-colors flex items-center justify-center shrink-0"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="lg:hidden absolute top-full left-0 right-0 bg-surface dark:bg-zinc-900 border-b border-black/5 dark:border-white/5 shadow-xl flex flex-col z-30 max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
            >
              <div className="flex flex-col p-6 space-y-5 pb-8">
                {/* User action buttons (Login/SignUp or Logout) prominently placed at top of mobile menu */}
                <div className="pb-4 border-b border-black/10 dark:border-white/10">
                  {session && (session.user as any)?.role === 'Customer' ? (
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground/90 truncate mr-2">
                        {(session.user as any)?.name || (session.user as any)?.email}
                      </span>
                      <button 
                        onClick={() => { signOut(); closeMobileMenu(); }} 
                        className="px-4 py-2 text-sm font-bold text-red-600 border border-red-200 dark:border-red-800 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
                      >
                        Log Out
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 w-full">
                      <Link 
                        href="/login" 
                        onClick={closeMobileMenu} 
                        className="text-center font-bold text-foreground/90 border border-black/15 dark:border-white/15 px-4 py-2.5 rounded-full hover:bg-foreground/5 transition-colors text-base"
                      >
                        Log In
                      </Link>
                      <Link 
                        href="/signup" 
                        onClick={closeMobileMenu} 
                        className="text-center font-bold bg-primary text-primary-foreground px-4 py-2.5 rounded-full shadow-sm hover:opacity-90 transition-opacity text-base"
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>

                {/* Explore Quick Spices Mobile Banner */}
                <Link 
                  href="/quick" 
                  onClick={closeMobileMenu} 
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-emerald-500/15 border border-amber-500/30 text-amber-950 dark:text-amber-300 font-bold text-sm shadow-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <Zap size={18} className="fill-amber-500 text-amber-600 shrink-0" />
                    <span>Explore Quick Spices (35km)</span>
                  </div>
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-400 text-neutral-950">
                    Same Day
                  </span>
                </Link>

                {/* Mobile PWA Install Shortcut */}
                <PWAHeaderInstall mobile onAction={closeMobileMenu} />

                <Link href="/" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg">Home</Link>
                <Link href="/about" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg">About</Link>
                <div>
                  <button 
                    onClick={() => setIsMobileProductsOpen(!isMobileProductsOpen)}
                    className="w-full flex items-center justify-between text-foreground/90 font-medium hover:text-primary transition-colors text-lg"
                  >
                    <span>Products</span>
                    <ChevronDown size={20} className={`transform transition-transform duration-200 ${isMobileProductsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {isMobileProductsOpen && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden flex flex-col pl-4 mt-2 space-y-3 border-l border-black/10 dark:border-white/10"
                      >
                        {NAVBAR_PRODUCTS.map((item) => (
                          <Link 
                            key={item} 
                            href={`/products?filter=${encodeURIComponent(item.toLowerCase())}`}
                            onClick={closeMobileMenu}
                            className="text-foreground/80 hover:text-primary transition-colors text-base"
                          >
                            {item}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <Link href="/certifications" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg">Certifications</Link>
                <Link href="/blog" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg">Journal</Link>
                <Link href="/contact" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg">Contact</Link>
                <Link href="/track-order" onClick={closeMobileMenu} className="text-foreground/90 font-medium hover:text-primary transition-colors text-lg flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <Truck size={18} />
                  <span>Track Order</span>
                </Link>
                
                <div className="flex flex-col space-y-3">
                  <span className="text-foreground/90 font-bold text-lg">Vendors</span>
                  <Link href="/vendors" onClick={closeMobileMenu} className="pl-4 text-emerald-600 dark:text-emerald-400 font-bold transition-colors text-lg">Browse Vendor Marketplace</Link>
                  <Link href="/vendor/login" onClick={closeMobileMenu} className="pl-4 text-foreground/80 hover:text-primary transition-colors text-lg">Vendor Login</Link>
                  <Link href="/vendor/register" onClick={closeMobileMenu} className="pl-4 text-foreground/80 hover:text-primary transition-colors text-lg">Vendor Sign Up</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Persistent Cart Drawer UI */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Global Location Picker Modal */}
      <LocationPickerModal />
    </>
  );
}

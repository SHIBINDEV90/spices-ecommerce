"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Product } from '@/types/product';
import ProductCard from '@/components/ProductCard';
import AnimatedSection from '@/components/AnimatedSection';
import { motion } from 'framer-motion';
import { ArrowRight, Tractor, ShieldCheck, Factory, Truck, Award } from 'lucide-react';
import HeroBackground from '@/components/HeroBackground';
import QuickCommerceBanner from '@/components/QuickCommerceBanner';


export default function Home() {
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [vendorProducts, setVendorProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        const list: Product[] = Array.isArray(data) ? data : [];

        // First row: direct admin-added products (no vendorId)
        const directAdmin = list.filter((p: any) => !p.vendorId);
        // Subsequent row: vendor-added products (has vendorId)
        const fromVendors = list.filter((p: any) => !!p.vendorId);

        setAdminProducts(directAdmin.slice(0, 4));
        setVendorProducts(fromVendors.slice(0, 4));
      } catch (err) {
        console.error("Error fetching products", err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative w-full min-h-[260px] sm:min-h-[300px] md:h-[36vh] lg:h-[38vh] py-6 md:py-8 flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida/AP1WRLvMGC_0FHT_yKtT7epi9raHutAOqZy-5UnmqsbDVE10xpZMrE4GB34wESHlWKX7CRcWFQ3_YGTL5N9l7R_LMiwVDAF9KRjw8cOxPapit86Kih4D71gkGyPoHQsEKKiWH5KZj7RawJVWFL1kOUGWI_aimQG-Eq6-Bq1ezGMaHnEejqnBl_EpyLOntxcETJB0kCm2vkFO4BRLRT2QcaQSjnxllpmr_x-UkgOfCcklfZlJvc5n7TJIevq9RsQ')" }}
        />
        {/* Background Shader Animation */}
        <div className="absolute inset-0 opacity-40">
          <HeroBackground />
        </div>
        {/* Gradient Overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-ink/80 via-slate-ink/40 to-transparent" />
        
        <div className="relative z-10 text-center px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto flex flex-col items-center">
          <motion.span 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-label-md text-xs text-saffron-glow uppercase tracking-widest mb-1.5"
          >
            Export Grade
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-headline-lg font-medium text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-surface-container-lowest max-w-3xl mb-2.5 leading-tight"
          >
            Premium Malabar Spices for Global Markets
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="font-body-lg text-xs sm:text-sm md:text-base text-white md:text-surface-variant max-w-2xl mb-4"
          >
            Sourced directly from the lush farms of Kerala. We deliver the authentic, pure, and sustainably sourced magic of Indian spices to modern kitchens worldwide.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link 
              href="/bulk-enquiry" 
              className="inline-block bg-saffron-glow text-slate-ink font-label-md text-xs sm:text-sm uppercase px-6 py-2.5 rounded hover:bg-secondary-fixed-dim transition-colors shadow-lg shadow-saffron-glow/20"
            >
              Request Export Quote
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 35 km Quick Commerce Callout Banner */}
      <QuickCommerceBanner />



      {/* 3. Featured Products Grid */}
      <section className="py-6 md:py-8 bg-surface-container-low border-y border-surface-variant w-full">
        <AnimatedSection className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="text-center mb-5 md:mb-6">
            <h4 className="font-label-md text-xs text-moss-deep uppercase tracking-widest mb-1">From Our Farms</h4>
            <h2 className="font-headline-lg text-2xl md:text-3xl text-slate-ink">Featured Products</h2>
          </div>
          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="bg-surface rounded-2xl border border-neutral-200/60 p-8 text-center h-72 flex items-center justify-center">
                  <p className="text-foreground/50 text-sm font-medium">Loading products...</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Row 1: Direct Admin-Added Products */}
              {adminProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-moss-deep bg-moss-deep/10 border border-moss-deep/20 px-3 py-1 rounded-full">
                      <ShieldCheck size={14} />
                      SpiceWizz Direct
                    </span>
                    <Link href="/products?source=direct" className="text-xs font-semibold text-moss-deep hover:underline">
                      View All Direct &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {adminProducts.map((product, idx) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        index={idx}
                        featured={idx < 2}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Row 2: Vendor-Added Products */}
              {vendorProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4 pt-2 border-t border-surface-variant/60">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-full">
                      <Tractor size={14} />
                      From Verified Vendors &amp; Farmers
                    </span>
                    <Link href="/products?source=vendors" className="text-xs font-semibold text-amber-800 hover:underline">
                      View All Vendors &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {vendorProducts.map((product, idx) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        index={idx}
                        featured={false}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-16 text-center">
            <Link 
              href="/products" 
              className="inline-flex items-center gap-2 bg-moss-deep hover:bg-slate-ink text-white font-bold py-4 px-10 rounded-full transition-all duration-300 shadow-lg shadow-moss-deep/20 hover:shadow-xl hover:-translate-y-0.5 text-sm uppercase tracking-wider group"
            >
              <span>View Entire Catalog</span>
              <span className="transform group-hover:translate-x-1.5 transition-transform duration-300">&rarr;</span>
            </Link>
          </div>
        </AnimatedSection>
      </section>

      {/* 4. The Spicewizz Difference */}
      <section className="py-24 md:py-32 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
        <AnimatedSection>
          <div className="text-center mb-16">
            <h4 className="font-label-md text-label-md text-moss-deep uppercase tracking-widest mb-2">The Spicewizz Difference</h4>
            <h2 className="font-headline-lg text-headline-lg text-slate-ink">Why Choose Us?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { icon: <Tractor size={32} />, title: "Direct Farm Sourcing", desc: "Sourced directly to ensure maximum freshness and quality control." },
              { icon: <ShieldCheck size={32} />, title: "Export Grade Quality", desc: "Rigorous testing to meet strict international food safety standards." },
              { icon: <Factory size={32} />, title: "Hygienic Processing", desc: "Processed and packed using state-of-the-art sterile machinery." },
              { icon: <Truck size={32} />, title: "Global Shipping", desc: "Timely and reliable fulfillment to markets across the world." }
            ].map((feature, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-primary">
                  {feature.icon}
                </div>
                <h3 className="font-title-lg text-title-lg text-slate-ink mb-3">{feature.title}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{feature.desc}</p>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* 5. Certifications */}
      <section className="py-16 bg-cream-paper border-t border-surface-variant w-full">
        <AnimatedSection className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <h3 className="font-title-lg text-title-lg text-slate-ink mb-10">Accredited & Certified For Global Trade</h3>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-70">
            {['IEC', 'FSSAI', 'Spice Board', 'ISO 9001'].map((cert, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <Award size={36} className="text-saffron-glow" />
                <span className="font-label-md text-label-md text-moss-deep tracking-wider uppercase">{cert}</span>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* 6. Bulk Inquiry CTA */}
      <section id="quote" className="bg-moss-deep text-surface-container-lowest py-24 px-margin-mobile md:px-margin-desktop relative overflow-hidden w-full">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <AnimatedSection className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="font-headline-lg text-headline-lg mb-6 text-white">Partner With Us for Bulk Orders</h2>
          <p className="font-body-lg text-body-lg text-surface-variant mb-10 max-w-2xl mx-auto">
            We offer competitive pricing, customized packaging, and private labeling for bulk and wholesale exports. Let us source the best for your business.
          </p>
          <form className="flex flex-col sm:flex-row gap-4 justify-center max-w-xl mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input 
              className="bg-transparent border border-outline-variant text-surface-container-lowest font-body-md px-6 py-4 rounded focus:ring-2 focus:ring-saffron-glow focus:border-transparent outline-none w-full sm:w-auto flex-grow placeholder:text-outline" 
              placeholder="Business Email Address" 
              type="email" 
              required
            />
            <button 
              className="bg-saffron-glow text-slate-ink font-label-md text-label-md uppercase px-8 py-4 rounded hover:bg-secondary-fixed-dim transition-colors flex-shrink-0 whitespace-nowrap" 
              type="button"
              onClick={() => window.location.href = '/bulk-enquiry'}
            >
              Request Quote
            </button>
          </form>
        </AnimatedSection>
      </section>
    </div>
  );
}

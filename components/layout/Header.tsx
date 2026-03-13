'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, MapPin, BarChart3, Heart, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePropertyStore } from '@/lib/store/propertyStore';

const NAV_LINKS = [
  { href: '/',         label: 'Home' },
  { href: '/analyze',  label: 'Analyze' },
  { href: '/compare',  label: 'Compare' },
  { href: '/history',  label: 'History',   icon: 'history' },
  { href: '/favorites',label: 'Favorites', icon: 'favorites' },
  { href: '/about',    label: 'Methodology' },
];

export default function Header() {
  const [open, setOpen]   = useState(false);
  const pathname          = usePathname();
  const { history, favorites } = usePropertyStore();

  return (
    <header className="sticky top-0 z-50 bg-brand-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gold-500 group-hover:bg-gold-400 transition-colors">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-bold text-lg leading-tight block">
                Land &amp; Property Advisor
              </span>
              <span className="text-brand-300 text-xs leading-none">FL / NC</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5',
                  pathname === link.href
                    ? 'bg-brand-500 text-white'
                    : 'text-brand-200 hover:bg-brand-500 hover:text-white',
                )}
              >
                {link.icon === 'history' && <Clock className="w-3.5 h-3.5" />}
                {link.icon === 'favorites' && <Heart className="w-3.5 h-3.5" />}
                {link.label}
                {/* Live count badges */}
                {link.icon === 'history' && history.length > 0 && (
                  <span className="ml-0.5 min-w-[18px] h-[18px] px-1 bg-gold-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {history.length > 99 ? '99+' : history.length}
                  </span>
                )}
                {link.icon === 'favorites' && favorites.length > 0 && (
                  <span className="ml-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {favorites.length > 99 ? '99+' : favorites.length}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/analyze"
              className="flex items-center gap-1.5 px-4 py-2 bg-gold-500 hover:bg-gold-400 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
            >
              <BarChart3 className="w-4 h-4" />
              Analyze Now
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 text-brand-200 hover:text-white transition-colors"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-brand-500 bg-brand-700">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  pathname === link.href
                    ? 'bg-brand-500 text-white'
                    : 'text-brand-200 hover:bg-brand-500 hover:text-white',
                )}
              >
                <span className="flex items-center gap-2">
                  {link.icon === 'history'   && <Clock className="w-4 h-4" />}
                  {link.icon === 'favorites' && <Heart className="w-4 h-4" />}
                  {link.label}
                </span>
                {link.icon === 'history' && history.length > 0 && (
                  <span className="px-1.5 py-0.5 bg-gold-500 text-white text-xs font-bold rounded-full">
                    {history.length}
                  </span>
                )}
                {link.icon === 'favorites' && favorites.length > 0 && (
                  <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                    {favorites.length}
                  </span>
                )}
              </Link>
            ))}
            <Link
              href="/analyze"
              onClick={() => setOpen(false)}
              className="block mt-3 px-3 py-2 bg-gold-500 text-white text-sm font-semibold rounded-lg text-center"
            >
              Analyze a Property
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

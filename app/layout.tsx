import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { PropertyStoreProvider } from '@/lib/store/propertyStore';

export const metadata: Metadata = {
  title: {
    default: 'Land & Property Advisor – FL / NC',
    template: '%s | Land & Property Advisor FL/NC',
  },
  description:
    'Smart real estate advisory for buyers in Florida and North Carolina. Analyze listings from Zillow, Land.com, Realtor.com, county records, flood zones, taxes, and local market risk before you buy.',
  keywords: ['real estate', 'Florida land', 'North Carolina property', 'land investment', 'property analysis', 'flood risk', 'property tax'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Land & Property Advisor – FL / NC',
    description: 'Expert-level property analysis for FL and NC land and residential buyers.',
    siteName: 'Land & Property Advisor FL/NC',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen flex flex-col bg-gray-50">
        <PropertyStoreProvider>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </PropertyStoreProvider>
      </body>
    </html>
  );
}

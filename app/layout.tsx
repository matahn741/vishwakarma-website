import type { Metadata } from 'next';
import './globals.css';
import { CookieConsent } from '@/components/CookieConsent';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vishwakarmadesigns.in';
export const metadata: Metadata = { metadataBase: new URL(siteUrl), title: 'Vishwakarma Designs | Silver, made timeless', description: 'Discover thoughtfully crafted silver ornaments from Vishwakarma Designs. Design • Create • Inspire.', alternates: { canonical: '/' }, openGraph: { type:'website', url:siteUrl, siteName:'Vishwakarma Designs', title:'Vishwakarma Designs', description:'Thoughtfully crafted silver ornaments.', images: [{url:'/icon.svg'}] } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en-IN"><body>{children}<CookieConsent/></body></html> }


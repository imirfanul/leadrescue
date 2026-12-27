import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "LeadRescue | Plans & enquiry audits",
  description: "Compare your website and CRM exports, find unmatched enquiries and review your LeadRescue plan.",
  icons: { icon: "/favicon.svg" },
}
export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}

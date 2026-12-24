import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "TokenWise — LLM Cost Optimizer",
  description: "Estimate LLM spend and discover practical optimization opportunities.",
  openGraph: { title: "TokenWise LLM Cost Report", description: "A clearer view of your AI spend." },
  twitter: { card: "summary_large_image", title: "TokenWise — LLM Cost Optimizer" }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

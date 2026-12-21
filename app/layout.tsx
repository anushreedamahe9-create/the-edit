import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "THE EDIT. | Your world, your aesthetic",
  description: "A curated destination for fashion, beauty, accessories and lifestyle."
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}

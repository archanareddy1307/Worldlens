import "./globals.css";
import GlobeBackground from "@/components/GlobeBackground";

export const metadata = {
  title: "WorldLens – Global Development Explorer",
  description: "Compare two countries on a World Bank development indicator.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <GlobeBackground />
        {children}
      </body>
    </html>
  );
}

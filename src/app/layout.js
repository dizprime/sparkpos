import { Outfit } from "next/font/google";
import "./globals.css";
import dbConnect from "../../lib/mongodb";
import { Toaster } from "react-hot-toast";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata = {
  title: "Sage POS",
  description: "The next generation POS system",
};

// Initialize database connection on app start
dbConnect().catch(console.error);

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/remixicon@4.2.0/fonts/remixicon.css"
          rel="stylesheet"
        />
        <script src="https://js.paystack.co/v1/inline.js"></script>
      </head>
      <body
        className={`${outfit.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}

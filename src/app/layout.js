
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";

import ReduxProvider from "@/redux/Provider";
import GoogleProvider from "@/Components/Providers/GoogleProvider";
import { FeedbackProvider } from "@/Components/Common/Feedback/FeedbackProvider";
export const metadata = {
  title: "FoodiGo | Food Delivery",
  description: "Good Food, Fast Delivery",
  icons: {
    icon: "/logo1.png",
    shortcut: "/logo1.png",
    apple: "/logo1.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.0/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />

        
      </head>

      <body>
        <ReduxProvider>
          <FeedbackProvider>
            <GoogleProvider>
              {children}
            </GoogleProvider>
          </FeedbackProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import ChatWidget from "@/components/chatWidget";
import GlobalBackground from "@/components/landing/global-background";
import ClarityTracker from "@/components/ClarityTracker";
import StructuredData from "@/components/seo/StructuredData";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const baseUrl = new URL("https://yourbot.site");

export const metadata: Metadata = {
  metadataBase: baseUrl,
  title: {
    default: "YourBot - Custom AI Chatbot Platform for Business",
    template: "%s | YourBot",
  },
  description:
    "Automate customer support, capture leads, and boost sales 24/7 with intelligent AI chatbots tailored for your website and mobile apps.",
  keywords: [
    "AI chatbot",
    "custom AI chatbot",
    "website chatbot",
    "mobile app AI chatbot",
    "customer support automation",
    "lead capture chatbot",
    "AI assistant for business",
    "YourBot",
  ],
  authors: [{ name: "YourBot", url: baseUrl }],
  creator: "YourBot",
  publisher: "YourBot",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/logo.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/icon.svg"],
  },
  openGraph: {
    title: "YourBot - Custom AI Chatbot Platform for Business",
    description:
      "Automate customer support, capture leads, and boost sales 24/7 with intelligent AI chatbots tailored for your website and mobile apps.",
    url: baseUrl,
    siteName: "YourBot",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "YourBot AI",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YourBot - AI Chatbot Platform",
    description:
      "Automate your customer support and drive sales 24/7 with custom AI assistants.",
    images: ["/og-image.png"],
  },
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#ffffff",
    colorTextOnPrimaryBackground: "#09090d",
    colorBackground: "#09090d",
    colorInputBackground: "#12111a",
    colorInputText: "#ffffff",
    colorText: "#ffffff",
    colorTextSecondary: "#9ca3af",
    colorNeutral: "#ffffff",
    colorDanger: "#f87171",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-geist-sans)",
  },
  elements: {
    modalBackdrop: "!bg-black/75 !backdrop-blur-md",
    cardBox:
      "!border !border-white/15 !bg-[#09090d] !shadow-[0_0_80px_-15px_rgba(139,92,246,0.35)] !rounded-2xl",
    card: "!bg-[#09090d] !shadow-none",
    headerTitle: "!text-white !text-xl !font-semibold !tracking-tight",
    headerSubtitle: "!text-zinc-400 !text-xs",
    socialButtonsBlockButton:
      "!bg-[#14131d] !border !border-white/10 !text-white hover:!bg-[#1c1a29] hover:!border-violet-400/40 !transition !rounded-xl !h-10",
    socialButtonsBlockButtonText: "!text-white !font-medium !text-xs",
    dividerLine: "!bg-white/10",
    dividerText: "!text-zinc-500 !text-[11px] !uppercase !tracking-wider",
    formFieldLabel: "!text-zinc-300 !text-xs !font-medium",
    formFieldInput:
      "!bg-[#12111a] !border !border-white/10 !text-white placeholder:!text-zinc-500 focus:!border-violet-500 focus:!ring-1 focus:!ring-violet-500/40 !rounded-xl !h-10",
    formButtonPrimary:
      "!bg-white !text-[#09090d] hover:!bg-zinc-200 !font-semibold !text-xs !h-10 !rounded-xl !shadow-[0_0_25px_rgba(255,255,255,0.2)] !transition",
    footer: "!bg-[#07060a] !border-t !border-white/10",
    footerActionText: "!text-zinc-400 !text-xs",
    footerActionLink: "!text-violet-400 hover:!text-violet-300 !font-medium",
    userButtonPopoverCard:
      "!border !border-white/15 !bg-[#09090d] !shadow-2xl !rounded-2xl",
    userButtonPopoverMain: "!bg-[#09090d]",
    userButtonPopoverActionButton:
      "!text-zinc-200 hover:!text-white hover:!bg-white/5",
    userButtonPopoverActionButtonText: "!text-zinc-200",
    userButtonPopoverFooter: "!bg-[#07060a] !border-t !border-white/10",
    userPreviewMainIdentifier: "!text-white !font-semibold",
    userPreviewSecondaryIdentifier: "!text-zinc-400",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <LanguageProvider>
        <ThemeProvider>
        <html
          lang="en"
          data-theme="dark"
          suppressHydrationWarning
          className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
        >
          <head>
            {/* Theme bootstrap (prevents flash, defaults to dark) */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  (function () {
                    try {
                      var t = localStorage.getItem('yourbot-theme') || 'dark';
                      var r = t === 'system'
                        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                        : (t === 'light' ? 'light' : 'dark');
                      document.documentElement.dataset.theme = r;
                      document.documentElement.classList.remove('dark', 'light');
                      document.documentElement.classList.add(r);
                      document.documentElement.style.colorScheme = r;
                    } catch (e) {}
                  })();
                `,
              }}
            />
            {/* Meta Pixel Base Code */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '1495178899193431');
                  fbq('track', 'PageView');
                `,
              }}
            />

            {/* DataFast Analytics */}
            <script
              defer
              data-website-id="dfid_M6IwFQqIB8h0ZTkJimOIh"
              data-domain="yourbot.site"
              src="https://datafa.st/js/script.js"
            />

            {/* Google Analytics */}
            <script
              async
              src="https://www.googletagmanager.com/gtag/js?id=G-GQBVB2JHSX"
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', 'G-GQBVB2JHSX');
                `,
              }}
            />

            {/* Whop Pixel */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  !function(w,d,s,u,n,a,b){if(w[n])return;a=w[n]={q:[],t:+new Date,s:[],o:u,track:function(){a.q.push([+new Date].concat([].slice.call(arguments)))},setScope:function(){a.s=[].slice.call(arguments).filter(function(x){return typeof x==="string"});a.q.push([+new Date,"setScope"].concat(a.s))},scope:function(){var c=[].slice.call(arguments);return{track:function(){a.q.push([+new Date].concat([].slice.call(arguments)).concat([{__scope:c}]))}}}};b=d.createElement(s);b.async=1;b.src=u+"/s.js";d.getElementsByTagName(s)[0].parentNode.insertBefore(b,d.getElementsByTagName(s)[0])}(window,document,"script","https://t.whop.tw","whop");
                  whop.setScope("biz_hM707CrozReVAm");
                  whop.track("page");
                  whop.track("view_content");
                `,
              }}
            />
          </head>
          <body className="min-h-full flex flex-col bg-[#08070c] text-white relative">
            <StructuredData />
            <ClarityTracker />
            <GlobalBackground />
            <div className="relative z-10 flex-1 flex flex-col">
              {children}
            </div>
            <ChatWidget />
          </body>
        </html>
        </ThemeProvider>
      </LanguageProvider>
    </ClerkProvider>
  );
}
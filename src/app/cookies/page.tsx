import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Learn how YourBot uses cookies and LocalStorage to maintain chat sessions, ensure security, and improve your experience.",
  alternates: {
    canonical: "/cookies",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 text-gray-800 dark:text-gray-200">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 mb-6 transition-colors"
        >
          ← Back to Home
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Cookie Policy
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          Last updated: December 6, 2026
        </p>

        <p className="mb-6 leading-relaxed">
          This Cookie Policy explains how YourBot ("we", "our", or
          "us") uses cookies and browser storage (LocalStorage) on{" "}
          <strong>yourbot.site</strong> to keep the platform running smoothly and improve
          your experience.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              1. What Are Cookies?
            </h2>
            <p className="leading-relaxed">
              Cookies are small text files stored on your device (computer or mobile
              phone) when you visit a website. They help websites remember your
              preferences, keep you signed in, and understand how visitors interact with
              pages.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              2. How We Use Cookies & LocalStorage
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Essential & Authentication Cookies:
                </strong>{" "}
                Used by our authentication provider (Clerk) and core platform features
                to keep your account session secure and functional.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Chat Session Storage (Visitor ID):
                </strong>{" "}
                We use <code className="text-xs px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-700">localStorage</code>{" "}
                to store a unique visitor ID so the AI chat widget remembers your
                conversation history when you reload the page.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Analytics & Performance Cookies:
                </strong>{" "}
                We use analytics tools (such as Google Analytics, Microsoft Clarity,
                DataFast, Meta Pixel, and Whop Pixel) to measure traffic, diagnose issues,
                and improve our service.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              3. Managing Cookies
            </h2>
            <p className="leading-relaxed">
              You can delete or block cookies at any time through your browser settings
              (Settings → Privacy & Security). Please note that disabling cookies or
              clearing LocalStorage may sign you out or reset your chat history.
            </p>
          </section>

          <section className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              4. Contact Us
            </h2>
            <p className="leading-relaxed">
              If you have any questions about this Cookie Policy, please contact us at:{" "}
              <a
                href="mailto:support@yourbot.site"
                className="text-indigo-600 dark:text-indigo-400 underline hover:text-indigo-500"
              >
                support@yourbot.site
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
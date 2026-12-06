import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how YourBot collects, uses, and protects your personal and business data when using our AI chatbot platform.",
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyPage() {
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
          Privacy Policy & AI Disclaimer
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          Last updated: December 6, 2026
        </p>

        <p className="mb-6 leading-relaxed">
          Your privacy and data security matter to us. This Privacy Policy explains how
          YourBot ("we", "our", or "us") collects, uses,
          stores, and protects your information when you visit{" "}
          <strong>yourbot.site</strong> or use our AI chatbot platform.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              1. Information We Collect
            </h2>
            <p className="mb-3">
              When you use YourBot, we may collect the following categories of information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Account & Billing Information:
                </strong>{" "}
                Name, email address, and authentication details managed via Clerk, as
                well as subscription status and billing metadata processed by Whop.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Knowledge Base & Chat Content:
                </strong>{" "}
                Documents, website URLs, and Q&As you upload to train your bot,
                along with chat messages exchanged through the AI assistant.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Technical & Analytics Data:
                </strong>{" "}
                IP address, browser type, device information, language preferences, and
                usage analytics collected via cookies and analytics tools (such as Google
                Analytics, Microsoft Clarity, DataFast, Meta Pixel, and Whop Pixel).
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Contact Inquiries:
                </strong>{" "}
                Information you voluntarily submit through our contact form (name, email,
                and message).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              2. How We Use Your Data
            </h2>
            <p className="mb-3">We use collected information strictly to:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>Provide, operate, and maintain your AI chatbots and dashboard.</li>
              <li>Generate accurate responses based on your uploaded knowledge base.</li>
              <li>Process subscriptions, free trials, and customer support requests.</li>
              <li>Monitor platform security, prevent abuse, and improve performance.</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              3. Data Processing & Third-Party Providers
            </h2>
            <p className="leading-relaxed mb-3">
              To deliver our service, we rely on trusted infrastructure and service
              providers, including Google Gemini API (AI response generation), Supabase
              (database storage), Clerk (authentication), and Whop (payment processing
              and subscription management).
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Your business data and uploaded documents are used strictly to power your
                chatbot.
              </li>
              <li>
                We <strong className="text-gray-900 dark:text-white">do not sell</strong>{" "}
                your personal or business data to third parties, and we do not use your
                private knowledge base to train public AI models.
              </li>
            </ul>
          </section>

          <section className="bg-amber-50 dark:bg-amber-950/30 p-5 rounded-xl border border-amber-200 dark:border-amber-800/50">
            <h2 className="text-xl font-semibold text-amber-900 dark:text-amber-200 mb-3">
              4. AI Disclaimer
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-amber-950 dark:text-amber-300">
              <li>
                <strong>Automated Responses:</strong> The chatbot operates using
                artificial intelligence. While we strive for accuracy, AI outputs may
                occasionally be incomplete, outdated, or inaccurate.
              </li>
              <li>
                <strong>No Professional Advice:</strong> Responses generated by the AI
                assistant are for informational purposes only and do not constitute
                legal, financial, or medical advice.
              </li>
              <li>
                <strong>Limitation of Liability:</strong> YourBot is not liable for
                business decisions or damages resulting from reliance on AI-generated
                responses.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              5. Data Security & Your Rights
            </h2>
            <p className="leading-relaxed">
              We use industry-standard security measures, including encrypted connections
              and row-level access controls (RLS), to protect your data from unauthorized
              access. You may request access to, correction of, or deletion of your
              personal data at any time by contacting us.
            </p>
          </section>

          <section className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              6. Contact Us
            </h2>
            <p className="leading-relaxed">
              If you have questions about this Privacy Policy or wish to delete your
              data, please contact us at:{" "}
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
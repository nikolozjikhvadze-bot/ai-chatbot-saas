import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service, subscription billing rules, and acceptable use guidelines for YourBot.",
  alternates: {
    canonical: "/terms",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsOfServicePage() {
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
          Terms of Service
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          Last updated: December 6, 2026
        </p>

        <p className="mb-6 leading-relaxed">
          Please read these Terms of Service carefully before accessing or using YourBot
          (<strong>yourbot.site</strong>) and its AI chatbot services.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              1. Acceptance of Terms
            </h2>
            <p className="leading-relaxed">
              By creating an account, accessing our website, or using our AI assistant
              services, you agree to be bound by these Terms of Service. If you do not
              agree to these terms, please do not use the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              2. Subscriptions, Free Trial & Billing
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Payment Processing:</strong> All payments, subscriptions, and
                invoices are securely processed through <strong>Whop</strong>.
              </li>
              <li>
                <strong>7-Day Free Trial:</strong> Eligible plans include a 7-day free
                trial. Unless you cancel before the trial ends, your selected plan will
                automatically convert into a recurring paid subscription.
              </li>
              <li>
                <strong>Automatic Renewal & Cancellation:</strong> Subscriptions
                renew automatically on a monthly or annual basis depending on your chosen
                plan. You may cancel or modify your subscription at any time from your
                Whop dashboard; cancellation takes effect at the end of the current
                billing period.
              </li>
              <li>
                <strong>Refunds:</strong> Because you can evaluate the platform during
                the 7-day free trial, subscription fees already billed are generally
                non-refundable unless required by applicable law or approved at our
                discretion for verified technical billing errors.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              3. Acceptable Use
            </h2>
            <p className="mb-3">When using YourBot, you agree not to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Upload or transmit unlawful, abusive, infringing, or harmful content.
              </li>
              <li>
                Attempt to bypass security controls, rate limits, or manipulate the AI
                assistant through prompt injection or jailbreak techniques.
              </li>
              <li>
                Launch automated attacks, spam, or excessive requests that degrade
                platform stability.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              4. Intellectual Property
            </h2>
            <p className="leading-relaxed">
              The YourBot platform, design, source code, and branding remain our
              intellectual property. You retain full ownership of the documents, URLs,
              and content you upload to train your AI assistants.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              5. Limitation of Liability
            </h2>
            <p className="leading-relaxed">
              The service is provided on an "as-is" and "as-available"
              basis. To the maximum extent permitted by law, YourBot is not liable for
              inaccurate AI-generated responses, indirect or consequential damages, or
              temporary service interruptions.
            </p>
          </section>

          <section className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              6. Contact
            </h2>
            <p className="leading-relaxed">
              If you have any questions regarding these Terms or your billing, contact us
              at:{" "}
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
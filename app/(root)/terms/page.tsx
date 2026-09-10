import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms and Conditions - SportFansZone | User Agreement",
  description: "Read SportFansZone's terms and conditions to understand the rules, guidelines, and legal agreement governing your use of our platform and community services.",
  keywords: "terms and conditions, user agreement, legal terms, community guidelines, SportFansZone terms",
  openGraph: {
    title: "Terms and Conditions - SportFansZone | User Agreement",
    description: "Read SportFansZone's terms and conditions to understand the rules, guidelines, and legal agreement governing your use of our platform and community services.",
    url: "https://sportfanszone.com/terms",
    siteName: "SportFansZone",
    images: [
      {
        url: "https://sportfanszone.com/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SportFansZone - Terms and Conditions",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms and Conditions - SportFansZone | User Agreement",
    description: "Read SportFansZone's terms and conditions to understand the rules, guidelines, and legal agreement governing your use of our platform and community services.",
    images: ["https://sportfanszone.com/images/twitter-image.jpg"],
  },
};

const TermsPage = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
            ⚖ Terms and Conditions
          </h1>
          <div className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
            <p className="mb-2">
              <strong>Effective Date:</strong> 02/11/2025
            </p>
            <p>
              <strong>Last Updated:</strong> 02/11/2025
            </p>
          </div>
        </div>

        {/* Acceptance of Terms */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              By accessing or using SportFansZone.com, you agree to be bound by these Terms and Conditions ("Terms").
            </p>
            <p className="text-base md:text-lg">
              If you do not agree, please do not use our website or services.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* About SportFansZone */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">2. About SportFansZone</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              SportFansZone.com is an online community platform where users can connect, discuss, and share opinions about sports, clubs, and related topics.
            </p>
            <p className="text-base md:text-lg">
              The website is owned and operated by SportFansZone ("we," "our," "us").
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* User Accounts */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">3. User Accounts</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              To participate in discussions or post content, you may need to create an account.
            </p>
            <p className="text-base md:text-lg">
              You agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li>Provide accurate and truthful information.</li>
              <li>Keep your password secure.</li>
              <li>Take responsibility for all activity on your account.</li>
            </ul>
            <p className="text-base md:text-lg mt-4">
              We reserve the right to suspend or delete accounts that violate our rules.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* User Content */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">4. User Content</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              You retain ownership of the content you post (text, photos, videos, etc.), but by posting on SportFansZone.com, you grant us a non-exclusive, worldwide license to display, share, and promote that content within our platform.
            </p>
            <p className="text-base md:text-lg">
              You are solely responsible for the content you post.
              Do not post:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li>Offensive, defamatory, or unlawful material.</li>
              <li>Copyrighted or trademarked content without permission.</li>
              <li>Misinformation or intentionally false claims.</li>
            </ul>
            <p className="text-base md:text-lg mt-4">
              We reserve the right to remove any content that violates our Community Guidelines or applicable laws.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Community Guidelines */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">5. Community Guidelines</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              By using SportFansZone.com, you agree to follow our{" "}
              <Link 
                href="/rules" 
                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
              >
                Community Rules and Guidelines
              </Link>
              .
            </p>
            <p className="text-base md:text-lg">
              Repeated violations may result in warnings, account suspension, or permanent bans.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Disclaimer and Limitation of Liability */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">6. Disclaimer and Limitation of Liability</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              All content posted by users represents their own views and opinions — not those of SportFansZone.com.
              We do not verify or guarantee the accuracy of any user-generated content.
            </p>
            <p className="text-base md:text-lg">
              SportFansZone.com is not liable for any losses, damages, or misinformation arising from content shared by members.
              Use of the site and reliance on information found here is at your own risk.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Intellectual Property */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">7. Intellectual Property</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              All logos, branding, design, and original content created by SportFansZone are protected under copyright law.
            </p>
            <p className="text-base md:text-lg">
              You may not copy, reproduce, or distribute our materials without written permission.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Third-Party Links and Advertisements */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">8. Third-Party Links and Advertisements</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              SportFansZone may include links or ads from third parties.
            </p>
            <p className="text-base md:text-lg">
              We are not responsible for the accuracy, reliability, or practices of these external sites.
              Engagement with third-party advertisers is at your discretion.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Termination of Use */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">9. Termination of Use</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We may suspend or terminate your account at any time for violations of these Terms, unlawful activity, or actions harmful to the community.
            </p>
            <p className="text-base md:text-lg">
              You may also delete your account by contacting us at{" "}
              <a 
                href="mailto:info@sportfanszone.com" 
                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
              >
                info@sportfanszone.com
              </a>
              .
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Indemnification */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">10. Indemnification</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              You agree to indemnify and hold harmless SportFansZone.com, its owners, staff, and affiliates from any claims, damages, or liabilities arising from your use of the site or violation of these Terms.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Governing Law */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">11. Governing Law</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              These Terms are governed by and interpreted under the laws of your country of residence (or the country where SportFansZone operates).
            </p>
            <p className="text-base md:text-lg">
              Any disputes will be resolved under those legal jurisdictions.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Changes to Terms */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">12. Changes to Terms</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We may update these Terms periodically.
            </p>
            <p className="text-base md:text-lg">
              Continued use of SportFansZone.com after updates means you accept the new Terms.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Contact Section */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
              📧
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">13. Contact Us</h2>
          </div>
          <div className="space-y-4 text-gray-700 leading-relaxed text-center">
            <p className="text-base md:text-lg">
              If you have any questions or concerns about these Terms, please contact us:
            </p>
            <p className="text-base md:text-lg">
              <a 
                href="mailto:info@sportfanszone.com" 
                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors text-xl"
              >
                📧 info@sportfanszone.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsPage;


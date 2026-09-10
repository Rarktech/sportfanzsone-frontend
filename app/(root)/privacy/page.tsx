import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy - SportFansZone | Data Protection & Privacy",
  description: "Read SportFansZone's privacy policy to understand how we collect, use, store, and protect your personal information when using our website and community services.",
  keywords: "privacy policy, data protection, personal information, cookies, user data, SportFansZone privacy",
  openGraph: {
    title: "Privacy Policy - SportFansZone | Data Protection & Privacy",
    description: "Read SportFansZone's privacy policy to understand how we collect, use, store, and protect your personal information when using our website and community services.",
    url: "https://sportfanszone.com/privacy",
    siteName: "SportFansZone",
    images: [
      {
        url: "https://sportfanszone.com/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SportFansZone - Privacy Policy",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy - SportFansZone | Data Protection & Privacy",
    description: "Read SportFansZone's privacy policy to understand how we collect, use, store, and protect your personal information when using our website and community services.",
    images: ["https://sportfanszone.com/images/twitter-image.jpg"],
  },
};

const PrivacyPage = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
            🛡 Privacy Policy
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

        {/* Introduction Section */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">1. Introduction</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              Welcome to SportFansZone.com ("we," "our," "us").
            </p>
            <p className="text-base md:text-lg">
              We value your privacy and are committed to protecting your personal information.
              This Privacy Policy explains how we collect, use, store, and protect the data of our users ("you," "your") when you use our website and community services.
            </p>
            <p className="text-base md:text-lg">
              By accessing or using SportFansZone.com, you agree to the terms outlined in this policy.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Information We Collect */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We may collect the following information when you use our website:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li><strong>Account Information:</strong> Username, email address, password, and profile details.</li>
              <li><strong>User-Generated Content:</strong> Comments, posts, photos, and discussions you share.</li>
              <li><strong>Usage Data:</strong> IP address, browser type, device information, and activity logs.</li>
              <li><strong>Cookies:</strong> To improve site performance and personalize your experience.</li>
            </ul>
            <p className="text-base md:text-lg font-semibold mt-4">
              We do not sell or rent your personal data to third parties.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* How We Use Your Information */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We use your data to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li>Provide and improve our website and community features.</li>
              <li>Personalize your experience on SportFansZone.</li>
              <li>Communicate updates, newsletters, or promotions (only with your consent).</li>
              <li>Moderate content and maintain a safe environment.</li>
              <li>Comply with legal requirements.</li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Cookies and Tracking */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">4. Cookies and Tracking Technologies</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              SportFansZone uses cookies to enhance functionality, analyze traffic, and understand user behavior.
              You can control cookie settings in your browser at any time, but disabling them may affect site performance.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Data Sharing */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">5. Data Sharing and Disclosure</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We may share limited information with:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li><strong>Service Providers:</strong> For hosting, analytics, and email delivery.</li>
              <li><strong>Legal Authorities:</strong> When required by law or to protect our community from fraud or abuse.</li>
            </ul>
            <p className="text-base md:text-lg mt-4">
              We do not share user content or personal data with advertisers without consent.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Data Security */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">6. Data Security</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We use standard security measures (SSL encryption, firewalls, and restricted access) to protect user data.
            </p>
            <p className="text-base md:text-lg">
              However, no online system is 100% secure, and we encourage users to protect their account credentials.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Your Rights */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">7. Your Rights</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              Depending on your location, you may have the right to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-base md:text-lg">
              <li>Access or request a copy of your data.</li>
              <li>Request deletion or correction of your personal information.</li>
              <li>Withdraw consent for marketing communications.</li>
            </ul>
            <p className="text-base md:text-lg mt-4">
              To exercise these rights, contact us at{" "}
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

        {/* Children's Privacy */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">8. Children's Privacy</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              SportFansZone is intended for users aged 13 and above.
            </p>
            <p className="text-base md:text-lg">
              We do not knowingly collect data from minors.
              If we learn that a child's information has been provided, it will be deleted promptly.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Third-Party Links */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">9. Third-Party Links</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              Our website may contain links to third-party sites (e.g., sports news, sponsors).
            </p>
            <p className="text-base md:text-lg">
              We are not responsible for the privacy practices of those websites. Please review their policies separately.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-gray-200 my-8"></div>

        {/* Changes to Policy */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">10. Changes to This Policy</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-base md:text-lg">
              We may update this Privacy Policy from time to time.
            </p>
            <p className="text-base md:text-lg">
              Updates will be posted on this page with the revised date at the top.
              We encourage users to review this page regularly.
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
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">11. Contact Us</h2>
          </div>
          <div className="space-y-4 text-gray-700 leading-relaxed text-center">
            <p className="text-base md:text-lg">
              If you have questions about this Privacy Policy or how we handle your data, contact us at:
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

export default PrivacyPage;


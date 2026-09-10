import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us - SportFansZone | Connect with Sports Fans Worldwide",
  description: "Join SportFansZone, the ultimate online community for sports fans. Share opinions, discuss live events, connect with fellow supporters, and celebrate your passion for sports.",
  keywords: "sports fans, online community, sports discussion, fan zones, sports news, team supporters, sports forum",
  openGraph: {
    title: "About Us - SportFansZone | Connect with Sports Fans Worldwide",
    description: "Join SportFansZone, the ultimate online community for sports fans. Share opinions, discuss live events, connect with fellow supporters, and celebrate your passion for sports.",
    type: "website",
  },
};

const AboutPage = () => {
  return (
    <>
      {/* Schema.org structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "SportFansZone",
            "url": "https://sportfanszone.com",
            "description": "The ultimate online community for sports fans worldwide. Connect, discuss, and share your passion for sports.",
            "foundingDate": "2024",
            "sameAs": [
              "https://www.facebook.com/share/1JodtayAmV/?mibextid=wwXIfr",
              "https://x.com/sportfanszone1?s=21",
              "https://www.instagram.com/sportfanszone?igsh=MWI0OWM0ejh0bG9wMg%3D%3D&utm_source=qr"
            ],
            "contactPoint": {
              "@type": "ContactPoint",
              "email": "info@sportfanszone.com",
              "telephone": "+1 234 567 78",
              "contactType": "customer service"
            }
          })
        }}
      />

      <div className="bg-white min-h-screen">
        <div className="max-w-4xl mx-auto px-4 pt-40 pb-10">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-6xl font-bold text-gray-900 mb-6">
              About Us
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Love cheering and sharing opinions about your favourite team? You've found your zone! At SportFansZone.com, we believe that sports are more than just games — they're passion, pride, and connection.
            </p>
          </div>

          {/* Introduction Section */}
          <div className="mb-16">
            <div className="bg-white rounded-3xl shadow-card p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Welcome to SportFansZone</h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                Our mission is to bring fans across the globe together in one powerful online community where everyone can connect, share, and celebrate their love for sports. Whether you're a die-hard football supporter, a basketball fanatic, a tennis enthusiast, or just a lover of all things sports — this is your zone.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                Welcome to Sportfanszone.com — a place where passion meets connection.
              </p>
            </div>
          </div>

        </div>
        
        {/* Features Section - Full Width Gradient Background */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 py-16 mb-16">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">
              What You Can Do on SportFansZone
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Feature 1 */}
              <div className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-200 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                    🗣
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Share Opinions & Discuss Live Events</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Join real-time discussions about live sports events, share your thoughts on the latest games, and engage with fellow fans during the most exciting moments.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-200 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                    💬
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Join Team-Specific Fan Zones</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Connect with fellow supporters of your favorite team in dedicated fan zones where you can share exclusive content and celebrate victories together.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-200 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                    📸
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Share Photos & Sports Content</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Share photos, match previews, match reactions, and the latest sports news with our vibrant community of sports enthusiasts.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-200 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                    🏅
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Show Your Loyalty & Engagement</h3>
                    <p className="text-gray-600 leading-relaxed">
                      Demonstrate your team loyalty through active participation, community engagement, and earning recognition for your contributions to the sports community.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4">
          {/* Mission Section */}
          <div className="mb-16">
            <div className="bg-white rounded-3xl shadow-card p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">⚙ Our Mission</h2>
              <div className="space-y-4">
                <p className="text-lg text-gray-700 leading-relaxed">
                  Our goal is simple: <strong>To connect sports fans everywhere and give them a platform to share their voice, passion, and perspective.</strong>
                </p>
                <p className="text-lg text-gray-700 leading-relaxed">
                  We're here to make sure every fan has a space to belong — whether you want to debate the latest results, vent about your team's loss, or celebrate your team's win.
                </p>
              </div>
            </div>
          </div>

          {/* Call to Action Section */}
          <div className="text-center">
            <div className="bg-white rounded-3xl shadow-card p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Join Our Community?</h2>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Sign up today, create your profile, and join the conversations that pique your interest. Connect with sports fans from around the world and share your passion for the game.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/auth/signup"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <span>Join SportFansZone</span>
                  <FiArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/leagues"
                  className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <span>Explore Fan Zones</span>
                  <FiArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;

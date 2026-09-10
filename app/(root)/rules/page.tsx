import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rules & Guidelines - SportFansZone | Community Guidelines",
  description: "Read SportFansZone's community rules and guidelines. Learn how to participate respectfully in our sports fan community with proper conduct and engagement.",
  keywords: "community rules, guidelines, sports fan community, respectful discussion, community standards, SportFansZone rules",
  openGraph: {
    title: "Rules & Guidelines - SportFansZone | Community Guidelines",
    description: "Read SportFansZone's community rules and guidelines. Learn how to participate respectfully in our sports fan community with proper conduct and engagement.",
    url: "https://sportfanszone.com/rules",
    siteName: "SportFansZone",
    images: [
      {
        url: "https://sportfanszone.com/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SportFansZone - Community Rules & Guidelines",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rules & Guidelines - SportFansZone | Community Guidelines",
    description: "Read SportFansZone's community rules and guidelines. Learn how to participate respectfully in our sports fan community with proper conduct and engagement.",
    images: ["https://sportfanszone.com/images/twitter-image.jpg"],
  },
};

const RulesPage = () => {
  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
            SportFansZone Community Rules & Guidelines
          </h1>
          <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
            Welcome to SportFansZone.com — a global home for passionate sports fans! We're all here to share opinions, celebrate wins, debate the big calls, and connect through the love of sports.
          </p>
        </div>

        {/* Introduction */}
        <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 mb-8">
          <p className="text-base md:text-lg text-gray-700 leading-relaxed">
            To keep our community respectful, fun, and inclusive for everyone, we ask all members to follow these simple rules and guidelines.
          </p>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

          {/* Rule 1 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                ⚖
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">1. Respect Comes First</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                Every fan has their own opinions — and that's what makes discussions exciting! We encourage passionate debates, but disrespect, personal attacks, or hate speech are never acceptable.
              </p>
              <p className="text-base md:text-lg font-semibold">Be respectful:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Disagree without insulting.</li>
                <li>Avoid harassment, bullying, or name-calling.</li>
                <li>Treat others how you'd want to be treated — win or lose.</li>
              </ul>
            </div>
          </div>

          {/* Rule 2 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🗣
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">2. Keep Conversations Sports-Related</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                SportFansZone is about sports and fandom. Please keep discussions relevant to teams, matches, leagues, or fan experiences.
              </p>
              <p className="text-base md:text-lg">
                Off-topic or spam posts (like unrelated promotions or political debates) may be removed to keep the community focused.
              </p>
            </div>
          </div>

          {/* Rule 3 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🚫
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">3. No Hate Speech, Discrimination, or Harassment</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                We celebrate fans from all backgrounds and cultures. There's zero tolerance for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Racism or sexist language</li>
                <li>Homophobic or discriminatory remarks</li>
                <li>Offensive or hateful content</li>
              </ul>
              <p className="text-base md:text-lg font-semibold">Fans are welcome here — hate is not.</p>
            </div>
          </div>

          {/* Rule 4 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🧢
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">4. No Spam or Self-Promotion</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                SportFansZone is for genuine fan interaction — not self-advertising. That means:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>No spam links or repetitive promotions</li>
                <li>No unrelated product or service advertising</li>
                <li>No fake accounts or bots</li>
              </ul>
              <p className="text-base md:text-lg">
                If you're a brand or partner interested in promoting something, check out our Advertise With Us page.
              </p>
            </div>
          </div>

          {/* Rule 5 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                📸
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">5. Share Original & Respectful Content</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                We love fan photos, memes, videos, and commentary — but make sure it's appropriate and legal to post.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Don't share copyrighted material without permission.</li>
                <li>Avoid explicit or NSFW content.</li>
                <li>Always credit sources if you're sharing official content.</li>
              </ul>
            </div>
          </div>

          {/* Rule 6 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🧭
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">6. Keep It Real — No Misinformation</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                Healthy debates are welcome, but spreading false or misleading information (like fake transfer rumors or doctored stats) hurts the community.
              </p>
              <p className="text-base md:text-lg">
                If you're sharing news, include credible sources whenever possible.
              </p>
            </div>
          </div>

          {/* Rule 7 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                ⚠
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">7. Disclaimer on Misinformation and Liability</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                While SportFansZone.com encourages open discussions and fan opinions, we do not guarantee the accuracy of any user-generated content, comments, or shared information.
              </p>
              <p className="text-base md:text-lg">
                All posts and discussions reflect the views of individual users, not SportFansZone.com. The website and its team are not liable for any incorrect, misleading, or outdated information shared by community members.
              </p>
              <p className="text-base md:text-lg">
                We always encourage users to verify facts through official or verified sports sources before relying on or reposting them.
              </p>
            </div>
          </div>

          {/* Rule 8 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🚨
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">8. Report Problems — Don't Escalate Them</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                If you see something that violates these guidelines, click Report or contact our moderation team.
              </p>
              <p className="text-base md:text-lg">
                Please don't engage in fights or retaliate — we'll review every report fairly and act accordingly.
              </p>
            </div>
          </div>

          {/* Rule 9 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                💬
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">9. Respect Moderators and Decisions</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                Our moderators are here to protect the community and ensure fair play.
              </p>
              <p className="text-base md:text-lg">
                If your post or comment is removed, it's to keep the environment safe for everyone. Repeated violations may lead to account suspension or removal.
              </p>
            </div>
          </div>

          {/* Rule 10 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                🏅
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">10. Celebrate the Spirit of Sports</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                At the heart of it all, SportFansZone is about passion, respect, and fun.
              </p>
              <p className="text-base md:text-lg">
                We welcome fans of every sport, every team, and every level of enthusiasm. Cheer hard. Debate smart. Respect always.
              </p>
            </div>
          </div>

          {/* Rule 11 */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                ⚡
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">11. Play Fair, Be a Fan, Enjoy the Game!</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                We're proud to have built a community that thrives on passion and positivity.
              </p>
              <p className="text-base md:text-lg">
                By participating in SportFansZone, you agree to follow these rules and help us keep this a safe, exciting place for sports fans everywhere.
              </p>
              <p className="text-base md:text-lg font-semibold">
                Together, let's make SportFansZone.com the best fan community online!
              </p>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-white rounded-3xl shadow-card p-4 sm:p-6 md:p-8 h-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl sm:text-3xl mx-auto mb-4">
                📩
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Questions or Concerns?</h2>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-base md:text-lg">
                If you have questions about our rules or need to report an issue, please contact our moderation team at{" "}
                <a 
                  href="mailto:info@sportfanszone.com" 
                  className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                >
                  info@sportfanszone.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RulesPage;

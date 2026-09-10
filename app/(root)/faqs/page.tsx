"use client";

import { useState } from "react";

const FAQPage = () => {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const faqs = [
    {
      question: "What is SportFansZone.com?",
      answer: "SportFansZone is a community built by and for sports lovers! It's the ultimate hangout where fans can connect, discuss matches, share opinions, debate, celebrate the wins (or vent about the losses) with fans just like you, and share content about the clubs and sports they love."
    },
    {
      question: "How do I join the community?",
      answer: "To join, register for a free account by clicking Sign Up on our homepage. Once registered, you can participate in discussions, follow your favorite sports, and engage with other fans."
    },
    {
      question: "Is SportFansZone free to use?",
      answer: "Yes! Creating an account and joining discussions is completely free."
    },
    {
      question: "Can I post my own content?",
      answer: "Absolutely! You can share photos, opinions, and even match reviews. Please ensure that all shared content complies with our Community Standards — respect is key. Members can post discussions, photos, videos, and fan articles."
    },
    {
      question: "How do I report inappropriate content or users?",
      answer: "If you see something that doesn't belong on SportFansZone, click the Report button next to the post or message, and our moderation team will review it quickly. Our moderation team monitors posts to maintain a safe and respectful environment."
    },
    {
      question: "Which sports are covered?",
      answer: "From football to basketball, boxing to tennis — we cover it all. You can follow specific clubs, leagues, or sports to customize your feed in My Topic area."
    },
    {
      question: "Can I connect with fans of the same team?",
      answer: "Yes! You can join team-specific fan zones and interact with people who share your passion (or rivalry)."
    },
    {
      question: "How can I contact support?",
      answer: "For technical issues, feedback, or account-related inquiries, please reach out via our Contact Us page."
    },
    {
      question: "How can I advertise on SportFansZone?",
      answer: "We offer several advertising options for brands and partners who want to reach passionate sports fans. You can advertise through banner placements, sponsored content, or community promotions. To learn more, visit our Contact Us page and send us a message."
    }
  ];

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 pt-40 pb-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about SportFansZone and how to get the most out of our community.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl shadow-card hover:shadow-card-active transition-all duration-200 overflow-hidden"
            >
              {/* Question Header */}
              <button
                onClick={() => toggleItem(index)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 text-left font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-between"
              >
                <span>{faq.question}</span>
                <svg
                  className={`w-6 h-6 transform transition-transform duration-200 ${
                    openItems.includes(index) ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Answer Content */}
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openItems.includes(index) ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="p-6 text-gray-700 leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Have any other questions ?</h3>
          <p className="text-sm text-gray-600 mb-4">
            Don't hesitate to send us an email with your<br />enquiry or statement at:
          </p>
          <div className="flex items-center justify-center gap-3">
            <a href="mailto:info@sportfanszone.com" className="text-gray-900 font-medium">
              info@sportfanszone.com
            </a>
            <button 
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText('info@sportfanszone.com');
                  alert('Email copied to clipboard!');
                } catch (err) {
                  console.error('Failed to copy:', err);
                }
              }}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              copy 📋
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;

"use client";

import { useState } from "react";
import { FaFacebook, FaTwitter, FaInstagram } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import { toast } from "sonner";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Message sent successfully! We'll get back to you soon.");
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          message: "",
        });
      } else {
        toast.error(result.message || "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 pt-40 pb-10">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            Contact Us
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We're here to help! Whether you have a question, partnership ideas, or feedback, our team is ready to assist you.
          </p>
        </div>

        <div className="space-y-12">
          {/* Advertising & Partnerships Section */}
          <div className="bg-white rounded-3xl shadow-card p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                💼
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Advertising & Partnerships</h2>
              </div>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-lg">
                Want to reach passionate and varied sports audiences?
              </p>
              <p className="text-lg">
                SportFansZone offers flexible advertising opportunities, including banner placements, sponsored content, and community collaborations.
              </p>
              <p className="text-lg">
                If your brand wants to connect with sports fans, email us at{" "}
                <a 
                  href="mailto:info@sportfanszone.com" 
                  className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                >
                  info@sportfanszone.com
                </a>
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t-2 border-gray-200"></div>

          {/* Get In Touch Section */}
          <div className="bg-white rounded-3xl shadow-card p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-3xl flex-shrink-0">
                📩
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Get In Touch</h2>
              </div>
            </div>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p className="text-lg">
                Got feedback, partnership ideas, or a question?
              </p>
              <p className="text-lg">
                We'd love to hear from you.
              </p>
              <p className="text-lg">
                Reach out at{" "}
                <a 
                  href="mailto:info@sportfanszone.com" 
                  className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                >
                  info@sportfanszone.com
                </a>
              </p>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="bg-white rounded-3xl shadow-card p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Follow Us on Social Media</h3>
            <div className="flex gap-4">
              <a
                href="https://www.facebook.com/share/1JodtayAmV/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
              >
                <FaFacebook className="w-6 h-6" />
              </a>
              <a
                href="https://x.com/sportfanszone1?s=21"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-black text-white rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors"
              >
                <FaTwitter className="w-6 h-6" />
              </a>
              <a
                href="https://www.instagram.com/sportfanszone?igsh=MWI0OWM0ejh0bG9wMg%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg flex items-center justify-center hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                <FaInstagram className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form Section - Kept for users who want to send messages */}
        <div className="mt-12">
          <div className="bg-white rounded-3xl shadow-card p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Or Send Us a Message Directly</h2>

            <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
              {/* Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    placeholder="Enter your first name..."
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    placeholder="Enter your last name..."
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="Enter your email address..."
                />
              </div>

              {/* Message Field */}
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  How can we help you?
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 resize-none"
                  placeholder="Enter your message..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-center">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg hover:shadow-xl"
                >
                  <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                  <FiArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;

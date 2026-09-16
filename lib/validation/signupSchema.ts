import { z } from "zod";

// Allowed email domains
const ALLOWED_EMAIL_DOMAINS = [
  // Gmail
  "gmail.com",
  // iCloud
  "icloud.com",
  "me.com",
  "mac.com",
  // Yahoo
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.fr",
  "yahoo.de",
  "yahoo.ca",
  "yahoo.com.au",
  "ymail.com",
  "rocketmail.com",
  // Outlook
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
];

// Helper function to check if email domain is allowed
const isAllowedEmailDomain = (email: string): boolean => {
  const domain = email.toLowerCase().split("@")[1];
  return ALLOWED_EMAIL_DOMAINS.includes(domain);
};

export const signupSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name must be less than 50 characters"),
    middleName: z
      .string()
      .max(50, "Middle name must be less than 50 characters")
      .optional()
      .or(z.literal("")),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name must be less than 50 characters"),
    username: z
      .string()
      .min(1, "Username is required")
      .max(20, "Username must be less than 20 characters"),
    email: z
      .string()
      .email("Invalid email address")
      .refine(
        (email) => isAllowedEmailDomain(email),
        "Please use Gmail, iCloud, Yahoo, or Outlook email address"
      ),
    password: z.string().min(8, "Password must be at least 8 characters"),
    passwordConfirm: z.string().min(8, "confirm your password"),
    termsAndConditions: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms and conditions" }),
    }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  });

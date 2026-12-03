import type { Metadata } from "next";
import PolicyPage, { type PolicySection } from "@/components/legal/policy-page";
import { SUPPORT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Stronews uses account information, browser storage, and reader data.",
  alternates: { canonical: "/privacy-policy" },
};

const sections: PolicySection[] = [
  {
    title: "Information we collect",
    paragraphs: [
      "If you register, we use your display name and email address to manage your account. If you set a Stronews password, we store a password hash. If you sign in with Google, we use information Google returns for sign-in, including your verified email address.",
      "If you email us for support, a correction, or another inquiry, we receive your email address and the information you choose to include. We use that information to respond and follow up.",
      "Our hosting and content delivery providers may receive technical information such as your IP address, browser details, referring URL, and requested page. Stronews also records aggregate story views by device category to show readership counts and rank popular stories.",
    ],
  },
  {
    title: "Cookies and browser storage",
    paragraphs: [
      "Stronews uses cookies and browser storage to keep you signed in and to complete Google sign-in securely. Your saved stories are associated with your account.",
      "You can manage cookies and site data in your browser. Clearing this data may sign you out. If enabled at the hosting layer, Cloudflare Web Analytics may measure page visits and performance.",
    ],
  },
  {
    title: "Advertising and Google AdSense",
    paragraphs: [
      "The third-party banner providers on our homepage may receive your IP address, browser details, and information about ad interactions when a banner loads. These providers may use cookies or similar technologies to deliver or measure advertising.",
      "Stronews may use Google AdSense to display ads. When Google ads are enabled, Google and other ad technology providers may use cookies, web beacons, IP addresses, and other identifiers to serve and measure ads. Google and its partners may use advertising cookies to personalize ads based on previous visits to Stronews and other websites.",
      <>
        Read <a className="underline" href="https://policies.google.com/technologies/partner-sites">how Google uses data from partner sites</a> and manage personalized ads in <a className="underline" href="https://myadcenter.google.com/">Google My Ad Center</a>.
      </>,
      "Before enabling Google ads, we will use a consent tool where Google requires one and provide a way to revisit those choices.",
    ],
  },
  {
    title: "How we use and share information",
    paragraphs: [
      "We use information to operate Stronews, secure accounts, manage saved stories, respond to readers, and understand site performance. Providers for hosting, storage, sign-in, and email may handle information to deliver those services. We may also disclose information when legally required or to protect the security and rights of our readers and the site.",
      "Retention depends on the type of information and the purpose for which we hold it, including account operation, correspondence, security, and legal obligations.",
    ],
  },
  {
    title: "Your privacy choices",
    paragraphs: [
      "Depending on applicable law, you may have rights to access, correct, or delete your personal information, restrict or object to certain processing, or withdraw consent. Contact us to make a request. We may need to verify your identity before responding.",
      "Stronews is a general-audience news site. Contact us if you believe a child has provided personal information without the appropriate consent.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [
      <>
        For privacy questions or data requests, email <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </>,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Reader privacy"
      title="Privacy Policy"
      description="How Stronews handles information when you read the site or use your account."
      effectiveDate="3 December 2026"
      intro="This policy explains what information Stronews receives, how we use it, and the choices available to you."
      sections={sections}
    />
  );
}

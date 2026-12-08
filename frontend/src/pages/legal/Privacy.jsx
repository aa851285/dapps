
import { Link } from "react-router-dom";

import {
  FaHeart,
  FaShieldAlt,
  FaLock,
  FaUserShield,
  FaDatabase,
  FaCookieBite,
  FaEnvelope,
  FaArrowLeft,
  FaCreditCard,
  FaExclamationTriangle,
} from "react-icons/fa";

const PRIVACY_VERSION = "1.0";

// UPDATE BEFORE PUBLICATION
const LEGAL = {
  effectiveDate: "30-11-2026",
  updatedDate: "30-11-2026",
  companyName: "LastLink",
  businessAddress: "Tx USA",
  contactEmail: "info@lastlink.com",
  website: "www.lastlink.com",
};

const sections = [
  {
    id: "introduction",
    title: "1. Introduction",
    paragraphs: [
      `Welcome to LastLink. This Privacy Policy explains how ${LEGAL.companyName} ("LastLink", "we", "our", or "us") collects, uses, shares, retains, and protects personal information when individuals visit or use our dating website and related membership services.`,
      "We recognize that dating profiles and private communications may contain sensitive personal information. We aim to provide members with clear information and meaningful controls over how their data is handled.",
      "By using LastLink, you acknowledge that you have been provided this Privacy Policy. Where applicable law requires consent for particular processing, we will request it separately.",
    ],
  },
  {
    id: "eligibility",
    title: "2. Age Requirements",
    paragraphs: [
      "LastLink is intended exclusively for adults aged 18 years or older.",
      "Individuals under 21 are not permitted to create an account or use member dating features.",
      "If we discover that an account belongs to someone under the minimum permitted age, we may restrict or remove the account and handle its associated information according to applicable legal requirements.",
    ],
  },
  {
    id: "information-collected",
    title: "3. Information We Collect",
    paragraphs: [
      "We collect information that members provide directly, information generated through use of the website, and certain technical information necessary to operate and protect the service.",
    ],
    groups: [
      {
        heading: "Account and registration information",
        items: [
          "Full name, display name, email address and date of birth.",
          "Gender and dating preferences provided during registration.",
          "Password authentication data stored using cryptographic hashing.",
          "Account creation date, login activity, account status and membership level.",
          "Records of agreements and permissions where implemented and required.",
        ],
      },
      {
        heading: "Dating profile information",
        items: [
          "Biography, occupation, education and relationship goals.",
          "Interests, hobbies and personal preferences.",
          "General location information, such as city, state and country.",
          "Profile photographs and related image information.",
          "Profile visibility preferences and completion status.",
        ],
      },
      {
        heading: "Dating and communication activity",
        items: [
          "Profiles you like or pass on and mutual matches.",
          "Messages exchanged through the LastLink website.",
          "Message timestamps, delivery information and read-status information.",
          "Contact allowances and subscription feature usage.",
          "Reports, blocks, complaints and moderation activity where these features are available.",
        ],
      },
      {
        heading: "Technical and security information",
        items: [
          "IP address, browser type, device characteristics and operating system.",
          "Session cookies, authentication information and security logs.",
          "API requests, error logs and actions relevant to preventing misuse.",
          "Approximate location inferred from technical information where applicable.",
        ],
      },
    ],
  },
  {
    id: "sensitive-data",
    title: "4. Sensitive Personal Information",
    paragraphs: [
      "Depending on what you choose to share, dating profile information may reveal sensitive details, including personal relationships, dating preferences, sexual orientation or other personal characteristics.",
      "Please carefully consider what you include in public-facing profile descriptions and photographs. Do not include identification documents, banking credentials, passwords or private contact details in your biography.",
      "We will apply applicable privacy requirements to sensitive information, including any necessary consent, disclosure, access restriction or deletion obligations.",
      "Where a specific feature requires additional sensitive data, we will provide appropriate notices and controls before collecting it.",
    ],
  },
  {
    id: "data-use",
    title: "5. How We Use Personal Information",
    groups: [
      {
        items: [
          "Create, authenticate and manage member accounts.",
          "Allow members to complete and edit dating profiles.",
          "Display eligible profiles according to member preferences and visibility settings.",
          "Operate Likes, matching, discovery and messaging features.",
          "Provide Free, Plus and VIP membership functionality.",
          "Track subscription limits, trial periods and eligible account benefits.",
          "Process subscription transactions through approved payment providers.",
          "Respond to support inquiries and account requests.",
          "Detect fraud, harassment, spam and other prohibited activity.",
          "Review submitted profiles and enforce community rules.",
          "Maintain website performance, reliability and security.",
          "Comply with applicable legal obligations and respond to valid legal requests.",
        ],
      },
    ],
  },
  {
    id: "profile-visibility",
    title: "6. Profile Visibility and Member Sharing",
    paragraphs: [
      "Dating websites require some personal information to be visible to other eligible members in order to provide discovery and matching services.",
      "Depending on your profile settings, other authorized members may see your display name, photographs, biography, general location, interests, relationship goals and other information you elect to share.",
      "Your exact home address, account password, payment card information and private authentication information are not intended to appear on public dating profiles.",
      "Approved profiles may appear in the discovery experience when they meet the applicable visibility and eligibility requirements.",
      "Members should not assume that information shared with another member will remain confidential after that member views, saves or independently discloses it.",
    ],
  },
  {
    id: "messages",
    title: "7. Private Messages and Conversations",
    paragraphs: [
      "LastLink provides private communication features between eligible members, subject to account permissions and membership restrictions.",
      "Messages are stored to support conversation history, delivery, account security, and permitted moderation or investigation activities.",
      "Only authorized participants should be able to access a conversation through the normal messaging interface. Authorized personnel or service providers may access message information when reasonably necessary for security, legal compliance, support or policy enforcement, subject to appropriate controls.",
      "LastLink messaging should not be described as end-to-end encrypted unless such encryption is separately implemented and verified.",
      "Deleting a conversation from one member's view does not necessarily remove all copies, backups, safety records or information retained by another participant.",
    ],
  },
  {
    id: "photos",
    title: "8. Profile Photos and Media Storage",
    paragraphs: [
      "Members may upload photographs to create or update their dating profiles.",
      "LastLink uses Cloudinary for profile-image storage and delivery, subject to the service configuration and applicable provider terms.",
      "Uploaded images may be validated, resized, converted or processed for performance, security and compatibility.",
      "Photo visibility depends on account status, profile settings, moderation decisions and the technical delivery configuration.",
      "Removing a photo from your profile may trigger deletion from active storage, but temporary copies, cached images or backups may persist for a limited period in accordance with applicable policies.",
    ],
  },
  {
    id: "billing",
    title: "9. Memberships, Trials and Payments",
    paragraphs: [
      "Creating a LastLink account and completing a dating profile is free. Paid membership features may be offered through Plus and VIP subscription plans.",
      "LastLink Plus is currently planned at $19.99 per month for messaging up to five distinct eligible profiles per billing period. VIP pricing and any additional subscription terms will be displayed before a purchase is completed.",
      "Payment processing is intended to be provided through Stripe, subject to merchant approval and activation.",
      "When payment services are enabled, Stripe may collect and process payment card and billing information according to its own privacy notice. LastLink should receive only the payment and subscription information necessary to manage the transaction and membership.",
      "We may retain transaction identifiers, plan selection, subscription status, payment confirmation records, billing periods and other information required for accounting, customer support, fraud prevention or legal compliance.",
      "Free trials, renewals, cancellation options, refund eligibility and applicable recurring charges will be disclosed in the Subscription Policy and at checkout.",
    ],
  },
  {
    id: "cookies",
    title: "10. Cookies and Similar Technologies",
    paragraphs: [
      "LastLink uses cookies and related technologies to maintain member login sessions, protect accounts and support essential website functionality.",
      "Authentication cookies may be configured as HTTP-only cookies to reduce access through browser JavaScript.",
      "If optional analytics, advertising or marketing technologies are introduced, this policy and any required consent controls will be updated to reflect those practices.",
      "Members may manage cookies through their browser settings, although disabling necessary cookies may prevent login and other account functionality.",
    ],
  },
  {
    id: "ai",
    title: "11. AI-Assisted Features",
    paragraphs: [
      "LastLink may offer optional AI-assisted tools, including profile biography suggestions, conversation starters, writing assistance and personalized recommendations.",
      "When these features are enabled, information you choose to submit may be processed by the configured AI service provider to generate a response.",
      "We will identify relevant AI functionality and provide information about the personal information processed and the providers involved before launching these tools.",
      "Members should avoid submitting confidential documents, payment details or other highly sensitive information to optional AI text fields.",
      "AI-generated recommendations do not guarantee compatibility, identity verification, relationship success or member safety.",
    ],
  },
  {
    id: "sharing",
    title: "12. When We Share Information",
    paragraphs: [
      "We do not treat member information as available for unrestricted disclosure. Personal data may be shared in the following circumstances, subject to applicable requirements:",
    ],
    groups: [
      {
        items: [
          "With other eligible members as part of profile discovery and messaging.",
          "With cloud hosting, database, image storage, email delivery and other technical service providers.",
          "With approved payment processors to manage billing and recurring subscriptions.",
          "With verification, fraud prevention and security providers when those services are enabled.",
          "With professional advisers and authorized service providers when necessary.",
          "With regulators, courts or law enforcement when legally required or otherwise permitted.",
          "As part of a lawful business transaction, subject to applicable notice and privacy obligations.",
        ],
      },
    ],
  },
  {
    id: "retention",
    title: "13. Data Retention",
    paragraphs: [
      "We retain account information while reasonably necessary to provide membership services and for other legitimate and legally permitted purposes.",
      "Different retention periods may apply to profile data, messages, security logs, payment records, support requests and moderation evidence.",
      "When a member requests account deletion, we will evaluate and process the request in accordance with applicable law, including legally required recordkeeping, fraud prevention, dispute resolution and backup considerations.",
      "Specific retention schedules must be finalized and documented before production launch.",
    ],
  },
  {
    id: "security",
    title: "14. Data Security",
    paragraphs: [
      "LastLink uses technical and organizational measures intended to reduce unauthorized access, misuse, disclosure and alteration of member information.",
      "Measures implemented or planned for the platform include hashed passwords, authenticated sessions, protected API endpoints, role-based administration, upload validation and access checks for eligible member features.",
      "No online system can guarantee absolute security. Members are responsible for choosing strong passwords and reporting suspected account compromise.",
      "Additional security controls, incident-response procedures and infrastructure protections will be evaluated before public launch.",
    ],
  },
  {
    id: "rights",
    title: "15. Your Privacy Choices and Rights",
    paragraphs: [
      "Depending on the laws applicable to your location, you may have rights to access, correct, delete or obtain certain personal information, as well as to object to or limit certain processing or withdraw consent where applicable.",
      "Members can update many profile details through their account settings when those controls are available.",
      "You may contact our privacy team to request assistance with your information, account restrictions or deletion.",
      "We may need to verify your identity before responding to privacy requests. Applicable legal exceptions and retention obligations may affect the outcome.",
      "We will not discriminate unlawfully against individuals for exercising applicable privacy rights.",
    ],
  },
  {
    id: "third-party",
    title: "16. Third-Party Services",
    paragraphs: [
      "LastLink relies on third-party technologies to operate its website. These may include MongoDB, Cloudinary, Stripe and the hosting or communications services selected for production.",
      "Each provider has its own privacy and security practices. LastLink will assess its service-provider relationships and applicable contractual requirements before enabling production data processing.",
      "Links to websites outside LastLink may direct you to independently operated services whose privacy policies differ from ours.",
    ],
  },
  {
    id: "international",
    title: "17. International Data Processing",
    paragraphs: [
      "LastLink may operate using hosting and technology providers that process data in locations outside a member's state or country.",
      "Where international transfers are subject to specific legal requirements, LastLink will assess and implement the appropriate safeguards.",
      "Production hosting locations, service-provider processing regions and international-transfer disclosures must be confirmed before this policy becomes effective.",
    ],
  },
  {
    id: "changes",
    title: "18. Changes to This Privacy Policy",
    paragraphs: [
      "We may update this Privacy Policy as the website, available features, service providers or applicable legal requirements change.",
      "The updated policy will display a revised Last Updated date. When legally required, we will provide additional notice or obtain appropriate consent before implementing material changes.",
    ],
  },
  {
    id: "contact",
    title: "19. Contact and Privacy Requests",
    paragraphs: [
      `For questions about this Privacy Policy, requests involving your personal information, or concerns about LastLink privacy practices, contact ${LEGAL.companyName} using the details below.`,
      "Please provide enough information for us to locate your account and understand your request. Do not include passwords, complete payment card numbers or highly sensitive documents in ordinary email.",
    ],
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[#100d18] text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#17111f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 font-heading text-xl font-extrabold"
          >
            <FaHeart className="text-brand" />
            Last<span className="-ml-2 text-brand">Link</span>
          </Link>

          <Link
            to="/legal/terms"
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-gray-300 transition hover:border-brand/40 hover:text-white"
          >
            Terms of Service
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#43213b] via-[#251831] to-[#100d18] px-5 py-16 sm:px-8 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/15 blur-[100px]" />

        <div className="relative mx-auto max-w-6xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 transition hover:text-white"
          >
            <FaArrowLeft />
            Back to LastLink
          </Link>

          <div className="mt-9 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-brand-light">
            <FaShieldAlt />
            Legal & Member Protection
          </div>

          <h1 className="mt-6 font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
            Privacy <span className="text-brand-light">Policy.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-8 text-gray-300 sm:text-base">
            Learn how LastLink handles personal information,
            dating profiles, private messages, photographs,
            membership records and your privacy choices.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-gray-300">
              Effective: {LEGAL.effectiveDate}
            </span>

            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-gray-300">
              Updated: {LEGAL.updatedDate}
            </span>

            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-gray-300">
              Version {PRIVACY_VERSION}
            </span>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* TABLE OF CONTENTS */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100vh-140px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#211a2c] p-5">
            <h2 className="mb-5 text-sm font-bold text-white">
              On This Page
            </h2>

            <nav aria-label="Privacy Policy sections" className="space-y-1">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block rounded-lg px-3 py-2 text-xs leading-5 text-gray-400 transition hover:bg-brand/10 hover:text-brand-light"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* PRIVACY POLICY */}
        <main className="min-w-0 space-y-6">

          {/* SUMMARY */}
          <div className="rounded-2xl border border-brand/20 bg-brand/[0.06] p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <FaUserShield className="text-2xl text-brand-light" />
              <h2 className="font-heading text-xl font-bold">
                Privacy at LastLink
              </h2>
            </div>

            <p className="text-sm leading-8 text-gray-300">
              Your dating profile may contain highly personal
              information. This policy describes our intended
              data practices and the controls necessary to
              operate a responsible dating website. Review
              the full policy for important details,
              limitations and your available rights.
            </p>
          </div>

          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#211a2c] p-6 sm:p-8"
            >
              <h2 className="font-heading text-xl font-bold leading-snug text-white sm:text-2xl">
                {section.title}
              </h2>

              {section.paragraphs?.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-5 text-sm leading-8 text-gray-300"
                >
                  {paragraph}
                </p>
              ))}

              {section.groups?.map((group, groupIndex) => (
                <div key={groupIndex} className="mt-6">
                  {group.heading && (
                    <h3 className="mb-4 text-sm font-bold text-brand-light">
                      {group.heading}
                    </h3>
                  )}

                  <ul className="space-y-3">
                    {group.items.map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-sm leading-7 text-gray-300"
                      >
                        <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {section.id === "billing" && (
                <Link
                  to="/premium"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-light hover:underline"
                >
                  <FaCreditCard />
                  View Membership Options
                </Link>
              )}
            </section>
          ))}

          {/* CONTACT DETAILS */}
          <section className="rounded-2xl border border-brand/25 bg-gradient-to-br from-[#39213a] to-[#211a2c] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <FaEnvelope className="text-xl text-brand-light" />
              <h2 className="font-heading text-xl font-bold">
                Privacy Contact Information
              </h2>
            </div>

            <div className="mt-6 space-y-3 text-sm leading-7 text-gray-300">
              <p><strong className="text-white">Company:</strong> {LEGAL.companyName}</p>
              <p><strong className="text-white">Address:</strong> {LEGAL.businessAddress}</p>
              <p><strong className="text-white">Email:</strong> {LEGAL.contactEmail}</p>
              <p><strong className="text-white">Website:</strong> {LEGAL.website}</p>
            </div>
          </section>

          {/* SAFETY NOTICE */}
          <div className="flex items-start gap-4 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.06] p-5">
            <FaExclamationTriangle className="mt-1 shrink-0 text-yellow-300" />

            <p className="text-xs leading-7 text-gray-400">
              For your safety, do not send money, passwords,
              identification documents or confidential
              financial information to other dating members.
              Report suspicious activity through LastLink's
              available support and reporting channels.
            </p>
          </div>

          {/* RELATED LINKS */}
          <div className="flex flex-wrap gap-4 border-t border-white/10 pt-7">
            <Link
              to="/legal/terms"
              className="flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 hover:border-brand/40"
            >
              <FaLock />
              Terms of Service
            </Link>

            <Link
              to="/signup"
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              <FaHeart />
              Create Free Account
            </Link>
          </div>
        </main>
      </div>

      <footer className="border-t border-white/10 bg-[#17111f] px-5 py-8 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} LastLink.
        All Rights Reserved.
      </footer>
    </div>
  );
}

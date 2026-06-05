import type { LegalPage, LegalPageId } from "./types";
import { LEGAL_PAGE_MAP } from "./legal-constants";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function basePage(id: LegalPageId, content: string): LegalPage {
  const definition = LEGAL_PAGE_MAP[id];

  return {
    id,
    title: definition.defaultTitle,
    content,
    lastUpdated: todayIsoDate(),
    seoTitle: `${definition.defaultTitle} | SoundCloud Downloader`,
    metaDescription: `${definition.defaultTitle} for SoundCloud Downloader. Learn how we handle your data, usage rules, and legal policies.`,
    canonicalUrl: "",
  };
}

export function generateDefaultLegalPage(id: LegalPageId): LegalPage {
  switch (id) {
    case "privacy":
      return basePage(
        "privacy",
        `# Privacy Policy

We respect your privacy. This Privacy Policy explains how SoundCloud Downloader collects, uses, and protects information when you use our website.

## Information We Collect

We may collect:

- Usage data such as pages visited, browser type, and device information
- Technical logs required for security and performance
- Information you voluntarily submit through contact forms or email

We do **not** require account registration to use our core download tools.

## How We Use Information

We use collected information to:

- Operate and improve the service
- Monitor performance and prevent abuse
- Respond to support requests
- Comply with legal obligations

## Cookies and Analytics

We may use cookies or similar technologies to remember preferences and measure site traffic. You can control cookies through your browser settings.

## Third-Party Services

Our site may link to third-party websites such as SoundCloud. We are not responsible for the privacy practices of external services.

## Data Retention

We retain information only as long as necessary for the purposes described in this policy, unless a longer retention period is required by law.

## Your Rights

Depending on your location, you may have rights to access, correct, or delete personal information. Contact us to submit a privacy request.

## Contact

If you have questions about this Privacy Policy, please contact us through our Contact page.`,
      );

    case "terms":
      return basePage(
        "terms",
        `# Terms of Service

By accessing SoundCloud Downloader, you agree to these Terms of Service.

## Service Description

SoundCloud Downloader provides tools that help users download publicly available SoundCloud audio for personal use, subject to applicable laws and third-party rights.

## Acceptable Use

You agree not to:

- Use the service for unlawful purposes
- Infringe copyrights, trademarks, or other intellectual property rights
- Attempt to disrupt, reverse engineer, or overload the platform
- Use automated systems to abuse rate limits or security controls

## User Responsibility

You are solely responsible for ensuring you have the right to download and use any content obtained through the service.

## Disclaimer of Warranties

The service is provided **"as is"** without warranties of any kind, express or implied.

## Limitation of Liability

To the fullest extent permitted by law, SoundCloud Downloader shall not be liable for indirect, incidental, or consequential damages arising from use of the service.

## Changes

We may update these Terms at any time. Continued use of the site after changes constitutes acceptance of the revised Terms.

## Contact

Questions about these Terms may be directed through our Contact page.`,
      );

    case "disclaimer":
      return basePage(
        "disclaimer",
        `# Disclaimer

The information and tools provided by SoundCloud Downloader are offered for general informational purposes only.

## No Affiliation

SoundCloud Downloader is **not affiliated with, endorsed by, or sponsored by SoundCloud** or any of its partners.

## No Legal Advice

Content on this website does not constitute legal, copyright, or professional advice. Consult qualified professionals for guidance specific to your situation.

## Copyright Notice

Users must comply with applicable copyright laws and SoundCloud's terms when downloading or using audio content. We do not host user-uploaded media on a permanent basis for public redistribution.

## Accuracy

We strive to keep information accurate and up to date but make no guarantees regarding completeness, reliability, or availability.

## External Links

This site may contain links to third-party websites. We are not responsible for the content or policies of external sites.

## Limitation of Liability

Use of this website is at your own risk. We disclaim liability for damages resulting from use of the service or reliance on site content.`,
      );

    case "dmca":
      return basePage(
        "dmca",
        `# DMCA Policy

SoundCloud Downloader respects intellectual property rights and responds to valid copyright notices under the Digital Millennium Copyright Act (DMCA).

## Reporting Copyright Infringement

If you believe content accessible through our service infringes your copyright, please send a DMCA notice including:

1. Your name and contact information
2. Identification of the copyrighted work
3. Identification of the infringing material and its location
4. A statement of good faith belief that use is unauthorized
5. A statement, under penalty of perjury, that the information is accurate and you are authorized to act
6. Your physical or electronic signature

## Counter-Notification

If you believe material was removed in error, you may submit a counter-notification with the information required under the DMCA.

## Repeat Infringers

We may terminate access for users who repeatedly infringe copyrights where appropriate.

## Contact for DMCA Notices

Please send DMCA notices through our Contact page with the subject line **DMCA Notice**.`,
      );

    case "contact":
      return basePage(
        "contact",
        `# Contact Us

We welcome questions, feedback, and partnership inquiries.

## Support

For general support, email us at **hello@soundcloud-downloader.com**.

## Response Time

We aim to respond within 2–3 business days.

## DMCA and Legal Requests

For copyright or legal matters, include **DMCA Notice** or **Legal Request** in your subject line.

## Business Inquiries

For partnerships or media requests, contact us using the same email address with **Business Inquiry** in the subject.`,
      );

    case "about":
      return basePage(
        "about",
        `# About Us

SoundCloud Downloader is a free online tool that helps users save SoundCloud tracks as high-quality MP3 files.

## Our Mission

We built SoundCloud Downloader to offer a fast, clean, and accessible experience for downloading SoundCloud audio without unnecessary friction.

## What We Offer

- High-quality MP3 conversion
- No registration required
- Mobile-friendly interface
- Transparent legal and privacy policies

## Independence

We are an independent project and are not affiliated with SoundCloud.

## Contact

Have suggestions or feedback? Visit our Contact page — we'd love to hear from you.`,
      );
  }
}

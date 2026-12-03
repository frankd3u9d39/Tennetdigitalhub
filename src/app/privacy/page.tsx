import type { Metadata } from "next";
import { LegalShell, H2, UL } from "@/components/marketing/LegalShell";

export const metadata: Metadata = {
  title: "Privacy Policy — Tennet Digital Services",
  description: "How Tennet Digital Services collects, uses and protects personal data, in line with the Nigeria Data Protection Act.",
};

export default function PrivacyPolicy() {
  return (
    <LegalShell title="Privacy Policy" updated="3 December 2026">
      <p>
        Tennet Digital Services (&ldquo;Tennet&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates an identity
        verification and digital services platform at tennetdigitalhub.com.ng. This policy explains what personal data we
        handle, why, and the choices you have. We process personal data in line with the Nigeria Data Protection Act 2023
        (NDPA) and the Nigeria Data Protection Regulation (NDPR).
      </p>

      <H2>1. Who is responsible for your data</H2>
      <p>
        The data controller is Tennet Digital Services, [registered address], Nigeria [RC number]. For any privacy
        question or request, contact our Data Protection Officer at <strong>[privacy@tennetdigitalhub.com.ng]</strong>.
      </p>

      <H2>2. Data we collect</H2>
      <UL
        items={[
          <><strong>Account data</strong> — your name, email, phone number and password (stored only as a secure hash), created when you register.</>,
          <><strong>Identity data you submit for verification</strong> — a NIN, BVN, phone number or tracking ID that you enter to run a check. The verification result (such as a name, date of birth, gender and photograph) is returned to you by the national registry through our verification partners.</>,
          <><strong>Wallet and payment data</strong> — your wallet balance and transaction history. Card and bank payment details are handled directly by Paystack; we do not see or store your card numbers.</>,
          <><strong>Technical data</strong> — basic logs needed to run the service securely (for example, request times and error logs). We do not sell this data.</>,
        ]}
      />

      <H2>3. How we handle verification results (important)</H2>
      <p>
        Verification results contain another person&apos;s sensitive personal data. We minimise what we keep:
      </p>
      <UL
        items={[
          "The full result (date of birth, phone, photograph, full number) is shown to you once, on screen, and is not stored on our servers.",
          "We keep only a masked version of the number you checked and the returned name, in your history, so you have a record that a check was run.",
          "You are responsible for using a result only for the purpose the data subject consented to.",
        ]}
      />

      <H2>4. Consent and lawful basis</H2>
      <p>
        You must confirm, on every verification, that the person whose record you are checking has given lawful consent
        for that check. By ticking the consent box you warrant that you have that consent and will use the result only for
        the stated, lawful purpose. Our lawful basis for processing your own account data is the performance of our
        contract with you and our legitimate interest in operating a secure service.
      </p>

      <H2>5. Who we share data with</H2>
      <p>We share data only with the processors needed to deliver the service:</p>
      <UL
        items={[
          <><strong>Verification partners</strong> (CheckMyNINBVN, AYGlobalData) — to carry out NIN/BVN checks against the national registry (NIMC/NIBSS).</>,
          <><strong>Paystack</strong> — to process wallet funding and payouts.</>,
          <><strong>Supabase</strong> — our authentication and database provider, which stores your account and wallet data securely.</>,
        ]}
      />
      <p>We do not sell personal data, and we never share it for advertising.</p>

      <H2>6. How long we keep data</H2>
      <p>
        We keep your account and transaction records for as long as your account is active and as required by law (for
        example, financial-record retention). Masked verification history is kept with your account. You may ask us to
        delete your account, subject to records we must keep by law.
      </p>

      <H2>7. How we protect your data</H2>
      <UL
        items={[
          "Encryption in transit (HTTPS) across the whole platform.",
          "Passwords are never stored in plain text, and optional two-factor authentication is available (and required for administrators).",
          "Full identity results are not persisted on our servers; sensitive numbers are masked in history.",
          "Access controls, rate limiting and audit logging on administrative actions.",
        ]}
      />

      <H2>8. Your rights</H2>
      <p>Under the NDPA/NDPR you have the right to:</p>
      <UL
        items={[
          "Access the personal data we hold about you.",
          "Correct inaccurate data.",
          "Request deletion of your data, subject to legal retention.",
          "Object to or restrict certain processing.",
          "Lodge a complaint with the Nigeria Data Protection Commission (NDPC).",
        ]}
      />
      <p>To exercise any of these, contact our Data Protection Officer at [privacy@tennetdigitalhub.com.ng].</p>

      <H2>9. Children</H2>
      <p>The service is not directed at children under 18, and we do not knowingly create accounts for them.</p>

      <H2>10. Changes to this policy</H2>
      <p>
        We may update this policy as the service evolves. We will post the new version here and update the date above.
        Significant changes will be communicated to account holders.
      </p>

      <H2>11. Contact</H2>
      <p>
        Data Protection Officer, Tennet Digital Services — <strong>[privacy@tennetdigitalhub.com.ng]</strong>.
      </p>
    </LegalShell>
  );
}

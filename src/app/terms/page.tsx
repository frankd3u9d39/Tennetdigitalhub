import type { Metadata } from "next";
import { LegalShell, H2, UL } from "@/components/marketing/LegalShell";

export const metadata: Metadata = {
  title: "Terms of Service — Tennet Digital Services",
  description: "The terms governing use of the Tennet Digital Services identity verification platform.",
};

export default function Terms() {
  return (
    <LegalShell title="Terms of Service" updated="3 December 2026">
      <p>
        These terms govern your use of the Tennet Digital Services platform (&ldquo;Tennet&rdquo;, &ldquo;we&rdquo;,
        &ldquo;us&rdquo;) at tennetdigitalhub.com.ng. By creating an account or using the service, you agree to these
        terms. If you do not agree, do not use the service.
      </p>

      <H2>1. The service</H2>
      <p>
        Tennet provides NIN and BVN verification, identity record search, a prepaid wallet, and related digital services.
        Verification results are supplied by national registries (NIMC/NIBSS) through our verification partners; we relay
        those results and do not create or control the underlying registry data.
      </p>

      <H2>2. Eligibility and your account</H2>
      <UL
        items={[
          "You must be at least 18 and provide accurate registration details.",
          "You are responsible for keeping your password and account secure, and for all activity under your account.",
          "We may require two-factor authentication, and we require it for administrator accounts.",
        ]}
      />

      <H2>3. Lawful use and consent</H2>
      <p>This is the most important part of these terms. You agree that:</p>
      <UL
        items={[
          "You will only verify a person's identity when that person has given you lawful, informed consent to do so.",
          "You will use each result only for the specific, lawful purpose the person consented to, and you will not store, share, resell or publish it beyond that purpose.",
          "You will comply with the Nigeria Data Protection Act, NIMC regulations, and all applicable law.",
          "You will not use the service for fraud, impersonation, harassment, unlawful surveillance, or to build or sell a database of other people's identity data.",
        ]}
      />
      <p>
        You are solely responsible for your use of verification results. Misuse may lead to immediate suspension and may
        be reported to the relevant authorities.
      </p>

      <H2>4. Wallet, pricing and payments</H2>
      <UL
        items={[
          "The wallet is a prepaid balance you fund through Paystack. It is not a bank account and earns no interest.",
          "Each service has a price shown before you confirm it. Prices may change; the price shown at the time you confirm is what you pay.",
          "You authorise us to deduct the stated price from your wallet when you use a paid service.",
        ]}
      />

      <H2>5. Refunds</H2>
      <UL
        items={[
          "If a verification returns no record, or cannot be completed for a technical reason, you are not charged — the amount is returned to your wallet.",
          "Wallet funding is final once your balance is credited, except where required by law or where a payment failed.",
          "Withdrawals are paid to the bank account you provide. If a withdrawal cannot be completed, the amount is returned to your wallet.",
        ]}
      />

      <H2>6. Accuracy and availability</H2>
      <p>
        Results come from third-party registries and providers. We do not guarantee that registry data is complete or
        error-free, and we are not liable for decisions you make based on a result. The service depends on third parties
        (registries, Paystack, hosting) and may be unavailable at times; we provide it on an &ldquo;as available&rdquo;
        basis and do not guarantee uninterrupted service.
      </p>

      <H2>7. Suspension and termination</H2>
      <p>
        We may suspend or close an account that breaches these terms, misuses personal data, or is used for unlawful
        activity. You may stop using the service at any time; any remaining lawful wallet balance may be withdrawn,
        subject to verification.
      </p>

      <H2>8. Limitation of liability</H2>
      <p>
        To the fullest extent permitted by law, our total liability for any claim relating to the service is limited to
        the amount you paid us for the specific service that gave rise to the claim. We are not liable for indirect or
        consequential loss, or for loss arising from your own misuse of a result or breach of these terms.
      </p>

      <H2>9. Changes to these terms</H2>
      <p>
        We may update these terms as the service evolves. We will post the new version here and update the date above.
        Continued use after a change means you accept it.
      </p>

      <H2>10. Governing law</H2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>

      <H2>11. Contact</H2>
      <p>
        Questions about these terms: <strong>[support@tennetdigitalhub.com.ng]</strong>.
      </p>
    </LegalShell>
  );
}

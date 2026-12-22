import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Contents, DraftNotice, LegalSection, MetaLine, PageHeader, Tbc } from "@/components/legal/kit";
import { CHECKPOINTS, IQ_FEE } from "@/components/landing/content";
import { INDEXABLE, SITE_NAME } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Terms of Use | ${SITE_NAME}` },
  description:
    "The terms for using Vahan Souq: the marketplace, 260-point inspection reports and their limits, IQ Certification, loan and insurance requests, payments, dealer obligations and acceptable use.",
  alternates: { canonical: "/terms" },
  openGraph: { url: "/terms" },
  // Draft: keep it out of search results until the legal advisor has reviewed it.
  robots: { index: false, follow: INDEXABLE },
};

const SECTIONS = [
  { id: "about-these-terms", title: "About these terms" },
  { id: "accounts", title: "Your account" },
  { id: "marketplace", title: "The marketplace" },
  { id: "inspections", title: "Inspections and reports" },
  { id: "iq-certification", title: "IQ Certification" },
  { id: "loans-insurance", title: "Loans and insurance" },
  { id: "prices-payments", title: "Prices and payments" },
  { id: "dealers", title: "Dealers and sellers" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "content", title: "Reports, listings and our content" },
  { id: "liability", title: "Limits of our responsibility" },
  { id: "suspension", title: "Suspension and closing accounts" },
  { id: "law", title: "Governing law and disputes" },
  { id: "changes", title: "Changes and contact" },
];

export default function TermsPage() {
  return (
    <article>
      <PageHeader
        crumb="Terms"
        title="Terms of use"
        lede="These terms apply when you use the Vahan Souq website and its services. Please read them with our privacy policy. If you do not agree with them, please do not use the site."
      >
        <DraftNotice />
        <MetaLine>
          Effective from: <Tbc>effective date</Tbc>
        </MetaLine>
      </PageHeader>

      <Contents items={SECTIONS} />

      <LegalSection id="about-these-terms" n={1} title="About these terms">
        <p>
          The website is run by <Tbc>legal name of the company or firm that operates Vahan Souq</Tbc>, with its registered office at{" "}
          <Tbc>registered address</Tbc>. &quot;Vahan Souq&quot;, &quot;we&quot; and &quot;us&quot; mean that entity. &quot;You&quot; means anyone who uses the site,
          whether as a buyer, an owner selling a car, or a dealer.
        </p>
        <p>We offer four services:</p>
        <Bullets
          items={[
            `${CHECKPOINTS}-point pre-delivery inspections (PDI) of new and used cars;`,
            "a marketplace of used cars listed by dealers and owners, some of them IQ Certified;",
            "help applying for car loans; and",
            "help getting motor insurance, new or renewal.",
          ]}
        />
        <p>Some services have their own extra terms, shown when you use them. If they differ from these terms, the extra terms apply to that service.</p>
      </LegalSection>

      <LegalSection id="accounts" n={2} title="Your account">
        <Bullets
          items={[
            "You need an account to book an inspection, use your dashboard or list cars. Customers sign in with their mobile number and an OTP.",
            "You must be 18 or over and give true, current details.",
            "Keep your OTPs and password to yourself. You are responsible for what is done from your account. Tell us at once if you think someone else is using it.",
          ]}
        />
      </LegalSection>

      <LegalSection id="marketplace" n={3} title="The marketplace">
        <p>
          Cars on the marketplace are listed by dealers and by individual owners. Vahan Souq does not own these cars and is not the seller.
          Unless we clearly say otherwise for a specific car, we do not sell cars ourselves.
        </p>
        <Bullets
          items={[
            "Any sale is a contract between the buyer and the seller. The price, payment, delivery, documents and transfer of ownership are agreed between them.",
            "The seller is responsible for the listing: the description, photos, price, ownership history, and the validity of the RC, insurance and other documents.",
            "Before you pay, check the car and its documents yourself and take a test drive. Our buying guides explain what to check.",
            "Prices, EMI figures and valuation estimates shown on the site are for guidance only. EMI figures are estimates, not loan offers.",
            "When you send an enquiry, it goes to the dealer or owner who listed the car. What happens after that is between you and them.",
          ]}
        />
        <p>
          We may review, hide or remove a listing that looks wrong, misleading or against these terms. We do not check every detail of every listing.
        </p>
      </LegalSection>

      <LegalSection id="inspections" n={4} title="Inspections and reports">
        <p>
          A Vahan Souq inspection is a {CHECKPOINTS}-point check of a car by our engineer, covering the exterior and paint depth, engine and fluids,
          OBD-II diagnostics, underbody and suspension, interior and electronics, tyres and brakes, and a road test where possible. Our team reviews the
          report before it is released.
        </p>
        <h3>What a report is</h3>
        <Bullets
          items={[
            "A record of what the engineer could see, measure and test on the day of the inspection, under the conditions at the time.",
            "Information to help you decide, and to discuss with the seller, dealer or your bank.",
          ]}
        />
        <h3>What a report is not</h3>
        <Bullets
          items={[
            "It is not a warranty or a guarantee of the car's future condition. Parts can wear or fail after the inspection.",
            "It cannot find faults that are hidden, that come and go and do not show on the day, or that are inside parts that were not opened.",
            "It is not a valuation, and it does not check legal title, loans on the car (hypothecation), challans or the authenticity of documents.",
            "The OBD-II scan shows the fault codes stored in the car's computer at the time. Codes that were cleared before the scan will not show.",
          ]}
        />
        <h3>Your part</h3>
        <Bullets
          items={[
            "Give the correct address and slot, and make sure the car, its keys and someone with authority over it are there.",
            "For a used car, get the owner's or dealer's permission for the inspection and road test.",
            <>If the car is not available at the slot, or you cancel or reschedule: <Tbc>cancellation, rescheduling and no-show policy</Tbc></>,
          ]}
        />
      </LegalSection>

      <LegalSection id="iq-certification" n={5} title="IQ Certification">
        <p>
          A car marked IQ CERTIFIED has passed a {CHECKPOINTS}-point inspection by a Vahan Souq engineer, and the report has been approved by our team.
          Certification costs {IQ_FEE} + GST per car, paid by the dealer or owner who lists the car.
        </p>
        <p>
          The badge and the report describe the car on the inspection day. They are not a warranty. If the car is damaged, repaired or modified
          afterwards, the report will not reflect it. Buyers should still check the car and its documents before paying.
        </p>
        <p>
          How long a certification stays on a listing: <Tbc>certification validity period and when re-inspection is needed</Tbc>
        </p>
      </LegalSection>

      <LegalSection id="loans-insurance" n={6} title="Loans and insurance">
        <Bullets
          items={[
            "Vahan Souq helps you apply. We are not a lender or an insurer.",
            "The lender decides whether to give you a loan, the amount, the interest rate, the fees and the tenure. The insurer decides the cover, the premium and whether to accept your proposal, and later, your claims.",
            "Eligibility checks and EMI figures on our site are estimates. They are not an offer or an approval.",
            "Your loan or policy is a contract between you and the lender or insurer, on their terms. Read them before you sign or pay.",
            "We send your details and documents to a lender or insurer only when you ask us to apply with them.",
            <>Whether Vahan Souq receives a fee or commission from lenders or insurers, and our registration for insurance distribution: <Tbc>fee and commission disclosure and IRDAI registration or partner arrangement</Tbc></>,
          ]}
        />
      </LegalSection>

      <LegalSection id="prices-payments" n={7} title="Prices and payments">
        <Bullets
          items={[
            "PDI prices depend on the vehicle segment. We confirm the price for your car before you pay.",
            `IQ Certification costs ${IQ_FEE} + GST per car.`,
            "Dealer plans are charged monthly or quarterly, as shown when you choose a plan.",
            <><strong>Online payment is not live yet.</strong> The payment step in the online booking is a demo: no money is taken and no card or bank details are asked for.</>,
            <>When online payment goes live, payments will be processed by <Tbc>payment provider</Tbc>, and a GST invoice will be issued for every payment.</>,
            <>Refunds: <Tbc>refund policy for inspections, IQ Certification and dealer plans</Tbc></>,
          ]}
        />
      </LegalSection>

      <LegalSection id="dealers" n={8} title="Dealers and sellers">
        <p>If you list a car on Vahan Souq, as a dealer or as an owner, you agree that:</p>
        <Bullets
          items={[
            "you own the car or have the right to sell it, and you will tell buyers about any loan on it;",
            "the details, price and photos are true, current and of that car, and you will not hide known accidents, flood damage or major repairs;",
            "the RC, insurance and other documents are genuine and valid;",
            "you will mark a car as sold, or close the listing, as soon as it is no longer available;",
            "you will reply to enquiries honestly and in good time, and use a buyer's details only to deal with that enquiry, not for unrelated marketing, and not share them with others;",
            "you will follow the law that applies to your business, including on consumer protection, GST and vehicle transfer.",
          ]}
        />
        <p>
          Dealer accounts go live only after we verify your KYC documents. We may ask for more documents, and may pause or remove listings or a dealer
          account that breaks these terms. Plan terms: <Tbc>dealer plan terms (billing, renewal, cancellation)</Tbc>
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" n={9} title="Acceptable use">
        <p>When you use the site, do not:</p>
        <Bullets
          items={[
            "give false details, pretend to be someone else, or enquire with someone else's number;",
            "post fake, misleading or duplicate listings, or cars you are not allowed to sell;",
            "copy or scrape listings, reports or other content in bulk, or use them to build another service;",
            "send spam or harass dealers, owners, buyers or our staff;",
            "try to break, overload or get around the security of the site, or access accounts or data that are not yours;",
            "use the site for anything unlawful.",
          ]}
        />
      </LegalSection>

      <LegalSection id="content" n={10} title="Reports, listings and our content">
        <p>
          The site, its design and our inspection reports belong to Vahan Souq. You may download, print and share a report you paid for, or one shown
          on a listing, for your own decision about the car: with family, the seller, a dealer or your bank. Do not change a report or present it as
          describing a different car.
        </p>
        <p>
          When you upload listing details or photos, you keep ownership of them, and you allow us to show, resize and use them on Vahan Souq to
          promote that listing.
        </p>
      </LegalSection>

      <LegalSection id="liability" n={11} title="Limits of our responsibility">
        <p>We work to provide our services with reasonable care and skill. To the extent the law allows:</p>
        <Bullets
          items={[
            "we are not a party to the sale of a car between a buyer and a seller, or to a loan or insurance contract, and are not responsible for how the other party performs;",
            "we are not responsible for the accuracy of listings provided by dealers and owners;",
            "we are not responsible for faults that were not visible or testable on the inspection day, or that appeared after it;",
            "the site is provided as it is, and may sometimes be unavailable or contain errors, which we will fix when we find them.",
          ]}
        />
        <p>
          Our total liability for an inspection or certification: <Tbc>liability cap, for example the fee paid for that service</Tbc>
        </p>
        <p>Nothing in these terms limits any right you have under the Consumer Protection Act, 2019, or any other law that cannot be excluded.</p>
      </LegalSection>

      <LegalSection id="suspension" n={12} title="Suspension and closing accounts">
        <p>
          We may suspend or close an account, or remove content, if it breaks these terms or the law, or puts other users at risk. Where reasonable,
          we will tell you why. You can ask us to close your account at any time; see our <Link href="/privacy#your-rights">privacy policy</Link> for how
          we handle your data afterwards.
        </p>
      </LegalSection>

      <LegalSection id="law" n={13} title="Governing law and disputes">
        <p>
          These terms are governed by the laws of India. If you have a complaint, please contact us first so we can try to resolve it. If it is not
          resolved, the courts at <Tbc>city for jurisdiction</Tbc> will have jurisdiction, without affecting your right to approach a consumer
          commission.
        </p>
      </LegalSection>

      <LegalSection id="changes" n={14} title="Changes and contact">
        <p>
          We may update these terms as our services change, for example when online payment goes live. The effective date at the top will change, and
          if a change is significant we will tell you on the site before it applies.
        </p>
        <p>
          Questions about these terms: <Tbc>contact email for legal questions</Tbc>. You can also ask for a call back from our{" "}
          <Link href="/contact">contact page</Link>. For complaints about your personal data, see the{" "}
          <Link href="/privacy#grievance">grievance section of our privacy policy</Link>.
        </p>
      </LegalSection>
      <div className="h-16" />
    </article>
  );
}

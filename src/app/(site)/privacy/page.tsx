import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, Contents, DataTable, DraftNotice, LegalSection, MetaLine, PageHeader, Tbc } from "@/components/legal/kit";
import { INDEXABLE, SITE_NAME } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Privacy Policy | ${SITE_NAME}` },
  description:
    "What personal data Vahan Souq collects when you book an inspection, enquire about a car, request a loan or insurance, or list cars as a dealer, why we use it, who sees it and how to exercise your rights.",
  alternates: { canonical: "/privacy" },
  openGraph: { url: "/privacy" },
  // Draft: keep it out of search results until the legal advisor has reviewed it.
  robots: { index: false, follow: INDEXABLE },
};

const SECTIONS = [
  { id: "who-we-are", title: "Who we are" },
  { id: "what-we-collect", title: "What we collect and why" },
  { id: "on-your-device", title: "Data kept on your device" },
  { id: "who-sees-it", title: "Who sees your data" },
  { id: "consent", title: "Consent and withdrawing it" },
  { id: "retention", title: "How long we keep it" },
  { id: "security", title: "Keeping it safe" },
  { id: "your-rights", title: "Your rights" },
  { id: "children", title: "Children" },
  { id: "grievance", title: "Grievances and contact" },
  { id: "changes", title: "Changes to this policy" },
];

export default function PrivacyPage() {
  return (
    <article>
      <PageHeader
        crumb="Privacy"
        title="Privacy policy"
        lede="This page explains what personal data Vahan Souq collects, why we collect it, who can see it and what you can ask us to do with it. It is written to follow India's Digital Personal Data Protection Act, 2023."
      >
        <DraftNotice />
        <MetaLine>
          Effective from: <Tbc>effective date</Tbc>
        </MetaLine>
      </PageHeader>

      <Contents items={SECTIONS} />

      <LegalSection id="who-we-are" n={1} title="Who we are">
        <p>
          This website is run by <Tbc>legal name of the company or firm that operates Vahan Souq</Tbc>, with its registered office at{" "}
          <Tbc>registered address</Tbc>. In this policy, &quot;Vahan Souq&quot;, &quot;we&quot; and &quot;us&quot; mean that entity.
          For the personal data described here, we decide why and how it is used. Under the Act, that makes us the &quot;Data Fiduciary&quot;.
        </p>
        <p>
          Vahan Souq offers 260-point car inspections (PDI) for new and used cars, an IQ Certified used-car marketplace, and help applying
          for car loans and motor insurance.
        </p>
      </LegalSection>

      <LegalSection id="what-we-collect" n={2} title="What we collect and why">
        <p>We collect only what we need for the service you ask for. Here is what each part of the site collects.</p>
        <DataTable
          caption="Personal data collected by each part of the site, and why"
          head={["When you", "We collect", "Why"]}
          rows={[
            [
              "Ask for a call back",
              "The service you chose, your name, mobile number, pincode and, if you give it, the car's registration number.",
              "To call you back about that service and check whether we cover your area.",
            ],
            [
              "Sign in",
              "Your mobile number, verified with a one-time password (OTP). Dealers and staff may also sign in with an email address and password.",
              "To create your account and keep it secure.",
            ],
            [
              "Book an inspection",
              "Your name and mobile number; the car's make, model, year and registration number; the city, pincode and address where the car will be; the type of place (showroom, dealer, home or other); and the date and time slot.",
              "To schedule the inspection, send an engineer to the right place and keep you updated.",
            ],
            [
              "Have a car inspected",
              "Findings on the car, photos, a walkaround video and diagnostic (OBD-II) readings. These are about the car, but may show its registration number or the place where it was inspected.",
              "To prepare the inspection report for you. For IQ Certified cars, the report is shown on the public listing.",
            ],
            [
              "Enquire about a car",
              "Your name, mobile number, the car you asked about, how you chose to contact the dealer (message, call, WhatsApp or test drive), your message and any preferred test-drive time.",
              "To pass your enquiry to the dealer or owner who listed the car, and to stop duplicate enquiries.",
            ],
            [
              "Ask for a loan",
              "The type of loan, and the documents you upload, which usually include PAN, Aadhaar or another address proof, income proof, bank statements and a photograph; for a used car, its RC and insurance; for a new car, the proforma invoice.",
              "To check your likely eligibility and to send your application to a lender you choose to apply with.",
            ],
            [
              "Ask for insurance",
              "The type of policy (new or renewal), your car's details and the documents the insurer asks for, such as the RC and the current policy.",
              "To get you quotes and send your proposal to the insurer you choose.",
            ],
            [
              "Use your dashboard",
              "Cars you add to “My garage” (make, model, year, registration, and insurance, PUC and service due dates) and searches you save.",
              "To remind you about renewals and services, and to tell you about new cars that match a saved search.",
            ],
            [
              "Register as a dealer",
              "Your name, mobile number, email address and password; the business name, GSTIN, city and address; KYC documents such as the GST certificate, trade licence and ID proof; and the cars you list, with their details and photos.",
              "To verify your business before your cars go live, show your listings, and send you enquiries.",
            ],
            [
              "Sell your own car",
              "Your name, mobile number and pincode through the call-back form, and then the car's details and photos for the listing.",
              "To publish your listing and send you enquiries from buyers.",
            ],
          ]}
        />
        <h3>What we do not collect</h3>
        <Bullets
          items={[
            "The EMI calculator, the loan eligibility checker and the car valuation estimate work inside your browser. What you type into them is not sent to us.",
            <>Online payment is not live yet, and we do not ask for card or bank details. When it is, payments will be handled by <Tbc>payment provider</Tbc> and this policy will be updated.</>,
            "The site does not currently load third-party advertising or analytics scripts.",
          ]}
        />
        <p>
          We count how many times each car listing is viewed, so that dealers can see how their listings perform. These counts do not identify you.
        </p>
      </LegalSection>

      <LegalSection id="on-your-device" n={3} title="Data kept on your device">
        <p>Some features save small pieces of information in your browser&apos;s storage, on your device. They are not sent to us:</p>
        <Bullets
          items={[
            "Your shortlist of saved cars, the cars you picked to compare, and cars you asked for a price-drop alert on.",
            "The cars you viewed recently.",
            "Your choice of light or dark theme.",
            "A draft of an inspection booking while you sign in. It is kept only for that browser tab and is cleared when the booking is done.",
            "For dealers, a draft of a car being added, so it is not lost if the page closes. Photos are not saved in the draft.",
          ]}
        />
        <p>
          When you sign in, we use a secure, HttpOnly cookie to keep you signed in. It is needed for the site to work and is removed when you sign out.
        </p>
        <p>You can clear all of this at any time from your browser&apos;s settings.</p>
        <p className="rounded-[1rem] bg-surface px-4 py-3 text-sm text-muted">
          While the site runs as a demo, the data you enter (call-back requests, bookings, enquiries, sign-ups) is also stored only in your browser, not on our servers.
        </p>
      </LegalSection>

      <LegalSection id="who-sees-it" n={4} title="Who sees your data">
        <p>We do not sell your personal data. We share it only as needed for the service you asked for:</p>
        <Bullets
          items={[
            <><strong>Dealers and owners who listed a car.</strong> When you enquire about a car, the dealer or owner receives your name, the car and your message. In the dealer&apos;s inbox your mobile number is partly hidden until the dealer opens the enquiry to work on it. Our team can also see the enquiry, with your number partly hidden in their list.</>,
            <><strong>Our inspection engineers.</strong> The engineer assigned to your booking sees what is needed to do the job: your name, mobile number, the car and where it is.</>,
            <><strong>Our operations team.</strong> They handle call-back requests, review reports before release and verify dealers.</>,
            <><strong>Lenders and insurers.</strong> Only when you ask for a loan or a policy, and only the lender or insurer you choose to apply with. They use your data under their own privacy policies.</>,
            <><strong>People you share a report with.</strong> A report link can be opened by anyone you send it to.</>,
            <><strong>Service providers</strong> who host the site and send SMS or WhatsApp messages for us, under contract and only for that purpose: <Tbc>hosting, SMS and WhatsApp providers</Tbc>.</>,
            <><strong>Authorities</strong>, when the law requires it.</>,
          ]}
        />
        <p>
          On a public listing, buyers see the car, its photos, the dealer&apos;s business name and the dealer&apos;s contact numbers. For IQ Certified cars,
          the inspection report is shown with the listing, with personal details left out.
        </p>
        <p>
          Your data is stored in <Tbc>country and region where data is hosted</Tbc>.
        </p>
      </LegalSection>

      <LegalSection id="consent" n={5} title="Consent and withdrawing it">
        <p>
          We use your personal data on the basis of your consent, which you give when you submit a form, book a service or create an account, for the
          purpose described next to that form. We may also use data where the law allows it without consent, for example to meet a legal duty.
        </p>
        <p>
          You can withdraw your consent at any time, as easily as you gave it, by writing to us at the contact in{" "}
          <a href="#grievance">section 10</a>. After that we stop using your data for that purpose. Withdrawing consent does not affect what was done
          before, and we may not be able to continue a service that needs the data, such as an inspection in progress or a loan application.
        </p>
        <p>
          <Tbc>whether consent will be managed through a registered Consent Manager</Tbc>
        </p>
      </LegalSection>

      <LegalSection id="retention" n={6} title="How long we keep it">
        <p>
          We keep personal data only as long as we need it for the purpose you gave it for, or as long as the law requires (for example, tax and
          invoice records). When it is no longer needed, or when you withdraw consent, we delete it.
        </p>
        <p>
          Retention periods: <Tbc>retention period for each type of data (call-back requests, enquiries, bookings and reports, loan and insurance documents, dealer KYC documents, closed accounts)</Tbc>
        </p>
      </LegalSection>

      <LegalSection id="security" n={7} title="Keeping it safe">
        <p>
          We take reasonable security steps to protect personal data, including encrypted connections, sign-in with a one-time password, and
          limiting who on our team can see what. Mobile numbers in enquiry lists are partly hidden.
        </p>
        <p>
          If a personal data breach happens, we will inform the Data Protection Board of India and the people affected, as the law requires.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" n={8} title="Your rights">
        <p>You can ask us to:</p>
        <Bullets
          items={[
            "tell you what personal data we hold about you, how we use it and who we have shared it with;",
            "correct data that is wrong, complete data that is incomplete, or update it;",
            "erase your data when it is no longer needed, unless the law requires us to keep it;",
            "withdraw the consent you gave;",
            "deal with a grievance about how we handle your data;",
            "let a person you nominate exercise these rights for you if you die or are unable to.",
          ]}
        />
        <p>
          You can remove cars from &quot;My garage&quot;, delete saved searches and cancel a booking yourself from your dashboard. For anything else, contact us as described in <a href="#grievance">section 10</a>.
          We may need to confirm your identity first, usually with an OTP to your registered mobile number.
        </p>
      </LegalSection>

      <LegalSection id="children" n={9} title="Children">
        <p>
          Our services are meant for adults. We do not knowingly collect personal data from anyone under 18. If you believe a child has given us
          personal data, please contact us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection id="grievance" n={10} title="Grievances and contact">
        <p>
          For questions about this policy, to exercise your rights or to raise a complaint, contact our Grievance Officer:
        </p>
        <ul className="space-y-1 rounded-[1rem] bg-surface px-5 py-4">
          <li>Name: <Tbc>grievance officer name</Tbc></li>
          <li>Email: <Tbc>grievance officer email</Tbc></li>
          <li>Address: <Tbc>postal address for grievances</Tbc></li>
          <li>Response time: <Tbc>committed response time</Tbc></li>
        </ul>
        <p>
          If you are not satisfied with our response, you may complain to the Data Protection Board of India.
        </p>
        <p>
          For anything else, use the call-back form on our <Link href="/contact">contact page</Link>.
        </p>
      </LegalSection>

      <LegalSection id="changes" n={11} title="Changes to this policy">
        <p>
          We will update this page when what we collect or how we use it changes, for example when online payment goes live. The effective date at the
          top will change. If a change is significant, we will tell you on the site or by message before it applies.
        </p>
        <p>
          See also our <Link href="/terms">terms of use</Link>.
        </p>
      </LegalSection>
      <div className="h-16" />
    </article>
  );
}

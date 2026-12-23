/**
 * Copy for the /guides pages: practical how-tos for people buying a used car in India (Tamil Nadu first).
 * Same rule as the rest of the site: no invented statistics, fees, deadlines, author names or reviews.
 * Procedures and fees are set by the transport department and each RTO and they change, so the pages say so and
 * point readers to Parivahan (parivahan.gov.in) or their RTO for the current rules. When a fact was not certain,
 * it was left out or worded generally rather than given a number.
 */
import type { DocGroup, Faq } from "../finance/content";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  /** Numbered title + body rows (rendered with the finance IndexList). */
  | { type: "steps"; items: { title: string; body: string }[] }
  /** Tick-box document columns (rendered with the finance DocChecklist). */
  | { type: "checklist"; groups: DocGroup[]; footnote?: string }
  | { type: "table"; caption: string; head: string[]; rows: string[][] }
  | { type: "note"; text: string };

export interface GuideSection { id: string; label: string; heading: string; blocks: Block[] }
export interface GuideLink { href: string; label: string }

export interface Guide {
  slug: string;
  /** Full page title (h1 and <title>). */
  title: string;
  /** Short name for lists and links. */
  short: string;
  description: string;
  /** ISO date of the last review of the copy. */
  updated: string;
  /** "Answer first": two sentences that answer the question before the detail. */
  answer: string;
  sections: GuideSection[];
  faqs: Faq[];
  /** Transactional next steps on this site. */
  links: GuideLink[];
  /** Two sibling guides, by slug. */
  related: string[];
}

export const GUIDES_UPDATED = "2026-12-22";

const INSPECT: GuideLink = { href: "/book?service=PDI_USED", label: "Book a used-car inspection" };
const SAMPLE_REPORT: GuideLink = { href: "/sample-report", label: "See a sample inspection report" };
const CERTIFIED: GuideLink = { href: "/used-cars?certified=true", label: "Browse engineer-certified used cars" };
const INSURANCE: GuideLink = { href: "/insurance", label: "Get help with car insurance" };
const LOANS: GuideLink = { href: "/loans", label: "Check a used car loan and EMI" };

/** A guide's next steps. Until every service opens, only the ones a reader can take today. */
const nextSteps = (...links: GuideLink[]) => (ALL_SERVICES_LIVE ? links : [INSPECT, SAMPLE_REPORT]);

export const GUIDES: Guide[] = [
  /* ───────────────────────── 1. documents ───────────────────────── */
  {
    slug: "used-car-documents-checklist",
    title: "Documents Required to Buy a Used Car in India: A Checklist",
    short: "Documents checklist",
    description:
      "The documents to collect when you buy a used car in India: RC, insurance, PUC, Forms 29 and 30, loan closure papers and the NOC for out-of-state cars.",
    updated: GUIDES_UPDATED,
    answer:
      "Before you pay, make sure you get the original RC, a valid insurance policy and PUC certificate, Forms 29 and 30 signed by the seller, and copies of the seller's ID and address proof. If the car was bought on a loan you also need the lender's NOC and Form 35, and if it is registered in another state you need a Form 28 NOC from its RTO.",
    sections: [
      {
        id: "checklist",
        label: "Checklist",
        heading: "The documents to collect",
        blocks: [
          {
            type: "checklist",
            groups: [
              {
                title: "About the car",
                items: [
                  "Original RC (registration certificate)",
                  "Valid insurance policy",
                  "Valid PUC (pollution under control) certificate",
                  "Service record or service book, if available",
                  "Original purchase invoice, if available",
                  "All keys, including the spare",
                ],
              },
              {
                title: "For the transfer",
                note: "Signed by the seller; Form 30 by both of you.",
                items: [
                  "Form 29: notice of transfer of ownership",
                  "Form 30: report and application for transfer of ownership",
                  "Copies of the seller's ID and address proof",
                  "A sale agreement or delivery note with the date and time of handover",
                ],
              },
              {
                title: "Only in some cases",
                items: [
                  "Car bought on a loan: lender's NOC and Form 35",
                  "Registered in another state: Form 28 NOC from its RTO",
                  "Seller is a company: authorisation letter for the signatory",
                ],
              },
            ],
            footnote: "Your RTO may ask for more, for example your own ID, address proof and photographs. Check the current list on Parivahan before you apply.",
          },
        ],
      },
      {
        id: "what-each-does",
        label: "Why",
        heading: "What each document proves",
        blocks: [
          {
            type: "table",
            caption: "Used-car documents, who provides them and why they matter",
            head: ["Document", "From", "Why it matters"],
            rows: [
              ["RC", "Seller", "Proves who the registered owner is. The chassis and engine numbers on it must match the car."],
              ["Insurance policy", "Seller", "Third-party cover is compulsory to drive. The policy is later transferred to your name."],
              ["PUC certificate", "Seller", "Required to drive the car legally, and usually asked for during the transfer."],
              ["Forms 29 and 30", "Seller and buyer", "The forms the RTO uses to move the registration to your name."],
              ["Form 35 and lender NOC", "Seller (from the bank)", "Remove the lender's hypothecation entry from the RC. Without it the transfer cannot finish."],
              ["Form 28 NOC", "Seller (from the original RTO)", "Needed to re-register a car from another state in your state."],
              ["Sale agreement / delivery note", "Seller and buyer", "Records the price and the exact time you took the car, which settles who is responsible for anything that happened before."],
            ],
          },
        ],
      },
      {
        id: "verify",
        label: "Verify",
        heading: "Check the papers against the car and the records",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Match the numbers", body: "Compare the chassis and engine numbers on the RC with the numbers stamped on the car. A mismatch is a reason to walk away." },
              { title: "Check the owner's name", body: "The person selling should be the owner named on the RC, or carry a proper authorisation. Ask for their ID and compare." },
              { title: "Look the car up online", body: "Parivahan's vehicle details service and the mParivahan app show the registration details held by the RTO. They should agree with the RC in your hand." },
              { title: "Check for pending challans", body: "Search the registration number on the Parivahan e-challan site. Ask the seller to clear any unpaid fines before the sale." },
              { title: "Look for a loan entry", body: "If the RC or the online record shows hypothecation to a bank, do not pay in full until you have the lender's NOC and Form 35." },
            ],
          },
        ],
      },
      {
        id: "handover",
        label: "Handover",
        heading: "On the day you pay",
        blocks: [
          {
            type: "list",
            items: [
              "Pay through a traceable method (bank transfer, cheque or demand draft) and keep the receipt.",
              "Write the date and time of handover on the delivery note and have both of you sign it.",
              "Keep photocopies of every form before you hand originals to the RTO.",
              "Start the RC transfer and the insurance transfer soon after the sale. Until the RC is in your name, the seller is still the owner on record.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "What if the seller has lost the original RC?", a: "The owner should apply for a duplicate RC at their RTO before selling. Don't complete a purchase on a photocopy of the RC alone." },
      { q: "Is the original purchase invoice compulsory?", a: "Not usually for a used-car transfer, but it is useful proof of the car's history. The documents that matter most for the transfer are the RC, insurance, PUC and Forms 29 and 30." },
      { q: "Do I need the Form 28 NOC for a car registered elsewhere in Tamil Nadu?", a: "Form 28 is the NOC for moving a car to another state. For a car that stays within the same state it is not normally needed, but confirm with your RTO." },
    ],
    links: nextSteps(INSPECT, CERTIFIED, LOANS),
    related: ["rc-transfer-tamil-nadu", "check-car-accident-history"],
  },

  /* ───────────────────────── 2. RC transfer ───────────────────────── */
  {
    slug: "rc-transfer-tamil-nadu",
    title: "RC Transfer in Tamil Nadu: How to Transfer Car Ownership",
    short: "RC transfer in Tamil Nadu",
    description:
      "How to transfer a car's RC to your name in Tamil Nadu: Forms 29 and 30, the Parivahan application, the RTO visit, loan closure and the out-of-state NOC.",
    updated: GUIDES_UPDATED,
    answer:
      "To transfer a car's RC in Tamil Nadu, the seller and buyer sign Forms 29 and 30, then the application is made on Parivahan's Vahan services (Transfer of Ownership), the fee is paid online and the documents are submitted to the RTO. Once the RTO approves it, a new RC is issued in the buyer's name.",
    sections: [
      {
        id: "before",
        label: "Before",
        heading: "Before you apply",
        blocks: [
          {
            type: "list",
            items: [
              "The car's insurance and PUC certificate should be valid.",
              "Any loan entry (hypothecation) should be closed, or closed in the same application, with Form 35 and the lender's NOC.",
              "Pending challans should be cleared; they can block or delay the transfer.",
              "If the car is registered outside Tamil Nadu, the seller needs a Form 28 NOC from that state's RTO first (see below).",
            ],
          },
        ],
      },
      {
        id: "steps",
        label: "Steps",
        heading: "Step by step",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Sign Forms 29 and 30", body: "Form 29 is the notice of transfer of ownership and Form 30 is the report and application for transfer. The seller signs both and the buyer signs Form 30." },
              { title: "Start the application on Parivahan", body: "On parivahan.gov.in, open the Vahan online services, enter the registration number and choose Transfer of Ownership. Fill in the buyer's details as they appear on the buyer's ID." },
              { title: "Pay the fee online", body: "The portal works out the fee for the application and shows it before you pay. Keep the receipt and the application number." },
              { title: "Submit the documents", body: "Upload or hand in the signed forms and supporting documents as the portal and your RTO ask. The RTO may ask to see the car to check the chassis number." },
              { title: "Track and collect the new RC", body: "Follow the application status on Parivahan using the application number. The new RC is issued in the buyer's name once approved." },
              { title: "Transfer the insurance", body: "With the RC in your name, ask the insurer to transfer the policy. See the insurance transfer guide." },
            ],
          },
        ],
      },
      {
        id: "fees",
        label: "Fees",
        heading: "What you may pay for",
        blocks: [
          { type: "p", text: "Fees are set by the state and can change, so we don't list amounts here. The Parivahan portal shows the exact fee for your application before you pay." },
          {
            type: "table",
            caption: "Fees that can apply to an RC transfer",
            head: ["Item", "When it applies"],
            rows: [
              ["Transfer of ownership fee", "Every transfer"],
              ["RC card and postal charges", "When a new RC card is printed and posted"],
              ["Hypothecation termination", "When a loan entry is removed in the same application"],
              ["Road tax in Tamil Nadu", "When a car from another state is re-registered here"],
              ["Late fee or penalty", "When the transfer is applied for after the allowed time"],
            ],
          },
        ],
      },
      {
        id: "loan",
        label: "Loan",
        heading: "If the car still shows a loan",
        blocks: [
          { type: "p", text: "A car bought on a loan has the lender's name on its RC (hypothecation). Before ownership can move to you, the seller has to repay the loan and get the lender's NOC and Form 35, which terminates the hypothecation entry. This can be done before the transfer or as part of the same application on Parivahan." },
          { type: "p", text: "If you are taking a loan to buy the car, your lender's name will be added to the RC in the same way." },
        ],
      },
      {
        id: "other-state",
        label: "Other states",
        heading: "Buying a car registered in another state",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "NOC from the original RTO", body: "The seller applies for a Form 28 NOC from the RTO where the car is registered. It confirms there are no dues or objections against the car." },
              { title: "Re-register in Tamil Nadu", body: "With the NOC, apply to a Tamil Nadu RTO to register the car here. The car gets a Tamil Nadu registration number." },
              { title: "Pay road tax here", body: "Road tax is generally payable in the state where the car is registered. Ask the RTO how it is worked out for your car and whether the seller can claim a refund in the old state." },
            ],
          },
        ],
      },
      {
        id: "notice",
        label: "Note",
        heading: "Rules vary by RTO",
        blocks: [
          { type: "note", text: "Procedures, document lists, time limits and fees differ between states and RTOs and change from time to time. Confirm the current process on parivahan.gov.in or with your RTO before you apply." },
        ],
      },
    ],
    faqs: [
      { q: "Can I do the RC transfer fully online?", a: "You can start the application and pay on Parivahan's Vahan services. Whether you also need to visit the RTO, show the car or submit originals depends on the RTO and the type of transfer." },
      { q: "Who is responsible for the transfer, the buyer or the seller?", a: "Both: the seller signs the forms and reports the sale, and the buyer applies to have the registration moved. Until the RC is in the buyer's name, the seller is still the owner on record, so both of you want it done quickly." },
      { q: "Is there a deadline for the RC transfer?", a: "Yes, the Motor Vehicles Act sets time limits for reporting and applying for the transfer, and late applications can attract a penalty. Apply as soon as the sale is done and check the current limits with your RTO." },
    ],
    links: nextSteps(INSPECT, CERTIFIED, LOANS),
    related: ["used-car-documents-checklist", "car-insurance-transfer"],
  },

  /* ───────────────────────── 3. insurance ───────────────────────── */
  {
    slug: "car-insurance-transfer",
    title: "Car Insurance Transfer After Buying a Used Car",
    short: "Insurance transfer",
    description:
      "How to move a used car's insurance policy to your name: when to apply, the documents insurers ask for, and what happens to the seller's no-claim bonus.",
    updated: GUIDES_UPDATED,
    answer:
      "After buying a used car, ask the insurer to transfer the existing policy to your name, usually once the RC is in your name; the insurer endorses the policy with the new owner's details. The seller's no-claim bonus does not come with the car, so the insurer will recalculate the premium without it.",
    sections: [
      {
        id: "why",
        label: "Why",
        heading: "Why the policy has to move to your name",
        blocks: [
          { type: "p", text: "A policy covers its policyholder. If the car is in your name but the policy is still in the seller's name, an own-damage claim can be refused, and you could have trouble proving cover when you need it." },
          { type: "p", text: "Third-party cover is compulsory to drive in India, so make sure there is never a gap: transfer the policy, or buy a new one, without waiting for it to expire." },
        ],
      },
      {
        id: "steps",
        label: "Steps",
        heading: "How to transfer the policy",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Complete the RC transfer", body: "Most insurers want the RC in your name, or proof that the transfer has been applied for. See the RC transfer guide." },
              { title: "Contact the insurer", body: "Use the insurer named on the policy: branch, website or customer care. Ask for a transfer of the policy to the new owner." },
              { title: "Submit the documents", body: "Send the papers the insurer asks for (see below) and fill in its transfer or endorsement form." },
              { title: "Pay the difference", body: "The insurer removes the seller's no-claim bonus and may charge you the difference in premium, plus any endorsement fee." },
              { title: "Check the endorsement", body: "You receive an endorsed policy showing your name. Check the name, address, registration number and chassis number." },
            ],
          },
        ],
      },
      {
        id: "documents",
        label: "Documents",
        heading: "What insurers usually ask for",
        blocks: [
          {
            type: "checklist",
            groups: [
              { title: "About the car", items: ["RC in your name, or the transfer application", "Copy of the current policy"] },
              { title: "About the sale", items: ["Forms 29 and 30", "Sale agreement or delivery note", "Seller's consent, if the insurer asks"] },
              { title: "About you", items: ["KYC: PAN or Aadhaar", "Your address and contact details"] },
            ],
            footnote: "Each insurer sets its own list and may inspect the car. Ask before you send anything.",
          },
        ],
      },
      {
        id: "ncb",
        label: "NCB",
        heading: "What happens to the no-claim bonus",
        blocks: [
          { type: "p", text: "The no-claim bonus (NCB) is a discount on the own-damage premium for claim-free years. It belongs to the policyholder, not the car." },
          {
            type: "table",
            caption: "Effect of a used-car sale on the no-claim bonus",
            head: ["Who", "What happens"],
            rows: [
              ["Seller", "Keeps the NCB. They can ask the insurer for a letter confirming it and use it on their next car's policy."],
              ["Buyer", "Does not get the seller's NCB. The insurer recalculates the premium for the rest of the term without it."],
              ["Buyer, later on", "Builds your own NCB from claim-free years on your policy."],
            ],
          },
        ],
      },
      {
        id: "new-policy",
        label: "Or",
        heading: "Transfer, or buy a new policy?",
        blocks: [
          { type: "p", text: "If the existing policy is close to expiry, is third-party only when you want comprehensive cover, or lacks add-ons you want, it can be simpler to buy a new policy in your name once the RC is transferred. Compare the cost of transferring against a fresh quote before you decide, and make sure the old and new cover do not leave a gap." },
        ],
      },
    ],
    faqs: [
      { q: "Can I keep driving on the seller's policy?", a: "Don't rely on it. Get the policy transferred to your name, or buy a new one, as soon as the sale is done; an own-damage claim on a policy still in the seller's name can be refused." },
      { q: "Do I get the seller's no-claim bonus?", a: "No. The NCB belongs to the seller, who can use it on their next car. The insurer recalculates your premium without it." },
      { q: "Is there a time limit for transferring the insurance?", a: "The law sets a time limit for the new owner to inform the insurer, and insurers have their own rules too. Apply as soon as possible after the sale and ask your insurer for its current requirement." },
    ],
    links: nextSteps(INSURANCE, INSPECT, CERTIFIED),
    related: ["rc-transfer-tamil-nadu", "used-car-documents-checklist"],
  },

  /* ───────────────────────── 4. test drive ───────────────────────── */
  {
    slug: "test-drive-checklist",
    title: "Used Car Test Drive Checklist: What to Check Before You Buy",
    short: "Test drive checklist",
    description:
      "A used car test drive checklist: what to check on a cold start, on the road and after the drive, plus the warning signs that need a mechanic.",
    updated: GUIDES_UPDATED,
    answer:
      "On a used-car test drive, start the engine from cold, then check the clutch or gearbox, brakes, steering and suspension on a mix of roads, including a stretch at highway speed. Listen for knocks and grinding, watch the warning lights and temperature gauge, and look under the car for leaks when you stop.",
    sections: [
      {
        id: "before",
        label: "Before",
        heading: "Before you drive",
        blocks: [
          {
            type: "list",
            items: [
              "Ask the seller not to start the car before you arrive, so you can see a cold start.",
              "Carry your driving licence and check that the car's insurance is valid.",
              "Plan a route of at least 20 to 30 minutes with traffic, rough patches, speed breakers and a faster road.",
              "Do the drive in daylight and, if you can, take someone who knows cars.",
            ],
          },
        ],
      },
      {
        id: "start",
        label: "Start-up",
        heading: "Starting the engine",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Warning lights", body: "With the ignition on, the dashboard lights should come on and then go out once the engine starts. A light that stays on, or never comes on at all, needs explaining." },
              { title: "Cold start", body: "The engine should start without long cranking and settle to a steady idle." },
              { title: "Exhaust", body: "Some vapour on a cool morning is normal. Blue smoke, thick white smoke that doesn't clear, or heavy black smoke needs a mechanic's opinion." },
              { title: "Air-conditioning", body: "Run the AC on full: it should blow cold within a few minutes without unusual noises." },
              { title: "Electricals", body: "Try the windows, locks, lights, indicators, wipers, horn and the music system." },
            ],
          },
        ],
      },
      {
        id: "road",
        label: "On the road",
        heading: "During the drive",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Clutch and gears", body: "In a manual, the gears should engage smoothly without grinding, and the clutch shouldn't slip or bite very high. In an automatic, shifts should be smooth without jerks or delays." },
              { title: "Pick-up", body: "Acceleration should be steady, without hesitation, misfires or a smell of burning." },
              { title: "Brakes", body: "Brake firmly on a clear road. The car should stop straight, without pulling to one side, vibrating or squealing." },
              { title: "Steering", body: "On a straight road the car should hold its line. The steering should not feel loose, heavy or shake at speed." },
              { title: "Suspension", body: "Over speed breakers and rough patches, listen for knocks and rattles and notice if the car keeps bouncing." },
              { title: "Low-speed turns", body: "Turn the wheel fully each way at walking pace. Clicking or knocking can point to worn drive-shaft joints." },
            ],
          },
        ],
      },
      {
        id: "signs",
        label: "Signs",
        heading: "What you notice and what it can mean",
        blocks: [
          {
            type: "table",
            caption: "Common test-drive symptoms and possible causes",
            head: ["What you notice", "It can point to"],
            rows: [
              ["Car pulls to one side", "Wheel alignment, tyre pressure or a brake problem"],
              ["Vibration through the steering at speed", "Wheel balance, tyres or worn suspension parts"],
              ["Grinding or squealing when braking", "Worn brake pads or discs"],
              ["Engine revs rise but the car doesn't speed up", "A slipping clutch"],
              ["Clunks over bumps", "Worn suspension bushes, links or mounts"],
              ["Temperature gauge climbing", "A cooling-system problem"],
            ],
          },
          { type: "note", text: "These are possible causes, not a diagnosis. Have a mechanic or an inspection engineer confirm anything you notice before you negotiate or buy." },
        ],
      },
      {
        id: "after",
        label: "After",
        heading: "After the drive",
        blocks: [
          {
            type: "list",
            items: [
              "Leave the engine running for a minute and look under the car for fresh drips of oil, coolant or other fluids.",
              "Open the bonnet and listen for unusual ticking or knocking, and smell for burning oil or coolant.",
              "Check the temperature gauge stayed normal throughout.",
              "Note everything you found and ask the seller about each point.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "How long should a used-car test drive be?", a: "Long enough for the engine to warm up fully and to drive on different kinds of road: in practice, at least 20 to 30 minutes rather than a quick lap of the block." },
      { q: "Is a test drive enough to judge a used car?", a: "No. A drive tells you how the car feels, but not about hidden accident repairs, rust, flood damage or the condition of parts you can't see. An inspection on a lift covers those." },
      { q: "Can I take the car to my own mechanic?", a: "Ask the seller. Most genuine sellers allow an independent inspection; a refusal is worth taking into account." },
    ],
    links: nextSteps(INSPECT, CERTIFIED, LOANS),
    related: ["check-car-accident-history", "used-car-documents-checklist"],
  },

  /* ───────────────────────── 5. accident history ───────────────────────── */
  {
    slug: "check-car-accident-history",
    title: "How to Check if a Used Car Has Been in an Accident",
    short: "Check accident history",
    description:
      "How to check a used car's accident history in India: insurance and service records, body and paint signs, and why an inspection is the most reliable check.",
    updated: GUIDES_UPDATED,
    answer:
      "There is no single public record in India that shows a car's full accident history, so check it three ways: the paperwork (insurance claims and service records), the body itself (paint, panel gaps, welds and replaced parts), and a professional inspection. Repairs that were never claimed on insurance only show up on the car, so the physical check matters most.",
    sections: [
      {
        id: "papers",
        label: "Papers",
        heading: "What the paperwork can tell you",
        blocks: [
          {
            type: "steps",
            items: [
              { title: "Ask the seller directly", body: "Ask whether the car has had any accident, insurance claim or major body work, and note the answer. A clear answer you can check later is useful." },
              { title: "Insurance claims", body: "Ask the seller about claims on the policy. A no-claim bonus suggests recent claim-free years, but the NCB belongs to the owner, not the car, so it may have been earned on a different car." },
              { title: "Service records", body: "Authorised service centres keep the car's history. Body-shop visits, panel replacements or airbag work are clear signs of an accident." },
              { title: "Registration details", body: "Check the RC and Parivahan's vehicle details for the number of owners and any loan entry. Frequent changes of owner are worth asking about." },
            ],
          },
        ],
      },
      {
        id: "body",
        label: "Body",
        heading: "Signs on the car",
        blocks: [
          {
            type: "table",
            caption: "Physical signs of accident repair",
            head: ["Where to look", "What suggests a repair"],
            rows: [
              ["Panel gaps", "Uneven gaps between the bonnet, doors, boot and fenders, or doors that don't close cleanly"],
              ["Paint", "A slightly different shade or texture on one panel, overspray on rubber seals, glass or trim"],
              ["Bolts and hinges", "Tool marks or disturbed paint on the bolts that hold the bonnet, fenders and doors"],
              ["Under the bonnet and boot", "Wrinkles, welds, fresh sealant or mismatched paint on the inner panels and chassis rails"],
              ["Glass and lights", "A windscreen or headlamp much newer than the rest of the car, or with a different brand"],
              ["Airbags", "An airbag warning light that stays on, or a steering cover or dashboard that doesn't sit flush"],
              ["Tyres", "Uneven wear across a tyre, which can come from alignment or suspension damage"],
            ],
          },
        ],
      },
      {
        id: "flood",
        label: "Flood",
        heading: "Check for flood damage too",
        blocks: [
          {
            type: "list",
            items: [
              "A musty smell, or a strong air freshener covering one.",
              "Damp carpets, water marks or silt under the seats, in the boot or in the spare-wheel well.",
              "Rust on seat rails, pedals or screws inside the cabin.",
              "Electrical faults that come and go.",
            ],
          },
        ],
      },
      {
        id: "inspection",
        label: "Inspection",
        heading: "Why a professional inspection helps",
        blocks: [
          { type: "p", text: "Good body repairs are hard to spot by eye. An inspection engineer measures paint thickness panel by panel with a gauge, which shows repainted and filled areas, and checks the structure, suspension and electronics on a lift and with a scan tool." },
          { type: "p", text: "A repaired car is not always a bad buy. What matters is whether the structure was damaged, whether the repair was done properly, and whether the price reflects it." },
        ],
      },
    ],
    faqs: [
      { q: "Can I check a car's accident history online in India?", a: "Not completely. Parivahan shows registration details such as owners and loan entries, but not a full accident record. Use the insurance and service records together with a physical inspection." },
      { q: "Does a high no-claim bonus mean the car was never in an accident?", a: "No. It only shows the current owner has had claim-free years, possibly on another car, and repairs paid for in cash never appear as claims." },
      { q: "Should I avoid a car that has been in an accident?", a: "Not necessarily. Minor, well-repaired cosmetic damage is common. Avoid cars with structural damage, flood damage or poor repairs, and pay a price that reflects any history." },
    ],
    links: nextSteps(INSPECT, CERTIFIED, INSURANCE),
    related: ["test-drive-checklist", "used-car-documents-checklist"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export const GUIDE_NOTICE =
  "Fees, forms and procedures vary by state and RTO and can change. Confirm the current rules on the official Parivahan site (parivahan.gov.in) or with your RTO before you act. This guide is general information, not legal advice.";

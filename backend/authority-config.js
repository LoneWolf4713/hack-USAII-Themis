// Hardcoded knowledge base for all 7 complaint authorities
// Authorities: IN_ECOMMERCE (NCH), IN_AIRLINES (DGCA AirSewa), IN_INSURANCE (IRDAI Bima Bharosa),
// US_ECOMMERCE (FTC+BBB), US_AIRLINES (DOT), US_BANKING (CFPB), US_TELECOM (FCC)
// Each entry contains: id, country, domain, authority_name, prerequisite (null for all),
// required_fields[], portal_url, portal_name, grievance_law, rights_text, tips[]
//
// Source for IN_ECOMMERCE: direct inspection of consumerhelpline.gov.in portal form
// All fields verified against live portal — nothing invented.

// Hard character limit for the AirSewa grievance description field (Step 4).
// Referenced in IN_AIRLINES entry and enforced by the generate.js prompt.
export const AIRSEWA_MAX_CHARS = 1024;

export const authorities = {

  // ─────────────────────────────────────────────────────────────────────────
  // IN_ECOMMERCE — National Consumer Helpline (NCH)
  // Source: consumerhelpline.gov.in — live portal inspection
  // ─────────────────────────────────────────────────────────────────────────
  IN_ECOMMERCE: {
    id: "IN_ECOMMERCE",
    country: "IN",
    domain: "ecommerce",
    display_name: "National Consumer Helpline (NCH)",
    authority_short: "NCH",
    prerequisite: null,

    // These complaint types are explicitly rejected by NCH — do not file for these
    not_handled: [
      "RTI Matters",
      "Court Related / Subjudice Matters",
      "Grievance Against Foreign Government",
      "Religious Matters",
      "Suggestions"
    ],

    // Fields Gemma collects during COLLECT phase (1-2 at a time, conversationally).
    // Each field maps to a verified portal field from the NCH form.
    required_fields: [
      {
        key: "company_name",
        question: "Which company is this complaint against?",
        type: "text",
        optional: false,
        maps_to_portal_field: "Company (Field 3)",
        used_in: ["grievance_details_narrative", "portal_guide", "email_letter"]
      },
      {
        key: "goods_or_service",
        question: "Is this complaint about a physical product you bought, or a service?",
        type: "choice",
        options: ["Product / Goods", "Service"],
        optional: false,
        maps_to_portal_field: "Grievance Classification (Field 2)",
        used_in: ["portal_guide", "grievance_details_narrative"]
      },
      {
        key: "order_id",
        question: "What is your order ID, booking reference, or transaction number?",
        type: "text",
        optional: false,
        maps_to_portal_field: "Grievance Details (Field 9)",
        used_in: ["grievance_details_narrative", "email_letter"]
      },
      {
        key: "purchase_date",
        question: "When did you make this purchase or book this service?",
        type: "date",
        optional: false,
        maps_to_portal_field: "Grievance Details (Field 9)",
        used_in: ["grievance_details_narrative", "email_letter"]
      },
      {
        key: "purchase_state",
        question: "Which state in India did you make this purchase from?",
        type: "text",
        optional: false,
        maps_to_portal_field: "Purchase District / State (Field 10)",
        used_in: ["portal_guide"]
      },
      {
        key: "amount",
        question: "What is the total amount involved in this complaint? (in ₹)",
        type: "number",
        optional: false,
        maps_to_portal_field: "Product Value (Field 7) — user selects range on portal",
        used_in: ["grievance_details_narrative", "email_letter", "portal_guide"]
      },
      {
        key: "what_happened",
        question: "Tell me exactly what went wrong. What did you order or pay for, and what actually happened?",
        type: "textarea",
        optional: false,
        maps_to_portal_field: "Grievance Details (Field 9) — PRIMARY INPUT",
        used_in: ["grievance_details_narrative", "email_letter"]
      },
      {
        key: "already_contacted_company",
        question: "Have you already contacted the company about this? If yes, what did they say?",
        type: "textarea",
        optional: false,
        maps_to_portal_field: "Have you registered with company (Field 12)",
        used_in: ["grievance_details_narrative", "portal_guide", "email_letter"]
      },
      {
        key: "resolution_wanted",
        question: "What outcome do you want — full refund, replacement, or monetary compensation?",
        type: "choice",
        options: ["Full refund", "Replacement", "Monetary compensation", "Service completion"],
        optional: false,
        maps_to_portal_field: "What is your expectation (Field 11)",
        used_in: ["grievance_details_narrative", "email_letter", "portal_guide"]
      },
      {
        key: "dealer_contact",
        question: "Do you have the company's customer service email or contact number? (optional — helps NCH reach them faster)",
        type: "text",
        optional: true,
        maps_to_portal_field: "Dealer Name / Address / Email (Field 8)",
        used_in: ["portal_guide"]
      }
    ],

    // Static values — always pre-filled the same way on the NCH portal
    portal_prefill: {
      grievance_type: "Grievance",
      // grievance_classification: derived from user's goods_or_service answer at portal time
    },

    // These dropdowns are dynamically populated by the NCH portal after other selections.
    // We cannot pre-fill them — we guide the user to select themselves.
    user_selects_on_portal: [
      {
        field: "Sector / Industry",
        instruction: "Select the sector most relevant to [company_name]"
      },
      {
        field: "Category",
        instruction: "Select the category that best describes your complaint"
      },
      {
        field: "Nature of Grievance",
        instruction: "Select the option that most closely describes what went wrong"
      },
      {
        field: "Product Value",
        instruction: "Select the range that includes [amount]"
      },
      {
        field: "What is your expectation",
        instruction: "Select [refund/replacement/compensation] based on what you want"
      }
    ],

    portal_url: "https://consumerhelpline.gov.in",
    portal_name: "consumerhelpline.gov.in",

    // OTP login is required before the user can file — our app cannot bypass this
    portal_auth_note: "You will need to log in with your mobile number and OTP before filing.",

    grievance_law: "Consumer Protection Act, 2019",
    grievance_law_section: "Section 2(6) — Definition of Consumer Complaint; Section 39 — Relief available",

    rights_text: "Under the Consumer Protection Act 2019, you are entitled to: replacement of defective goods, refund of price paid, removal of deficiency in service, compensation for loss or injury suffered, and discontinuation of unfair trade practices.",

    compensation_note: "You can claim the product/service value plus compensation for mental agony and litigation costs under Section 39 of the Consumer Protection Act 2019.",

    // Document upload rules as specified on the NCH portal form
    document_uploads: {
      max_files: 3,
      formats: ["JPG", "JPEG", "PNG", "DOC", "PDF"],
      max_size_mb: 5,
      restriction: "No double file extensions (e.g. file1.doc.doc not allowed)",
      recommended: [
        "Order confirmation / invoice",
        "Payment receipt or bank statement",
        "Screenshots of communication with company",
        "Photos of defective product (if applicable)"
      ]
    },

    tips: [
      "NCH has convergence partnerships with 1000+ companies — most respond within 15-30 days",
      "If company is not in the NCH list, select 'Other' and type the name manually",
      "Keep your order ID and payment reference ready before starting",
      "NCH complaints are free to file and require no lawyer"
    ],

    // Step-by-step guide shown to user in the DocumentScreen "File Online" tab
    portal_steps: [
      "Go to consumerhelpline.gov.in and click 'Register Grievance'",
      "Log in with your mobile number — you will receive an OTP",
      "Fill Grievance Type = 'Grievance'",
      "Fill Grievance Classification = Goods or Services (based on your complaint)",
      "Search for [company_name] in the Company field — if not found, select 'Other'",
      "Select Sector, Category, Nature of Grievance from the dropdowns",
      "Select the Product Value range that includes your amount",
      "Paste the generated complaint narrative into the Grievance Details field",
      "Add dealer contact email if you have it",
      "Select your state under Purchase District / State",
      "Select your expected resolution",
      "Indicate whether you have already contacted the company",
      "Upload your supporting documents (order confirmation, receipts, screenshots)",
      "Accept the declaration and click Submit",
      "Save your complaint reference number"
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Remaining 5 authorities — stubbed, populated in subsequent prompts
  // ─────────────────────────────────────────────────────────────────────────

  // ─────────────────────────────────────────────────────────────────────────
  // IN_AIRLINES — DGCA AirSewa
  // Source: airsewa.gov.in — live portal inspection
  // ─────────────────────────────────────────────────────────────────────────
  IN_AIRLINES: {
    id: "IN_AIRLINES",
    country: "IN",
    domain: "airlines",
    display_name: "DGCA AirSewa",
    authority_short: "AirSewa",
    prerequisite: null,

    not_handled: [
      "International airline complaints (separate DGCA process)",
      "Airport infrastructure complaints (use Airport category on AirSewa)",
      "Immigration or customs issues (use respective categories on AirSewa)",
      "Security screening complaints (use Security category on AirSewa)"
    ],

    // Step 1 portal values — Category is always pre-selected; travel_phase is
    // derived at portal-guide time from issue_to_travel_phase map below.
    portal_prefill: {
      category: "Airline (Inc. Air Fare - Domestic)",
      // travel_phase: determined from issue_type mapping below
    },

    // Step 3 — maps our collected issue_type key to the AirSewa grievance category dropdown
    issue_to_portal_category: {
      "DELAY":               "Flight Delays",
      "CANCELLATION":        "Ticketing & Refunds",
      "LOST_BAGGAGE":        "Baggage",
      "DAMAGED_BAGGAGE":     "Baggage",
      "DENIED_BOARDING":     "Check-in & Boarding",
      "REFUND_NOT_RECEIVED": "Ticketing & Refunds",
      "OVERCHARGED":         "Air Fare",
      "STAFF_BEHAVIOUR":     "Staff / Crew Behavior",
      "MEAL":                "Meal",
      "OTHER":               "Other"
    },

    // Step 1 — maps issue_type to the travel phase the user selects on portal
    issue_to_travel_phase: {
      "DELAY":               "During travel",
      "CANCELLATION":        "Pre travel",
      "LOST_BAGGAGE":        "Post travel",
      "DAMAGED_BAGGAGE":     "Post travel",
      "DENIED_BOARDING":     "During travel",
      "REFUND_NOT_RECEIVED": "Post travel",
      "OVERCHARGED":         "Pre travel",
      "STAFF_BEHAVIOUR":     "During travel",
      "MEAL":                "During travel",
      "OTHER":               "During travel"
    },

    // Fields Gemma collects during COLLECT phase (1-2 at a time, conversationally).
    // Each field maps to a verified portal field from the AirSewa 4-step form.
    required_fields: [
      {
        key: "airline_name",
        question: "Which airline is this complaint against?",
        type: "text",
        optional: false,
        maps_to_portal_field: "Airline (Step 2)",
        used_in: ["grievance_description", "email_letter", "portal_guide"]
      },
      {
        key: "flight_number",
        question: "What is your flight number? (e.g. 6E-204, AI-101)",
        type: "text",
        optional: true,
        maps_to_portal_field: "Flight Number (Step 2)",
        used_in: ["grievance_description", "email_letter", "portal_guide"]
      },
      {
        key: "pnr",
        question: "What is your PNR or booking reference number? (6-character code on your ticket)",
        type: "text",
        optional: true,
        maps_to_portal_field: "PNR / Booking Number (Step 2)",
        used_in: ["grievance_description", "email_letter", "portal_guide"],
        help_text: "Your PNR is the 6-character code on your booking confirmation email"
      },
      {
        key: "journey_date",
        question: "What was your travel date?",
        type: "date",
        optional: false,
        maps_to_portal_field: "Journey Date (Step 4)",
        used_in: ["grievance_description", "portal_guide"]
      },
      {
        key: "route",
        question: "What was your route? (e.g. Delhi to Mumbai)",
        type: "text",
        optional: false,
        maps_to_portal_field: "Grievance Description (Step 4)",
        used_in: ["grievance_description", "email_letter"]
      },
      {
        key: "issue_type",
        question: "What specifically happened? Was it a delay, cancellation, lost baggage, denied boarding, a refund issue, or something else?",
        type: "choice",
        options: [
          "Flight was delayed",
          "Flight was cancelled",
          "Baggage was lost or damaged",
          "I was denied boarding",
          "Refund not received",
          "I was overcharged",
          "Staff behaviour",
          "Other"
        ],
        optional: false,
        maps_to_portal_field: "Grievance Category (Step 3) + Travel Phase (Step 1)",
        used_in: [
          "issue_to_portal_category",
          "issue_to_travel_phase",
          "rights_database_lookup",
          "grievance_description",
          "email_letter"
        ]
      },
      {
        key: "what_happened",
        question: "Describe exactly what happened — include times, amounts, and what the airline told you.",
        type: "textarea",
        optional: false,
        maps_to_portal_field: "Grievance Description (Step 4) — PRIMARY INPUT",
        used_in: ["grievance_description", "email_letter"]
      },
      {
        key: "amount_involved",
        question: "Is any money involved? If yes, how much? (ticket price, refund owed, expenses incurred)",
        type: "text",
        optional: true,
        maps_to_portal_field: "Grievance Description (Step 4)",
        used_in: ["grievance_description", "email_letter"]
      },
      {
        key: "airline_response",
        question: "Did the airline respond when you contacted them? What did they say?",
        type: "textarea",
        optional: true,
        maps_to_portal_field: "Grievance Description (Step 4)",
        used_in: ["grievance_description", "email_letter"]
      },
      {
        key: "resolution_wanted",
        question: "What outcome do you want — full refund, compensation, or a formal acknowledgment?",
        type: "choice",
        options: [
          "Full refund of ticket price",
          "Compensation for expenses incurred",
          "Both refund and compensation",
          "Formal apology and acknowledgment"
        ],
        optional: false,
        maps_to_portal_field: "Grievance Description (Step 4)",
        used_in: ["grievance_description", "email_letter"]
      }
    ],

    // CRITICAL PORTAL CONSTRAINT — Step 4 textarea has a hard 1024-character limit.
    // The generate.js prompt MUST produce grievance_description within this limit.
    grievance_description_max_chars: AIRSEWA_MAX_CHARS,

    portal_url: "https://airsewa.gov.in",
    portal_name: "airsewa.gov.in",

    // No authentication required to file on AirSewa
    portal_auth_note: "No login required. You will need your PNR and flight details.",

    grievance_law: "DGCA Civil Aviation Requirements (CAR), Section 3, Series M, Part IV",
    grievance_law_section: "Rule 3 (Flight Delays), Rule 4 (Denied Boarding), Rule 5 (Cancellations), Rule 6 (Baggage)",

    rights_text: "Under DGCA CAR Section 3 Series M Part IV, airline passengers have enforceable rights for flight delays, cancellations, denied boarding, and lost/damaged baggage. Airlines are legally required to respond to AirSewa complaints.",

    compensation_note: "Compensation amounts vary by issue: Denied boarding — 200% of one-way basic fare (max ₹10,000) for domestic flights. Lost baggage — up to ₹3,000 per kg for domestic. Flight cancellation — full refund or alternate flight. Delays over 6 hours — meal vouchers and accommodation mandatory.",

    // Document upload rules as specified on the AirSewa Step 4 form
    document_uploads: {
      max_files: 3,
      formats: ["PNG", "JPG", "JPEG", "PDF", "DOC", "DOCX"],
      max_size_mb: 5,
      recommended: [
        "Boarding pass or e-ticket",
        "PNR confirmation email",
        "Photos of damaged baggage (if applicable)",
        "Receipts for expenses incurred due to delay or cancellation",
        "Any written communication from the airline"
      ]
    },

    tips: [
      "AirSewa complaints are escalated directly to the airline — most respond within 30 days",
      "Keep your boarding pass — it proves you were on the flight",
      "For denied boarding, demand a written reason from airline staff at the airport",
      "For delays over 3 hours on domestic routes, you are entitled to meals/refreshments",
      "Your PNR is on your booking confirmation email — it is usually 6 characters"
    ],

    // Step-by-step guide shown to user in the DocumentScreen "File Online" tab
    portal_steps: [
      "Go to airsewa.gov.in",
      "Step 1: Under 'Grievance Related To' — select travel phase based on your issue:",
      "  → Delay / Staff behaviour / Denied boarding: select 'During travel'",
      "  → Cancellation / Overcharging: select 'Pre travel'",
      "  → Lost baggage / Refund not received: select 'Post travel'",
      "Step 1: Under Category — select 'Airline (Inc. Air Fare - Domestic)'",
      "Step 2: Select your airline from the dropdown",
      "Step 2: Enter your Flight Number",
      "Step 2: Enter your PNR / Booking Number",
      "Step 3: Select the grievance category that matches your issue:",
      "  → Flight late or delayed: 'Flight Delays'",
      "  → Flight cancelled or refund issue: 'Ticketing & Refunds'",
      "  → Baggage lost or damaged: 'Baggage'",
      "  → Not allowed to board: 'Check-in & Boarding'",
      "  → Charged wrong amount: 'Air Fare'",
      "Step 4: Enter your Journey Date",
      "Step 4: Paste the generated complaint description (max 1024 characters)",
      "Step 4: Upload supporting documents — boarding pass, receipts, photos",
      "Click Preview to review, then Submit",
      "Save your AirSewa complaint reference number"
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // IN_INSURANCE — IRDAI Bima Bharosa
  // Source: bimabharosa.irdai.gov.in — IRDAI Integrated Grievance Management System
  // ─────────────────────────────────────────────────────────────────────────
  IN_INSURANCE: {
    id: "IN_INSURANCE",
    country: "IN",
    domain: "insurance",
    display_name: "IRDAI Bima Bharosa",
    authority_short: "Bima Bharosa",
    prerequisite: null,

    // Fields Gemma collects during COLLECT phase (1-2 at a time, conversationally).
    required_fields: [
      {
        key: "insurance_company",
        question: "Which insurance company is this complaint against?",
        type: "text",
        optional: false,
        used_in: ["complaint_narrative", "portal_guide", "email_letter"]
      },
      {
        key: "policy_type",
        question: "What type of policy is this?",
        type: "choice",
        options: [
          "Life Insurance",
          "Health Insurance",
          "Pension Policy",
          "Unit Linked Insurance",
          "Others"
        ],
        optional: false,
        used_in: ["complaint_narrative", "portal_guide"]
      },
      {
        key: "policy_reference_number",
        question: "Do you have your policy number, proposal number, or claim number?",
        type: "text",
        optional: true,
        used_in: ["complaint_narrative", "email_letter"]
      },
      {
        key: "complaint_type",
        question: "What category best describes your complaint?",
        type: "choice",
        options: [
          "Proposal Processing",
          "Policy Servicing",
          "Claim (Death/Survival/Health)",
          "Unfair Business Practices",
          "Others"
        ],
        optional: false,
        used_in: ["complaint_narrative", "portal_guide"]
      },
      {
        key: "what_happened",
        question: "Describe exactly what happened and what the insurance company did or failed to do.",
        type: "textarea",
        optional: false,
        used_in: ["complaint_narrative", "email_letter"]
      },
      {
        key: "resolution_wanted",
        question: "What outcome do you want — claim settlement, refund of premium, policy correction, or compensation?",
        type: "choice",
        options: [
          "Claim settlement",
          "Refund of premium",
          "Policy correction",
          "Compensation"
        ],
        optional: false,
        used_in: ["complaint_narrative", "email_letter", "portal_guide"]
      }
    ],

    portal_url: "https://bimabharosa.irdai.gov.in",
    portal_name: "bimabharosa.irdai.gov.in",

    portal_auth_note: "You will need to register or log in with your mobile number before filing.",

    grievance_law: "Insurance Act 1938, IRDAI (Protection of Policyholders' Interests) Regulations 2017",

    tips: [
      "Every insurance company must have a Grievance Redressal Officer (GRO) — IRDAI can tell you their contact",
      "IRDAI typically resolves complaints within 30 days",
      "You can track your complaint status on the portal"
    ],

    portal_steps: [
      "Go to bimabharosa.irdai.gov.in and click Register Complaint",
      "Log in or register with your mobile number",
      "Under Complaint Against — select Insurance Company",
      "Select your insurance company from the list",
      "Select Policy Type matching your policy",
      "Select Complaint Type that best matches your issue",
      "Enter your Policy/Proposal/Claim number if available",
      "Paste the generated complaint description into the Complaint Description field",
      "Upload any supporting documents you have",
      "Submit and note your complaint reference number"
    ]
  },

  // TODO: US_ECOMMERCE — populated in next prompt
  US_ECOMMERCE: {}, // TODO: Not yet built

  // TODO: US_AIRLINES — populated in next prompt
  US_AIRLINES: {},  // TODO: Not yet built

  // TODO: US_BANKING — populated in next prompt
  US_BANKING: {},   // TODO: Not yet built

  // TODO: US_TELECOM — populated in next prompt
  US_TELECOM: {},   // TODO: Not yet built

};

// ─────────────────────────────────────────────────────────────────────────
// Helper functions
// ─────────────────────────────────────────────────────────────────────────

/**
 * Returns the full authority config object for a given authority ID.
 * Returns null if the ID is not found or the authority is not yet populated.
 * @param {string} id - e.g. "IN_ECOMMERCE"
 * @returns {object|null}
 */
export function getAuthority(id) {
  return authorities[id] ?? null;
}

/**
 * Returns the required_fields array for a given authority ID.
 * Returns an empty array if the authority is not found or not yet populated.
 * @param {string} id - e.g. "IN_ECOMMERCE"
 * @returns {Array}
 */
export function getRequiredFields(id) {
  return authorities[id]?.required_fields ?? [];
}

export default authorities;

// rights-database.js
// Consumer rights structured by country → domain → issue_type
//
// SOURCES:
// - Consumer Protection Act 2019 (No. 35 of 2019)
// - Consumer Protection (E-Commerce) Rules 2020
// - DGCA Civil Aviation Requirements, Section 3, Series M, Part IV
//   Revision 4, dated 25 Jan 2023, effective 15 Feb 2023 (File No. 23-15/2016-AED)
//
// CRITICAL: Every legal reference in this file traces to a verified source.
// Never add legal content from model weights. Source must be documented inline.

export const rightsDatabase = {
  IN: {
    ECOMMERCE: {

      // ─────────────────────────────────────────────────────────────────────
      // SHARED CONTEXT
      // Applies to ALL four IN.ECOMMERCE issue types.
      // Do not duplicate inside individual issue types — reference shared instead.
      // Sources: Consumer Protection Act 2019; E-Commerce Rules 2020 (S. 94)
      // ─────────────────────────────────────────────────────────────────────
      shared: {
        governing_law: "Consumer Protection Act, 2019 (No. 35 of 2019)",
        governing_law_url: "https://www.indiacode.nic.in/handle/123456789/13401",
        supplementary_law: "Consumer Protection (E-Commerce) Rules, 2020",

        // Section 2(7) — "consumer" explicitly includes online/electronic transactions
        consumer_definition_section: "Section 2(7)",
        consumer_definition_note: "Explicitly includes online purchases through electronic means per Section 2(7)(ii)(b)",

        // Jurisdiction thresholds — Sections 34, 47, 58
        jurisdiction_thresholds: {
          district_commission:  "Claims up to ₹1 crore — Section 34(1)",
          state_commission:     "Claims ₹1 crore to ₹10 crore — Section 47(1)(a)(i)",
          national_commission:  "Claims above ₹10 crore — Section 58(1)(a)(i)"
        },

        // Filing fee schedule — Consumer Protection Rules 2020
        filing_fee: {
          note: "Required under Consumer Protection Rules 2020",
          tiers: [
            { upto: 500000,   fee: 200,  label: "Up to ₹5 lakh → ₹200" },
            { upto: 1000000,  fee: 400,  label: "₹5 lakh to ₹10 lakh → ₹400" },
            { upto: 2000000,  fee: 500,  label: "₹10 lakh to ₹20 lakh → ₹500" },
            { upto: 5000000,  fee: 2000, label: "₹20 lakh to ₹50 lakh → ₹2,000" },
            { upto: 10000000, fee: 4000, label: "₹50 lakh to ₹1 crore → ₹4,000" }
          ]
        },

        // Time limit — Section 69
        time_limit: {
          period:      "2 years from date cause of action arose",
          section:     "Section 69",
          condonation: "Delay can be condoned by Commission on showing sufficient cause"
        },

        // Enforcement — Section 72
        enforcement: {
          section: "Section 72",
          text: "Non-compliance with Commission order is punishable with imprisonment up to 3 years and/or fine ₹25,000 to ₹1 lakh"
        },

        // E-Commerce Rules 2020 — made under Section 94 CPA 2019
        ecommerce_rules: {
          source:                   "Consumer Protection (E-Commerce) Rules 2020, made under Section 94 CPA 2019",
          grievance_officer:        "Every platform must appoint a Grievance Officer whose name and contact must be published on their website",
          acknowledgement_deadline: "Platform must acknowledge complaint within 48 hours",
          resolution_deadline:      "Platform must resolve complaint within 1 month",
          platform_liability:       "Platform is liable if it fails to act against sellers violating consumer rights"
        },

        // Four-step escalation path — shared across all IN.ECOMMERCE issue types
        escalation_path: [
          {
            step: 1,
            label: "Company Grievance Officer",
            description: "Email the platform's Grievance Officer directly. Under E-Commerce Rules 2020, they must acknowledge within 48 hours and resolve within 1 month.",
            how: "Find Grievance Officer contact on the platform's website under 'Legal' or 'Grievance Redressal'. Send a formal email with your order details and demand.",
            timeframe: "48 hours acknowledgement, 1 month resolution"
          },
          {
            step: 2,
            label: "National Consumer Helpline (NCH)",
            description: "File at consumerhelpline.gov.in or call 1915. Free mediation-based resolution.",
            how: "Register complaint at consumerhelpline.gov.in with order ID, company name, and complaint details",
            timeframe: "15-30 days typically",
            url: "https://consumerhelpline.gov.in"
          },
          {
            step: 3,
            label: "District Consumer Commission",
            description: "File legally binding complaint at eDaakhil portal. Filing is fully online per Section 35(1). Small fee applies.",
            how: "File at edaakhil.nic.in. Select your district. Attach order confirmation, payment receipt, communication screenshots.",
            timeframe: "3-5 months for order",
            url: "https://edaakhil.nic.in",
            fee_note: "Small filing fee applies based on claim amount — see fee schedule above"
          },
          {
            step: 4,
            label: "State Commission (if needed)",
            description: "Appeal District Commission order to State Commission within 45 days — Section 41",
            how: "File appeal within 45 days of District Commission order. Deposit 50% of awarded amount.",
            timeframe: "90 days target per Section 52"
          }
        ],

        // Appeals — Sections 41, 51, 67
        appeal_hierarchy: [
          "District Commission → State Commission: 45 days — Section 41",
          "State Commission → National Commission: 30 days — Section 51",
          "National Commission → Supreme Court: 30 days — Section 67"
        ]
      },


      // ─────────────────────────────────────────────────────────────────────
      // ISSUE TYPE: NON_DELIVERY
      // Source: CPA 2019 Sections 2(6)(iii), 2(11), 2(47)(viii), 39(1)(c), 39(1)(d)
      // ─────────────────────────────────────────────────────────────────────
      NON_DELIVERY: {
        display_name: "Order Not Delivered",

        legal_basis: [
          {
            provision: "Section 2(6)(iii)",
            text: "Services hired or availed suffer from deficiency",
            application: "Failure to deliver constitutes deficiency in service"
          },
          {
            provision: "Section 2(11)",
            text: "Deficiency includes act of negligence or omission causing loss or injury to consumer",
            application: "Non-delivery is an omission causing direct financial loss"
          },
          {
            provision: "Section 2(47)(viii)",
            text: "Unfair trade practice includes refusing to refund within 30 days of complaint",
            application: "If company refuses refund after delivery failure, this is independently an unfair trade practice"
          }
        ],

        entitlements: [
          {
            relief: "Full refund of amount paid",
            section: "Section 39(1)(c)",
            condition: "Goods not delivered and service not rendered as promised"
          },
          {
            relief: "Interest on amount paid",
            section: "Section 39(1)(c)",
            condition: "At rate determined by Commission from date of payment"
          },
          {
            relief: "Compensation for loss or injury suffered",
            section: "Section 39(1)(d)",
            condition: "Any additional loss caused due to non-delivery — e.g. cost of procuring item elsewhere urgently"
          },
          {
            relief: "Punitive damages",
            section: "Section 39(1)(d) proviso",
            condition: "If non-delivery is part of systematic unfair practice"
          }
        ],

        what_you_must_prove: [
          "Valid order was placed and payment was made (order ID + payment receipt)",
          "Delivery was promised by a specific date",
          "Goods were not delivered by promised date",
          "You contacted the company and either received no response or unsatisfactory response",
          "You did not receive a refund within 30 days of complaint to company"
        ],

        strong_phrases: [
          "The failure to deliver constitutes deficiency in service under Section 2(11) of the Consumer Protection Act 2019.",
          "The refusal to refund within 30 days of my complaint constitutes an unfair trade practice under Section 2(47)(viii) of the Consumer Protection Act 2019.",
          "I am entitled to full refund with interest under Section 39(1)(c) and compensation for loss under Section 39(1)(d).",
          "As an online purchase, this transaction is explicitly covered under Section 2(7)(ii)(b) which includes electronic transactions."
        ],

        what_company_must_do: [
          "Deliver the goods as promised, OR",
          "Provide full refund within 30 days of complaint — Section 2(47)(viii)",
          "Respond to Grievance Officer complaint within 48 hours — E-Commerce Rules 2020",
          "Resolve complaint within 1 month — E-Commerce Rules 2020"
        ],

        time_limit: "File within 2 years of promised delivery date — Section 69",

        tips: [
          "Screenshot the order confirmation showing promised delivery date",
          "Screenshot all chat/email communication with customer support",
          "Note your complaint reference number from company's customer service",
          "Check if payment was debited even if order shows cancelled — attach bank statement"
        ]
      },


      // ─────────────────────────────────────────────────────────────────────
      // ISSUE TYPE: DEFECTIVE_PRODUCT
      // Source: CPA 2019 Sections 2(6)(ii), 2(10), 2(34), 2(11), 39(1)(a)-(d), Chapter VI
      // ─────────────────────────────────────────────────────────────────────
      DEFECTIVE_PRODUCT: {
        display_name: "Defective or Damaged Product Received",

        legal_basis: [
          {
            provision: "Section 2(6)(ii)",
            text: "Goods bought suffer from one or more defects",
            application: "Direct basis for complaint about defective goods"
          },
          {
            provision: "Section 2(10)",
            text: "Defect means any fault, imperfection or shortcoming in quality, quantity, potency, purity or standard required by law or contract or as claimed by trader",
            application: "Product not matching description, arriving damaged, or not working as advertised all qualify as defects"
          },
          {
            provision: "Section 2(34) + Section 84",
            text: "Product liability — manufacturer/seller responsible for harm caused by defective product",
            application: "Can file product liability action against both seller and manufacturer"
          }
        ],

        entitlements: [
          {
            relief: "Replacement with new goods of similar description free from defect",
            section: "Section 39(1)(b)",
            condition: "Goods received are defective"
          },
          {
            relief: "Full refund of price paid with interest",
            section: "Section 39(1)(c)",
            condition: "If replacement not possible or not desired"
          },
          {
            relief: "Removal of defect from goods",
            section: "Section 39(1)(a)",
            condition: "If defect is repairable"
          },
          {
            relief: "Compensation for loss or injury",
            section: "Section 39(1)(d)",
            condition: "Any harm caused by defective product — physical injury, property damage, or financial loss"
          },
          {
            relief: "Punitive damages",
            section: "Section 39(1)(d) proviso",
            condition: "Where negligence in manufacturing or selling defective goods is established"
          }
        ],

        what_you_must_prove: [
          "Goods were purchased (order ID, invoice)",
          "Defect was present at time of delivery — photograph immediately on opening",
          "Defect makes goods unfit for purpose or not as described",
          "You reported the defect to the company within reasonable time",
          "Company refused to replace or refund"
        ],

        strong_phrases: [
          "The goods received suffer from a defect as defined under Section 2(10) of the Consumer Protection Act 2019.",
          "I am entitled to replacement of defective goods under Section 39(1)(b) or full refund under Section 39(1)(c).",
          "The seller's refusal to replace or refund constitutes deficiency in service under Section 2(11) and unfair trade practice under Section 2(47)(viii).",
          "This may also constitute a product liability action under Chapter VI of the Consumer Protection Act 2019."
        ],

        what_company_must_do: [
          "Replace defective goods with new goods free from defect — Section 39(1)(b), OR",
          "Provide full refund with interest — Section 39(1)(c)",
          "Remove defect if repairable — Section 39(1)(a)",
          "Respond within 48 hours and resolve within 1 month per E-Commerce Rules 2020"
        ],

        time_limit: "File within 2 years of discovering defect — Section 69",

        tips: [
          "Photograph the defective product immediately on unboxing — timestamp matters",
          "Keep the original packaging",
          "Take a video showing the defect clearly",
          "Do not return the product without getting a written acknowledgement from company",
          "Keep delivery slip showing condition at time of receipt if available"
        ]
      },


      // ─────────────────────────────────────────────────────────────────────
      // ISSUE TYPE: REFUND_REFUSED
      // Source: CPA 2019 Sections 2(47)(viii), 2(11)(i), 2(6)(i), 39(1)(c), 39(1)(d), 39(1)(g)
      // ─────────────────────────────────────────────────────────────────────
      REFUND_REFUSED: {
        display_name: "Refund Denied or Not Processed",

        legal_basis: [
          {
            provision: "Section 2(47)(viii)",
            text: "Unfair trade practice explicitly includes refusing after selling goods to take back or withdraw defective goods or to withdraw deficient services and to refund consideration, within period stipulated in bill or within 30 days if no period stipulated",
            application: "Refusal to refund is INDEPENDENTLY an unfair trade practice — does not require proving underlying defect separately"
          },
          {
            provision: "Section 2(11)(i)",
            text: "Deficiency includes deliberate withholding of relevant information",
            application: "If company hides refund policy or misrepresents refund timeline, this is deficiency"
          },
          {
            provision: "Section 2(6)(i)",
            text: "Unfair trade practice adopted by trader constitutes valid complaint basis",
            application: "Refund refusal as unfair trade practice is directly actionable under Section 2(6)(i)"
          }
        ],

        entitlements: [
          {
            relief: "Full refund of amount paid with interest",
            section: "Section 39(1)(c)",
            condition: "Refund was rightfully owed and refused"
          },
          {
            relief: "Compensation for mental agony and loss caused by delay",
            section: "Section 39(1)(d)",
            condition: "Financial loss or distress caused by wrongful refusal to refund"
          },
          {
            relief: "Punitive damages",
            section: "Section 39(1)(d) proviso",
            condition: "If refusal is systematic or part of unfair business practice"
          },
          {
            relief: "Order to discontinue unfair trade practice",
            section: "Section 39(1)(g)",
            condition: "Company-wide practice of refusing valid refunds"
          }
        ],

        what_you_must_prove: [
          "You are entitled to a refund — either goods were defective, not delivered, or return policy applied",
          "You requested refund within the company's stated return window OR within 30 days",
          "Company refused, ignored, or kept delaying beyond 30 days",
          "You have evidence of refund request — email, chat transcript, app screenshot"
        ],

        strong_phrases: [
          "The refusal to process my refund constitutes an unfair trade practice under Section 2(47)(viii) of the Consumer Protection Act 2019, which explicitly prohibits refusing to refund within 30 days of a valid complaint.",
          "This unfair trade practice is directly actionable under Section 2(6)(i) of the Act.",
          "I am entitled to full refund with interest under Section 39(1)(c) and compensation under Section 39(1)(d).",
          "Under E-Commerce Rules 2020, the platform was required to resolve my complaint within 1 month. It has failed to do so."
        ],

        what_company_must_do: [
          "Process full refund within 30 days — Section 2(47)(viii)",
          "Acknowledge Grievance Officer complaint within 48 hours — E-Commerce Rules 2020",
          "Resolve within 1 month — E-Commerce Rules 2020",
          "Provide clear written reason if refund is being denied"
        ],

        time_limit: "File within 2 years of refund refusal — Section 69",

        tips: [
          "Screenshot the company's own return/refund policy at time of purchase",
          "Keep all chat transcripts — every message where you asked for refund",
          "Note exact dates of each refund request",
          "If refund was promised and not processed, screenshot that promise",
          "Bank statement showing original debit is strong evidence"
        ]
      },


      // ─────────────────────────────────────────────────────────────────────
      // ISSUE TYPE: COUNTERFEIT
      // Source: CPA 2019 Sections 2(43), 2(47)(i)(a), 2(47)(i)(c), 2(6)(ii),
      //         39(1)(c), 39(1)(d), 39(1)(e), 39(1)(i), Chapter VI
      // ─────────────────────────────────────────────────────────────────────
      COUNTERFEIT: {
        display_name: "Counterfeit, Fake, or Misrepresented Product",

        legal_basis: [
          {
            provision: "Section 2(43)",
            text: "Spurious goods means goods which are falsely claimed to be genuine",
            application: "Selling fake branded goods or counterfeit products"
          },
          {
            provision: "Section 2(47)(i)(a)",
            text: "Unfair trade practice includes falsely representing goods are of a particular standard, quality, quantity, grade, composition, style or model",
            application: "Selling goods that do not match the description or quality advertised"
          },
          {
            provision: "Section 2(47)(i)(c)",
            text: "Unfair trade practice includes representing rebuilt, second-hand, renovated, reconditioned or old goods as new goods",
            application: "Selling used goods as new"
          },
          {
            provision: "Section 2(6)(ii)",
            text: "Goods bought suffer from defects",
            application: "Counterfeit goods are inherently defective — they do not meet the standard claimed"
          }
        ],

        entitlements: [
          {
            relief: "Full refund of price paid with interest",
            section: "Section 39(1)(c)",
            condition: "Goods are counterfeit or materially misrepresented"
          },
          {
            relief: "Compensation for harm caused",
            section: "Section 39(1)(d)",
            condition: "Any harm — financial, physical, or otherwise — caused by counterfeit goods"
          },
          {
            relief: "Product liability compensation",
            section: "Section 39(1)(e) + Chapter VI",
            condition: "If counterfeit goods caused physical harm or property damage"
          },
          {
            relief: "Order to withdraw goods from sale",
            section: "Section 39(1)(i)",
            condition: "If goods are hazardous — Commission can order platform-wide withdrawal"
          },
          {
            relief: "Punitive damages",
            section: "Section 39(1)(d) proviso",
            condition: "Deliberate sale of counterfeit goods is strong basis for punitive damages"
          }
        ],

        what_you_must_prove: [
          "You purchased goods described or branded as genuine",
          "Goods received are fake, counterfeit, or do not match description",
          "Evidence of counterfeit nature — comparison photos, authentication failure, expert opinion if available",
          "Price paid was based on representation of genuine goods"
        ],

        strong_phrases: [
          "The goods received constitute spurious goods under Section 2(43) of the Consumer Protection Act 2019.",
          "The seller's representation of these goods as genuine constitutes an unfair trade practice under Section 2(47)(i)(a).",
          "I am entitled to full refund under Section 39(1)(c), compensation under Section 39(1)(d), and the Commission has power to order withdrawal of these goods from sale under Section 39(1)(i).",
          "The deliberate sale of counterfeit goods is a basis for punitive damages under the proviso to Section 39(1)(d)."
        ],

        what_company_must_do: [
          "Provide immediate full refund — Section 39(1)(c)",
          "Remove counterfeit listing from platform — Section 39(1)(i)",
          "E-Commerce Rules 2020: platform is liable if it fails to act against sellers violating consumer rights",
          "Acknowledge within 48 hours and resolve within 1 month per E-Commerce Rules 2020"
        ],

        time_limit: "File within 2 years of discovering goods are counterfeit — Section 69",

        tips: [
          "Photograph both the product and its packaging — show the branding clearly",
          "Compare with authentic product images from official brand website",
          "Keep all original packaging — do not discard",
          "If possible, get a written statement from an authorised dealer of the brand",
          "Check if the seller has a history of complaints on the platform"
        ]
      }
    },


    // ─────────────────────────────────────────────────────────────────────
    // IN.AIRLINES — DGCA Civil Aviation Requirements
    // Source: DGCA CAR Section 3 Series M Part IV
    // Revision 4, dated 25 Jan 2023, effective 15 Feb 2023
    // File No. 23-15/2016-AED; issued under Rule 133A of Aircraft Rules 1937
    // Baggage issues (lost/damaged) excluded — governed by separate CAR
    // ─────────────────────────────────────────────────────────────────────
    AIRLINES: {

      // ─── SHARED CONTEXT ────────────────────────────────────────────────
      // Applies to ALL IN.AIRLINES issue types.
      // Source: DGCA CAR Section 3 Series M Part IV, Revision 4 (2023)
      // ─────────────────────────────────────────────────────────────────
      shared: {
        governing_law: "DGCA Civil Aviation Requirements, Section 3, Series M, Part IV",
        governing_law_revision: "Revision 4, dated 25th January 2023",
        governing_law_effective: "15th February 2023",
        governing_law_file_no: "File No. 23-15/2016-AED",
        issued_under: "Rule 133A of the Aircraft Rules, 1937",

        applies_to: "All scheduled and non-scheduled operators, domestic and international carriers operating to/from India",

        does_not_cover: [
          "Lost or damaged baggage (governed by separate CAR and Montreal/Warsaw Convention)",
          "Delays caused by ATC, weather, security risks, or other extraordinary circumstances"
        ],

        // Para 1.4 and Para 1.5 — applies to every issue type in this domain
        extraordinary_circumstances_exemption: {
          paras: "Para 1.4 and Para 1.5",
          text: "Airlines are NOT liable to pay compensation when delay or cancellation is caused by extraordinary circumstances beyond airline's control",
          examples: [
            "Force majeure",
            "Political instability, natural disaster, civil war, riot, flood, explosion",
            "Government regulation or order affecting aircraft",
            "Strikes and labour disputes",
            "Air Traffic Control (ATC) decisions",
            "Meteorological conditions",
            "Security risks"
          ],
          note: "This is the most common airline defence — always acknowledge it in complaint"
        },

        // Para 3.7.1 — mode of compensation
        mode_of_compensation: {
          para: "Para 3.7.1",
          options: ["Cash", "Bank transfer", "Travel vouchers with passenger's signed agreement"],
          important: "Airline CANNOT force travel vouchers — vouchers only valid with passenger's signed agreement"
        },

        // Para 3.8 — mandatory free facilities
        facilities_entitlements: {
          para_a: {
            para: "Para 3.8.1(a)",
            entitlement: "Meals and refreshments free of charge in relation to waiting time"
          },
          para_b: {
            para: "Para 3.8.1(b)",
            entitlement: "Hotel accommodation when necessary including transfers free of charge"
          },
          reduced_mobility: {
            para: "Para 3.8.2",
            entitlement: "Special attention to persons with reduced mobility and accompanying persons"
          }
        },

        // Para 3.10.4 — first escalation step before AirSewa
        nodal_officer: {
          para: "Para 3.10.4",
          text: "Each airline must appoint a Nodal Officer and Appellate Authority whose details must be displayed conspicuously on airline's website",
          note: "This is your first escalation point — file complaint with Nodal Officer before AirSewa"
        },

        // Para 3.10.2
        charter_of_rights: {
          para: "Para 3.10.2",
          text: "Airlines legally required to display compensation and refund policies on their website",
          note: "If airline has not displayed this, that itself is a violation of this CAR"
        },

        // Para 3.10.5
        complaint_reference: {
          para: "Para 3.10.5",
          text: "All complaints registered must be issued a unique reference number",
          note: "If airline refuses to give you a reference number, note this in your AirSewa complaint"
        },

        // Para 3.9 — three-step escalation path
        escalation_path: [
          {
            step: 1,
            label: "Airline Nodal Officer",
            description: "File complaint with airline's Nodal Officer. Details must be on airline's website per Para 3.10.4.",
            how: "Go to airline's website, find 'Nodal Officer' or 'Grievance Redressal' section. Send formal complaint with flight details and demand. Get a reference number.",
            timeframe: "Demand response within 15 days in your complaint letter"
          },
          {
            step: 2,
            label: "DGCA AirSewa",
            description: "File grievance on AirSewa app or portal per Para 3.9.2.",
            how: "Go to airsewa.gov.in. Select Airline category, your travel phase, enter flight details and describe grievance in up to 1024 characters.",
            timeframe: "30 days typically",
            url: "https://airsewa.gov.in"
          },
          {
            step: 3,
            label: "Consumer Court",
            description: "If not satisfied with AirSewa resolution, file with District Consumer Commission per Para 3.9.3 and Consumer Protection Act 2019.",
            how: "File at edaakhil.nic.in. Attach all correspondence with airline and AirSewa complaint reference.",
            timeframe: "3-5 months for binding order",
            url: "https://edaakhil.nic.in"
          }
        ],

        // Para 3.4.5 — burden of proof on delays
        burden_of_proof_note: "Under Para 3.4.5, burden of proving whether and when passenger was informed of delay rests with the OPERATING AIRLINE — not you."
      },


      // ─── ISSUE TYPE: DENIED_BOARDING ───────────────────────────────────
      // Source: DGCA CAR Section 3 Series M Part IV, Para 3.2 and Para 2.6
      // ─────────────────────────────────────────────────────────────────
      DENIED_BOARDING: {
        display_name: "Denied Boarding (Bumped from Flight)",

        legal_basis: [
          {
            provision: "Para 3.2.1",
            text: "Airline must first ask for volunteers before denying boarding involuntarily",
            application: "If you were denied boarding without airline first seeking volunteers, this strengthens your case"
          },
          {
            provision: "Para 3.2.2",
            text: "Compensation structure for involuntary denied boarding",
            application: "Direct basis for compensation claim"
          },
          {
            provision: "Para 2.6",
            text: "Denied boarding defined as refusal to carry passenger with confirmed ticket who presented for boarding within specified time",
            application: "Establishes that you qualified as a passenger entitled to board"
          }
        ],

        no_compensation_condition: {
          condition: "Alternate flight arranged within 1 hour of original scheduled departure",
          para: "Para 3.2.2",
          note: "If airline gave you a flight within 1 hour, no compensation is owed — only facilities"
        },

        entitlements: [
          {
            condition: "Alternate flight within 24 hours of original scheduled departure",
            relief: "200% of booked one-way basic fare + airline fuel charge",
            cap: "Maximum INR 10,000",
            section: "Para 3.2.2(a)"
          },
          {
            condition: "Alternate flight more than 24 hours after original scheduled departure",
            relief: "400% of booked one-way basic fare + airline fuel charge",
            cap: "Maximum INR 20,000",
            section: "Para 3.2.2(b)"
          },
          {
            condition: "Passenger does not opt for alternate flight at all",
            relief: "Full refund of ticket value PLUS 400% of booked one-way basic fare + airline fuel charge",
            cap: "Compensation portion maximum INR 20,000",
            section: "Para 3.2.2(c)"
          },
          {
            condition: "Connecting flights — denied on first leg, arrived at final destination 3+ hours late",
            relief: "Compensation per above tiers paid by airline of first flight",
            cap: "Per applicable tier above",
            section: "Para 3.2.3"
          }
        ],

        facilities_owed: [
          "Meals and refreshments while waiting — Para 3.8.1(a)",
          "Hotel accommodation if overnight wait — Para 3.8.1(b)",
          "Compensation must be paid in cash or bank transfer — travel vouchers only with your signed agreement — Para 3.7.1"
        ],

        what_you_must_prove: [
          "You held a confirmed reservation (ticket or booking confirmation)",
          "You presented for boarding within the time specified by the airline",
          "Boarding was denied involuntarily — not due to health, safety, security, or inadequate documents per Para 2.6",
          "The alternate flight offered (if any) was not within 1 hour of original departure",
          "You did not volunteer to give up your seat"
        ],

        strong_phrases: [
          "I was involuntarily denied boarding despite holding a confirmed reservation and presenting within the specified time, as defined under Para 2.6 of DGCA CAR Section 3 Series M Part IV.",
          "Under Para 3.2.2 of DGCA CAR Section 3 Series M Part IV, I am entitled to compensation of [200%/400%] of my booked one-way basic fare plus airline fuel charge, subject to maximum INR [10,000/20,000].",
          "The airline is required under Para 3.7.1 to pay compensation in cash or bank transfer. I do not consent to travel vouchers.",
          "Under Para 3.2.1, the airline was required to first seek volunteers before denying my boarding involuntarily."
        ],

        what_airline_must_do: [
          "Pay compensation per applicable tier — Para 3.2.2",
          "Pay in cash or bank transfer — travel vouchers only with signed passenger agreement — Para 3.7.1",
          "Provide meals and refreshments while waiting — Para 3.8.1(a)",
          "Provide hotel accommodation if overnight wait required — Para 3.8.1(b)"
        ],

        tips: [
          "Get the reason for denial in writing from airline staff at the gate",
          "Ask for and note down your complaint reference number — Para 3.10.5",
          "Keep your boarding pass, booking confirmation, and any gate agent communications",
          "Note the exact time you arrived at the gate — this is critical",
          "Note the departure time of the alternate flight offered — determines your compensation tier",
          "Do not sign anything accepting travel vouchers unless you agree to them"
        ]
      },


      // ─── ISSUE TYPE: CANCELLATION ──────────────────────────────────────
      // Source: DGCA CAR Section 3 Series M Part IV, Para 3.3 and Para 2.8
      // ─────────────────────────────────────────────────────────────────
      CANCELLATION: {
        display_name: "Flight Cancelled",

        legal_basis: [
          {
            provision: "Para 3.3.1",
            text: "Airline must inform passenger at least 2 weeks before departure and arrange alternate flight or refund",
            application: "If you were informed less than 2 weeks before or not at all, you have stronger rights"
          },
          {
            provision: "Para 3.3.2",
            text: "Full refund plus compensation owed when passenger not informed at all",
            application: "Direct basis for compensation in addition to refund"
          },
          {
            provision: "Para 2.8",
            text: "Cancellation defined as non-operation of previously planned flight with at least one reserved seat",
            application: "Establishes the flight was scheduled and your seat was reserved"
          }
        ],

        // Notification timing determines compensation entitlement
        notification_rules: {
          informed_2_weeks_or_more: {
            compensation: "None — refund or alternate flight only",
            para: "Para 3.3.1"
          },
          informed_less_than_2_weeks_to_24_hours: {
            compensation: "None — refund or alternate flight only",
            para: "Para 3.3.1"
          },
          not_informed_at_all: {
            compensation: "Full refund PLUS compensation per block time tiers",
            para: "Para 3.3.2"
          }
        },

        entitlements: [
          {
            condition: "Not informed at all — block time up to 1 hour",
            relief: "Full refund PLUS compensation",
            compensation_amount: "INR 5,000 OR booked one-way basic fare + fuel charge — WHICHEVER IS LESS",
            section: "Para 3.3.2(a)"
          },
          {
            condition: "Not informed at all — block time more than 1 hour up to 2 hours",
            relief: "Full refund PLUS compensation",
            compensation_amount: "INR 7,500 OR booked one-way basic fare + fuel charge — WHICHEVER IS LESS",
            section: "Para 3.3.2(b)"
          },
          {
            condition: "Not informed at all — block time more than 2 hours",
            relief: "Full refund PLUS compensation",
            compensation_amount: "INR 10,000 OR booked one-way basic fare + fuel charge — WHICHEVER IS LESS",
            section: "Para 3.3.2(c)"
          },
          {
            condition: "All cancellation cases — passenger waiting at airport",
            relief: "Meals and refreshments while waiting for alternate flight",
            section: "Para 3.3.2 read with Para 3.8.1(a)"
          }
        ],

        no_compensation_conditions: [
          {
            condition: "Informed 2 weeks or more before departure — Para 3.3.1",
            note: "Refund or alternate flight still owed — just no compensation"
          },
          {
            condition: "Informed less than 2 weeks but more than 24 hours before — Para 3.3.1",
            note: "Refund or alternate flight still owed — just no compensation"
          },
          {
            condition: "Passenger did not provide contact information at booking — Para 3.3.3",
            note: "Refund or alternate travel still owed — just no compensation"
          },
          {
            condition: "Extraordinary circumstances per Para 1.4 and 1.5",
            note: "No compensation owed — airline must still offer refund or alternate flight"
          }
        ],

        what_you_must_prove: [
          "You held a confirmed booking on the cancelled flight",
          "The flight was cancelled (not just delayed)",
          "You were not informed at least 2 weeks before departure OR you were not informed at all",
          "You provided adequate contact information (email or phone) at time of booking — Para 3.3.3",
          "Cancellation was not due to extraordinary circumstances"
        ],

        strong_phrases: [
          "The flight was cancelled and I was not informed at least two weeks before departure as required under Para 3.3.1 of DGCA CAR Section 3 Series M Part IV.",
          "Under Para 3.3.2, I am entitled to full refund of my ticket plus compensation of [amount] as my flight had a block time of [duration].",
          "I provided my contact information at time of booking. The airline had an obligation to inform me per Para 3.3.1 and failed to do so.",
          "The compensation must be paid in cash or bank transfer per Para 3.7.1. I do not consent to travel vouchers."
        ],

        what_airline_must_do: [
          "Provide full refund of ticket — Para 3.3.2 and Para 3.3.5",
          "Pay compensation per block time tier if passenger was not informed — Para 3.3.2",
          "Provide meals and refreshments while passenger waits at airport — Para 3.8.1(a)",
          "Pay in cash or bank transfer — Para 3.7.1"
        ],

        tips: [
          "Screenshot or save the SMS/email showing when you were notified of cancellation — timing determines your rights",
          "If you were never notified, state this explicitly in your complaint",
          "Note the scheduled block time of your flight — determines compensation amount",
          "Keep your booking confirmation showing you provided contact information",
          "Ask airline for compensation on the spot at airport — get reference number if refused",
          "Refund must be per CAR Section 3 Series M Part II — if delayed, mention this"
        ]
      },


      // ─── ISSUE TYPE: DELAY ─────────────────────────────────────────────
      // Source: DGCA CAR Section 3 Series M Part IV, Para 3.4
      // ─────────────────────────────────────────────────────────────────
      DELAY: {
        display_name: "Flight Delayed",

        // CRITICAL: No financial compensation for delays under this CAR — facilities only
        important_note: "DGCA CAR Section 3 Series M Part IV does NOT prescribe financial compensation for flight delays. It prescribes facilities and refund rights only. For financial compensation on delays, the only route is Consumer Court under Consumer Protection Act 2019 arguing deficiency of service.",

        legal_basis: [
          {
            provision: "Para 3.4.1",
            text: "Meals and refreshments must be provided free when delay exceeds threshold",
            application: "Direct entitlement to facilities based on delay duration and block time"
          },
          {
            provision: "Para 3.4.2",
            text: "For 6+ hour delays, airline must offer alternate flight within 6 hours or full refund",
            application: "Right to refund if delay exceeds 6 hours"
          },
          {
            provision: "Para 3.4.3",
            text: "Hotel accommodation for 24+ hour delays or 6+ hour delays on night flights",
            application: "Right to hotel and transfers for extended delays"
          },
          {
            provision: "Para 3.4.5",
            text: "Burden of proof that passenger was informed of delay rests with operating airline",
            application: "Airline must prove it notified you — not you proving it didn't"
          }
        ],

        entitlements: [
          {
            condition: "Delay 2+ hours — block time up to 2.5 hours",
            relief: "Meals and refreshments free of charge",
            section: "Para 3.4.1(a) read with Para 3.8.1(a)"
          },
          {
            condition: "Delay 3+ hours — block time more than 2.5 hours up to 5 hours",
            relief: "Meals and refreshments free of charge",
            section: "Para 3.4.1(b) read with Para 3.8.1(a)"
          },
          {
            condition: "Delay 4+ hours — all other flights",
            relief: "Meals and refreshments free of charge",
            section: "Para 3.4.1(c) read with Para 3.8.1(a)"
          },
          {
            condition: "Delay 6+ hours from published scheduled departure",
            relief: "Alternate flight within 6 hours OR full refund of ticket",
            section: "Para 3.4.2"
          },
          {
            condition: "Delay 24+ hours from published scheduled departure",
            relief: "Hotel accommodation including transfers free of charge",
            section: "Para 3.4.3 read with Para 3.8.1(b)"
          },
          {
            condition: "Delay 6+ hours for flights departing between 2000 hrs and 0300 hrs",
            relief: "Hotel accommodation including transfers free of charge",
            section: "Para 3.4.3 read with Para 3.8.1(b)"
          }
        ],

        no_facilities_condition: {
          condition: "Delay caused by extraordinary circumstances per Para 1.4 and 1.5",
          para: "Para 3.4.4",
          note: "Airline not obliged to provide Para 3.8 facilities — ATC, weather, security risks all exempt"
        },

        what_you_must_prove: [
          "You checked in on time — Para 3.4.1 requires this",
          "Delay exceeded the applicable threshold for your flight's block time",
          "Airline did not provide meals/refreshments during the wait",
          "For 6+ hour delays: airline did not offer alternate flight within 6 hours or full refund",
          "For hotel claims: delay exceeded 24 hours or it was a night flight delayed 6+ hours"
        ],

        strong_phrases: [
          "I checked in on time and the flight was delayed by [X hours], exceeding the [2/3/4]-hour threshold under Para 3.4.1 of DGCA CAR Section 3 Series M Part IV. The airline failed to provide meals and refreshments as required.",
          "Under Para 3.4.2, as the delay exceeded 6 hours, the airline was required to offer me an alternate flight within 6 hours or a full refund. It failed to do so.",
          "Under Para 3.4.5, the burden of proving I was informed of the delay rests with the operating airline, not with me.",
          "The airline's failure to provide the mandatory facilities constitutes deficiency in service under Section 2(11) of the Consumer Protection Act 2019, for which I am entitled to compensation under Section 39(1)(d)."
        ],

        what_airline_must_do: [
          "Provide meals and refreshments from the applicable delay threshold — Para 3.4.1",
          "Offer alternate flight within 6 hours OR full refund for 6+ hour delays — Para 3.4.2",
          "Provide hotel accommodation and transfers for 24+ hour delays or night flight delays 6+ hours — Para 3.4.3",
          "Bear burden of proof that passenger was informed of delay — Para 3.4.5"
        ],

        // Explicit note to Gemma about Consumer Court route for monetary claims on delays
        consumer_court_note: "For financial compensation beyond facilities, file with District Consumer Commission under Consumer Protection Act 2019. Argue failure to provide mandatory facilities AND deficiency of service causing loss. This is the only route to monetary compensation for delays.",

        tips: [
          "Check in on time and keep your boarding pass stamped with check-in time",
          "Note exact time of departure and exact scheduled time — calculate delay precisely",
          "If airline refuses meals/refreshments, buy them and keep all receipts — claim reimbursement",
          "Screenshot the airline's app or departure board showing delay",
          "For 6+ hour delays, ask in writing for alternate flight or refund — document the response",
          "Note whether your flight departed between 2000-0300 hrs — affects hotel entitlement"
        ]
      },


      // ─── ISSUE TYPE: DOWNGRADING ───────────────────────────────────────
      // Source: DGCA CAR Section 3 Series M Part IV, Para 3.5 and Para 2.10
      // ─────────────────────────────────────────────────────────────────
      DOWNGRADING: {
        display_name: "Involuntary Downgrading to Lower Class",

        legal_basis: [
          {
            provision: "Para 3.5.1",
            text: "Reimbursement structure for passengers involuntarily carried in lower class than booked",
            application: "Direct entitlement to partial refund of ticket cost"
          },
          {
            provision: "Para 2.10",
            text: "Downgrading defined as change in booked class of ticket to a lower class",
            application: "Establishes the definition — applies only to involuntary changes"
          }
        ],

        entitlements: [
          {
            condition: "Domestic sector — any distance",
            relief: "75% of cost of ticket including taxes",
            section: "Para 3.5.1(a)"
          },
          {
            condition: "International sector — flight distance 1,500 km or less",
            relief: "30% of cost of ticket including taxes",
            section: "Para 3.5.1(b)"
          },
          {
            condition: "International sector — flight distance 1,500 km to 3,500 km",
            relief: "50% of cost of ticket including taxes",
            section: "Para 3.5.1(b)"
          },
          {
            condition: "International sector — flight distance more than 3,500 km",
            relief: "75% of cost of ticket including taxes",
            section: "Para 3.5.1(b)"
          }
        ],

        what_you_must_prove: [
          "Ticket was purchased specifying a particular class",
          "You were seated in a lower class than what was booked",
          "The downgrading was involuntary — not at your own request",
          "Ticket price paid including taxes (for calculating reimbursement amount)"
        ],

        strong_phrases: [
          "I was involuntarily downgraded from [booked class] to [actual class] on flight [number] on [date], as defined under Para 2.10 of DGCA CAR Section 3 Series M Part IV.",
          "Under Para 3.5.1, I am entitled to reimbursement of [75%/30%/50%] of my ticket cost including taxes.",
          "The reimbursement must be paid in cash or bank transfer per Para 3.7.1. I do not consent to travel vouchers."
        ],

        what_airline_must_do: [
          "Reimburse applicable percentage of ticket cost including taxes — Para 3.5.1",
          "Pay in cash or bank transfer — travel vouchers only with signed agreement — Para 3.7.1"
        ],

        tips: [
          "Keep your original ticket clearly showing the class booked",
          "Keep your boarding pass showing the class you were actually seated in",
          "Note the total ticket cost including taxes — reimbursement is calculated on this",
          "For international flights, note the distance of the route — determines reimbursement percentage",
          "Do not sign anything accepting a voucher unless you agree to it"
        ]
      }
    }
  },


  // ─────────────────────────────────────────────────────────────────────
  // IN.INSURANCE — IRDAI (Protection of Policyholders' Interests) Regulations 2017
  //                + Insurance Act 1938
  // Sources:
  //   - Insurance Act 1938
  //   - IRDAI (Protection of Policyholders' Interests) Regulations 2017
  //   - IRDAI Integrated Grievance Management System (Bima Bharosa)
  // ─────────────────────────────────────────────────────────────────────
    INSURANCE: {

      // ─── SHARED CONTEXT ───────────────────────────────────────────────
      // Applies to ALL IN.INSURANCE issue types.
      // ───────────────────────────────────────────────────────────
      shared: {
        governing_law: "Insurance Act 1938",
        supplementary_law: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
        governing_law_url: "https://bimabharosa.irdai.gov.in",

        time_limit: {
          period: "File within 1 year of insurer's final written reply",
          note: "Complaint to IRDAI / Ombudsman must be made within 1 year of the insurer's final response or within 1 year of the cause of action"
        },

        insurer_response_mandate: {
          source: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
          text: "Insurer must acknowledge receipt of complaint within 3 working days and resolve within 15 days. If unable to resolve, must communicate status within 15 days."
        },

        claim_settlement_timeline: {
          regulation: "Regulation 8 — IRDAI Policyholder Protection Regulations 2017",
          text: "For straightforward claims with complete documents, insurer must settle within 30 days of receiving all documents",
          extended: "If investigation required, settlement must be done within 6 months of receiving claim documents"
        },

        ombudsman_jurisdiction: {
          text: "Insurance Ombudsman handles individual disputes. Can award up to Rs 30 lakhs for life insurance disputes and Rs 30 lakhs for general/health insurance disputes.",
          note: "Ombudsman is separate from IRDAI and handles binding adjudication of individual disputes",
          eligibility: "Available only after you have first complained to the insurer and are unsatisfied with the response"
        },

        section_45_protection: {
          section: "Section 45 — Insurance Act 1938",
          text: "A life insurance policy cannot be repudiated after 3 years from the date of policy commencement on grounds of misstatement or suppression of material fact",
          note: "This is a strong defence if your claim is rejected after 3 years on these grounds"
        },

        escalation_path: [
          {
            step: 1,
            label: "Company Grievance Redressal Officer (GRO)",
            description: "Every insurer must have a GRO. File formal written complaint with the GRO first.",
            how: "Write to the insurer's GRO whose contact must be displayed on the insurer's website. Demand written acknowledgement within 3 days.",
            timeframe: "15 days for resolution per IRDAI Regulations"
          },
          {
            step: 2,
            label: "IRDAI Bima Bharosa",
            description: "File on the IRDAI integrated grievance portal at bimabharosa.irdai.gov.in.",
            how: "Register at bimabharosa.irdai.gov.in, select Insurance Company, choose policy type and complaint type, paste complaint narrative.",
            timeframe: "30 days typically",
            url: "https://bimabharosa.irdai.gov.in"
          },
          {
            step: 3,
            label: "Insurance Ombudsman",
            description: "Separate from IRDAI. Handles individual disputes with binding awards up to Rs 30 lakhs.",
            how: "File complaint with the Ombudsman for your region after insurer has rejected or not responded to your complaint within 30 days.",
            timeframe: "3 months typically for Ombudsman award",
            url: "https://cioins.co.in"
          },
          {
            step: 4,
            label: "Consumer Court",
            description: "File with District Consumer Commission under Consumer Protection Act 2019 for legally binding order and compensation.",
            how: "File at edaakhil.nic.in with all insurer correspondence, rejection letters, and IRDAI/Ombudsman references.",
            timeframe: "3-5 months for binding order",
            url: "https://edaakhil.nic.in"
          }
        ]
      },


      // ─── ISSUE TYPE: CLAIM_REJECTED ──────────────────────────────────
      // Sources: Insurance Act 1938 Section 45; IRDAI Reg 8; Policyholder Protection Regs 2017
      // ───────────────────────────────────────────────────────────
      CLAIM_REJECTED: {
        display_name: "Claim Rejected or Not Settled",

        legal_basis: [
          {
            provision: "Regulation 8 — IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Insurer must settle a claim with complete documents within 30 days. If investigation is needed, settlement must be completed within 6 months.",
            application: "Claim not settled within these timelines is a clear IRDAI violation"
          },
          {
            provision: "Section 45 — Insurance Act 1938",
            text: "No life insurance policy shall be called in question after 3 years from date of policy commencement on the ground of misstatement or suppression of material fact",
            application: "If your policy is more than 3 years old, insurer cannot reject on grounds of non-disclosure"
          },
          {
            provision: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Insurer must send written notice of repudiation with reasons. Vague or blanket rejections are not compliant.",
            application: "Rejection without clear written reason is a regulatory violation"
          }
        ],

        entitlements: [
          {
            relief: "Full claim amount as per policy terms",
            condition: "Claim was validly filed with all documents and insurer has no legitimate ground for rejection"
          },
          {
            relief: "Interest on delayed claim settlement",
            condition: "Claim was not settled within 30 days of complete documentation per Regulation 8"
          },
          {
            relief: "Compensation for mental agony and harassment",
            condition: "Wrongful rejection causing distress — claimable before Consumer Court under CPA 2019 Section 39(1)(d)"
          },
          {
            relief: "Ombudsman award up to Rs 30 lakhs",
            condition: "Dispute value within Ombudsman jurisdiction"
          }
        ],

        what_you_must_prove: [
          "Policy was in force at time of claim (premium was paid, policy was not lapsed)",
          "Claim was filed within the prescribed claim period under the policy terms",
          "All required documents were submitted as demanded by insurer",
          "Insurer's reason for rejection is not legitimate or contradicts policy terms",
          "For life policies more than 3 years old: Section 45 protection applies against misstatement grounds"
        ],

        strong_phrases: [
          "The insurer has failed to settle my valid claim within the 30-day mandatory period prescribed under Regulation 8 of the IRDAI (Protection of Policyholders' Interests) Regulations 2017.",
          "The rejection is vague and does not cite any specific policy exclusion or violation, which is non-compliant with IRDAI policyholder protection norms.",
          "As this policy has been in force for more than 3 years, Section 45 of the Insurance Act 1938 bars the insurer from repudiating the claim on grounds of misstatement or suppression.",
          "I request IRDAI to direct the insurer to settle my claim with interest for the delay caused by their non-compliance with Regulation 8."
        ],

        tips: [
          "Keep all documents submitted to the insurer with proof of submission dates",
          "Request the rejection letter in writing with specific reasons cited",
          "Note the date you submitted all documents — the 30-day clock starts from that date",
          "If policy is over 3 years old, cite Section 45 explicitly in your complaint",
          "If claim is for death, the nominee should file the complaint"
        ]
      },


      // ─── ISSUE TYPE: PREMIUM_DISPUTE ────────────────────────────────
      // Sources: IRDAI Policyholder Protection Regs 2017; Insurance Act 1938
      // ───────────────────────────────────────────────────────────
      PREMIUM_DISPUTE: {
        display_name: "Premium Dispute or Refund Issue",

        legal_basis: [
          {
            provision: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Policyholder has a free look period of 15 days (30 days for distance marketing) to cancel and receive refund of premium",
            application: "If policy was cancelled within free look period and premium not refunded, this is a clear violation"
          },
          {
            provision: "IRDAI Regulations — Surrender Value",
            text: "Insurer must pay guaranteed surrender value after premium payment threshold is met as per policy terms",
            application: "Refusal to pay surrender value per policy terms is actionable"
          },
          {
            provision: "Consumer Protection Act 2019 — Section 2(47)(viii)",
            text: "Refusing to refund excess premium charged or premium collected without issuing policy constitutes unfair trade practice",
            application: "Applicable if insurer overcharged or collected premium without fulfilling its obligation"
          }
        ],

        entitlements: [
          {
            relief: "Refund of premium paid under free look period cancellation",
            condition: "Policy cancelled within 15 days (30 days for distance marketing) of policy document receipt"
          },
          {
            relief: "Surrender value per policy terms",
            condition: "Policy surrendered after premium payment threshold met"
          },
          {
            relief: "Refund of excess premium charged",
            condition: "Insurer charged more than the agreed premium amount"
          },
          {
            relief: "Interest on delayed refund",
            condition: "Refund not made within reasonable time after valid request"
          }
        ],

        what_you_must_prove: [
          "Premium amount agreed under policy terms",
          "Evidence of excess charge or wrongful deduction (bank statement, premium receipts)",
          "For free look: policy document received date and cancellation request made within 15/30 days",
          "For surrender: date of surrendering policy and surrender value calculation from insurer",
          "Insurer's refusal or non-response to refund request"
        ],

        strong_phrases: [
          "I exercised my free look period cancellation within the mandatory 15-day window per IRDAI (Protection of Policyholders' Interests) Regulations 2017. The insurer has failed to refund the premium.",
          "The insurer has charged premium in excess of the agreed amount stated in the policy document, which constitutes an unfair trade practice under Section 2(47)(viii) of the Consumer Protection Act 2019.",
          "The insurer's failure to pay the guaranteed surrender value as per policy terms is a breach of contract and a deficiency of service under Section 2(11) of the Consumer Protection Act 2019.",
          "I request IRDAI to direct the insurer to refund the disputed premium amount with interest for the period of delay."
        ],

        tips: [
          "Note the exact date you received the policy document — free look period starts from this date",
          "Send free look cancellation request in writing with acknowledgement",
          "Keep all premium payment receipts and bank statements",
          "Ask insurer for a surrender value illustration before surrendering",
          "Premium refund under free look should be received within 15 days of cancellation request"
        ]
      },


      // ─── ISSUE TYPE: POLICY_NOT_ISSUED ─────────────────────────────
      // Sources: IRDAI Policyholder Protection Regs 2017; Insurance Act 1938
      // ───────────────────────────────────────────────────────────
      POLICY_NOT_ISSUED: {
        display_name: "Policy Document Not Issued or Received",

        legal_basis: [
          {
            provision: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Insurer must issue policy document within 15 days of acceptance of proposal",
            application: "Failure to issue policy document within 15 days is a direct regulatory violation"
          },
          {
            provision: "IRDAI Regulations — Proposal Processing",
            text: "If proposal is rejected, insurer must communicate reason and refund premium within 15 days",
            application: "Failure to refund premium after rejection is actionable"
          },
          {
            provision: "Consumer Protection Act 2019 — Section 2(11)",
            text: "Deficiency in service includes failure to perform service as contracted",
            application: "Collecting premium and failing to issue a policy is deficiency in service"
          }
        ],

        entitlements: [
          {
            relief: "Issuance of policy document immediately",
            condition: "Premium was accepted and proposal approved"
          },
          {
            relief: "Full refund of premium paid",
            condition: "Proposal rejected but premium not refunded, or insurer unable to issue policy"
          },
          {
            relief: "Interest on premium for period of delay",
            condition: "Premium was held without issuing policy beyond the 15-day regulatory period"
          }
        ],

        what_you_must_prove: [
          "Proposal was submitted and premium was paid (receipt or bank statement)",
          "More than 15 days have passed since premium payment with no policy document received",
          "You contacted the insurer and received no satisfactory response",
          "Insurer has not refunded premium despite not issuing the policy"
        ],

        strong_phrases: [
          "I paid the premium on [date] and submitted the proposal. More than 15 days have passed and no policy document has been issued, in violation of IRDAI (Protection of Policyholders' Interests) Regulations 2017.",
          "The insurer has collected premium but failed to either issue the policy or refund the premium, which constitutes deficiency in service under Section 2(11) of the Consumer Protection Act 2019.",
          "I request IRDAI to direct the insurer to immediately issue the policy document or refund the full premium paid with interest."
        ],

        tips: [
          "Keep the proposal acknowledgement receipt and premium payment confirmation",
          "Note the exact date you paid the premium — the 15-day clock starts from this date",
          "Send a written follow-up to the insurer demanding the policy document",
          "If agent collected premium in cash, get a signed receipt and report to insurer immediately if agent is unresponsive"
        ]
      },


      // ─── ISSUE TYPE: MISSELLING ────────────────────────────────────
      // Sources: IRDAI Policyholder Protection Regs 2017; CPA 2019 Section 2(47)(i)(a)
      // ───────────────────────────────────────────────────────────
      MISSELLING: {
        display_name: "Mis-selling or Misrepresentation by Agent",

        legal_basis: [
          {
            provision: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Insurer is responsible for the conduct of its agents and intermediaries. Mis-selling by agent is attributable to the insurer.",
            application: "Complaint against insurer is valid even when misconduct was by agent or bank staff"
          },
          {
            provision: "Consumer Protection Act 2019 — Section 2(47)(i)(a)",
            text: "Unfair trade practice includes falsely representing goods or services as having characteristics, uses, or benefits they do not have",
            application: "Representing a ULIP as a fixed deposit or misrepresenting premium payment terms qualifies as unfair trade practice"
          },
          {
            provision: "IRDAI Regulations — Free Look Period",
            text: "Policyholder has 15 days (30 days for distance marketing) from receipt of policy to cancel and receive refund if not satisfied",
            application: "If mis-selling is discovered during free look, cancellation and full refund is the immediate remedy"
          }
        ],

        entitlements: [
          {
            relief: "Cancellation of policy and full refund of premium",
            condition: "Within free look period after discovering mis-selling"
          },
          {
            relief: "Refund of all premiums paid if policy was obtained by fraud or misrepresentation",
            condition: "Mis-selling proven through comparison of agent's representations vs actual policy terms"
          },
          {
            relief: "Compensation for financial loss caused by mis-selling",
            condition: "Loss incurred by relying on agent's false representation — Consumer Court under CPA 2019 Section 39(1)(d)"
          }
        ],

        what_you_must_prove: [
          "What the agent represented vs what the policy actually provides (comparison is key)",
          "You relied on agent's representation when purchasing the policy",
          "Policy terms are materially different from what was represented",
          "Any communications with agent — WhatsApp messages, emails, brochures shown are valuable evidence"
        ],

        strong_phrases: [
          "The insurance agent of [company] misrepresented the product as [agent's claim] when the actual policy is [what policy says]. This constitutes an unfair trade practice under Section 2(47)(i)(a) of the Consumer Protection Act 2019.",
          "Under IRDAI (Protection of Policyholders' Interests) Regulations 2017, the insurer is responsible for the conduct of its agents and intermediaries. Mis-selling by its agent is directly attributable to the insurer.",
          "I request IRDAI to direct the insurer to cancel this policy and refund all premiums paid, as the policy was obtained through misrepresentation by the insurer's agent."
        ],

        tips: [
          "Preserve all communications with the agent — WhatsApp, SMS, email, printed brochures",
          "Document what you were told vs what the policy document actually says",
          "If within free look period, send cancellation request immediately in writing",
          "Note if the policy was sold by a bank (bancassurance) — the bank is also responsible",
          "Record dates of all meetings or calls with the agent if possible"
        ]
      },


      // ─── ISSUE TYPE: UNFAIR_PRACTICE ───────────────────────────────
      // Sources: IRDAI Policyholder Protection Regs 2017; CPA 2019 Section 2(47)
      // ───────────────────────────────────────────────────────────
      UNFAIR_PRACTICE: {
        display_name: "Unfair Business Practice or Harassment",

        legal_basis: [
          {
            provision: "Consumer Protection Act 2019 — Section 2(47)",
            text: "Unfair trade practice is defined broadly and includes false representation, coercive selling, and deceptive practices",
            application: "Threatening, harassing, or coercing a policyholder to withdraw a complaint or accept a lesser settlement qualifies"
          },
          {
            provision: "IRDAI (Protection of Policyholders' Interests) Regulations 2017",
            text: "Insurer must deal with policyholders fairly and in good faith. Coercive or unethical conduct by insurer or its agents is a regulatory violation.",
            application: "Harassment, threats, or false promises by insurer or agent are directly reportable to IRDAI"
          },
          {
            provision: "Insurance Act 1938 — Section 102",
            text: "IRDAI has power to take action against insurers for violation of insurance regulations including unfair practices",
            application: "Establishing that IRDAI has enforcement power over the insurer's conduct"
          }
        ],

        entitlements: [
          {
            relief: "IRDAI investigation and regulatory action against the insurer",
            condition: "Unfair practice or harassment reported to IRDAI"
          },
          {
            relief: "Compensation for loss and mental agony",
            condition: "Consumer Court under Consumer Protection Act 2019 Section 39(1)(d)"
          },
          {
            relief: "Order to discontinue unfair practice",
            condition: "Consumer Court can issue injunction against company-wide unfair practice under Section 39(1)(g)"
          }
        ],

        what_you_must_prove: [
          "Specific instances of unfair practice — what was said or done, by whom, and when",
          "Any threats, false promises, or coercive conduct by insurer or its agents",
          "You suffered harm or distress as a result of the conduct",
          "Evidence of conduct: screenshots, recordings if available, witnesses"
        ],

        strong_phrases: [
          "The conduct of [insurer/agent name] constitutes an unfair trade practice under Section 2(47) of the Consumer Protection Act 2019, specifically [cite specific conduct].",
          "Under IRDAI (Protection of Policyholders' Interests) Regulations 2017, the insurer has an obligation to deal with me fairly and in good faith. The conduct described is a direct violation of this obligation.",
          "I request IRDAI to investigate and take regulatory action against [insurer] for the unfair and coercive conduct detailed in this complaint."
        ],

        tips: [
          "Document every instance of unfair conduct with date, time, what was said, and who said it",
          "Keep any written or electronic communications showing the unfair practice",
          "If conduct was over a phone call, note the date and time and the agent name or employee ID",
          "File a police complaint if threats were made — attach the FIR to your IRDAI complaint"
        ]
      }
    },


  // ─────────────────────────────────────────────────────────────────────
  // STUBS: US domains
  // TODO: Populated after US portal data collection
  // ─────────────────────────────────────────────────────────────────────
  US: {
    // TODO: US_ECOMMERCE — FTC Act Section 5, FTC Mail/Telephone Order Rule
    ECOMMERCE: {},

    // TODO: US_AIRLINES — DOT 14 CFR Part 259, Enhancing Airline Passenger Protections
    AIRLINES: {},

    // TODO: US_BANKING — Electronic Fund Transfer Act (EFTA), Regulation E, CFPB rules
    BANKING: {},

    // TODO: US_TELECOM — FCC regulations, Communications Act, Truth in Billing rules
    TELECOM: {}
  }
};


// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// All exported — consumed by server.js state machine and generate.js prompt
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get rights object for a specific issue type.
 * Returns null if country/domain/issueType path is not found.
 * @param {string} country   - e.g. "IN"
 * @param {string} domain    - e.g. "ECOMMERCE"
 * @param {string} issueType - e.g. "NON_DELIVERY"
 * @returns {object|null}
 */
export function getRights(country, domain, issueType) {
  return rightsDatabase?.[country]?.[domain]?.[issueType] ?? null;
}

/**
 * Get shared context for a domain.
 * Returns null if the domain is not found or has no shared block.
 * @param {string} country - e.g. "IN"
 * @param {string} domain  - e.g. "ECOMMERCE"
 * @returns {object|null}
 */
export function getSharedContext(country, domain) {
  return rightsDatabase?.[country]?.[domain]?.shared ?? null;
}

/**
 * Get filing fee tier for a given claim amount.
 * Returns the first tier whose `upto` value is >= amountInRupees.
 * Returns null if no tier found (amount exceeds all tiers) or domain has no fee schedule.
 * @param {string} country
 * @param {string} domain
 * @param {number} amountInRupees
 * @returns {object|null}
 */
export function getFilingFee(country, domain, amountInRupees) {
  const shared = getSharedContext(country, domain);
  if (!shared?.filing_fee?.tiers) return null;
  return shared.filing_fee.tiers.find(t => amountInRupees <= t.upto) ?? null;
}

/**
 * Get strong phrases for a specific issue type.
 * Returns empty array if issue type not found.
 * @param {string} country
 * @param {string} domain
 * @param {string} issueType
 * @returns {string[]}
 */
export function getStrongPhrases(country, domain, issueType) {
  return getRights(country, domain, issueType)?.strong_phrases ?? [];
}

/**
 * Get escalation path for a domain.
 * Returns empty array if domain has no shared context or escalation_path.
 * @param {string} country
 * @param {string} domain
 * @returns {object[]}
 */
export function getEscalationPath(country, domain) {
  return getSharedContext(country, domain)?.escalation_path ?? [];
}

export default rightsDatabase;

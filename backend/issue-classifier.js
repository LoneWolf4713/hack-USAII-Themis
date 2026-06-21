// backend/issue-classifier.js
// Maps user's natural language issue description to rights-database key
// Called during COLLECT phase after user answers the issue_type question
// Input: domain (string) + userAnswer (string)
// Output: issue_type key string — e.g. "NON_DELIVERY", "DENIED_BOARDING"
// Never throws — always returns a valid key with fallback

// ─── KEYWORD MAPS ───────────────────────────────────────────────────────────
// Each entry: { key: rights-database issue_type, keywords: string[] }
// Keywords are lowercased and checked against lowercased user answer

const ECOMMERCE_CLASSIFIERS = [
  {
    key: 'NON_DELIVERY',
    keywords: [
      'not delivered', 'never arrived', 'not received', 'not arrived',
      'missing', 'never got', 'did not receive', 'not come',
      'not deliver', 'no delivery', 'waiting', 'not shipped',
      'order not', 'package not', 'item not'
    ]
  },
  {
    key: 'DEFECTIVE_PRODUCT',
    keywords: [
      'defective', 'broken', 'damaged', 'not working', 'doesnt work',
      'faulty', 'malfunctioning', 'stopped working', 'dead on arrival',
      'doa', 'not functioning', 'damaged product', 'broken item',
      'scratched', 'cracked', 'wrong product', 'wrong item',
      'different product', 'not as described', 'not what i ordered'
    ]
  },
  {
    key: 'REFUND_REFUSED',
    keywords: [
      'refund', 'return', 'money back', 'not refunding', 'refused refund',
      'wont refund', 'no refund', 'refund denied', 'refund rejected',
      'return rejected', 'not accepted return', 'wont accept',
      'refund pending', 'refund stuck', 'refund delayed',
      'not processing', 'processing refund'
    ]
  },
  {
    key: 'COUNTERFEIT',
    keywords: [
      'fake', 'counterfeit', 'duplicate', 'not genuine', 'not original',
      'spurious', 'copy', 'replica', 'imitation', 'fraud',
      'not authentic', 'not real', 'cheap quality', 'low quality brand',
      'brand fake', 'looks fake', 'second hand', 'used product',
      'old product sold as new', 'refurbished'
    ]
  }
]

const AIRLINES_CLASSIFIERS = [
  {
    key: 'DENIED_BOARDING',
    keywords: [
      'denied boarding', 'not allowed to board', 'bumped', 'offloaded',
      'could not board', 'refused boarding', 'seat not given',
      'turned away at gate', 'gate denied', 'no seat',
      'overbooking', 'overbooked', 'asked to leave flight'
    ]
  },
  {
    key: 'CANCELLATION',
    keywords: [
      'cancelled', 'canceled', 'flight cancelled', 'flight canceled',
      'flight did not operate', 'flight not operated',
      'no flight', 'flight called off', 'not operated',
      'trip cancelled', 'journey cancelled'
    ]
  },
  {
    key: 'DELAY',
    keywords: [
      'delayed', 'late', 'flight late', 'flight delayed',
      'hours late', 'postponed', 'pushed back', 'departure delayed',
      'waiting at airport', 'long wait', 'no information about delay',
      'no meals during delay', 'no food during wait',
      'no hotel', 'no accommodation'
    ]
  },
  {
    key: 'DOWNGRADING',
    keywords: [
      'downgraded', 'downgrade', 'lower class', 'different seat class',
      'business to economy', 'moved to economy', 'class changed',
      'seat class changed', 'not given booked class',
      'seated in lower class', 'class downgrade'
    ]
  }
]

const INSURANCE_CLASSIFIERS = [
  {
    key: 'CLAIM_REJECTED',
    keywords: [
      'claim rejected', 'claim denied', 'refused to pay', 'not settling',
      'claim not processed', 'death claim', 'maturity claim', 'health claim rejected'
    ]
  },
  {
    key: 'PREMIUM_DISPUTE',
    keywords: [
      'premium refund', 'wrong premium', 'excess charged', 'premium not refunded',
      'surrender value', 'policy lapsed', 'free look period'
    ]
  },
  {
    key: 'POLICY_NOT_ISSUED',
    keywords: [
      'policy not received', 'bond not received', 'proposal accepted but no policy',
      'policy document missing', 'not issued'
    ]
  },
  {
    key: 'MISSELLING',
    keywords: [
      'missold', 'mis-sold', 'wrong product', 'not what was explained',
      'agent misled', 'different from what agent said', 'forced to buy'
    ]
  },
  {
    key: 'UNFAIR_PRACTICE',
    keywords: [
      'unfair', 'harassment', 'agent threatening', 'coerced',
      'false promise', 'fraud', 'cheated'
    ]
  }
]

// ─── DOMAIN MAP ─────────────────────────────────────────────────────────────
const DOMAIN_CLASSIFIERS = {
  ecommerce: {
    classifiers: ECOMMERCE_CLASSIFIERS,
    fallback: 'NON_DELIVERY'
  },
  airlines: {
    classifiers: AIRLINES_CLASSIFIERS,
    fallback: 'DELAY'
  },
  insurance: {
    classifiers: INSURANCE_CLASSIFIERS,
    fallback: 'CLAIM_REJECTED'
  }
}

// ─── CLASSIFIER FUNCTION ────────────────────────────────────────────────────

/**
 * Classify user's issue description into a rights-database key
 * @param {string} domain - 'ecommerce', 'airlines', or 'insurance'
 * @param {string} userAnswer - raw user answer string
 * @returns {string} issue_type key — e.g. 'NON_DELIVERY', 'DELAY'
 */
function classifyIssue(domain, userAnswer) {
  if (!userAnswer || typeof userAnswer !== 'string') {
    return DOMAIN_CLASSIFIERS[domain]?.fallback ?? 'NON_DELIVERY'
  }

  const domainConfig = DOMAIN_CLASSIFIERS[domain.toLowerCase()]
  if (!domainConfig) {
    console.warn(`[issue-classifier] Unknown domain: ${domain}. Using ecommerce fallback.`)
    return 'NON_DELIVERY'
  }

  const normalised = userAnswer.toLowerCase()

  // Score each classifier by how many keywords match
  let bestMatch = null
  let bestScore = 0

  for (const classifier of domainConfig.classifiers) {
    const score = classifier.keywords.filter(kw =>
      normalised.includes(kw)
    ).length

    if (score > bestScore) {
      bestScore = score
      bestMatch = classifier.key
    }
  }

  // If no keyword matched at all, use fallback
  if (bestScore === 0) {
    console.warn(
      `[issue-classifier] No keyword match for domain="${domain}" ` +
      `answer="${userAnswer}". Using fallback: ${domainConfig.fallback}`
    )
    return domainConfig.fallback
  }

  return bestMatch
}

/**
 * Get all valid issue type keys for a domain
 * @param {string} domain
 * @returns {string[]}
 */
function getIssueTypes(domain) {
  const domainConfig = DOMAIN_CLASSIFIERS[domain.toLowerCase()]
  if (!domainConfig) return []
  return domainConfig.classifiers.map(c => c.key)
}

export { classifyIssue, getIssueTypes }

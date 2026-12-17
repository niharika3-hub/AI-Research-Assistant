import Fuse from 'fuse.js';
import { DICTIONARY, stringSimilarity, levenshteinDistance } from './dictionary';

/**
 * Fuzzy Corrector Service
 * Takes a raw user query and checks for typos or spelling mistakes.
 * Returns an object with:
 * - isCorrected: boolean
 * - originalQuery: string
 * - correctedQuery: string
 * - confidence: number (0 - 100%)
 * - corrections: list of word substitutions
 */

const fuse = new Fuse(DICTIONARY.map(term => ({ term })), {
  keys: ['term'],
  threshold: 0.45,
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 3
});

export function correctQuery(inputQuery) {
  if (!inputQuery || typeof inputQuery !== 'string') {
    return {
      isCorrected: false,
      originalQuery: inputQuery || '',
      correctedQuery: inputQuery || '',
      confidence: 100,
      corrections: []
    };
  }

  const rawInput = inputQuery.trim();
  const lowerInput = rawInput.toLowerCase();

  // 1. Direct match in dictionary
  if (DICTIONARY.includes(lowerInput)) {
    return {
      isCorrected: false,
      originalQuery: rawInput,
      correctedQuery: rawInput,
      confidence: 100,
      corrections: []
    };
  }

  // 2. Try whole-phrase fuzzy match against dictionary
  const fuseResults = fuse.search(lowerInput);
  if (fuseResults.length > 0) {
    const topMatch = fuseResults[0];
    const similarity = 1 - (topMatch.score || 0);

    // If similarity is strong and input has obvious typo
    if (similarity > 0.65 && lowerInput !== topMatch.item.term) {
      const dist = levenshteinDistance(lowerInput, topMatch.item.term);
      if (dist <= Math.max(4, Math.floor(lowerInput.length * 0.4))) {
        return {
          isCorrected: true,
          originalQuery: rawInput,
          correctedQuery: preserveCapitalization(rawInput, topMatch.item.term),
          confidence: Math.round(similarity * 100),
          corrections: [{ from: rawInput, to: topMatch.item.term }]
        };
      }
    }
  }

  // 3. Word-by-word fuzzy correction for multi-word phrases
  const words = lowerInput.split(/\s+/);
  let hasWordCorrection = false;
  const wordCorrections = [];
  const correctedWords = [];

  // Common typo lookup table for instant high-confidence fixes
  const commonFixes = {
    "quantuum": "quantum",
    "computng": "computing",
    "artificil": "artificial",
    "inteligence": "intelligence",
    "inteligant": "intelligent",
    "neurol": "neural",
    "neuraall": "neural",
    "netwrk": "network",
    "machinee": "machine",
    "lerning": "learning",
    "editting": "editing",
    "vacine": "vaccine",
    "relatvity": "relativity",
    "blockchan": "blockchain",
    "cybersec": "cybersecurity",
    "algrithm": "algorithm",
    "algortihm": "algorithm",
    "bioinfomatics": "bioinformatics",
    "semicondctor": "semiconductor",
    "microservcs": "microservices",
    "geopoltics": "geopolitics"
  };

  for (const word of words) {
    if (commonFixes[word]) {
      hasWordCorrection = true;
      correctedWords.push(commonFixes[word]);
      wordCorrections.push({ from: word, to: commonFixes[word] });
      continue;
    }

    if (word.length <= 3) {
      correctedWords.push(word);
      continue;
    }

    // Find best dictionary word match
    let bestDictMatch = null;
    let maxSim = 0;

    for (const dictPhrase of DICTIONARY) {
      const dictWords = dictPhrase.split(/\s+/);
      for (const dWord of dictWords) {
        if (dWord.length <= 3) continue;
        const sim = stringSimilarity(word, dWord);
        if (sim > maxSim) {
          maxSim = sim;
          bestDictMatch = dWord;
        }
      }
    }

    // Threshold check (e.g. 75%+ similarity and max 2-3 char edit distance)
    if (maxSim > 0.72 && bestDictMatch && word !== bestDictMatch) {
      const dist = levenshteinDistance(word, bestDictMatch);
      if (dist <= 3) {
        hasWordCorrection = true;
        correctedWords.push(bestDictMatch);
        wordCorrections.push({ from: word, to: bestDictMatch });
        continue;
      }
    }

    correctedWords.push(word);
  }

  if (hasWordCorrection) {
    const finalCorrected = preserveCapitalization(rawInput, correctedWords.join(' '));
    return {
      isCorrected: true,
      originalQuery: rawInput,
      correctedQuery: finalCorrected,
      confidence: 88,
      corrections: wordCorrections
    };
  }

  // 4. Default: No correction needed
  return {
    isCorrected: false,
    originalQuery: rawInput,
    correctedQuery: rawInput,
    confidence: 100,
    corrections: []
  };
}

/**
 * Preserve title/sentence capitalization style from original string
 */
function preserveCapitalization(original, corrected) {
  const isTitleCase = /^[A-Z]/.test(original);
  if (!isTitleCase) return corrected;

  return corrected
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

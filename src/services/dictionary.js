/**
 * Dictionary of standard scientific, technical, historical, economic, and general knowledge terms
 * used for fuzzy spell checking and term normalization.
 */

export const DICTIONARY = [
  // Computer Science & AI
  "artificial intelligence", "machine learning", "deep learning", "neural network",
  "quantum computing", "quantum mechanics", "generative ai", "large language model",
  "natural language processing", "computer vision", "reinforcement learning",
  "transformers", "bert", "gpt", "agentic workflow", "autonomous agents",
  "robotics", "cybersecurity", "blockchain", "cryptography", "cloud computing",
  "distributed systems", "edge computing", "microservices", "web development",
  "algorithms", "data science", "big data", "augmented reality", "virtual reality",
  "spatial computing", "internet of things", "semiconductors", "graphics processing unit",

  // Biotechnology & Medicine
  "gene editing", "crispr cas9", "dna sequencing", "genomics", "bioinformatics",
  "mrna vaccine", "stem cell research", "immunotherapy", "neuroscience",
  "brain computer interface", "synthetic biology", "nanotechnology", "pharmacology",
  "virology", "oncology", "epidemiology", "telemedicine", "metabolic health",
  "longevity research", "crispr technology", "microbiome", "proteomics",

  // Physics, Astronomy & Climate
  "quantum entanglement", "relativity theory", "astrophysics", "cosmology",
  "nuclear fusion", "renewable energy", "solar power", "geothermal energy",
  "climate change", "carbon capture", "green hydrogen", "superconductivity",
  "dark matter", "dark energy", "gravitational waves", "particle physics",
  "higg boson", "black holes", "space exploration", "artemis program",

  // Economics, Business & Society
  "global economy", "macroeconomics", "inflation dynamics", "supply chain resilience",
  "fintech", "central bank digital currency", "venture capital", "sustainability",
  "environmental social governance", "circular economy", "demographic shifts",
  "geopolitics", "intellectual property", "universal basic income", "gig economy",

  // History, Philosophy & General Knowledge
  "industrial revolution", "renaissance", "ancient civilization", "existential risk",
  "philosophy of mind", "epistemology", "ethics of artificial intelligence",
  "scientific method", "cognitive psychology", "behavioral economics"
];

/**
 * Calculate Levenshtein distance between two strings
 */
export function levenshteinDistance(a, b) {
  const matrix = [];
  const lenA = a.length;
  const lenB = b.length;

  for (let i = 0; i <= lenB; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= lenA; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= lenB; i++) {
    for (let j = 1; j <= lenA; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[lenB][lenA];
}

/**
 * Phonetic/Jaro-Winkler-like character similarity index (0 to 1)
 */
export function stringSimilarity(str1, str2) {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0.0;

  const maxLen = Math.max(s1.length, s2.length);
  const distance = levenshteinDistance(s1, s2);
  
  return (maxLen - distance) / maxLen;
}

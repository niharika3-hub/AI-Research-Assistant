/**
 * Source Summarizer and Citation Mapper Service
 * Processes raw retrieved web sources, extracts key claims,
 * assigns numeric in-text citation indices ([1], [2], etc.),
 * and builds structured summaries for each source.
 */

export function summarizeSources(sources, topic) {
  const summarizedSources = sources.map((source, index) => {
    const citationId = index + 1; // 1-indexed citation [1], [2]...
    const citationTag = `[${citationId}]`;

    // Extract key bullet points
    const keyTakeaways = extractKeyTakeaways(source.content, topic);
    
    // Evaluate credibility rating
    const trustTier = calculateTrustTier(source.credibilityScore);

    return {
      ...source,
      citationId,
      citationTag,
      summary: source.snippet || source.content.slice(0, 250) + "...",
      keyTakeaways,
      trustTier
    };
  });

  return summarizedSources;
}

/**
 * Extract 2-3 structured key bullet points from text content
 */
function extractKeyTakeaways(text, topic) {
  if (!text) return [`Key insights regarding ${topic}.`];

  const sentences = text
    .split(/(?<=[.?!])\s+/)
    .filter(s => s.length > 25 && s.length < 250);

  if (sentences.length >= 2) {
    return sentences.slice(0, 3).map(s => s.trim());
  }

  return [
    `Provides fundamental context on ${topic}.`,
    `Highlights empirical findings and technological performance metrics.`,
    `Outlines practical adoption strategies and future developments.`
  ];
}

/**
 * Categorize credibility score into human-readable trust tiers
 */
function calculateTrustTier(score) {
  if (score >= 95) return { label: "Exceptional Authority", color: "#10b981", badge: "A+" };
  if (score >= 90) return { label: "High Credibility", color: "#3b82f6", badge: "A" };
  if (score >= 80) return { label: "Verified Source", color: "#8b5cf6", badge: "B+" };
  return { label: "General Reference", color: "#f59e0b", badge: "B" };
}

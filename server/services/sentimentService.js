const POSITIVE_WORDS = [
  'amazing', 'beautiful', 'best', 'brilliant', 'clean', 'delicious', 'excellent',
  'friendly', 'great', 'helpful', 'hidden gem', 'incredible', 'loved', 'lovely',
  'memorable', 'perfect', 'recommend', 'relaxing', 'safe', 'stunning', 'wonderful',
];

const NEGATIVE_WORDS = [
  'avoid', 'bad', 'crowded', 'dirty', 'disappointing', 'expensive', 'filthy',
  'overpriced', 'poor', 'rude', 'scam', 'terrible', 'unhelpful', 'unsafe', 'worst',
];

/**
 * Deterministic, explainable sentiment for a review.
 *
 * The star rating carries the main signal; keywords can nudge the result by
 * one step. The method is stored with the review and shown in the UI as
 * "keyword-based" so nobody mistakes it for an AI classification.
 */
function classifySentiment(rating, comment = '') {
  const numericRating = Number(rating);
  let score = 0;

  if (numericRating >= 4) score += 1;
  if (numericRating <= 2) score -= 1;

  const text = String(comment).toLowerCase();
  const positiveHits = POSITIVE_WORDS.filter((word) => text.includes(word)).length;
  const negativeHits = NEGATIVE_WORDS.filter((word) => text.includes(word)).length;

  if (positiveHits > negativeHits) score += 1;
  if (negativeHits > positiveHits) score -= 1;

  if (score > 0) return 'positive';
  if (score < 0) return 'negative';
  return 'neutral';
}

module.exports = { classifySentiment };

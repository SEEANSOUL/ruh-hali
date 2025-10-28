export interface SentimentResult {
  label: 'positive' | 'negative' | 'neutral';
  score: number;
}

const positiveWords = [
  'mutlu', 'neşeli', 'keyifli', 'harika', 'mükemmel', 'güzel', 'iyi', 'harika', 'müthiş', 'süper', 'eğlenceli', 'güzel',
  'love', 'happy', 'great', 'wonderful', 'awesome', 'fantastic', 'amazing', 'beautiful', 'good', 'nice'
];

const negativeWords = [
  'üzgün', 'kötü', 'kızgın', 'sinirli', 'stresli', 'yorgun', 'canım', 'sıkıntılı', 'zor', 'acı', 'kırgın',
  'sad', 'bad', 'angry', 'upset', 'frustrated', 'stressed', 'tired', 'worried', 'difficult', 'pain'
];

const blockedWords = [
  'küfür1', 'küfür2', // Eklenecek
];

export function analyzeSentiment(text: string): SentimentResult {
  const lowerText = text.toLowerCase();
  let positiveCount = 0;
  let negativeCount = 0;

  positiveWords.forEach(word => {
    if (lowerText.includes(word)) positiveCount++;
  });

  negativeWords.forEach(word => {
    if (lowerText.includes(word)) negativeCount++;
  });

  if (positiveCount > negativeCount) {
    return { label: 'positive', score: positiveCount / (positiveCount + negativeCount) };
  } else if (negativeCount > positiveCount) {
    return { label: 'negative', score: negativeCount / (positiveCount + negativeCount) };
  }

  return { label: 'neutral', score: 0.5 };
}

export function isMessageSafe(text: string): boolean {
  const lowerText = text.toLowerCase();
  return !blockedWords.some(word => lowerText.includes(word));
}

export function sanitizeMessage(text: string): string {
  return text.trim().slice(0, 500); // Max 500 karakter
}



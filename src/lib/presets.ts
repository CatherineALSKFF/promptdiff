export interface Preset {
  name: string;
  versionA: string;
  versionB: string;
}

export const PRESETS: Preset[] = [
  {
    name: "System prompt iteration",
    versionA: "You are a helpful assistant. Answer the user's question.",
    versionB:
      "You are a senior software engineer with 10 years of experience. Answer technical questions with code examples. Be concise but thorough. If you're unsure, say so.",
  },
  {
    name: "Few-shot refinement",
    versionA:
      'Classify the sentiment of this review as positive, negative, or neutral.\n\nReview: {{review}}\nSentiment:',
    versionB:
      'Classify the sentiment of this review as positive, negative, or neutral.\n\nExamples:\nReview: "Great product, works perfectly!"\nSentiment: positive\n\nReview: "Broke after two days, terrible quality."\nSentiment: negative\n\nReview: {{review}}\nSentiment:',
  },
  {
    name: "Instruction tuning",
    versionA:
      "Summarize the following text.\n\nText: {input}\n\nSummary:",
    versionB:
      "Summarize the following text in 2-3 sentences. Focus on the key points and main argument. Use clear, simple language.\n\nText: {input}\n\nConstraints:\n- Maximum 3 sentences\n- Include the main conclusion\n- Avoid jargon\n\nSummary:",
  },
];

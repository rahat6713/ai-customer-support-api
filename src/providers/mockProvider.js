export class MockProvider {
  async generate({ message }) {
    const text = message.toLowerCase();

    let intent = 'other';
    if (/withdraw|cash out|payout/.test(text)) intent = 'withdrawal_issue';
    else if (/deposit|add funds|top.?up/.test(text)) intent = 'deposit_issue';
    else if (/login|password|account access|locked|otp|2fa/.test(text)) intent = 'account_access';
    else if (/bonus|promotion|freebet|reward/.test(text)) intent = 'bonus_query';

    const negativeWords = /angry|frustrated|failed|failure|missing|not received|late|problem|complaint|bad|error|stuck|scam|issue|worried/;
    const positiveWords = /thanks|thank you|great|good|excellent|happy|resolved/;

    let sentiment = 'neutral';
    if (negativeWords.test(text)) sentiment = 'negative';
    else if (positiveWords.test(text)) sentiment = 'positive';

    const priority = sentiment === 'negative' && (intent === 'withdrawal_issue' || intent === 'account_access')
      ? 'high'
      : sentiment === 'negative'
        ? 'medium'
        : 'low';

    const language = /\b(hello|please|support|issue|my|the|and)\b/i.test(message) ? 'English' : 'Unknown';

    const responses = {
      withdrawal_issue: 'We understand your concern about the withdrawal. We will investigate the withdrawal status and explain the next steps.',
      deposit_issue: 'We understand the deposit issue. Please provide the transaction reference so the support team can review it.',
      account_access: 'We can help you regain account access. Please verify through the secure account recovery process.',
      bonus_query: 'We can help clarify the bonus terms and eligibility. Please share the bonus name or promotion details.',
      other: 'Thank you for contacting support. Please provide a few more details so we can help.'
    };

    return {
      intent,
      sentiment,
      priority,
      language,
      response: responses[intent]
    };
  }
}

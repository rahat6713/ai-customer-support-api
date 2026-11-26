class ConversationStore {
  constructor() {
    this.conversations = new Map();
    this.seedDummyData();
  }

  seedDummyData() {
    const dummyTurns = [
      {
        id: 'demo-rahat-001-1',
        message: 'My withdrawal has been pending for 3 hours',
        analysis: {
          intent: 'withdrawal_issue',
          sentiment: 'negative',
          priority: 'high',
          language: 'English',
          response: 'We understand your concern. We are checking the status of your withdrawal.'
        },
        createdAt: '2026-11-26T09:00:00.000Z'
      },
      {
        id: 'demo-rahat-001-2',
        message: 'My deposit was successful, thank you',
        analysis: {
          intent: 'deposit_issue',
          sentiment: 'positive',
          priority: 'low',
          language: 'English',
          response: 'Thank you for confirming. The deposit can now be used on your account.'
        },
        createdAt: '2026-11-26T09:05:00.000Z'
      },
      {
        id: 'demo-rahat-001-3',
        message: 'What are the conditions for the welcome bonus?',
        analysis: {
          intent: 'bonus_query',
          sentiment: 'neutral',
          priority: 'low',
          language: 'English',
          response: 'Please check the bonus terms for wagering and eligibility requirements.'
        },
        createdAt: '2026-11-26T09:10:00.000Z'
      }
    ];

    this.conversations.set('rahat-001', dummyTurns);
  }

  getHistory(userId) {
    return this.conversations.get(userId) ?? [];
  }

  appendTurn(userId, turn) {
    // JavaScript Map access and array mutation are synchronous, so each append
    // is atomic with respect to event-loop interleaving.
    const history = this.conversations.get(userId) ?? [];
    history.push(turn);
    this.conversations.set(userId, history);
    return history;
  }

  getStats() {
    const intentCounts = {};
    const sentimentCounts = {};
    let totalMessages = 0;

    for (const history of this.conversations.values()) {
      for (const turn of history) {
        totalMessages += 1;
        intentCounts[turn.analysis.intent] = (intentCounts[turn.analysis.intent] ?? 0) + 1;
        sentimentCounts[turn.analysis.sentiment] = (sentimentCounts[turn.analysis.sentiment] ?? 0) + 1;
      }
    }

    return { totalMessages, intentCounts, sentimentCounts };
  }
}

export const conversationStore = new ConversationStore();

class AutoReplyGenerator {
  static generateReply(userMessage, username) {
    const message = userMessage.toLowerCase();
    
    const replyMap = {
      hello: `Hello ${username}! 👋 How can I assist you today?`,
      hi: `Hi ${username}! 😊 What can I help you with?`,
      hey: `Hey ${username}! 🌟 How's your day going?`,
      help: "I'm here to help! You can ask me about:\n• Our services\n• Pricing\n• Technical support\n• General questions",
      thank: "You're welcome! 😊 Is there anything else I can help you with?",
      price: "Our pricing starts at $99/month. We offer:\n• Basic: $99/mo\n• Pro: $199/mo\n• Enterprise: Custom pricing",
      cost: "Our pricing starts at $99/month. We offer:\n• Basic: $99/mo\n• Pro: $199/mo\n• Enterprise: Custom pricing",
      contact: "📞 Contact us:\n• Email: support@company.com\n• Phone: +1-555-0123\n• Hours: 24/7",
      email: "📧 You can reach us at:\n• Support: support@company.com\n• Sales: sales@company.com",
      phone: "📞 Call us at: +1-555-0123\nWe're available 24/7!",
      hours: "🕒 We're available:\n• Monday-Friday: 9AM-6PM\n• Weekend: 10AM-4PM\n• Emergency: 24/7",
      bye: `Goodbye ${username}! 👋 Feel free to come back if you have more questions!`,
      goodbye: `Goodbye ${username}! 👋 Feel free to come back if you have more questions!`
    };

    for (const [keyword, reply] of Object.entries(replyMap)) {
      if (message.includes(keyword)) {
        return reply;
      }
    }

    // Default random replies
    const randomReplies = [
      "That's interesting! Tell me more about that. 🤔",
      "I understand. How can I help you further? 💭",
      "Thanks for sharing that! Is there anything specific you'd like to know? 🌟",
      "I see what you mean. Let me know if you need any assistance! 😊",
      "Great point! What would you like to explore next? 🚀",
      "I'm here to help with anything you need! 💪",
      "That's good to know! How can I make your experience better? ✨"
    ];

    return randomReplies[Math.floor(Math.random() * randomReplies.length)];
  }
}

module.exports = AutoReplyGenerator;
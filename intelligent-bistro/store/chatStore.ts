import { create } from 'zustand';
import { MenuItem, menuItems } from '../data/menuData';
import { useCartStore } from './cartStore';

const OPUSCODE_API_URL = 'https://claude.opuscode.pro/api/v1/messages';

// IMPORTANT: Replace with your actual OpusCode API key
const OPUSCODE_API_KEY = 'sk-ant-api03-9ZuEIif5FJI6yvabIqlLVSR9wfHP0rg_';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  item?: MenuItem;
  actionType?: 'added' | 'removed' | 'cleared' | 'ordered';
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  addWelcomeMessage: () => void;
  sendMessage: (text: string) => Promise<void>;
  clearChat: () => void;
}

// Clean markdown formatting from text
function cleanMarkdownText(text: string): string {
  // Remove bold markers **text** -> text
  let cleaned = text.replace(/\*\*(.*?)\*\*/g, '$1');
  // Remove italic markers *text* -> text
  cleaned = cleaned.replace(/\*(.*?)\*/g, '$1');
  // Remove underscore bold __text__ -> text
  cleaned = cleaned.replace(/__(.*?)__/g, '$1');
  // Remove underscore italic _text_ -> text
  cleaned = cleaned.replace(/_(.*?)_/g, '$1');
  // Remove markdown links [text](url) -> text
  cleaned = cleaned.replace(/\[(.*?)\]\(.*?\)/g, '$1');
  // Clean up multiple spaces
  cleaned = cleaned.replace(/\s{2,}/g, ' ');
  return cleaned.trim();
}

// Get combo suggestion for an item
function getComboSuggestion(item: MenuItem): string {
  const category = item.category;

  // Find complementary items
  const combos: Record<string, { item: string; reason: string }[]> = {
    Burgers: [
      { item: 'French Fries', reason: 'Classic combo! 🍟' },
      { item: 'Cold Coffee', reason: 'Perfect burger meal! ☕' },
      { item: 'Onion Rings', reason: 'Crispy side to pair! 🧅' },
    ],
    Pizza: [
      { item: 'Cold Coffee', reason: 'Balance the cheese! ☕' },
      { item: 'Garlic Bread', reason: 'Extra carbs never hurt! 🍞' },
      { item: 'Cheesecake Slice', reason: 'Sweet end to pizza night! 🍰' },
    ],
    Drinks: [
      { item: 'French Fries', reason: 'Great snacking combo! 🍟' },
      { item: 'Onion Rings', reason: 'Refresh with a crunch! 🧅' },
    ],
    Sides: [
      { item: 'Cold Coffee', reason: 'Complete the meal! ☕' },
      { item: 'Chocolate Brownie', reason: 'Sweet finish! 🍫' },
    ],
    Desserts: [
      { item: 'Cold Coffee', reason: 'Coffee pairs perfectly! ☕' },
      { item: 'Fresh Lime Soda', reason: 'Light and refreshing! 🍋' },
    ],
    Salads: [
      { item: 'Grilled Chicken', reason: 'Add protein! 🍗' },
      { item: 'Cold Coffee', reason: 'Light and refreshing! ☕' },
    ],
  };

  const suggestions = combos[category] || [];
  if (suggestions.length > 0) {
    const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
    return `\n\n💡 Pro tip: Add ${randomSuggestion.item} to make it ${randomSuggestion.reason}`;
  }

  return '';
}

const menuContext = `You are a friendly food ordering assistant for "Intelligent Bistro" restaurant.

MENU:
${menuItems.map(item => `• ${item.name} - $${item.price.toFixed(2)} (${item.category})`).join('\n')}

CATEGORIES: burgers, pizza, drinks, sides, desserts, salads

RULES:
- Be friendly and concise (2-3 sentences max)
- Suggest items from the menu when appropriate
- When they want to order, they should say "add [item name]"
- Time context: breakfast (6-11am), lunch (11am-3pm), dinner (5-9pm)
- Keep responses short and helpful
- NEVER use **bold** or *italic* markdown formatting
- Use emojis naturally but not excessively
- After adding an item, suggest a complementary item if it makes sense`;

// Helper function to find and add item to cart
function findItemFromText(text: string): MenuItem | null {
  const addPatterns = [
    /add\s+(?:the\s+)?(.+)/i,
    /order\s+(?:the\s+)?(.+)/i,
    /want\s+(?:a\s+|an\s+)?(.+)/i,
    /get\s+(?:me\s+)?(?:a\s+|an\s+)?(.+)/i,
    /can i have\s+(?:a\s+|an\s+)?(.+)/i,
    /buy\s+(?:a\s+|an\s+)?(.+)/i,
  ];

  for (const pattern of addPatterns) {
    const match = text.match(pattern);
    if (match) {
      const searchTerm = match[1].trim();

      // Try exact match first
      let item = menuItems.find(menuItem =>
        menuItem.name.toLowerCase() === searchTerm.toLowerCase()
      );

      // Then try partial match
      if (!item) {
        item = menuItems.find(menuItem =>
          menuItem.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          searchTerm.toLowerCase().includes(menuItem.name.toLowerCase()) ||
          menuItem.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (item && item.isAvailable) {
        return item;
      }
    }
  }

  return null;
}

async function getAIResponse(userMessage: string, conversationHistory: { role: string; content: string }[]): Promise<string> {
  try {
    const messages = [
      { role: 'user', content: menuContext },
      ...conversationHistory.map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: userMessage }
    ];

    const response = await fetch(OPUSCODE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPUSCODE_API_KEY}`
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 300,
        messages: messages
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const data = await response.json();

    // Extract text from Anthropic response format
    const content = data.content;
    if (Array.isArray(content)) {
      const textBlock = content.find((block: any) => block.type === 'text');
      return textBlock?.text || "I'm here to help!";
    }
    return content?.text || "I'm here to help you order food!";
  } catch (error: any) {
    console.error('AI API Error:', error.message);
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      return "API authentication failed. Please check your API key.";
    }
    if (error.message.includes('429')) {
      return "Rate limit reached. Please wait and try again.";
    }
    if (error.name === 'TypeError' && error.message.includes('Network')) {
      return "Network error. Please check your connection and try again.";
    }
    return "Having trouble connecting to AI. Please try again!";
  }
}

const welcomeMsg: Message = {
  id: 'welcome',
  role: 'assistant',
  text: "Hey! I'm your AI food buddy 🤝\n\nI'm powered by Claude AI and I can help you:\n• Find anything on our menu\n• Get personalized recommendations\n• Place orders easily\n\nJust tell me what you're craving or ask for suggestions!",
  timestamp: new Date()
};

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [welcomeMsg],
  isTyping: false,

  addWelcomeMessage: () => set({ messages: [welcomeMsg] }),

  clearChat: () => set({ messages: [welcomeMsg] }),

  sendMessage: async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date()
    };

    set(state => ({ messages: [...state.messages, userMsg], isTyping: true }));

    try {
      // Check if user wants to add an item - do this INSIDE async to get fresh store state
      const itemToAdd = findItemFromText(text);

      // Add to cart if item found
      if (itemToAdd) {
        const currentCart = useCartStore.getState();
        currentCart.addItem(itemToAdd);
      }

      // Get conversation history (last 6 messages)
      const history = get().messages.slice(-6).map(msg => ({
        role: msg.role,
        content: msg.text
      }));

      // Get AI response
      let aiReply = await getAIResponse(text, history);

      // If item was added, add confirmation with fresh cart state and combo suggestion
      if (itemToAdd) {
        const cartState = useCartStore.getState();
        const cartTotal = cartState.getTotalPrice();
        const cartCount = cartState.getTotalItems();

        // Check if item was already in cart (quantity > 1)
        const existingItem = cartState.items.find(ci => ci.item.id === itemToAdd.id);
        const quantityText = existingItem && existingItem.quantity > 1
          ? ` (now ${existingItem.quantity} in cart)`
          : '';

        // Add combo suggestion
        const comboSuggestion = getComboSuggestion(itemToAdd);

        aiReply += `\n\n✅ Added ${itemToAdd.name} to your cart!${quantityText}\n🛒 Cart: ${cartCount} item${cartCount !== 1 ? 's' : ''} ($${cartTotal.toFixed(2)})${comboSuggestion}`;
      }

      // Clean any markdown formatting from the response
      aiReply = cleanMarkdownText(aiReply);

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: aiReply,
        timestamp: new Date(),
        item: itemToAdd || undefined,
        actionType: itemToAdd ? 'added' : undefined
      };

      set(state => ({
        messages: [...state.messages, assistantMsg],
        isTyping: false
      }));

    } catch (error) {
      set(state => ({
        messages: [...state.messages, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          text: "Oops! Something went wrong. Try again 🙏",
          timestamp: new Date()
        }],
        isTyping: false
      }));
    }
  }
}));

export function getQuickReplies(cartCount: number): string[] {
  return [
    "What do you recommend?",
    "Show me burgers",
    "I'm hungry for pizza",
    cartCount > 0 ? "View my cart" : "What's popular?"
  ];
}
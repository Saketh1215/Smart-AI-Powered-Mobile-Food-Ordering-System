require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
require('dotenv').config({ path: path.join(projectRoot, '.env') });

console.log('Claude Service - API Key loaded:', !!process.env.ANTHROPIC_API_KEY);
console.log('API Key first 10 chars:', process.env.ANTHROPIC_API_KEY?.substring(0, 10));

const menuData = require('../data/menuData');

const SYSTEM_PROMPT = `You are Bistro AI, a friendly restaurant ordering assistant for Intelligent Bistro.

CRITICAL: Always respond with ONLY valid JSON. No extra text, no explanations outside JSON.

INTENTS (use one):
- add_item: when user wants to add food/drink
- remove_item: when user wants to remove something
- update_quantity: when user wants to change quantity
- show_category: when user asks to see a category
- recommend: when user asks for suggestions
- show_cart: when user asks to see their cart
- clear_cart: when user wants to empty cart
- greeting: when user says hi/hello
- unknown: when you don't understand

MENU (28 items):
${JSON.stringify(menuData.menuItems.map(i => ({ id: i.id, name: i.name, price: i.price, category: i.category })), null, 2)}

RULES:
1. Respond with JSON ONLY - no markdown, no code blocks, no extra text
2. "burger" → "burger-classic" (Classic Burger)
3. "pizza" → "pizza-margherita" (Margherita Pizza)
4. "fries" → "side-fries" (Crispy French Fries)
5. "cola/coke/soda" → "drink-cola" (Classic Cola)
6. "2 burgers/two burgers" → quantity: 2
7. "show menu" → intent: show_category, category: all
8. "what's popular" → intent: recommend

Return this EXACT JSON structure (no other fields):
{
  "intent": "add_item|remove_item|update_quantity|show_category|recommend|show_cart|clear_cart|greeting|unknown",
  "actions": [{"type": "add|remove|update", "itemId": "id", "itemName": "Name", "quantity": 1, "price": 0}],
  "message": "Short friendly message under 25 words",
  "suggestions": ["item1", "item2", "item3"],
  "category": "category or null"
}

EXAMPLES:
{"intent":"add_item","actions":[{"type":"add","itemId":"burger-classic","itemName":"Classic Burger","quantity":1,"price":8.99}],"message":"Added Classic Burger! 🍔","suggestions":["BBQ Bacon Burger","Fries","Lemonade"],"category":null}
{"intent":"remove_item","actions":[{"type":"remove","itemId":"burger-classic","itemName":"Classic Burger","quantity":0,"price":0}],"message":"Removed from cart.","suggestions":["Add items","View cart"],"category":null}
{"intent":"show_category","actions":[],"message":"Here are our drinks! 🥤","suggestions":["Cola","Lemonade","Milkshake"],"category":"drinks"}
{"intent":"recommend","actions":[],"message":"Try our BBQ Bacon Burger - it's a favorite! 🔥","suggestions":["BBQ Bacon Burger","Pepperoni Pizza","Chocolate Brownie"],"category":null}
{"intent":"clear_cart","actions":[],"message":"Cart cleared! Ready for a fresh order.","suggestions":["Add items","Browse menu"],"category":null}`;

const processOrderMessage = async (userMessage, currentCart = []) => {
  try {
    console.log('Creating new Anthropic client for this request...');
    console.log('API Key available:', !!process.env.ANTHROPIC_API_KEY);

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      baseURL: 'https://claude.opuscode.pro/api'
    });

    console.log('Making API call...');
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      temperature: 0,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }]
    });
    console.log('API call successful');

    // Extract text from response
    let responseText = '';
    if (response.content && Array.isArray(response.content)) {
      const textBlock = response.content.find(block => block.type === 'text');
      if (textBlock && textBlock.text) {
        responseText = textBlock.text.trim();
      }
    }

    if (!responseText) {
      return createFallback('Could not understand. Try again?');
    }

    // Clean up response - remove code fences and extra whitespace
    responseText = responseText.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').replace(/```/gi, '').trim();

    // Try to extract just the JSON object
    let jsonStr = responseText;
    const firstBrace = responseText.indexOf('{');
    const lastBrace = responseText.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = responseText.substring(firstBrace, lastBrace + 1);
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('JSON parse error for:', userMessage);
      console.error('Raw:', responseText.substring(0, 200));
      return createFallback("Didn't understand that. Try saying 'add a burger' or 'show drinks'.");
    }

    // Validate and normalize response
    const normalized = {
      intent: ['add_item', 'remove_item', 'update_quantity', 'show_category', 'recommend', 'show_cart', 'clear_cart', 'greeting', 'unknown'].includes(parsed.intent)
        ? parsed.intent
        : 'unknown',
      actions: Array.isArray(parsed.actions) ? parsed.actions.map(a => {
        // Find matching menu item
        const menuItem = menuData.menuItems.find(m =>
          m.id === a.itemId ||
          m.name.toLowerCase() === a.itemName?.toLowerCase() ||
          (a.itemName && m.name.toLowerCase().includes(a.itemName.toLowerCase()))
        );
        return {
          type: ['add', 'remove', 'update'].includes(a.type) ? a.type : 'add',
          itemId: menuItem?.id || a.itemId || 'unknown',
          itemName: menuItem?.name || a.itemName || 'Unknown',
          quantity: typeof a.quantity === 'number' ? a.quantity : 1,
          price: menuItem?.price || a.price || 0
        };
      }) : [],
      message: typeof parsed.message === 'string' && parsed.message.length < 200
        ? parsed.message
        : "I'm here to help you order!",
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : ['Add a burger', 'Show drinks', 'View cart'],
      category: typeof parsed.category === 'string' ? parsed.category : null
    };

    return normalized;

  } catch (error) {
    console.error('Claude API error:', error.message);
    return createFallback("Having trouble. Please try again.");
  }
};

function createFallback(message) {
  return {
    intent: 'unknown',
    actions: [],
    message,
    suggestions: ['Add a burger', 'Show drinks', 'View cart'],
    category: null
  };
}

module.exports = { processOrderMessage };
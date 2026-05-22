const express = require('express');
const router = express.Router();
const { processOrderMessage } = require('../services/claudeService');
const { validateChatRequest } = require('../middleware/validate');

// POST /api/chat
router.post('/', validateChatRequest, async (req, res) => {
  const { message, cart = [], sessionId = 'unknown' } = req.body;

  console.log(`[${new Date().toISOString()}] Session: ${sessionId} | Message: "${message}"`);
  console.log(`API Key present: ${!!process.env.ANTHROPIC_API_KEY}`);

  try {
    const response = await processOrderMessage(message, cart);
    console.log(`[${new Date().toISOString()}] Intent: ${response.intent} | Actions: ${response.actions.length}`);
    res.json(response);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Full error:`, error);
    console.error(`[${new Date().toISOString()}] Error message:`, error.message);
    console.error(`[${new Date().toISOString()}] Error type:`, error.constructor.name);
    res.status(500).json({
      error: 'An error occurred processing your request',
      message: "I'm having trouble right now. Please try again."
    });
  }
});

module.exports = router;
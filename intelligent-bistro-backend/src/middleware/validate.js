const validateChatRequest = (req, res, next) => {
  const { message, cart, sessionId } = req.body;

  // Validate message
  if (!message || typeof message !== 'string') {
    return res.status(400).json({
      error: 'Message is required and must be a string'
    });
  }

  if (message.trim().length === 0) {
    return res.status(400).json({
      error: 'Message cannot be empty'
    });
  }

  if (message.length > 500) {
    return res.status(400).json({
      error: 'Message must be 500 characters or less'
    });
  }

  // Validate cart (optional, but must be array if provided)
  if (cart !== undefined && !Array.isArray(cart)) {
    return res.status(400).json({
      error: 'Cart must be an array'
    });
  }

  // Validate sessionId (optional, but must be string if provided)
  if (sessionId !== undefined && typeof sessionId !== 'string') {
    return res.status(400).json({
      error: 'SessionId must be a string'
    });
  }

  next();
};

module.exports = {
  validateChatRequest
};
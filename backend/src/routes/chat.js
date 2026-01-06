const express = require('express');
const router = express.Router();
const { processMessage, getAvailableSlots } = require('../services/chatbot');

/**
 * POST /api/chat
 * Process a chat message and return AI response
 *
 * Request body:
 * {
 *   message: string,      // User's message
 *   sessionId: string,    // Unique session identifier
 *   history: array        // Optional conversation history
 * }
 *
 * Response:
 * {
 *   response: string,         // AI's response message
 *   state: string,            // Current conversation state
 *   availableSlots: array?,   // Available appointment slots (if applicable)
 *   summary: object?          // Summary for handoff (if applicable)
 * }
 */
router.post('/', (req, res) => {
  try {
    const { message, sessionId, history } = req.body;

    // Validate required fields
    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        error: 'Message is required and must be a string'
      });
    }

    if (!sessionId || typeof sessionId !== 'string') {
      return res.status(400).json({
        error: 'SessionId is required and must be a string'
      });
    }

    // Process the message through the chatbot service
    const result = processMessage(
      message.trim(),
      sessionId,
      history || []
    );

    // Return the response
    return res.json({
      response: result.response,
      state: result.state,
      ...(result.availableSlots && { availableSlots: result.availableSlots }),
      ...(result.summary && { summary: result.summary })
    });

  } catch (error) {
    console.error('Error processing chat message:', error);
    return res.status(500).json({
      error: 'An error occurred processing your message. Please try again.'
    });
  }
});

/**
 * GET /api/chat/slots
 * Get available appointment slots
 *
 * Query parameters:
 * - days: number of days to look ahead (default: 7)
 *
 * Response:
 * {
 *   slots: array of {
 *     id: string,
 *     date: string,
 *     time: string,
 *     dayName: string,
 *     available: boolean
 *   }
 * }
 */
router.get('/slots', (req, res) => {
  try {
    const slots = getAvailableSlots();

    return res.json({
      slots,
      message: 'Available appointment slots retrieved successfully'
    });

  } catch (error) {
    console.error('Error retrieving appointment slots:', error);
    return res.status(500).json({
      error: 'An error occurred retrieving appointment slots. Please try again.'
    });
  }
});

/**
 * GET /api/chat/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'chat',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;

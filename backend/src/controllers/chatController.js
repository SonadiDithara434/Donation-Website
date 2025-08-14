const ragService = require('../services/ragService');
const openaiService = require('../services/openaiService');
const FAQ = require('../models/FAQ');

const chatController = {
  // Handle chat query with OpenAI LLM integration
  async handleQuery(req, res) {
    try {
      const { message, sessionId } = req.body;

      if (!message || message.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a message'
        });
      }

      let response;

      // Try OpenAI first if configured
      if (openaiService.isConfigured()) {
        console.log(`Chat Query (OpenAI): "${message}"`);
        
        try {
          const aiResponse = await openaiService.classifyAndRespond(message);
          
          response = {
            message: aiResponse.response,
            type: aiResponse.type,
            category: aiResponse.category,
            categoryName: aiResponse.categoryName
          };

          console.log(`OpenAI Response - Category: ${aiResponse.category}, Type: ${aiResponse.type}`);
          
        } catch (aiError) {
          console.error('OpenAI error, falling back to FAQ search:', aiError);
          // Fall back to original FAQ search
          response = await this.getFAQResponse(message);
        }
      } else {
        console.log(`Chat Query (FAQ): "${message}" - OpenAI not configured`);
        // Fall back to original FAQ search
        response = await this.getFAQResponse(message);
      }

      return res.json({
        success: true,
        data: {
          response: response.message,
          type: response.type || 'success',
          category: response.category,
          categoryName: response.categoryName,
          sessionId: sessionId || Date.now().toString()
        }
      });

    } catch (error) {
      console.error('Error in handleQuery:', error);
      return res.status(500).json({
        success: false,
        message: 'An error occurred while processing your question'
      });
    }
  },

  // Fallback FAQ response method
  async getFAQResponse(message) {
    try {
      const relevantFAQs = await ragService.searchFAQs(message, 3);
      const ragResponse = ragService.generateResponse(relevantFAQs, message);
      
      return {
        message: ragResponse.message,
        type: ragResponse.type,
        relatedFAQs: relevantFAQs.slice(1)
      };
    } catch (error) {
      console.error('Error in FAQ fallback:', error);
      return {
        message: "I'm sorry, I'm having trouble responding right now. Please try again or contact support.",
        type: 'error'
      };
    }
  },

  // Get FAQs by category
  async getFAQsByCategory(req, res) {
    try {
      const { category } = req.params;
      const faqs = await ragService.getFAQsByCategory(category);

      return res.json({
        success: true,
        data: faqs
      });

    } catch (error) {
      console.error('Error in getFAQsByCategory:', error);
      return res.status(500).json({
        success: false,
        message: 'Error retrieving FAQs'
      });
    }
  },

  // Get popular/common FAQs
  async getCommonFAQs(req, res) {
    try {
      const commonFAQs = await FAQ.find({ isActive: true })
        .sort({ priority: -1 })
        .limit(8)
        .select('question category');

      return res.json({
        success: true,
        data: commonFAQs
      });

    } catch (error) {
      console.error('Error in getCommonFAQs:', error);
      return res.status(500).json({
        success: false,
        message: 'Error retrieving common FAQs'
      });
    }
  },

  // Get service status
  async getServiceStatus(req, res) {
    try {
      const status = {
        openaiConfigured: openaiService.isConfigured(),
        faqCount: await FAQ.countDocuments({ isActive: true }),
        categories: await FAQ.distinct('category', { isActive: true })
      };

      return res.json({
        success: true,
        data: status
      });

    } catch (error) {
      console.error('Error in getServiceStatus:', error);
      return res.status(500).json({
        success: false,
        message: 'Error retrieving service status'
      });
    }
  }
};

module.exports = chatController;

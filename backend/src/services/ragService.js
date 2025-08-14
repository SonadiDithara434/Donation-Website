const FAQ = require('../models/FAQ');

class RAGService {
  // Simple text similarity using Jaccard similarity
  calculateSimilarity(text1, text2) {
    const words1 = new Set(text1.toLowerCase().split(/\W+/).filter(word => word.length > 2));
    const words2 = new Set(text2.toLowerCase().split(/\W+/).filter(word => word.length > 2));
    
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  // Enhanced search with multiple strategies
  async searchFAQs(query, limit = 5) {
    try {
      const normalizedQuery = query.toLowerCase().trim();
      
      // Strategy 1: MongoDB text search (primary)
      const textSearchResults = await FAQ.find(
        { $text: { $search: normalizedQuery }, isActive: true },
        { score: { $meta: 'textScore' } }
      )
      .sort({ score: { $meta: 'textScore' }, priority: -1 })
      .limit(limit);

      // Strategy 2: Keyword matching (secondary)
      const keywordResults = await FAQ.find({
        keywords: { $in: normalizedQuery.split(/\W+/).filter(word => word.length > 2) },
        isActive: true
      }).sort({ priority: -1 }).limit(limit);

      // Strategy 3: Category-based fallback
      const categoryResults = await FAQ.find({
        isActive: true
      }).sort({ priority: -1 }).limit(10);

      // Combine and deduplicate results
      const allResults = [...textSearchResults, ...keywordResults];
      const uniqueResults = Array.from(
        new Map(allResults.map(faq => [faq._id.toString(), faq])).values()
      );

      // If we have good text search results, use them
      if (uniqueResults.length > 0) {
        return uniqueResults.slice(0, limit);
      }

      // Fallback to similarity scoring
      const similarityResults = [];
      for (const faq of categoryResults) {
        const similarity = this.calculateSimilarity(normalizedQuery, faq.question + ' ' + faq.keywords.join(' '));
        if (similarity > 0.1) { // Threshold for relevance
          similarityResults.push({
            ...faq.toObject(),
            similarity
          });
        }
      }

      return similarityResults
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, limit);

    } catch (error) {
      console.error('Error in searchFAQs:', error);
      throw error;
    }
  }

  // Get FAQ by category
  async getFAQsByCategory(category, limit = 10) {
    try {
      return await FAQ.find({ category, isActive: true })
        .sort({ priority: -1, createdAt: -1 })
        .limit(limit);
    } catch (error) {
      console.error('Error getting FAQs by category:', error);
      throw error;
    }
  }

  // Generate response with context
  generateResponse(faqs, originalQuery) {
    if (faqs.length === 0) {
      return {
        message: "I'm sorry, I couldn't find a specific answer to your question. Here are some common topics I can help with:\n\n• Donation process and steps\n• Ethics and transparency\n• Platform features and navigation\n• Account management\n• Security and privacy\n\nCould you please rephrase your question or ask about one of these topics?",
        faqs: [],
        type: 'fallback'
      };
    }

    const primaryFAQ = faqs[0];
    let response = primaryFAQ.answer;

    // If we have multiple relevant FAQs, mention them
    if (faqs.length > 1) {
      response += "\n\n**Related topics you might find helpful:**\n";
      faqs.slice(1, 3).forEach((faq, index) => {
        response += `${index + 2}. ${faq.question}\n`;
      });
    }

    return {
      message: response,
      faqs: faqs,
      type: 'success',
      primaryQuestion: primaryFAQ.question
    };
  }
}

module.exports = new RAGService();

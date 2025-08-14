const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    // Predefined categories and their knowledge base
    this.categories = {
      donation_process: {
        name: "Donation Process",
        knowledge: `
**How to Make Donations on Healthcare Platform:**

1. **Browse Requests**: Visit the Requests page to see active hospital funding requests
2. **Select Request**: Click on any request that interests you to view full details
3. **Review Details**: Check the hospital, required amount, purpose, and urgency
4. **Donate**: Click "Donate Now" button and enter your contribution amount
5. **Confirm**: Review and confirm your donation

**Requirements:**
- Must have a registered donor account
- No minimum donation amount - every contribution helps
- Donations go directly to verified hospitals
- You'll receive instant confirmation

**Tracking:**
- View all donations in your donor dashboard
- Track request progress and completion status
- See total impact and contribution history
- Get updates on how funds are used
        `
      },
      data_security: {
        name: "Data Security",
        knowledge: `
**Your Data Security on Healthcare Platform:**

**Password Protection:**
- All passwords encrypted with industry-standard bcrypt hashing
- Never stored in plain text
- Secure login process with validation

**Personal Information:**
- Minimal data collection - only what's needed for donations
- Secure database storage with encryption
- No sharing with third parties
- HTTPS encryption for all data transmission

**Privacy Measures:**
- Role-based access control
- Regular security updates and monitoring
- Secure session management
- Data protection compliance

**What We Store:**
- Basic profile information (name, email)
- Donation history for your tracking
- Hospital verification details (for hospitals only)
- No financial/payment details stored permanently

Your privacy and security are our top priorities in facilitating healthcare donations.
        `
      },
      hospital_verification: {
        name: "Hospital Verification",
        knowledge: `
**Hospital Verification Process:**

**Verification Requirements:**
- Valid hospital license verification
- Contact person verification (medical personnel)
- Institution legitimacy checks
- Physical address and registration verification
- Ongoing compliance monitoring

**What This Means:**
- Only legitimate, registered hospitals can create funding requests
- All hospital details are verified before approval
- Regular monitoring of hospital activity
- Transparent hospital information displayed on requests

**Trust Indicators:**
- Verified badge on hospital profiles
- License numbers displayed
- Contact person credentials shown
- Institution registration details
- Track record of successful fund utilization

**Quality Assurance:**
- Manual review of all hospital applications
- Documentation verification required
- Reference checks with medical authorities
- Ongoing monitoring of request legitimacy

You can trust that all hospitals on our platform are legitimate healthcare institutions committed to serving their communities.
        `
      },
      platform_overview: {
        name: "Platform Overview",
        knowledge: `
**How Healthcare Donation Platform Works:**

**Our Mission:**
Connect generous donors with hospitals needing medical equipment and supplies to improve healthcare services for communities.

**The Process:**
1. **Hospitals** create funding requests for medical equipment, supplies, or infrastructure
2. **Donors** browse these requests and contribute any amount they choose
3. **Funds** go directly to hospitals for the stated medical purposes
4. **Transparency** through real-time tracking and progress updates

**Platform Features:**
- Role-based accounts (Donors, Hospitals, Admins)
- Real-time donation tracking and progress
- Comprehensive dashboards for all users
- Request filtering by category, urgency, location
- Secure donation processing
- Impact tracking and reporting

**Benefits:**
- **For Donors**: Easy way to support healthcare, transparent impact tracking
- **For Hospitals**: Direct access to funding for critical medical needs
- **For Communities**: Improved healthcare services and equipment availability

**Safety & Trust:**
- Verified hospital partnerships only
- Transparent fund allocation
- Real-time progress tracking
- Secure, encrypted transactions
        `
      },
      ethical_concerns: {
        name: "Ethical Concerns",
        knowledge: `
**Ethical Framework for Healthcare Donations:**

**Transparency Principles:**
- Complete visibility into fund allocation
- Real-time tracking of donation progress
- Hospital verification and legitimacy checks
- Clear reporting on fund utilization
- Open communication about platform operations

**Accountability Measures:**
- Verified hospital partnerships only
- Detailed request justifications required
- Progress updates and completion reports
- Community impact tracking
- Regular auditing of fund distribution

**Ethical Guidelines:**
- No discrimination in hospital partnerships
- Equal access to platform for all legitimate healthcare institutions
- Priority given to urgent medical needs
- Respect for donor preferences and choices
- Protection of patient privacy in all communications

**Social Impact:**
- Focus on improving healthcare access for underserved communities
- Support for essential medical equipment and supplies
- Sustainable healthcare infrastructure development
- Emergency medical response capabilities

**Donor Rights:**
- Full transparency about where donations go
- Right to choose which requests to support
- Access to impact reports and outcomes
- Privacy protection for personal information
- No pressure or obligation to donate specific amounts

Our platform operates with the highest ethical standards to ensure every donation makes a meaningful, positive impact on healthcare services.
        `
      }
    };

    this.systemPrompt = `You are a helpful healthcare donation platform assistant. Your role is to:

1. CLASSIFY user questions into one of these 5 categories:
   - donation_process: How to donate, steps, requirements
   - data_security: Privacy, security, data protection
   - hospital_verification: Hospital legitimacy, trust, verification
   - platform_overview: How platform works, general information
   - ethical_concerns: Ethics, transparency, accountability

2. RESPOND appropriately:
   - If question fits a category: Provide helpful, comprehensive answer using the knowledge base
   - If question is outside scope: Politely decline and redirect to appropriate support

3. GUIDELINES:
   - Be helpful, professional, and concise
   - Focus on healthcare donation context
   - Don't answer questions unrelated to the platform
   - Always encourage legitimate healthcare donations
   - Maintain user trust and confidence

Categories you can help with:
- Donation process and steps
- Data security and privacy
- Hospital verification and trust
- Platform overview and how it works
- Ethical concerns and transparency

For anything else, politely redirect to support or suggest they contact platform administrators.`;
  }

  async classifyAndRespond(userQuestion) {
    try {
      if (!this.openai) {
        throw new Error('OpenAI not configured. Please set OPENAI_API_KEY environment variable.');
      }

      const classificationPrompt = `
Classify this user question into one of these categories or "out_of_scope":

Categories:
- donation_process: Questions about how to donate, steps, requirements
- data_security: Questions about privacy, security, data protection  
- hospital_verification: Questions about hospital legitimacy, trust, verification
- platform_overview: Questions about how the platform works, general info
- ethical_concerns: Questions about ethics, transparency, accountability

User Question: "${userQuestion}"

Respond with ONLY the category name (donation_process, data_security, hospital_verification, platform_overview, ethical_concerns, or out_of_scope).
`;

      // Step 1: Classify the question
      const classificationResponse = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a question classifier. Respond with only the category name." },
          { role: "user", content: classificationPrompt }
        ],
        max_tokens: 50,
        temperature: 0.1
      });

      const category = classificationResponse.choices[0].message.content.trim().toLowerCase();

      // Step 2: Handle out of scope
      if (category === 'out_of_scope' || !this.categories[category]) {
        return {
          category: 'out_of_scope',
          response: "I apologize, but I can only help with questions related to our healthcare donation platform. I can assist you with:\n\n• How to make donations\n• Data security and privacy\n• Hospital verification process\n• How our platform works\n• Ethical concerns and transparency\n\nFor other questions, please contact our support team or platform administrators. Is there anything about healthcare donations I can help you with?",
          type: 'out_of_scope'
        };
      }

      // Step 3: Generate comprehensive answer using category knowledge
      const answerPrompt = `
User Question: "${userQuestion}"
Category: ${category}

Context and Knowledge Base:
${this.categories[category].knowledge}

Instructions:
- Provide a helpful, comprehensive answer to the user's question
- Use the knowledge base above as your primary source
- Be professional and encouraging about healthcare donations
- Keep the response focused and well-structured
- If the question has multiple parts, address each part
- End with an encouraging note about supporting healthcare

Generate a helpful response:`;

      const answerResponse = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: this.systemPrompt },
          { role: "user", content: answerPrompt }
        ],
        max_tokens: 400,
        temperature: 0.7
      });

      return {
        category: category,
        response: answerResponse.choices[0].message.content.trim(),
        type: 'success',
        categoryName: this.categories[category].name
      };

    } catch (error) {
      console.error('OpenAI Service Error:', error);
      
      // Fallback response
      return {
        category: 'error',
        response: "I'm sorry, I'm experiencing technical difficulties right now. Here are the main topics I can help with:\n\n• How to make donations\n• Data security and privacy\n• Hospital verification\n• Platform overview\n• Ethical concerns\n\nPlease try asking your question again, or contact support if the issue persists.",
        type: 'fallback'
      };
    }
  }

  // Quick method to check if OpenAI is configured
  isConfigured() {
    return !!process.env.OPENAI_API_KEY;
  }
}

module.exports = new OpenAIService();

require('dotenv').config();
const mongoose = require('mongoose');
const FAQ = require('./src/models/FAQ');

// Connect to database
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

// FAQ data for healthcare donation platform
const faqData = [
  // Donation Process FAQs
  {
    question: "How do I make a donation on the platform?",
    answer: "To make a donation:\n1. Browse available requests on the home page or requests page\n2. Click on a request that interests you\n3. Click the 'Donate Now' button\n4. Enter your donation amount\n5. Confirm your donation\n\nYour contribution will be tracked in your donor dashboard, and you'll receive confirmation of your donation.",
    keywords: ["donation", "donate", "how to donate", "make donation", "process", "steps"],
    category: "donation_process",
    priority: 10
  },
  {
    question: "What information do I need to provide when donating?",
    answer: "When making a donation, you'll need:\n• A registered account on our platform\n• The donation amount you wish to contribute\n• Confirmation of the specific request you're supporting\n\nWe keep the process simple while maintaining transparency about where your donation goes.",
    keywords: ["information", "details", "required", "donation details", "what need"],
    category: "donation_process",
    priority: 8
  },
  {
    question: "Can I track my donation history?",
    answer: "Yes! Once you're logged in as a donor, you can:\n• View your complete donation history in your dashboard\n• See the status of requests you've supported\n• Track the total amount you've contributed\n• View which hospitals you've helped\n\nYour donor dashboard provides a complete overview of your charitable contributions.",
    keywords: ["track", "history", "dashboard", "donations", "view", "status"],
    category: "donation_process",
    priority: 9
  },

  // Ethics & Transparency FAQs
  {
    question: "How do I know my donation reaches the intended hospital?",
    answer: "We ensure transparency through:\n• Direct connection with verified hospitals\n• Real-time tracking of donation progress\n• Hospital verification process before they can create requests\n• Detailed reporting on fund allocation\n• Regular updates on request status\n\nEach hospital must be approved and verified before they can receive donations through our platform.",
    keywords: ["transparency", "reaches hospital", "trust", "verification", "tracking"],
    category: "ethics",
    priority: 10
  },
  {
    question: "Are the hospitals on your platform legitimate?",
    answer: "Yes, all hospitals go through a verification process:\n• Hospital license verification\n• Contact person verification\n• Institution legitimacy checks\n• Ongoing monitoring\n\nOnly approved hospitals can create funding requests. You can see hospital details and verification status on each request page.",
    keywords: ["legitimate", "verified", "hospital verification", "trust", "authentic"],
    category: "ethics",
    priority: 9
  },
  {
    question: "What happens if a funding request is not fully met?",
    answer: "If a request doesn't reach its funding goal:\n• Partial funding still goes to the hospital for the stated purpose\n• Hospitals can use partial funds for scaled-down versions of their request\n• The request remains open until the deadline expires\n• Donors are notified of the final status\n\nAll donations, even partial ones, make a meaningful impact on healthcare services.",
    keywords: ["partial funding", "not fully met", "incomplete", "goal not reached"],
    category: "ethics",
    priority: 7
  },

  // Platform Features FAQs
  {
    question: "How do I create an account?",
    answer: "To create an account:\n1. Click 'Sign Up' on the login page\n2. Choose your role (Donor or Hospital)\n3. Fill in your personal information\n4. Create a secure password\n5. Complete the registration\n\nFor hospital accounts, you'll need additional verification information like license numbers and contact details.",
    keywords: ["create account", "sign up", "register", "new account"],
    category: "account",
    priority: 8
  },
  {
    question: "What's the difference between donor and hospital accounts?",
    answer: "**Donor Accounts:**\n• Browse and donate to requests\n• Track donation history\n• View personal impact statistics\n\n**Hospital Accounts:**\n• Create funding requests\n• Manage active campaigns\n• Track received donations\n• Require verification process\n\nBoth account types have dedicated dashboards with role-specific features.",
    keywords: ["donor account", "hospital account", "difference", "account types"],
    category: "platform_features",
    priority: 7
  },
  {
    question: "How do I browse donation requests?",
    answer: "You can browse requests by:\n• Visiting the 'Requests' page to see all active requests\n• Using filters to find specific types (medical equipment, supplies, etc.)\n• Searching by urgency level (urgent, high, medium, low)\n• Viewing requests by specific hospitals\n• Sorting by funding progress or deadline\n\nEach request shows detailed information about what's needed and why.",
    keywords: ["browse requests", "find requests", "search", "filter", "requests page"],
    category: "platform_features",
    priority: 8
  },

  // Security & Privacy FAQs
  {
    question: "Is my personal information secure?",
    answer: "Yes, we take security seriously:\n• All passwords are encrypted using industry-standard hashing\n• Personal data is stored securely\n• We don't share your information with third parties\n• Secure connections (HTTPS) for all data transmission\n• Regular security updates and monitoring\n\nWe collect only the information necessary to facilitate donations and provide our services.",
    keywords: ["security", "personal information", "privacy", "safe", "secure"],
    category: "security",
    priority: 9
  },
  {
    question: "Can I change my password?",
    answer: "Yes, you can change your password by:\n1. Logging into your account\n2. Going to your profile settings\n3. Selecting 'Change Password'\n4. Entering your current password and new password\n5. Confirming the change\n\nMake sure to use a strong password with at least 6 characters for security.",
    keywords: ["change password", "password", "update password", "security"],
    category: "security",
    priority: 6
  },

  // General FAQs
  {
    question: "What types of medical requests can hospitals create?",
    answer: "Hospitals can request funding for:\n• Medical equipment (diagnostic tools, machines, etc.)\n• Medical supplies (consumables, protective equipment)\n• Infrastructure improvements (renovation, technology upgrades)\n• Emergency needs (urgent equipment replacement)\n• Training and education resources\n\nEach request must include detailed justification and intended use of funds.",
    keywords: ["medical requests", "equipment", "supplies", "hospital needs", "types"],
    category: "general",
    priority: 7
  },
  {
    question: "How can I contact support?",
    answer: "You can get help by:\n• Using this chat assistant for common questions\n• Checking our FAQ sections\n• Contacting platform administrators through the admin panel\n• Looking for contact information in your dashboard\n\nFor technical issues, please provide as much detail as possible about the problem you're experiencing.",
    keywords: ["contact", "support", "help", "assistance", "contact support"],
    category: "general",
    priority: 6
  },
  {
    question: "Is there a minimum donation amount?",
    answer: "There is no minimum donation amount! Every contribution, no matter how small, makes a difference in supporting healthcare services.\n\nWhether you can donate $5 or $500, your generosity helps hospitals acquire the medical resources they need to serve their communities better.",
    keywords: ["minimum donation", "small donation", "amount", "minimum"],
    category: "donation_process",
    priority: 6
  }
];

async function seedFAQs() {
  try {
    await connectDB();
    
    // Clear existing FAQs (optional - comment out if you want to preserve existing data)
    console.log('🗑️  Clearing existing FAQs...');
    await FAQ.deleteMany({});
    
    // Insert new FAQ data
    console.log('🌱 Seeding FAQ data...');
    const insertedFAQs = await FAQ.insertMany(faqData);
    
    console.log(`✅ Successfully seeded ${insertedFAQs.length} FAQs`);
    console.log('\n📊 FAQ Categories:');
    
    // Show summary by category
    const categories = await FAQ.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} FAQs`);
    });
    
    console.log('\n🎉 FAQ seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding FAQs:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run if called directly
if (require.main === module) {
  seedFAQs();
}

module.exports = seedFAQs;

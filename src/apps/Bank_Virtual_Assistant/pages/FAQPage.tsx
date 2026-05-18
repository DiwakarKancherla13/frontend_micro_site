import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const FAQPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "How do I check my account balance?",
      answer: "You can check your account balance by logging into online banking, using our mobile app, or asking our virtual assistant in the chat.",
      category: "Accounts"
    },
    {
      question: "How do I transfer money between accounts?",
      answer: "To transfer money, go to the 'Transfers' section in your online banking or mobile app. Select the source and destination accounts, enter the amount, and confirm the transfer.",
      category: "Transfers"
    },
    {
      question: "What should I do if I forget my password?",
      answer: "Click on 'Forgot Password' on the login page. You'll receive instructions via email or SMS to reset your password securely.",
      category: "Security"
    },
    {
      question: "How can I update my contact information?",
      answer: "Log into your account, go to 'Profile Settings', and update your contact information. Some changes may require verification.",
      category: "Account Settings"
    },
    {
      question: "What are the customer service hours?",
      answer: "Our customer service is available 24/7 for urgent matters. Standard support is available Monday to Friday, 8 AM to 8 PM, and Saturday 9 AM to 5 PM.",
      category: "Support"
    },
    {
      question: "How do I report a lost or stolen card?",
      answer: "Immediately call our 24/7 helpline at 0800-123-4567 or use the 'Report Lost Card' feature in your mobile app to block your card instantly.",
      category: "Security"
    },
    {
      question: "What types of accounts do you offer?",
      answer: "We offer current accounts, savings accounts, ISAs, business accounts, and various mortgage products. Contact us to find the best option for your needs.",
      category: "Accounts"
    },
    {
      question: "How do I set up direct debits?",
      answer: "You can set up direct debits through online banking under 'Payments & Transfers', or by completing a Direct Debit Instruction form with the organization you're paying.",
      category: "Payments"
    }
  ];

  const filteredFaqs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleExpanded = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Enhanced Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/Bank_Virtual_Assistant")}
            className="mb-4 gap-2 hover:bg-primary/10 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Chat
          </Button>

          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-primary/10 rounded-xl">
              <HelpCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Frequently Asked Questions</h1>
              <p className="text-slate-600">
                Find answers to common questions about our banking services
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              placeholder="Search FAQs by keyword or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 text-base border-slate-300 focus:border-primary focus:ring-primary shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* FAQ List */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {filteredFaqs.length === 0 ? (
            <Card className="p-12 text-center bg-white border-slate-200">
              <HelpCircle className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No FAQs found</h3>
              <p className="text-slate-600">
                Try searching with different keywords or{" "}
                <Button
                  variant="link"
                  onClick={() => navigate("/Bank_Virtual_Assistant/contact-support")}
                  className="p-0 h-auto text-primary hover:underline"
                >
                  contact support
                </Button>
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredFaqs.map((faq, index) => (
                <Card
                  key={index}
                  className="bg-white border border-slate-200 hover:border-primary/50 hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <button
                    onClick={() => toggleExpanded(index)}
                    className="w-full text-left p-6 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                            {faq.category}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-1">
                          {faq.question}
                        </h3>
                        {expandedIndex === index && (
                          <p className="text-slate-600 leading-relaxed mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                      <div className="flex-shrink-0 mt-1">
                        {expandedIndex === index ? (
                          <ChevronUp className="h-5 w-5 text-primary" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </button>
                </Card>
              ))}
            </div>
          )}

          {/* Results Count */}
          {searchTerm && filteredFaqs.length > 0 && (
            <p className="text-center text-sm text-slate-500 mt-6">
              Showing {filteredFaqs.length} of {faqs.length} FAQs
            </p>
          )}
        </div>
      </div>

      {/* Enhanced Footer */}
      <div className="bg-white border-t border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-primary/5 rounded-xl border border-primary/20">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">Still need help?</h3>
              <p className="text-sm text-slate-600">
                Our support team is available 24/7 to assist you
              </p>
            </div>
            <Button
              onClick={() => navigate("/Bank_Virtual_Assistant/contact-support")}
              className="bg-primary hover:bg-primary/90 text-white px-6 shadow-sm"
            >
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

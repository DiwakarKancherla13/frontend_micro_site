import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Phone, Mail, MessageCircle, MapPin, Clock, Headphones, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const ContactSupportPage = () => {
  const navigate = useNavigate();

  const contactMethods = [
    {
      icon: Phone,
      title: "Phone Support",
      description: "Speak with our support team",
      details: [
        "General Enquiries: 0800 123 4567",
        "Lost/Stolen Cards: 0800 765 4321",
        "International: +44 20 1234 5678"
      ],
      action: "Call Now",
      color: "blue"
    },
    {
      icon: MessageCircle,
      title: "Live Chat",
      description: "Chat with us in real-time",
      details: [
        "Available 24/7",
        "Average response time: 2 minutes",
        "Instant support for most queries"
      ],
      action: "Start Chat",
      color: "green"
    },
    {
      icon: Mail,
      title: "Email Support",
      description: "Send us a detailed message",
      details: [
        "support@Banksbank.com",
        "Response within 24 hours",
        "Perfect for non-urgent queries"
      ],
      action: "Send Email",
      color: "purple"
    },
    {
      icon: MapPin,
      title: "Branch Locator",
      description: "Visit us in person",
      details: [
        "Find your nearest branch",
        "Book an appointment",
        "Face-to-face support"
      ],
      action: "Find Branch",
      color: "orange"
    }
  ];

  const supportHours = [
    { day: "Monday - Friday", hours: "8:00 AM - 8:00 PM", status: "open" },
    { day: "Saturday", hours: "9:00 AM - 5:00 PM", status: "open" },
    { day: "Sunday", hours: "10:00 AM - 4:00 PM", status: "open" },
    { day: "Bank Holidays", hours: "Closed", status: "closed" }
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }

        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 25px -5px rgba(0, 134, 79, 0.1), 0 10px 10px -5px rgba(0, 134, 79, 0.04);
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
      `}</style>

      {/* Enhanced Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/Bank_Virtual_Assistant")}
            className="mb-4 gap-2 hover:bg-primary/10 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Chat
          </Button>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Headphones className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Contact Support</h1>
              <p className="text-slate-600 text-sm">
                We're here to help. Choose the best way to reach us.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Methods */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
          {/* Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {contactMethods.map((method, index) => (
              <Card
                key={index}
                className="p-6 glass-effect shadow-lg card-hover border-slate-200 hover:border-primary/50 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <method.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">
                        {method.title}
                      </h3>
                      <p className="text-slate-600 text-sm">
                        {method.description}
                      </p>
                    </div>
                  </div>

                  <Separator className="mb-4" />

                  <ul className="space-y-2 mb-6 flex-1">
                    {method.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  <Button className="w-full bg-primary hover:bg-primary/90 text-white shadow-sm">
                    {method.action}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Support Hours */}
          <Card className="p-6 glass-effect shadow-lg border-slate-200 animate-slide-up" style={{ animationDelay: "0.4s" }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900">Support Hours</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              {supportHours.map((schedule, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${schedule.status === 'open' ? 'bg-green-500' : 'bg-slate-400'}`} />
                    <span className="text-slate-900 font-medium text-sm">{schedule.day}</span>
                  </div>
                  <span className={`text-sm font-semibold ${schedule.status === 'open' ? 'text-slate-700' : 'text-slate-500'}`}>
                    {schedule.hours}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 animate-pulse" />
              <p className="text-sm text-slate-700">
                <span className="font-semibold">24/7 Emergency Services:</span> Card blocking and fraud reporting available anytime
              </p>
            </div>
          </Card>

          {/* Before You Contact Us */}
          <Card className="p-6 glass-effect shadow-lg border-primary/20 bg-primary/5 animate-slide-up" style={{ animationDelay: "0.5s" }}>
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full" />
              Before You Contact Us
            </h3>
            <p className="text-slate-600 text-sm mb-4">
              To help us assist you faster, please have the following ready:
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              {[
                "Your account number or customer ID",
                "Details of your query or issue",
                "Any relevant transaction references",
                "Your registered phone number for verification"
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Help Section */}
          <Card className="p-6 glass-effect shadow-lg border-slate-200 animate-slide-up" style={{ animationDelay: "0.6s" }}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Need quick answers?</h3>
                <p className="text-sm text-slate-600">
                  Check our FAQ section for instant solutions to common questions
                </p>
              </div>
              <Button
                onClick={() => navigate("/Bank_Virtual_Assistant/faqs")}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                Visit FAQ
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

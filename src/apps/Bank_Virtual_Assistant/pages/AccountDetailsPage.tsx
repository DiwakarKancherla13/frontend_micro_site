import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  Shield,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Customer } from "../services/customerService";
import {
  getCustomerDetails,
  formatCurrency,
  formatDate,
} from "../services/customerService";

export const AccountDetailsPage = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomer = async () => {
      setLoading(true);
      const data = await getCustomerDetails();
      setCustomer(data);
      setLoading(false);
    };
    loadCustomer();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading account details...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">No account data available</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-slate-50">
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

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }

        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }

        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 25px -5px rgba(0, 134, 79, 0.1), 0 10px 10px -5px rgba(0, 134, 79, 0.04);
        }

        .gradient-card {
          background: linear-gradient(135deg, #00864F 0%, #1A3A52 100%);
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/Bank_Virtual_Assistant")}
          className="gap-2 hover:bg-primary/10 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Chat
        </Button>

        {/* Header */}
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-slate-900">
              Account Overview
            </h1>
          </div>
          <p className="text-slate-600 text-sm">
            Welcome back, {customer.name.split(" ")[0]}
          </p>
        </div>

        {/* Account Summary Card */}
        <Card className="gradient-card text-white p-6 card-hover animate-slide-up border-0 shadow-2xl" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-white/80 text-xs font-medium mb-1">Account Number</p>
              <h2 className="text-xl font-bold tracking-wider">
                {customer.account_number.toString().padStart(8, "0")}
              </h2>
            </div>
            <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm hover:bg-white/30 text-xs">
              {customer.status.toUpperCase()}
            </Badge>
          </div>

          <Separator className="bg-white/20 mb-4" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-white/70 text-xs mb-1">Customer ID</p>
              <p className="text-sm font-semibold">{customer.customer_id}</p>
            </div>
            <div>
              <p className="text-white/70 text-xs mb-1">Member Since</p>
              <p className="text-sm font-semibold">{formatDate(customer.registration_date)}</p>
            </div>
          </div>
        </Card>

        {/* Card Details & Spending */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Card Details */}
          <Card className="p-5 card-hover glass-effect animate-slide-up shadow-lg" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Card Details</h3>
            </div>

            <div className="space-y-3">
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl p-4 text-white shadow-lg">
                <div className="mb-6">
                  <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Card Number</p>
                  <p className="text-lg font-mono tracking-widest">{customer.card_number}</p>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Cardholder</p>
                    <p className="text-xs font-semibold uppercase tracking-wide">{customer.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Type</p>
                    <Badge className="bg-white/20 text-white border-white/30 text-xs">
                      {customer.card_type.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Monthly Spending */}
          <Card className="p-5 card-hover glass-effect animate-slide-up shadow-lg" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Spending Insights</h3>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-slate-600 text-xs mb-1">Average Monthly Spend</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(customer.average_monthly_spend)}
                </p>
              </div>

              <Separator />

              <div>
                <p className="text-slate-600 text-xs mb-2 font-medium">Frequent Merchants</p>
                <div className="flex flex-wrap gap-2">
                  {customer.typical_merchants.map((merchant: string, index: number) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 text-xs"
                    >
                      {merchant}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Customer Profile */}
        <Card className="p-5 card-hover glass-effect animate-slide-up shadow-lg" style={{ animationDelay: "0.4s" }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <User className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Profile Information</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Mail className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-600 text-xs mb-1">Email Address</p>
                <p className="text-slate-900 font-medium text-sm">{customer.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Phone className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-600 text-xs mb-1">Phone Number</p>
                <p className="text-slate-900 font-medium text-sm">{customer.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <MapPin className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-600 text-xs mb-1">Typical Location</p>
                <p className="text-slate-900 font-medium text-sm">{customer.typical_location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Calendar className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-600 text-xs mb-1">Registration Date</p>
                <p className="text-slate-900 font-medium text-sm">{formatDate(customer.registration_date)}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Security Info */}
        <Card className="p-5 card-hover glass-effect animate-slide-up border-primary/20 shadow-lg" style={{ animationDelay: "0.5s" }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Shield className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Security Status</h3>
              <p className="text-xs text-slate-600">Your account is secure and monitored 24/7</p>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-3">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-1 animate-pulse" />
              <div>
                <p className="text-xs text-slate-700 mb-1">
                  <span className="font-semibold">Typical Login IP:</span> {customer.typical_login_ip}
                </p>
                <p className="text-xs text-slate-600">
                  We monitor login activity from unusual locations or devices to protect your account.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CreditCard, FileText, HelpCircle, Phone, PlusCircle, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SidebarProps {
  onNewChat: () => void;
}

export const Sidebar = ({ onNewChat }: SidebarProps) => {
  const navigate = useNavigate();

  const quickActions = [
    {
      icon: CreditCard,
      label: "Account Details",
      id: "account",
      path: "/Bank_Virtual_Assistant/account-details",
    },
    {
      icon: FileText,
      label: "Recent Transactions",
      id: "transactions",
      path: "/Bank_Virtual_Assistant/transactions",
    },
  ];

  const supportActions = [
    { icon: HelpCircle, label: "FAQs", id: "faqs", path: "/Bank_Virtual_Assistant/faqs" },
    {
      icon: Phone,
      label: "Contact Support",
      id: "support",
      path: "/Bank_Virtual_Assistant/contact-support",
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4">
        <Button
          onClick={onNewChat}
          className="w-full bg-green-500 hover:bg-green-600 text-white gap-2"
        >
          <PlusCircle className="h-4 w-4 bg-green-500 text-white" />
          New Conversation
        </Button>
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
            Quick Actions
          </h3>
          <div className="space-y-1">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                onClick={() => navigate(action.path)}
                className="w-full justify-start items-center gap-3 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 h-10 px-3 py-2"
              >
                <action.icon className="h-4 w-4 text-primary flex-shrink-0" />
                <span className="flex-1 text-left leading-none">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
            Support
          </h3>
          <div className="space-y-1">
            {supportActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                onClick={() => navigate(action.path)}
                className="w-full justify-start items-center gap-3 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 h-10 px-3 py-2"
              >
                <action.icon className="h-4 w-4 text-primary flex-shrink-0" />
                <span className="flex-1 text-left leading-none">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Recent Chats */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
            Recent Chats
          </h3>
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-start items-center gap-3 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 text-left h-10 px-3 py-2"
            >
              <MessageSquare className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="truncate flex-1 leading-none">Account balance inquiry</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start items-center gap-3 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 text-left h-10 px-3 py-2"
            >
              <MessageSquare className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="truncate flex-1 leading-none">Transfer assistance</span>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
};

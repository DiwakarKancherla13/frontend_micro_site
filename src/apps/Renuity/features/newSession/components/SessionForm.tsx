"use client";

import * as React from "react";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";
import { Input } from "@/apps/Renuity/shadcn/components/ui/input";
import { Phone, User, MapPin, Target } from "lucide-react";
import { MakeCallRequest } from "../types";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";

interface SessionFormProps {
  onSubmit: (data: MakeCallRequest) => void;
  isSubmitting?: boolean;
}

const SessionForm: React.FC<SessionFormProps> = ({
  onSubmit,
  isSubmitting = false,
}) => {
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [prefix, setPrefix] = React.useState("");
  const [customerName, setCustomerName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [purpose, setPurpose] = React.useState("");
  const [error, setError] = React.useState("");

  const validateForm = (): boolean => {
    if (!phoneNumber.trim()) {
      setError("Phone number is required");
      return false;
    }
    if (!prefix.trim()) {
      setError("Prefix is required");
      return false;
    }
    if (!customerName.trim()) {
      setError("Customer name is required");
      return false;
    }
    if (!address.trim()) {
      setError("Address is required");
      return false;
    }
    if (!purpose.trim()) {
      setError("Purpose is required");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Construct context as stringified JSON with prefix, name, address, and purpose
      const contextData = {
        prefix: prefix.trim(),
        name: customerName.trim(),
        address: address.trim(),
        purpose: purpose.trim(),
      };
      const contextString = JSON.stringify(contextData);

      onSubmit({
        phone_number: phoneNumber.trim(),
        customer_name: customerName.trim(),
        prefix: prefix.trim(),
        context: contextString,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 max-w-md w-full"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="phone" className="text-sm font-medium text-foreground">
          Phone Number
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="phone"
            type="tel"
            placeholder="Enter phone number with country code"
            value={phoneNumber}
            onChange={(e) => {
              setPhoneNumber(e.target.value);
              if (error) setError("");
            }}
            className="pl-10"
            disabled={isSubmitting}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Please type the number with country code (e.g., +918650140002)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="customer-name"
          className="text-sm font-medium text-foreground"
        >
          Customer Name
        </label>
        <div className="flex gap-2">
          <div className="relative flex-shrink-0 w-24">
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => {
                setPrefix(e.target.value);
                if (error) setError("");
              }}
              disabled={isSubmitting}
              className={cn(
                "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
                "cursor-pointer appearance-none pr-8"
              )}
            >
              <option value="">Select</option>
              <option value="Mr.">Mr.</option>
              <option value="Ms.">Ms.</option>
            </select>
            <div className="pointer-events-none absolute right-2 top-1/2 transform -translate-y-1/2">
              <svg
                className="w-4 h-4 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
          <div className="relative flex-1">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="customer-name"
              type="text"
              placeholder="Enter customer name"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (error) setError("");
              }}
              className="pl-10"
              disabled={isSubmitting}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="address"
          className="text-sm font-medium text-foreground"
        >
          Address
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="address"
            type="text"
            placeholder="Enter address"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (error) setError("");
            }}
            className="pl-10"
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="purpose"
          className="text-sm font-medium text-foreground"
        >
          Purpose
        </label>
        <div className="relative">
          <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="purpose"
            type="text"
            placeholder="Enter purpose"
            value={purpose}
            onChange={(e) => {
              setPurpose(e.target.value);
              if (error) setError("");
            }}
            className="pl-10"
            disabled={isSubmitting}
          />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Starting Call..." : "Start this call"}
      </Button>
    </form>
  );
};

export default SessionForm;

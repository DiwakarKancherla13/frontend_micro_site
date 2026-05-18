"use client";

import * as React from "react";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";

type TabItem = {
  value: string;
  label: string;
};

const TabsContext = React.createContext<{
  value: string;
  setValue: (v: string) => void;
} | null>(null);

function Tabs({
  defaultValue,
  children,
  className,
}: {
  defaultValue: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [value, setValue] = React.useState(defaultValue);
  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({
  items,
  className,
}: {
  items: TabItem[];
  className?: string;
}) {
  const ctx = React.useContext(TabsContext)!;
  return (
    <div
      className={cn(
        "inline-flex rounded-lg border border-border bg-muted/30 p-1",
        className
      )}
    >
      {items.map((it) => (
        <button
          key={it.value}
          onClick={() => ctx.setValue(it.value)}
          className={cn(
            "px-3 py-1.5 text-sm rounded-md transition-colors",
            ctx.value === it.value
              ? "bg-background shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = React.useContext(TabsContext)!;
  if (ctx.value !== value) return null;
  return <div className={cn("mt-4", className)}>{children}</div>;
}

export { Tabs, TabsList, TabsContent };

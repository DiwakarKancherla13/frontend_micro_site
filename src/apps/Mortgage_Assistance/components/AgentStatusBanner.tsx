import React from 'react';

interface AgentStatusBannerProps {
  step: string;
  subtext?: string;
}

const AgentStatusBanner: React.FC<AgentStatusBannerProps> = ({ step, subtext }) => {
  return (
    <div className="flex items-center gap-3 bg-usb-lightblue border border-blue-200 rounded-lg px-4 py-3">
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-usb-navy opacity-75" />
        <span className="relative inline-flex rounded-full h-3 w-3 bg-usb-navy" />
      </span>
      <div>
        <p className="text-sm font-semibold text-usb-navy">{step}</p>
        {subtext && <p className="text-xs text-gray-500 mt-0.5">{subtext}</p>}
      </div>
    </div>
  );
};

export default AgentStatusBanner;

import React from 'react';

interface ConfidenceBadgeProps {
  confidence: number; // 0.0 to 1.0
}

const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence }) => {
  const pct = Math.round(confidence * 100);

  let colorClass = '';
  if (confidence >= 0.95) {
    colorClass = 'bg-green-100 text-green-800 border border-green-300';
  } else if (confidence >= 0.80) {
    colorClass = 'bg-amber-100 text-amber-800 border border-amber-300';
  } else {
    colorClass = 'bg-red-100 text-red-800 border border-red-300';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${colorClass}`}>
      {pct}%
    </span>
  );
};

export default ConfidenceBadge;

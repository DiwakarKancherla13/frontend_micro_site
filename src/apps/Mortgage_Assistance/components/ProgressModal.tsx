
interface ProgressModalProps {
  isOpen: boolean;
  title: string;
  stepText: string;
  progress: number;        // 0 to 100
  estimatedTime?: string;  // e.g. "up to 5 minutes"
}

export const ProgressModal = ({ isOpen, title, stepText, progress, estimatedTime }: ProgressModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">

        {/* Title */}
        <h2 className="text-xl font-bold text-usb-navy mb-2">{title}</h2>

        {/* Estimated time */}
        {estimatedTime && (
          <p className="text-sm text-gray-400 mb-6">This may take {estimatedTime}</p>
        )}

        {/* Percentage number */}
        <div className="flex items-end justify-between mb-2">
          <span className="text-sm text-gray-600 font-medium">{stepText}</span>
          <span className="text-3xl font-bold text-usb-navy">{progress}%</span>
        </div>

        {/* Progress bar track */}
        <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden mb-4">
          <div
            className="h-4 rounded-full transition-all duration-700 ease-in-out"
            style={{
              width: `${progress}%`,
              background: progress === 100
                ? '#16a34a'                                      // green when done
                : 'linear-gradient(90deg, #002855, #1d4ed8)',    // navy gradient
            }}
          />
        </div>

        {/* Step indicators */}
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>

        {/* Done message */}
        {progress === 100 && (
          <p className="text-center text-green-600 font-semibold mt-4">✅ Complete!</p>
        )}

        {/* Animated dots when running */}
        {progress > 0 && progress < 100 && (
          <div className="flex justify-center gap-1 mt-4">
            <span className="w-2 h-2 bg-usb-navy rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-usb-navy rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-usb-navy rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
};

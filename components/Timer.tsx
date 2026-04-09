import React, { useEffect } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  timeRemaining: number;
  onTimeUp: () => void;
  tick: () => void;
}

const Timer: React.FC<TimerProps> = ({ timeRemaining, onTimeUp, tick }) => {
  useEffect(() => {
    if (timeRemaining <= 0) {
      onTimeUp();
      return;
    }

    const timerId = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeRemaining, onTimeUp, tick]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isUrgent = timeRemaining < 300; // Less than 5 mins

  return (
    <div className={`flex items-center gap-2 font-mono text-lg font-medium ${isUrgent ? 'text-red-600' : 'text-gray-700'}`}>
      <Clock className="w-5 h-5" />
      <span>{formatTime(timeRemaining)}</span>
    </div>
  );
};

export default Timer;
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { formatZonedTime } from "@/lib/time";

interface TimeProps {
  timeZone: string;
}

const Time: React.FC<TimeProps> = ({ timeZone }) => {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const currentTime = now ? formatZonedTime(now, timeZone) : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="clock-panel flex w-4/5 flex-col items-center space-y-4 rounded-xl border p-4 shadow-lg backdrop-blur-sm"
    >
      {!currentTime ? (
        <div className="mdloader"></div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center space-y-4">
            <p className="time text-9xl" aria-label={`Current time in ${timeZone}`}>
              {currentTime.time}
            </p>
            <h2 className="zonename text-7xl">{timeZone}</h2>
            <h3 className="text-5xl">{currentTime.date}</h3>
          </div>
          <h4 className="text-3xl">{currentTime.weekday}</h4>
          <div className="clock-meta">
            <span>Day {currentTime.dayOfYear}</span>
            <span>{currentTime.offset}</span>
            <span>Live · on device</span>
          </div>
        </>
      )}
    </motion.div>
  );
};
export default Time;

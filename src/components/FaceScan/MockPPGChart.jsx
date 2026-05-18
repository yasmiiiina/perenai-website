import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function MockPPGChart() {
  // Generate mock PPG data
  const data = useMemo(() => {
    const points = [];
    let time = 0;
    // Generate a basic repeating waveform that looks somewhat like a PPG
    for (let i = 0; i < 100; i++) {
      // Simulate heartbeat peaks and valleys
      let val = Math.sin(time) * 0.5 + Math.sin(time * 2) * 0.2 + Math.random() * 0.05;
      
      // Make periodic sharp peaks for the systolic phase
      if (i % 20 > 15 && i % 20 < 18) {
        val += 1.5;
      }
      // Dicrotic notch
      if (i % 20 === 18) {
        val -= 0.5;
      }
      
      points.push({ time: i, value: val });
      time += 0.2;
    }
    return points;
  }, []);

  return (
    <div className="w-full h-32 relative">
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none rounded-md z-10"></div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="time" hide />
          <YAxis domain={[-1, 3]} hide />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#22c55e" // green-500
            strokeWidth={2}
            dot={false}
            isAnimationActive={true}
            animationDuration={2000}
            animationEasing="ease-in-out"
            style={{
              filter: 'drop-shadow(0 0 5px rgba(34, 197, 94, 0.6))'
            }}
          />
        </LineChart>
      </ResponsiveContainer>
      {/* Animated overlay to simulate drawing effect */}
      <div className="absolute inset-0 bg-black/80 animate-[slide-right_2s_linear_forwards] pointer-events-none z-20"></div>
    </div>
  );
}

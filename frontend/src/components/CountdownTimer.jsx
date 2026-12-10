import { useEffect, useState } from 'react';

function getRemainingParts(targetDate) {
  const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function CountdownTimer({ targetDate, compact = false }) {
  const [time, setTime] = useState(() => getRemainingParts(targetDate));

  useEffect(() => {
    setTime(getRemainingParts(targetDate));
    const timer = setInterval(() => {
      setTime(getRemainingParts(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { label: 'Days', value: time.days },
    { label: 'Hrs', value: pad(time.hours) },
    { label: 'Mins', value: pad(time.minutes) },
    { label: 'Secs', value: pad(time.seconds) },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div
          key={u.label}
          className={`rounded-xl border border-white/10 bg-[#0b0c14]/90 text-center ${
            compact ? 'py-2 px-1.5' : 'py-2.5 px-2'
          }`}
        >
          <span
            className={`font-mono font-bold text-white block leading-none ${
              compact ? 'text-base' : 'text-lg'
            }`}
          >
            {u.value}
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-slate-400">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}

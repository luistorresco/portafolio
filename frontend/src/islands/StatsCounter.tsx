import React, { useState, useEffect } from 'react';

interface Stats {
  completedProjects: number;
  masteredTechnologies: number;
  deployedServices: number;
  yearsOfExperience: number;
  automatedTasks: number;
}

interface StatItemProps {
  label: string;
  targetValue: number;
  suffix?: string;
}

// Subcomponent to handle ticking animation for each value
function AnimateNumber({ targetValue, duration = 1200 }: { targetValue: number; duration?: number }) {
  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = targetValue;
    if (end === 0) return;

    const range = end - start;
    const increment = Math.max(1, Math.floor(range / (duration / 16))); // ~60fps
    const stepTime = Math.max(16, Math.floor(duration / (range / increment)));

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setCurrentValue(end);
      } else {
        setCurrentValue(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [targetValue, duration]);

  return <>{currentValue}</>;
}

export default function StatsCounter() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Determine API origin dynamically
    const origin = typeof window !== 'undefined' && window.location.hostname === 'localhost' 
      ? 'http://localhost:3001' 
      : '';

    fetch(`${origin}/api/stats`)
      .then((res) => res.json())
      .then((data: Stats) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load stats:', err);
        setLoading(false);
      });
  }, []);

  if (loading || !stats) {
    return (
      <section className="py-12 bg-surface border-y border-border">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center animate-pulse">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-10 bg-border rounded mx-auto w-16"></div>
                <div className="h-4 bg-border rounded mx-auto w-24"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const statItems = [
    { label: 'Años de Experiencia', value: stats.yearsOfExperience, suffix: '+' },
    { label: 'Proyectos Completados', value: stats.completedProjects, suffix: '' },
    { label: 'Tecnologías Dominadas', value: stats.masteredTechnologies, suffix: '' },
    { label: 'Servicios Desplegados', value: stats.deployedServices, suffix: '+' },
    { label: 'Automatizaciones', value: stats.automatedTasks, suffix: '+' }
  ];

  return (
    <section className="py-12 bg-surface/50 border-y border-border/80 relative">
      <div className="max-w-container-max mx-auto px-gutter">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {statItems.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 ${idx > 0 && idx < 5 ? 'md:border-l border-border/40' : ''}`}
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accentBlue to-accentCyan">
                  <AnimateNumber targetValue={item.value} />
                </span>
                <span className="text-accentCyan">{item.suffix}</span>
              </div>
              <div className="text-xs sm:text-sm font-medium text-textSub mt-2 uppercase tracking-wider font-mono">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

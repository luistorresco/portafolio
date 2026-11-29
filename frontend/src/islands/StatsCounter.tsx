import React, { useState, useEffect } from 'react';
import { getStats } from '../lib/portfolioData.js';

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
  const stats = getStats();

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
              <div className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight font-mono">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                  <AnimateNumber targetValue={item.value} />
                </span>
                <span className="text-secondary">{item.suffix}</span>
              </div>
              <div className="text-xs sm:text-sm font-medium text-text-secondary mt-2 uppercase tracking-wider font-mono">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
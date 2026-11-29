import React, { useState, useEffect } from 'react';
import { getStats } from '../lib/portfolioData.js';

const DICT = {
  es: {
    labels: ["Años de Experiencia", "Proyectos Completados", "Tecnologías Dominadas", "Servicios Desplegados", "Automatizaciones"]
  },
  en: {
    labels: ["Years of Experience", "Completed Projects", "Technologies Mastered", "Deployed Services", "Automations"]
  },
};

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
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  const stats = getStats();

  const statItems = [
    { label: t.labels[0], value: stats.yearsOfExperience, suffix: '+' },
    { label: t.labels[1], value: stats.completedProjects, suffix: '' },
    { label: t.labels[2], value: stats.masteredTechnologies, suffix: '' },
    { label: t.labels[3], value: stats.deployedServices, suffix: '+' },
    { label: t.labels[4], value: stats.automatedTasks, suffix: '+' }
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
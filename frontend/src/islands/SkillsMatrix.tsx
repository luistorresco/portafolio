import React, { useState, useEffect } from 'react';

interface Technology {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string;
  color: string;
}

// Inline Technical SVG Logos Map for visual excellence
const TECH_ICONS: Record<string, React.ReactNode> = {
  docker: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M13.983 11.078h2.119c.102 0 .186-.083.186-.188V8.77c0-.103-.084-.186-.186-.186h-2.119c-.103 0-.186.083-.186.186v2.12c0 .105.083.188.186.188zM11.266 11.078h2.119c.102 0 .185-.083.185-.188V8.77c0-.103-.083-.186-.185-.186h-2.119c-.103 0-.186.083-.186.186v2.12c0 .105.083.188.186.188zM11.266 8.358h2.119c.102 0 .185-.083.185-.187V6.05c0-.103-.083-.186-.185-.186h-2.119c-.103 0-.186.083-.186.186v2.12c0 .105.083.187.186.187zM8.549 11.078h2.119c.102 0 .186-.083.186-.188V8.77c0-.103-.084-.186-.186-.186H8.55c-.103 0-.186.083-.186.186v2.12c0 .105.083.188.186.188zM8.549 8.358h2.119c.102 0 .186-.083.186-.187V6.05c0-.103-.084-.186-.186-.186H8.55c-.103 0-.186.083-.186.186v2.12c0 .105.083.187.186.187zM5.832 11.078h2.119c.102 0 .185-.083.185-.188V8.77c0-.103-.083-.186-.185-.186H5.832c-.103 0-.186.083-.186.186v2.12c0 .105.083.188.186.188zM3.114 11.078h2.12c.101 0 .185-.083.185-.188V8.77c0-.103-.084-.186-.185-.186h-2.12c-.102 0-.186.083-.186.186v2.12c0 .105.084.188.186.188zM8.549 5.638h2.119c.102 0 .186-.083.186-.187V3.33c0-.103-.084-.186-.186-.186H8.55c-.103 0-.186.083-.186.186v2.12c0 .105.083.188.186.188zM23.61 11.078c-.469-.028-1.503-.042-2.316.488-.168.106-.242.307-.184.5.421 1.4.153 2.766-.798 3.518-.466.368-1.127.42-1.92.179-.191-.059-.396.027-.487.202-.544 1.053-1.637 1.83-2.977 2.112-2.617.553-5.263-.827-6.223-3.238-.135-.34-.41-.532-.754-.532v.006H1.932c-.521 0-.932.427-.932.955 0 .195.061.378.163.53C2.394 19.344 6.06 22 10.428 22c5.626 0 10.234-4.225 10.748-9.742a4.49 4.49 0 0 0 2.434-1.18z"/>
    </svg>
  ),
  'docker-compose': (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8l7 3.5-3.5 1.7-7-3.5 3.5-1.7zm-8 4.2l7 3.5v7l-7-3.5v-7zm9 10.5v-7l7-3.5v7l-7 3.5z"/>
    </svg>
  ),
  'docker-swarm': (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
    </svg>
  ),
  portainer: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="9" x2="15" y1="9" y2="15"/><line x1="15" x2="9" y1="9" y2="15"/>
    </svg>
  ),
  traefik: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2 22h20L12 2zm0 4.6l6.6 13.4H5.4L12 6.6zM11 11h2v6h-2v-6z"/>
    </svg>
  ),
  nginx: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15.6L5.4 12l1.2-1.2L11 15.2l6.4-6.4 1.2 1.2L11 17.6z"/>
    </svg>
  ),
  apache: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.9h-2v-4h2zm0-6h-2v-2h2z"/>
    </svg>
  ),
  cloudflare: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 .3a12 12 0 0 0-9.8 19c.4.6 1 .4 1.3-.1l1.5-2.2c.2-.3.1-.7-.2-.9A7.2 7.2 0 1 1 17.2 8.7c.3.1.7-.1.9-.3l2-2.7c.3-.5.1-1.1-.5-1.3A12 12 0 0 0 12 .3z"/>
    </svg>
  ),
  dns: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6h16M4 12h16M4 18h16M12 2v20"/>
    </svg>
  ),
  'ssl-tls': (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
  wireguard: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/><path d="M8 12h8m-4-4v8"/>
    </svg>
  ),
  postgresql: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-1.8 19.8V12h3.6V8.4H10.2v6.3A10 10 0 0 0 12 2z"/>
    </svg>
  ),
  redis: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2 7l10 5 10-5-10-5zm0 19.8l-10-5 10 5 10-5-10 5zM2 12.2l10 5 10-5-10-5-10 5z"/>
    </svg>
  ),
  mongodb: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 1.5C9.6 4.3 8.3 8.3 8.3 12.3c0 4.1 1.4 8 3.7 10.2.2.2.5.2.7 0 2.3-2.2 3.7-6.1 3.7-10.2C16.4 8.3 15.1 4.3 12.7 1.5c-.2-.2-.5-.2-.7 0z"/>
    </svg>
  ),
  rabbitmq: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9 11a3 3 0 1 1 6 0"/>
    </svg>
  ),
  minio: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
    </svg>
  ),
  n8n: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <circle cx="12" cy="12" r="10"/><path d="M8 12h8m-8-3h8m-8 6h8" stroke="currentColor" strokeWidth="2"/>
    </svg>
  ),
  'github-actions': (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2A10 10 0 1 0 22 12 10 10 0 0 0 12 2zm1 14.5a1.5 1.5 0 1 1-1.5-1.5 1.5 1.5 0 0 1 1.5 1.5zm0-4.5a1 1 0 0 1-2 0v-4a1 1 0 0 1 2 0z"/>
    </svg>
  ),
  grafana: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2 22h20L12 2zM12 8a4 4 0 1 1-4 4 4 4 0 0 1 4-4z"/>
    </svg>
  ),
  prometheus: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14h-2v-6h2zm0-8h-2V6h2z"/>
    </svg>
  ),
  nodejs: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2.5 7.5v11L12 22l9.5-3.5v-11L12 2zm0 17.5L4.5 18v-8.5L12 14v5.5zm0-7.3L4.8 9.2 12 5.1l7.2 4.1-7.2 4.1zm7.5 5.8L12 19.5V14l7.5-4.3v7.3z"/>
    </svg>
  ),
  express: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M3 12h18M3 6h18M3 18h18"/>
    </svg>
  ),
  typescript: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5.7 13.5c-.3.4-.6.7-1.1.9-.4.2-1 .3-1.6.3-.5 0-.9-.1-1.3-.3-.4-.2-.7-.5-.9-.9-.2-.4-.3-1-.3-1.6h1.7c0 .4.1.8.3 1 .2.2.5.3.9.3.3 0 .6-.1.8-.3.2-.2.3-.5.3-.8V9.3H14v6.2zm5.7-1.5c0 .7-.2 1.3-.5 1.7-.3.4-.8.7-1.3.9-.5.2-1.2.3-2 .3-.9 0-1.6-.2-2.1-.5-.5-.3-.9-.8-1-1.4h1.7c0 .4.2.7.5.9.3.2.7.3 1.1.3.4 0 .8-.1 1.1-.3.3-.2.4-.5.4-.9 0-.3-.1-.6-.3-.7-.2-.2-.5-.3-1-.4-.6-.2-1-.3-1.4-.5-.4-.2-.7-.4-.9-.8-.2-.3-.3-.8-.3-1.3 0-.6.2-1.1.5-1.5.3-.4.8-.7 1.3-.9.5-.2 1.1-.3 1.8-.3.8 0 1.4.1 1.9.4.5.3.8.7.9 1.3h-1.6c-.1-.3-.2-.5-.5-.7-.3-.2-.6-.3-1-.3s-.7.1-.9.3c-.2.2-.3.4-.3.7 0 .3.1.5.3.6.2.1.6.3 1.2.4.6.2 1.1.3 1.5.5.4.2.7.5.9.8.2.3.3.8.3 1.3z"/>
    </svg>
  ),
  javascript: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-6.2 14.3c-.4.4-.8.7-1.3.9-.5.2-1.1.3-1.8.3-.7 0-1.3-.1-1.8-.4-.5-.3-.9-.7-1.1-1.3H9.5c.2.4.4.7.7.9.3.2.7.3 1.1.3.5 0 .9-.1 1.2-.4.3-.3.4-.7.4-1.2V9.3h1.8v6.2h-.2zm5.7-1.7c0 .7-.2 1.3-.5 1.7-.3.4-.8.7-1.3.9-.5.2-1.2.3-2 .3-.9 0-1.6-.2-2.1-.5-.5-.3-.9-.8-1-1.4h1.7c0 .4.2.7.5.9.3.2.7.3 1.1.3.4 0 .8-.1 1.1-.3.3-.2.4-.5.4-.9 0-.3-.1-.6-.3-.7-.2-.2-.5-.3-1-.4-.6-.2-1-.3-1.4-.5-.4-.2-.7-.4-.9-.8-.2-.3-.3-.8-.3-1.3 0-.6.2-1.1.5-1.5.3-.4.8-.7 1.3-.9.5-.2 1.1-.3 1.8-.3.8 0 1.4.1 1.9.4.5.3.8.7.9 1.3h-1.6c-.1-.3-.2-.5-.5-.7-.3-.2-.6-.3-1-.3s-.7.1-.9.3c-.2.2-.3.4-.3.7 0 .3.1.5.3.6.2.1.6.3 1.2.4.6.2 1.1.3 1.5.5.4.2.7.5.9.8.2.3.3.8.3 1.3z"/>
    </svg>
  ),
  astro: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2L2 22h20L12 2zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/>
    </svg>
  ),
  'tailwind-css': (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.335 6.182 14.974 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19 12.001 19c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.335 13.382 8.974 12 6.001 12z"/>
    </svg>
  ),
  ubuntu: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 0a12 12 0 1 0 12 12A12 12 0 0 0 12 0zm0 17.5a5.5 5.5 0 1 1 5.5-5.5 5.5 5.5 0 0 1-5.5 5.5z"/>
    </svg>
  ),
  debian: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm.2 15a4.8 4.8 0 1 1 4.8-4.8 4.8 4.8 0 0 1-4.8 4.8z"/>
    </svg>
  ),
  linux: (
    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/>
    </svg>
  )
};

// Fallback technical icon
const DefaultTechIcon = () => (
  <svg viewBox="0 0 24 24" className="w-8 h-8 text-accentBlue" fill="none" stroke="currentColor" strokeWidth="2">
    <rect width="18" height="18" x="3" y="3" rx="2"/><path d="M21 16H3M16 21V3"/>
  </svg>
);

const CATEGORIES = [
  'All',
  'Containers',
  'Reverse Proxy',
  'Cloud & Networking',
  'Databases',
  'Messaging & Storage',
  'Automation',
  'Monitoring',
  'Backend',
  'Frontend',
  'Operating Systems'
];

export default function SkillsMatrix() {
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoveredTech, setHoveredTech] = useState<Technology | null>(null);

  useEffect(() => {
    // Determine API origin dynamically
    const origin = typeof window !== 'undefined' && window.location.hostname === 'localhost' 
      ? 'http://localhost:3001' 
      : '';

    fetch(`${origin}/api/technologies`)
      .then((res) => res.json())
      .then((data: Technology[]) => {
        setTechnologies(data);
        setLoading(false);
        if (data.length > 0) {
          // Set initial hovered technology for the radial chart
          setHoveredTech(data[0]);
        }
      })
      .catch((err) => {
        console.error('Failed to load technologies:', err);
        setLoading(false);
      });
  }, []);

  // Filter skills
  const filteredTech = technologies.filter((tech) => {
    const matchesCategory = selectedCategory === 'All' || tech.category === selectedCategory;
    const matchesSearch = tech.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tech.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate stats for Radial Chart
  const getCategoryAverages = () => {
    const categoryStats: Record<string, { total: number; count: number }> = {};
    
    technologies.forEach((tech) => {
      if (!categoryStats[tech.category]) {
        categoryStats[tech.category] = { total: 0, count: 0 };
      }
      categoryStats[tech.category].total += tech.level;
      categoryStats[tech.category].count += 1;
    });

    return Object.entries(categoryStats).map(([name, stat]) => ({
      name,
      avg: Math.round(stat.total / stat.count)
    }));
  };

  const categoryAverages = getCategoryAverages();

  return (
    <section id="skills" className="py-section-gap bg-surface/40 border-y border-border">
      <div className="max-w-container-max mx-auto px-gutter">
        
        {/* Header */}
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <div className="font-mono text-accentCyan text-xs tracking-widest uppercase mb-2">TECNOLOGÍAS</div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Matriz de Habilidades</h2>
            <p className="text-textSub mt-2 text-sm sm:text-base">Busca, filtra y explora las herramientas que utilizo para automatizar y escalar infraestructuras.</p>
          </div>
          
          {/* Instant Search */}
          <div className="w-full md:w-80 relative">
            <input
              type="text"
              placeholder="Buscar tecnología..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 bg-background border border-border text-sm text-white rounded-lg focus:outline-none focus:border-accentBlue focus:ring-1 focus:ring-accentBlue transition-all"
            />
            <span className="absolute right-3.5 top-3 text-textSub">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </span>
          </div>
        </div>

        {/* Filter Categories List */}
        <div className="flex flex-wrap gap-2 mb-10 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-mono font-bold rounded-full border transition-all duration-200 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-accentBlue ${selectedCategory === cat ? 'bg-accentBlue border-accentBlue text-white' : 'bg-surface border-border text-textSub hover:text-white hover:border-textSub'}`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Grid: Technologies Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {loading ? (
              // Skeleton loaders
              Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="glass-card rounded-xl p-5 border border-border animate-pulse flex gap-4">
                  <div className="w-12 h-12 bg-border rounded-lg"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-border rounded w-1/3"></div>
                    <div className="h-3 bg-border rounded w-5/6"></div>
                  </div>
                </div>
              ))
            ) : filteredTech.length > 0 ? (
              filteredTech.map((tech) => (
                <div
                  key={tech.id}
                  onMouseEnter={() => setHoveredTech(tech)}
                  className={`glass-card rounded-xl p-5 flex gap-4 transition-all duration-300 relative group cursor-pointer ${hoveredTech?.id === tech.id ? 'border-accentBlue ring-1 ring-accentBlue/25 bg-surface/85' : 'border-border'}`}
                >
                  {/* Technology Logo Icon */}
                  <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-lg bg-background text-textSub group-hover:text-white transition-colors duration-300" style={{ color: tech.color }}>
                    {TECH_ICONS[tech.id] || <DefaultTechIcon />}
                  </div>

                  {/* Details */}
                  <div className="flex-grow space-y-1">
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-bold text-sm sm:text-base group-hover:text-accentCyan transition-colors">{tech.name}</h3>
                      <span className="text-xs font-mono font-bold text-accentCyan bg-accentCyan/10 px-2 py-0.5 rounded-full border border-accentCyan/20">
                        {tech.level}%
                      </span>
                    </div>
                    <p className="text-xs text-textSub leading-relaxed line-clamp-2">{tech.description}</p>
                    <div className="pt-2 flex items-center gap-2">
                      <div className="flex-grow bg-background rounded-full h-1">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${tech.level}%`, backgroundColor: tech.color }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-16 text-center text-textSub font-mono text-sm border border-dashed border-border rounded-xl">
                No se encontraron tecnologías que coincidan.
              </div>
            )}
          </div>

          {/* Right Grid: SVG Radial Skills Proficiency Chart */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col items-center justify-center glass-card rounded-xl p-8 border border-border">
            <h3 className="text-white font-bold font-mono text-sm tracking-wider uppercase mb-6">Métrica de Nivel</h3>
            
            {hoveredTech ? (
              <div className="w-full flex flex-col items-center">
                {/* SVG Radial Ring Graphic */}
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    {/* Base Track Circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="rgba(31, 41, 57, 0.4)"
                      strokeWidth="6"
                    />
                    {/* Dynamic Progress Circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke={hoveredTech.color}
                      strokeWidth="6"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * hoveredTech.level) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  
                  {/* Absolute Center text metrics */}
                  <div className="absolute flex flex-col items-center text-center">
                    <span className="text-3xl font-extrabold text-white">{hoveredTech.level}%</span>
                    <span className="text-xs font-mono text-textSub uppercase tracking-wider mt-1">{hoveredTech.name}</span>
                  </div>
                </div>

                {/* Hovered Skill Bio details */}
                <div className="mt-8 text-center space-y-3 w-full border-t border-border pt-6">
                  <span className="px-3 py-1 text-xs font-mono font-bold rounded-full bg-surface border border-border inline-block" style={{ color: hoveredTech.color, borderColor: `${hoveredTech.color}40` }}>
                    {hoveredTech.category.toUpperCase()}
                  </span>
                  <h4 className="text-white font-bold text-lg">{hoveredTech.name}</h4>
                  <p className="text-sm text-textSub leading-relaxed">{hoveredTech.description}</p>
                </div>
              </div>
            ) : (
              <div className="text-textSub font-mono text-xs py-24 text-center">
                Pasa el mouse sobre una tecnología para ver sus métricas detalladas.
              </div>
            )}
          </div>
          
        </div>
      </div>
    </section>
  );
}

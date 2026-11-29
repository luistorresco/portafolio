import React, { useState, useEffect, useRef } from 'react';
import { getProjects, type Project } from '../lib/portfolioData.js';

const DICT = {
  es: {
    badge: 'PROYECTOS',
    heading: 'Proyectos y repositorios',
    subtext: 'Implementaciones reales que combinan automatización robusta y código backend seguro.',
    searchPlaceholder: 'Buscar por tecnología o título...',
    sort: {
      newest: 'Más recientes',
      oldest: 'Más antiguos',
      alpha: 'A-Z'
    },
    tagFilter: { all: 'TODOS' },
    emptyState: 'No se encontraron proyectos con los criterios de búsqueda.',
    card: {
      caseStudy: 'CASO DE ESTUDIO'
    },
    pagination: {
      prev: 'Página anterior',
      label: 'PÁGINA {current} DE {total}',
      next: 'Página siguiente'
    },
    modal: {
      close: 'Cerrar detalles de caso de estudio',
      descLabel: 'Descripción del Proyecto',
      detailsLabel: 'Detalles',
      stackLabel: 'Stack Utilizado',
      btnGithub: 'Ver en GitHub',
      btnDemo: 'Ver Demo',
      status: 'Estado',
      releaseDate: 'Lanzamiento',
      ariaGithub: 'Código de {title} en GitHub',
      ariaDemo: 'Demo online de {title}'
    }
  },
  en: {
    badge: 'PROJECTS',
    heading: 'Projects and repositories',
    subtext: 'Real implementations combining robust automation and secure backend code.',
    searchPlaceholder: 'Search by technology or title...',
    sort: {
      newest: 'Newest',
      oldest: 'Oldest',
      alpha: 'A-Z'
    },
    tagFilter: { all: 'ALL' },
    emptyState: 'No projects matched your search criteria.',
    card: {
      caseStudy: 'CASE STUDY'
    },
    pagination: {
      prev: 'Previous page',
      label: 'PAGE {current} OF {total}',
      next: 'Next page'
    },
    modal: {
      close: 'Close case study details',
      descLabel: 'Project Description',
      detailsLabel: 'Details',
      stackLabel: 'Tech Stack',
      btnGithub: 'View on GitHub',
      btnDemo: 'View Demo',
      status: 'Status',
      releaseDate: 'Release date',
      ariaGithub: '{title} code on GitHub',
      ariaDemo: 'Online demo of {title}'
    }
  },
};

export default function ProjectsGrid() {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];
  const projects = getProjects(lang);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const itemsPerPage = 6;
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Keyboard accessibility controls for detail Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    if (selectedProject) {
      window.addEventListener('keydown', handleKeyDown);
      // Set focus to modal close button (Focus Trap baseline)
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject]);

  const openModal = (project: Project) => {
    setSelectedProject(project);
    document.body.style.overflow = 'hidden'; // Lock background scroll
  };

  const closeModal = () => {
    setSelectedProject(null);
    document.body.style.overflow = ''; // Restore background scroll
  };

  // Get unique tags
  const getAllTags = () => {
    const tags = new Set<string>();
    projects.forEach((p) => p.stack.forEach((s) => tags.add(s)));
    return ['All', ...Array.from(tags)];
  };

  // Filter projects
  const filteredProjects = projects.filter((p) => {
    const matchesTag = selectedTag === 'All' || p.stack.includes(selectedTag);
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.stack.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortBy === 'newest') return b.date.localeCompare(a.date);
    if (sortBy === 'oldest') return a.date.localeCompare(b.date);
    if (sortBy === 'alpha') return a.title.localeCompare(b.title);
    return 0;
  });

  // Paginate
  const totalPages = Math.ceil(sortedProjects.length / itemsPerPage);
  const paginatedProjects = sortedProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <section id="projects" className="py-section-gap bg-background border-b border-border">
      <div className="max-w-container-max mx-auto px-gutter">

        {/* Header Section */}
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <div className="font-mono text-secondary text-xs tracking-widest uppercase mb-2">{t.badge}</div>
            <h2 className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">{t.heading}</h2>
            <p className="text-text-secondary mt-2 text-sm sm:text-base">{t.subtext}</p>
          </div>
          <div className="flex flex-wrap gap-4 w-full md:w-auto">

            {/* Search */}
            <div className="relative flex-grow md:flex-grow-0 md:w-64">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full px-4 py-2.5 bg-surface border border-border text-sm text-text-primary rounded-lg focus:outline-none focus:border-focus focus:ring-1 focus:ring-focus transition-all"
              />
            </div>

            {/* Sorting Select */}
            <div className="relative w-40">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 bg-surface border border-border text-sm text-text-secondary rounded-lg focus:outline-none focus:border-focus focus:ring-1 focus:ring-focus transition-all appearance-none cursor-pointer"
              >
                <option value="newest">{t.sort.newest}</option>
                <option value="oldest">{t.sort.oldest}</option>
                <option value="alpha">{t.sort.alpha}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tag Filters List */}
        <div className="flex flex-wrap gap-1.5 mb-8">
          {getAllTags().map((tag) => (
            <button
              key={tag}
              onClick={() => { setSelectedTag(tag); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold border transition-all duration-200 ${selectedTag === tag ? 'bg-secondary/15 border-secondary text-secondary' : 'bg-surface border-border text-text-secondary hover:text-text-primary'}`}
            >
              {tag.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Grid Cards Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedProjects.length > 0 ? (
            paginatedProjects.map((project) => (
              <div key={project.id} className="glass-card rounded-xl overflow-hidden border border-border flex flex-col h-[400px] group">
                {/* Visual Header */}
                <div className="h-40 bg-gradient-to-br from-surface to-background border-b border-border/40 relative overflow-hidden flex items-center justify-center p-6 select-none">
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold font-mono text-success bg-success/15 border border-success/30 rounded-full">
                      {project.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Title text decoration background */}
                  <div className="text-border/40 font-mono text-5xl font-extrabold tracking-wider pointer-events-none select-none">
                    {(project.stack[0] ?? project.title)}
                  </div>

                  <div className="absolute bottom-3 right-3 text-xs font-mono text-text-secondary">
                    {project.date}
                  </div>
                </div>

                {/* Text Content */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-text-primary group-hover:text-secondary transition-colors duration-200 line-clamp-1">{project.title}</h3>
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-3">{project.description}</p>
                  </div>

                  <div className="pt-4 space-y-4">
                    {/* Tech tags list */}
                    <div className="flex flex-wrap gap-1">
                      {project.stack.slice(0, 3).map((s) => (
                        <span key={s} className="px-2 py-0.5 text-[10px] font-mono bg-background text-text-secondary border border-border rounded">
                          {s}
                        </span>
                      ))}
                      {project.stack.length > 3 && (
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-background text-secondary border border-border rounded">
                          +{project.stack.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Buttons actions */}
                    <div className="flex justify-between items-center border-t border-border/30 pt-3">
                      <button
                        onClick={() => openModal(project)}
                        className="text-xs font-bold font-mono text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-secondary p-1 rounded"
                      >
                        {t.card.caseStudy}
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
                      </button>

                      {/* Direct Link Icons */}
                      <div className="flex gap-2">
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-text-secondary hover:text-text-primary rounded border border-transparent hover:border-border transition-all focus:outline-none focus:ring-1 focus:ring-focus"
                          aria-label={`${t.modal.ariaGithub.replace('{title}', project.title)}`}
                        >
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
                          </svg>
                        </a>
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-text-secondary hover:text-secondary rounded border border-transparent hover:border-border transition-all focus:outline-none focus:ring-1 focus:ring-focus"
                            aria-label={`${t.modal.ariaDemo.replace('{title}', project.title)}`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-external-link"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-text-secondary font-mono text-sm border border-dashed border-border rounded-xl">
              {t.emptyState}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-10">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 border border-border rounded bg-surface text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:hover:text-text-secondary transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-focus"
              aria-label={t.pagination.prev}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
            </button>

            <span className="text-xs font-mono text-text-secondary">
              {t.pagination.label.replace('{current}', String(currentPage)).replace('{total}', String(totalPages))}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 border border-border rounded bg-surface text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:hover:text-text-secondary transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-focus"
              aria-label={t.pagination.next}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        )}

        {/* Detail Dialog Modal (Accessible) */}
        {selectedProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-md transition-all animate-fadeIn"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={closeModal}
          >
            <div
              ref={modalRef}
              className="bg-surface border border-border w-full max-w-lg rounded-xl overflow-hidden shadow-2xl relative"
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking modal content
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary to-secondary"></div>

              {/* Close Button */}
              <button
                ref={closeButtonRef}
                onClick={closeModal}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-background border border-border text-text-secondary hover:text-text-primary transition-all focus:outline-none focus:ring-2 focus:ring-focus"
                aria-label={t.modal.close}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
              </button>

              {/* Modal Content Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <span className="px-2 py-0.5 text-[10px] font-bold font-mono text-secondary bg-secondary/10 border border-secondary/20 rounded-full uppercase">
                    {selectedProject.status}
                  </span>
                  <h3 id="modal-title" className="text-xl sm:text-2xl font-bold text-text-primary mt-3">{selectedProject.title}</h3>
                  <p className="text-xs font-mono text-primary mt-1">{t.modal.releaseDate}: {selectedProject.date}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.modal.descLabel}</h4>
                  <p className="text-sm text-text-secondary leading-relaxed">{selectedProject.description}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.modal.detailsLabel}</h4>
                  <p className="text-sm text-text-secondary leading-relaxed">{selectedProject.details}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.modal.stackLabel}</h4>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedProject.stack.map((s) => (
                      <span key={s} className="px-2.5 py-1 text-xs font-mono bg-background text-text-primary border border-border rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer CTA actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 border border-border text-text-secondary hover:text-text-primary rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-1 focus:ring-focus"
                  >
                    {t.modal.btnGithub}
                  </a>
                  {selectedProject.demo && (
                    <a
                      href={selectedProject.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-primary text-text-inverse hover:bg-primary-hover rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-1 focus:ring-secondary"
                    >
                      {t.modal.btnDemo}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, Plus, SlidersHorizontal, X } from "lucide-react";
import { projects } from "./projects";
import "./portfolio.css";

const categories = ["Каталоги", "Личные кабинеты", "Документы", "Конструкторы", "Билеты и запись", "Обучение", "Интерактив", "Услуги"];
const technologies = [...new Set(projects.flatMap(project => project.tech))].sort();
const initial = { task: "", tech: "", format: "" };
const groups = [
  ["task", "Задача", categories],
  ["tech", "Технология", technologies],
  ["format", "Как посмотреть", ["Сайт", "Демо", "Скриншот"]],
];

function matches(project, { task, tech, format }) {
  return (!task || project.tasks.includes(task)) &&
    (!tech || project.tech.includes(tech)) &&
    (!format || project.format === format);
}

function Choices({ options, value, onChange, label }) {
  return (
    <div className="work-choices" role="group" aria-label={label}>
      {["", ...options].map(option => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
          {option || "Все"}
        </button>
      ))}
    </div>
  );
}

function Filters({ filters, onApply }) {
  const dialog = useRef(null);
  const [draft, setDraft] = useState(initial);
  const total = projects.filter(project => matches(project, draft)).length;
  const count = Object.values(filters).filter(Boolean).length;
  return (
    <div className="work-filters">
      <Choices label="Задача" options={categories} value={filters.task}
        onChange={task => onApply({ ...filters, task })} />
      <button type="button" className="work-filter-toggle" aria-haspopup="dialog" onClick={() => {
        setDraft(filters);
        dialog.current.showModal();
      }}>
        <SlidersHorizontal size={17} /> Фильтры{count > 0 && ` · ${count}`}
      </button>
      <dialog ref={dialog} aria-labelledby="filter-title" onClick={e => {
        if (e.target === e.currentTarget) dialog.current.close();
      }}>
        <form method="dialog" onSubmit={() => onApply(draft)}>
          <div className="work-heading">
            <h3 id="filter-title">Фильтры</h3>
            <button type="button" aria-label="Закрыть" onClick={() => dialog.current.close()}><X /></button>
          </div>
          {groups.map(([key, label, options]) => (
            <fieldset key={key}>
              <legend>{label}</legend>
              <Choices options={options} label={label} value={draft[key]}
                onChange={value => setDraft({ ...draft, [key]: value })} />
            </fieldset>
          ))}
          <button type="submit" disabled={!total} className="work-primary">{total ? `Показать работы · ${total}` : "Нет работ с такими фильтрами"} <ArrowRight size={18} /></button>
          <button type="button" className="work-reset" onClick={() => setDraft(initial)}>Сбросить фильтры</button>
        </form>
      </dialog>
    </div>
  );
}

function WorkCard({ project, images }) {
  const { title, type, text, image, url, action, color, extra } = project;
  const preview = images[image] || image;
  return (
    <article className={extra ? "work-card work-pair" : "work-card"} style={{ "--tint": color }}>
      <a href={url || preview} target="_blank" rel="noopener noreferrer">
        <div className="work-preview">
          <img src={preview} alt="" width="680" height="432" loading="lazy" decoding="async" />
        </div>
        <div className="work-copy">
          <span>{type}</span>
          <h2>{title}</h2>
          <p>{text}</p>
          <strong>{action} <ArrowUpRight size={17} aria-hidden="true" /></strong>
        </div>
      </a>
      {extra && <a className="work-extra" href={extra.url} target="_blank" rel="noopener noreferrer">
        {extra.label} <ArrowUpRight size={16} aria-hidden="true" />
      </a>}
    </article>
  );
}

export function Projects({ images }) {
  const [expanded, setExpanded] = useState(location.hash === "#works");
  const [filters, setFilters] = useState(initial);
  const [limit, setLimit] = useState(9);
  const track = useRef(null);
  const heading = useRef(null);
  const results = projects.filter(project => matches(project, filters));
  const visible = expanded ? results.slice(0, limit) : projects;

  useEffect(() => {
    function sync() {
      const open = location.hash === "#works";
      if (open || location.hash === "#cases") {
        setExpanded(open);
        requestAnimationFrame(() => {
          heading.current?.focus({ preventScroll: true });
          heading.current?.scrollIntoView({ block: "start" });
        });
      }
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function slide(direction) {
    const row = track.current;
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    const next = row.scrollLeft + step * direction;
    const atStart = row.scrollLeft < 1;
    const atEnd = row.scrollLeft >= end - 1;
    if (direction > 0 && atEnd) row.scrollTo({ left: 0 });
    else if (direction < 0 && atStart) row.scrollTo({ left: end });
    else row.scrollTo({ left: next });
  }

  return (
    <section className="ls-shell work" id="cases" aria-labelledby="work-title">
      <div className="work-heading" id="works" ref={heading} tabIndex={-1}>
        <h1 id="work-title">{expanded ? "Все работы" : "Наши работы"}</h1>
        {expanded ? (
          <a className="work-back" href="#cases"><ArrowLeft size={17} /> К подборке</a>
        ) : (
          <div className="work-arrows">
            <a className="work-all" href="#works" aria-label={`Все работы: ${projects.length}`}>
              <LayoutGrid size={16} aria-hidden="true" />
              <span>Все <span className="work-all-label">работы · </span>{projects.length}</span>
            </a>
            <button type="button" aria-label="Предыдущий проект" onClick={() => slide(-1)}><ArrowLeft size={19} /></button>
            <button type="button" aria-label="Следующий проект" onClick={() => slide(1)}><ArrowRight size={19} /></button>
          </div>
        )}
      </div>
      {expanded && <>
        <Filters filters={filters} onApply={value => { setFilters(value); setLimit(9); }} />
        <div className="work-summary" role="status">
          Найдено работ: {results.length}
          {Object.values(filters).some(Boolean) && <button type="button" onClick={() => { setFilters(initial); setLimit(9); }}>Сбросить фильтры</button>}
        </div>
      </>}
      <div key={expanded ? "catalog" : "featured"} ref={track} className={expanded ? "work-grid" : "work-strip"}>
        {visible.map(project => <WorkCard key={project.image} project={project} images={images} />)}
      </div>
      {expanded && limit < results.length && <button type="button" className="work-primary" onClick={() => setLimit(limit + 6)}>
        Показать ещё {Math.min(6, results.length - limit)} <Plus size={18} />
      </button>}
    </section>
  );
}

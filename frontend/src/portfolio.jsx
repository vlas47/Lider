import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, Plus, SlidersHorizontal, X } from "lucide-react";
import { projects } from "./projects";
import "./portfolio.css";

const topics = [
  "Товары и продажи",
  "Производство",
  "Строительство",
  "Обучение",
  "Театры и мероприятия",
  "Мебель на заказ",
  "Недвижимость",
  "Запчасти и оборудование",
  "Ремонт и интерьер",
  "Склад и доставка",
  "Услуги для бизнеса",
  "Туризм и отдых",
  "Печать и сувениры",
  "Спорт и досуг",
  "Реклама и дизайн",
  "Помощь людям",
  "Расчёт стоимости",
  "Сборка в 3D",
  "Работа с документами",
  "Заказы и поставки",
  "Запись и заявки",
  "Консультации",
];
const topicCounts = Object.fromEntries(topics.map(topic => [
  topic, projects.filter(project => project.topics.includes(topic)).length,
]));
const features = [...new Set(projects.flatMap(project => project.tasks))];
const technologies = [...new Set(projects.flatMap(project => project.tech))].sort();
const initial = { topic: "", task: "", tech: "", format: "" };
const groups = [
  ["topic", "Сфера или задача", topics],
  ["task", "Возможности", features],
  ["tech", "Технология", technologies],
  ["format", "Как посмотреть", ["Сайт", "Демо", "Скриншот"]],
];

function matches(project, { topic, task, tech, format }) {
  return (!topic || project.topics.includes(topic)) &&
    (!task || project.tasks.includes(task)) &&
    (!tech || project.tech.includes(tech)) &&
    (!format || project.format === format);
}

function Choices({ options, value, onChange, label, counts, children }) {
  return (
    <div className="work-choices" role="group" aria-label={label}>
      {["", ...options].map(option => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
          {option || "Все"}
          {counts && <span aria-hidden="true" className="work-count">{option ? counts[option] : projects.length}</span>}
        </button>
      ))}
      {children}
    </div>
  );
}

function Filters({ filters, found, onApply }) {
  const dialog = useRef(null);
  const [draft, setDraft] = useState(initial);
  const [showAll, setShowAll] = useState(false);

  const total = projects.filter(project => matches(project, draft)).length;
  const applied = [filters.task, filters.tech, filters.format].filter(Boolean);
  return (
    <div className="work-filters" data-expanded={showAll}>
      <Choices label="Сфера или задача" options={topics} counts={topicCounts}
        value={filters.topic} onChange={topic => {
          onApply({ ...initial, topic });
          setShowAll(false);
        }}>
        <button type="button" className="work-topics-toggle" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? "Свернуть" : "Ещё темы"}
          {showAll ? <X size={15} /> : <Plus size={15} />}
        </button>
      </Choices>
      <div className="work-summary" role="status">
        Найдено работ: {found}
        {applied.length > 0 && <span>{applied.join(" · ")}</span>}
        {Object.values(filters).some(Boolean) && <button type="button" onClick={() => onApply(initial)}>Сбросить фильтры</button>}
      </div>
      <button type="button" className="work-filter-toggle" aria-haspopup="dialog" onClick={() => {
        setDraft(filters);
        dialog.current.showModal();
      }}>
        <SlidersHorizontal size={17} /> Ещё фильтры{applied.length > 0 && ` · ${applied.length}`}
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
      {expanded && (
        <Filters filters={filters} found={results.length} onApply={value => { setFilters(value); setLimit(9); }} />
      )}
      <div key={expanded ? "catalog" : "featured"} ref={track} className={expanded ? "work-grid" : "work-strip"}>
        {visible.map(project => <WorkCard key={project.image} project={project} images={images} />)}
      </div>
      {expanded && limit < results.length && <button type="button" className="work-primary" onClick={() => setLimit(limit + 6)}>
        Показать ещё {Math.min(6, results.length - limit)} <Plus size={18} />
      </button>}
    </section>
  );
}

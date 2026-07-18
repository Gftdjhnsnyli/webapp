const categories = ['All', 'Technology', 'Business', 'Science', 'Sports', 'Health', 'World', 'Entertainment', 'Politics'];

export default function CategoryBar({ activeCategory, onSelect }) {
  return (
    <nav aria-label="News categories" className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
      {categories.map((category) => {
        const active = activeCategory === category;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(category)}
            className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition ${
              active
                ? 'border-cyan-600 bg-cyan-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-500 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:text-cyan-300'
            }`}
          >
            {category}
          </button>
        );
      })}
    </nav>
  );
}

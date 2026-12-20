import { useMemo } from "react";
import {
  LayoutGrid,
  List,
  ArrowDownWideNarrow,
  Folder,
  Plus,
  Pin,
  StickyNote,
} from "lucide-react";
import { Card, Tool } from "../components/Notes";
import { useWorkspace } from "../context/Workspace";
export default function Board({ items, category, choose, categories, open }) {
  const { prefs, prefer, data, addCategory } = useWorkspace();
  const sorted = useMemo(
    () =>
      items
        .filter((n) => !category || category === n.category)
        .sort((a, b) =>
          prefs.sort === "title"
            ? a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
            : b[prefs.sort] - a[prefs.sort],
        ),
    [items, category, prefs.sort],
  );
  const groups = [sorted.filter((n) => n.pin), sorted.filter((n) => !n.pin)];
  return (
    <>
      {categories && (
        <div className="row wrap chips">
          {data.categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => choose(category === c ? "" : c)}
            >
              {c} ({items.filter((n) => n.category === c).length})
            </button>
          ))}
          <button
            onClick={() => {
              const c = addCategory();
              if (c) choose(c);
            }}
          >
            <Plus />
            Category
          </button>
        </div>
      )}
      <div className="row toolbar wrap">
        <label>
          <Folder />
          <select
            aria-label="Category filter"
            value={category}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">All categories</option>
            {data.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="push">
          <ArrowDownWideNarrow />
          <select
            aria-label="Sort"
            value={prefs.sort}
            onChange={(e) => prefer({ sort: e.target.value })}
          >
            <option value="updated">Last modified</option>
            <option value="created">Date created</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
        <div className="row switch">
          <Tool
            icon={LayoutGrid}
            label="Grid view"
            active={!prefs.list}
            onClick={() => prefer({ list: false })}
          />
          <Tool
            icon={List}
            label="List view"
            active={prefs.list}
            onClick={() => prefer({ list: true })}
          />
        </div>
      </div>
      {!sorted.length && (
        <div className="empty">
          <StickyNote />
          <h2>No notes here</h2>Try another view or create a new note.
        </div>
      )}
      {groups.map(
        (group, i) =>
          group.length > 0 && (
            <section key={i}>
              <h2 className="row">
                {i ? <StickyNote /> : <Pin />}
                {i
                  ? groups[0].length
                    ? "Other notes"
                    : "Notes"
                  : "Pinned"}{" "}
                <small>{group.length}</small>
              </h2>
              <div className={prefs.list ? "grid list" : "grid"}>
                {group.map((n) => (
                  <Card key={n.id} note={n} open={open} />
                ))}
              </div>
            </section>
          ),
      )}
    </>
  );
}

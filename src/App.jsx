import { useEffect, useRef, useState } from "react";
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Layers,
  StickyNote,
  Star,
  Pin,
  Shapes,
  Archive,
  Trash2,
  Settings as Gear,
  PanelLeft,
  Plus,
  Search,
  Moon,
  Sun,
  CloudCheck,
  Menu,
  X,
} from "lucide-react";
import { useWorkspace } from "./context/Workspace";
import { blank, matches } from "./utils/data";
import { Editor, Tool } from "./components/Notes";
import Board from "./pages/Board";
import Settings from "./pages/Settings";
const active = (n) => n.status === "active";
const pages = [
  ["/", "All Notes", StickyNote, active],
  ["/favorites", "Favorites", Star, (n) => active(n) && n.fav],
  ["/pinned", "Pinned Notes", Pin, (n) => active(n) && n.pin],
  ["/categories", "Categories", Shapes, active],
  ["/archive", "Archive", Archive, (n) => n.status === "archive"],
  ["/trash", "Trash", Trash2, (n) => n.status === "trash"],
  ["/settings", "Settings", Gear, () => false],
];
export default function App() {
  const { data, prefs, prefer, status } = useWorkspace();
  const [editor, open] = useState(null);
  const [query, search] = useState("");
  const [collapsed, toggle] = useState(false);
  const [mobile, show] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const input = useRef();
  const [path, title, , filter] =
    pages.find((p) => p[0] === pathname) || pages[0];
  const [selection, set] = useState({});
  const searching = !!query.trim();
  const category = selection.path === path ? selection.name : "";
  function choose(name) {
    set({ path, name });
  }
  function reset() {
    show(false);
    search("");
    set({});
  }
  function create() {
    const n = blank();
    open({
      ...n,
      category,
      pin: path === "/pinned",
      fav: path === "/favorites",
    });
    if (["/archive", "/trash", "/settings"].includes(path) || searching) {
      reset();
      navigate("/");
    }
  }
  useEffect(() => {
    function key(e) {
      if (editor || e.altKey) return;
      if (e.key === "Escape") {
        show(false);
        search("");
        input.current.blur();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current.focus();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.target.matches("input,textarea,select"))
        return;
      if (e.key === "/") {
        e.preventDefault();
        input.current.focus();
      }
      if (e.key === "n") {
        e.preventDefault();
        create();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const items = data.notes.filter(
    searching ? (n) => matches(n, query) : filter,
  );
  const settings = path === "/settings" && !searching;
  return (
    <div
      className={
        "shell " + (collapsed ? "compact " : "") + (mobile ? "mobile" : "")
      }
    >
      {mobile && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => show(false)}
        />
      )}
      <aside>
        <div className="brand row">
          <i>
            <Layers />
          </i>
          <span>NoteFlow</span>
          <Tool
            className="desktop push"
            label="Toggle sidebar"
            icon={PanelLeft}
            onClick={() => toggle(!collapsed)}
          />
        </div>
        <nav>
          {pages.map(([url, label, Icon, test]) => (
            <NavLink key={url} to={url} title={label} onClick={reset}>
              <Icon />
              <span>{label}</span>
              {url !== "/settings" && (
                <small>
                  {url === "/categories"
                    ? data.categories.length
                    : data.notes.filter(test).length}
                </small>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="profile row">
          <i>
            <Layers />
          </i>
          <span>
            My workspace<small>Local storage</small>
          </span>
        </div>
      </aside>
      <main>
        <header className="row">
          <Tool
            label="Navigation"
            className="hamburger"
            icon={Menu}
            onClick={() => show(true)}
          />
          <div className="search row">
            <Search />
            <input
              ref={input}
              type="search"
              aria-label="Search notes"
              placeholder="Search notes, tags, and more…"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                set({});
              }}
            />
            {query ? (
              <Tool label="Clear search" icon={X} onClick={() => search("")} />
            ) : (
              <kbd>Ctrl K</kbd>
            )}
          </div>
          <span
            className={
              "sync row push " + (status === "Saved" ? "ok" : "danger")
            }
          >
            <CloudCheck />
            {status === "Saved" ? "All changes saved" : status}
          </span>
          <Tool
            label="Toggle theme"
            icon={prefs.dark ? Sun : Moon}
            onClick={() => prefer({ dark: !prefs.dark })}
          />
        </header>
        <div className="content">
          <div className="row heading">
            <div>
              <h1>{searching ? "Search results" : title}</h1>
              {!settings && (
                <div className="stats">
                  {items.length} notes <em>•</em>{" "}
                  {items.filter((n) => n.pin).length} pinned <em>•</em>{" "}
                  {items.filter((n) => n.fav).length} favorites
                </div>
              )}
            </div>
            {!settings && (
              <button className="primary push" onClick={create}>
                <Plus />
                New note
              </button>
            )}
          </div>
          <Routes>
            {pages.map(([url]) => (
              <Route
                key={url}
                path={url}
                element={
                  settings ? (
                    <Settings />
                  ) : (
                    <Board
                      items={items}
                      category={category}
                      choose={choose}
                      categories={path === "/categories" && !searching}
                      open={open}
                    />
                  )
                }
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      {editor && <Editor note={editor} close={() => open(null)} />}
    </div>
  );
}

import { createContext, useContext, useEffect, useState } from "react";
import { initial, validate } from "../utils/data";
import { useStored } from "../hooks/useStored";
const Context = createContext(null);
export const useWorkspace = () => useContext(Context);
const defaults = () => ({ dark: false, list: false, sort: "updated" });
export function Provider({ children }) {
  const [data, setData, status] = useStored("noteflow.data", initial, validate);
  const [prefs, setPrefs, ps] = useStored(
    "noteflow.preferences",
    defaults,
    (p) => {
      if (
        typeof p.dark !== "boolean" ||
        typeof p.list !== "boolean" ||
        !["updated", "created", "title"].includes(p.sort)
      )
        throw Error();
      return p;
    },
  );
  const [toast, notify] = useState(null);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => notify(null), 3000);
      return () => clearTimeout(id);
    }
  }, [toast]);
  function save(note) {
    const next = { ...note, updated: Date.now(), sample: false };
    setData((d) => ({
      ...d,
      notes: d.notes.some((n) => n.id === note.id)
        ? d.notes.map((n) => (n.id === note.id ? next : n))
        : [next, ...d.notes],
    }));
  }
  function change(n, patch, msg) {
    save({ ...n, ...patch });
    notify(msg);
  }
  function remove(n) {
    const permanent = n.status === "trash";
    if (
      !confirm(
        permanent
          ? "Permanently delete this note? This cannot be undone."
          : "Move this note to Trash?",
      )
    )
      return;
    if (permanent) {
      setData((d) => ({ ...d, notes: d.notes.filter((x) => x.id !== n.id) }));
      notify("Note deleted permanently");
    } else change(n, { status: "trash" }, "Moved to Trash");
  }
  function addCategory() {
    const name = prompt("Category name (up to 60 characters)")?.trim();
    if (!name) return;
    if (
      name.length > 60 ||
      data.categories.some((c) => c.toLowerCase() === name.toLowerCase())
    ) {
      alert("Use a unique name of up to 60 characters.");
      return;
    }
    setData((d) => ({ ...d, categories: [...d.categories, name] }));
    return name;
  }
  return (
    <Context.Provider
      value={{
        data,
        setData,
        save,
        change,
        remove,
        addCategory,
        prefs,
        prefer: (patch) => setPrefs((p) => ({ ...p, ...patch })),
        status: status === "Saved" ? ps : status,
        notify,
      }}
    >
      <div className={prefs.dark ? "app dark" : "app"}>
        {children}
        <div role="status" className="toast">
          {toast}
        </div>
      </div>
    </Context.Provider>
  );
}

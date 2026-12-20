import { useWorkspace } from "../context/Workspace";
import { validate, download, limit } from "../utils/data";
export default function Settings() {
  const { data, setData, prefs, prefer, notify } = useWorkspace();
  async function read(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > limit) return notify("File exceeds 2 MiB");
    try {
      const next = validate(JSON.parse(await file.text()));
      if (
        confirm(
          "Replace all notes and categories with " +
            next.notes.length +
            " imported notes?",
        )
      ) {
        setData(next);
        notify("Backup imported");
      }
    } catch {
      notify("Invalid NoteFlow backup");
    }
  }
  return (
    <section className="settings">
      <h2>Appearance</h2>
      <button onClick={() => prefer({ dark: !prefs.dark })}>
        Switch to {prefs.dark ? "light" : "dark"} theme
      </button>
      <h2>Local data</h2>
      <p>
        Notes live in this browser. Export a copy before clearing browser data.
        Import replaces your notes and categories.
      </p>
      <button onClick={() => download("NoteFlow.json", JSON.stringify(data))}>
        Export JSON
      </button>
      <label>
        Import JSON (max 2 MiB)
        <input type="file" accept=".json" onChange={read} />
      </label>
      {data.notes.some((n) => n.sample) && (
        <button
          className="danger"
          onClick={() => {
            if (confirm("Remove unedited sample notes permanently?"))
              setData({ ...data, notes: data.notes.filter((n) => !n.sample) });
          }}
        >
          Remove sample notes
        </button>
      )}
      <h2>Keyboard shortcuts</h2>
      <p>
        N — New note
        <br />/ or Ctrl + K — Search
        <br />
        Esc — Close editor or clear search
        <br />
        Ctrl + Enter — Finish editing
      </p>
    </section>
  );
}

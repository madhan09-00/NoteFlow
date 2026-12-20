import { useEffect, useRef, useState } from "react";
import {
  Star,
  Pin,
  Ellipsis,
  Trash2,
  Archive,
  ArchiveRestore,
  Download,
  X,
  Check,
  Plus,
  RotateCcw,
  FileText,
} from "lucide-react";
import { useWorkspace } from "../context/Workspace";
import { colors, download, tagsOf } from "../utils/data";
export function Tool({ icon: Icon, label, onClick, active, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      {...props}
    >
      <Icon />
    </button>
  );
}
function exportText(n) {
  download(
    (n.title.replace(/[^\w -]/g, "").slice(0, 70) || "Note") + ".txt",
    n.title + "\n\n" + n.content + "\n\n" + n.tags,
    "text/plain",
  );
}
export function Card({ note: n, open }) {
  const { change, remove } = useWorkspace();
  const trash = n.status === "trash",
    archive = n.status === "archive";
  const menu = useRef();
  const restore = () =>
    change(n, { status: "active" }, "Restored to All Notes");
  return (
    <article className={n.color}>
      <div className="row top">
        <span className="symbol">{n.icon || <FileText />}</span>
        {(archive || trash) && <span>{trash ? "Trash" : "Archived"}</span>}
        {trash ? (
          <Tool label="Restore" icon={RotateCcw} onClick={restore} />
        ) : (
          <>
            <Tool
              label={n.pin ? "Unpin" : "Pin"}
              icon={Pin}
              className="pin"
              active={n.pin}
              onClick={() =>
                change(n, { pin: !n.pin }, n.pin ? "Unpinned" : "Pinned")
              }
            />
            <Tool
              label={n.fav ? "Remove favorite" : "Favorite"}
              icon={Star}
              className="star"
              active={n.fav}
              onClick={() =>
                change(
                  n,
                  { fav: !n.fav },
                  n.fav ? "Removed from favorites" : "Added to favorites",
                )
              }
            />
          </>
        )}
        <details
          ref={menu}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") menu.current.open = false;
          }}
        >
          <summary aria-label="Note actions">
            <Ellipsis />
          </summary>
          <div className="menu" onClick={() => (menu.current.open = false)}>
            {!trash && (
              <button
                onClick={
                  archive
                    ? restore
                    : () => change(n, { status: "archive" }, "Archived")
                }
              >
                {archive ? <ArchiveRestore /> : <Archive />}
                {archive ? "Unarchive" : "Archive"}
              </button>
            )}
            <button onClick={() => exportText(n)}>
              <Download />
              Export TXT
            </button>
            <button className="danger" onClick={() => remove(n)}>
              <Trash2 />
              {trash ? "Delete forever" : "Move to Trash"}
            </button>
          </div>
        </details>
      </div>
      <button className="body" onClick={() => open(n)}>
        <strong>{n.title || "Untitled"}</strong>
        <span>{n.content || "No content"}</span>
      </button>
      <footer className="row">
        <div className="tags">
          {tagsOf(n)
            .slice(0, 2)
            .map((t) => (
              <small key={t}>{t}</small>
            ))}
        </div>
        <time title={new Date(n.updated).toLocaleString()}>
          {new Date(n.updated).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </time>
      </footer>
    </article>
  );
}
export function Editor({ note, close }) {
  const { data, save, addCategory, status } = useWorkspace();
  const [n, set] = useState(note);
  const dialog = useRef();
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  const valid = !!(n.title.trim() || n.content.trim());
  const locked = n.status === "trash";
  function update(patch) {
    const next = { ...n, ...patch, updated: Date.now() };
    set(next);
    if (next.title.trim() || next.content.trim()) save(next);
  }
  function finish() {
    if (
      !valid &&
      data.notes.some((x) => x.id === n.id) &&
      !confirm(
        "A note needs a title or content. Keep the last saved version and close?",
      )
    )
      return;
    close();
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Note editor"
      onCancel={(e) => {
        e.preventDefault();
        finish();
      }}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") finish();
      }}
    >
      <div className={"editor " + n.color}>
        <div className="row">
          <b>
            {locked ? "In Trash" : valid ? status : "Enter a title or content"}
          </b>
          <div className="push" />
          <Tool
            icon={Download}
            label="Export TXT"
            disabled={!valid}
            onClick={() => exportText(n)}
          />
          <Tool icon={X} label="Close editor" onClick={finish} />
        </div>
        <fieldset disabled={locked}>
          <input
            autoFocus
            className="title"
            placeholder="Note title"
            aria-label="Title"
            value={n.title}
            onChange={(e) => update({ title: e.target.value })}
          />
          <textarea
            placeholder="Start writing…"
            aria-label="Content"
            value={n.content}
            onChange={(e) => update({ content: e.target.value })}
          />
          <div className="row wrap">
            <select
              aria-label="Note category"
              value={n.category}
              onChange={(e) => update({ category: e.target.value })}
            >
              <option value="">Uncategorized</option>
              {data.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <Tool
              label="Create category"
              icon={Plus}
              onClick={() => {
                const category = addCategory();
                if (category) update({ category });
              }}
            />
            <input
              className="tagInput"
              placeholder="Tags, comma separated"
              aria-label="Tags"
              value={n.tags}
              onChange={(e) => update({ tags: e.target.value })}
            />
          </div>
          <div className="row wrap swatches">
            {colors.map((color) => (
              <button
                key={color}
                title={color}
                aria-label={color}
                aria-pressed={n.color === color}
                className={color}
                onClick={() => update({ color })}
              >
                {n.color === color && <Check />}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="row">
          <div className="meta">
            {n.content.match(/\S+/g)?.length || 0} words · {n.content.length}{" "}
            characters
            <br />
            Created {new Date(n.created).toLocaleString()}
            <br />
            Modified {new Date(n.updated).toLocaleString()}
          </div>
          <button className="primary push" onClick={finish}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

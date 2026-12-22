// Structure-only HTML reader for practice. Learner markup is split into a small tree of allowed
// elements and inspected. It is never inserted into the page, rendered or run.
export type El = { tag: string; attrs: Record<string, string>; children: (El | string)[]; parent: El | null };
export type HtmlRead = { ok: true; root: El; all: El[] } | { ok: false; error: string };
export const MAX_HTML = 700;
const TAGS = ["header", "nav", "main", "footer", "section", "article", "h1", "h2", "h3", "p", "ul", "ol", "li", "a", "img", "button", "form", "label", "input", "fieldset", "legend", "div", "span", "strong", "em", "br"];
const VOID = ["img", "input", "br"];
const ATTRS = ["href", "alt", "src", "id", "for", "type", "name", "value", "class", "lang", "required", "checked"];

export function readHtml(text: string): HtmlRead {
  const fail = (error: string): HtmlRead => ({ ok: false, error });
  if (text.length > MAX_HTML) return fail(`Keep it under ${MAX_HTML} characters.`);
  const root: El = { tag: "#root", attrs: {}, children: [], parent: null };
  const all: El[] = [];
  let open = root;
  let at = 0;
  while (at < text.length) {
    if (text[at] !== "<") {
      const next = text.indexOf("<", at);
      const chunk = text.slice(at, next < 0 ? text.length : next).replace(/\s+/g, " ");
      if (chunk.trim()) open.children.push(chunk);
      at = next < 0 ? text.length : next;
      continue;
    }
    const close = /^<\/\s*([a-zA-Z0-9]+)\s*>/.exec(text.slice(at));
    if (close) {
      const tag = close[1].toLowerCase();
      if (open === root) return fail(`</${tag}> closes something that was never opened.`);
      if (open.tag !== tag) return fail(`</${tag}> appears while <${open.tag}> is still open. Close <${open.tag}> first.`);
      open = open.parent; at += close[0].length;
      continue;
    }
    const start = /^<([a-zA-Z][a-zA-Z0-9]*)/.exec(text.slice(at));
    if (!start) return fail(text.startsWith("<!", at) ? "Comments and doctype lines are not needed here. Type only the elements asked for." : "A < must start an element such as <main>.");
    const tag = start[1].toLowerCase();
    if (!TAGS.includes(tag)) return fail(["script", "style", "iframe", "object", "embed", "link", "meta", "svg"].includes(tag) ? `<${tag}> is outside this practice. Only page structure is read, and nothing typed here is ever run or shown as a live page.` : `<${tag}> is not one of the elements in this practice.`);
    at += start[0].length;
    const el: El = { tag, attrs: {}, children: [], parent: open };
    for (;;) {
      const end = /^\s*\/?>/.exec(text.slice(at));
      if (end) { at += end[0].length; break; }
      const attr = /^\s+([a-zA-Z-]+)(?:\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)'))?/.exec(text.slice(at));
      if (!attr) return fail(`<${tag}> is not finished. Check its attributes are written name="value" and that it ends with >.`);
      const name = attr[1].toLowerCase();
      const value = attr[2] ?? attr[3] ?? "";
      if (name.startsWith("on") || name === "style" || /^\s*javascript:/i.test(value)) return fail(`${name} is outside this practice: behaviour and styling are not part of structure.`);
      if (!ATTRS.includes(name) && !name.startsWith("aria-")) return fail(`The attribute ${name} is not part of this practice.`);
      el.attrs[name] = value;
      at += attr[0].length;
    }
    open.children.push(el); all.push(el);
    if (!VOID.includes(tag)) open = el;
  }
  if (open !== root) return fail(`<${open.tag}> is never closed. Add </${open.tag}>.`);
  if (!all.length) return fail("No elements yet.");
  return { ok: true, root, all };
}

export const textOf = (el: El): string => el.children.map(child => (typeof child === "string" ? child : textOf(child))).join(" ").replace(/\s+/g, " ").trim();
export const within = (el: El, tag: string): boolean => { for (let up = el.parent; up; up = up.parent) if (up.tag === tag) return true; return false; };
export const tags = (all: El[], tag: string) => all.filter(el => el.tag === tag);
// The words a screen reader would use as the name of a form control.
export function labelOf(all: El[], control: El): string {
  const linked = control.attrs.id ? all.find(el => el.tag === "label" && el.attrs.for === control.attrs.id) : undefined;
  if (linked) return textOf(linked);
  for (let up = control.parent; up; up = up.parent) if (up.tag === "label") return textOf(up);
  return control.attrs["aria-label"] ?? "";
}

// A plain-words outline of what assistive technology would announce, in reading order.
export function outline(read: Extract<HtmlRead, { ok: true }>): string[] {
  const lines: string[] = [];
  const landmark: Record<string, string> = { header: "banner landmark", nav: "navigation landmark", main: "main landmark", footer: "content information landmark" };
  const walk = (el: El, depth: number) => {
    const pad = "  ".repeat(depth);
    const say = (text: string) => lines.push(pad + text);
    let deeper = depth;
    if (landmark[el.tag]) { say(landmark[el.tag]); deeper++; }
    else if (/^h[1-3]$/.test(el.tag)) { say(`heading level ${el.tag[1]}: ${textOf(el) || "(empty)"}`); return; }
    else if (el.tag === "a") { say(el.attrs.href !== undefined ? `link: ${textOf(el) || tags(el.children.filter((c): c is El => typeof c !== "string"), "img")[0]?.attrs.alt || "(no name)"}` : `${textOf(el)} (not a link: no href)`); return; }
    else if (el.tag === "img") { if (el.attrs.alt === undefined) say("image with no description (the file name gets read out)"); else if (el.attrs.alt.trim()) say(`image: ${el.attrs.alt}`); else say("(decorative image, skipped)"); return; }
    else if (el.tag === "button") { say(`button: ${textOf(el) || "(no name)"}`); return; }
    else if (el.tag === "input") { const name = labelOf(read.all, el) || "(no name)"; say(el.attrs.type === "radio" ? `radio button${el.attrs.name ? ` in group ${el.attrs.name}` : ""}: ${name}` : `edit box${el.attrs.type === "email" ? " (email keyboard)" : ""}: ${name}`); return; }
    else if (el.tag === "label" || el.tag === "legend") { if (el.tag === "label") el.children.forEach(child => typeof child !== "string" && walk(child, depth)); return; }
    else if (el.tag === "ul" || el.tag === "ol") { say(`${el.tag === "ol" ? "numbered list" : "bullet list"} of ${tags(el.children.filter((c): c is El => typeof c !== "string"), "li").length} items`); deeper++; }
    else if (el.tag === "fieldset") { const legend = el.children.find((c): c is El => typeof c !== "string" && c.tag === "legend"); say(`group: ${legend ? textOf(legend) : "(no name)"}`); deeper++; }
    else if (el.tag === "form") { say("form"); deeper++; }
    else if (el.tag === "article" || el.tag === "section") { say(el.tag); deeper++; }
    else if (el.tag === "li" || el.tag === "p") { if (!el.children.some(c => typeof c !== "string")) { say(`${el.tag === "li" ? "item" : "text"}: ${textOf(el)}`); return; } }
    else if ((el.tag === "div" || el.tag === "span") && el.children.some(c => typeof c === "string")) say(`plain text: ${el.children.filter(c => typeof c === "string").join(" ").trim()} (no role, not reachable with Tab)`);
    el.children.forEach(child => typeof child !== "string" && walk(child, deeper));
  };
  read.root.children.forEach(child => typeof child !== "string" && walk(child, 0));
  return lines;
}

export function readHtmlDraft(text: string): { state: "empty" | "partial" | "ready"; message: string } {
  if (!text.trim()) return { state: "empty", message: "Nothing typed yet." };
  const read = readHtml(text);
  return read.ok === false ? { state: "partial", message: read.error } : { state: "ready", message: `Reads as HTML: ${read.all.length} element${read.all.length === 1 ? "" : "s"}, all closed. Check to see how it is announced.` };
}

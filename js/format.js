import {aaMathML} from "../data/aa-math.js";
/**
 * SA Study: safe Markdown-like renderer, no runtime dependencies.
 * Public API: formatMarkdown(source), renderMarkdown(source), extractHeadings(source).
 * Raw HTML is escaped. SVG/MathML are accepted only in fenced blocks and sanitized.
 */

const CALLOUTS = Object.freeze({
  summary: "Коротко / Суть",
  example: "Пример",
  exam: "На экзамене",
  remember: "Запомните",
  check: "Проверьте себя"
});

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

export function safeURL(value = "") {
  const url = String(value).trim();
  if (!url || /[\u0000-\u001f\u007f]/.test(url) || url.includes("\\")) return "";
  if (/^(?:https?:|mailto:)/i.test(url)) {
    try { new URL(url); return url; } catch (_) { return ""; }
  }
  // Relative paths, including a PDF page anchor, are permitted on GitHub Pages.
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("//")) return "";
  return url;
}

const SYMBOLS = Object.freeze({
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", theta: "θ",
  lambda: "λ", mu: "μ", pi: "π", sigma: "σ", phi: "φ", omega: "ω",
  Delta: "Δ", Sigma: "Σ", Omega: "Ω", Gamma: "Γ", infinity: "∞", infty: "∞"
});
const OPS = Object.freeze({
  times: "×", cdot: "·", div: "÷", pm: "±", mp: "∓", le: "≤", leq: "≤",
  ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", equiv: "≡",
  sum: "∑", prod: "∏", int: "∫", in: "∈", notin: "∉", subset: "⊂",
  cup: "∪", cap: "∩", to: "→", rightarrow: "→", leftarrow: "←",
  land: "∧", lor: "∨", forall: "∀", exists: "∃", ldots: "…", cdots: "⋯"
});

function latexToMathML(source, block = false) {
  let index = 0;
  let unsupported = false;
  const row = content => "<mrow>" + content + "</mrow>";
  const text = content => "<mtext>" + escapeHTML(content) + "</mtext>";
  const skipSpace = () => { while (/\s/.test(source[index] || "") && index < source.length) index++; };
  const readGroupText = () => {
    skipSpace();
    if (source[index] !== "{") { unsupported = true; return ""; }
    let depth = 1;
    const start = ++index;
    while (index < source.length && depth) {
      if (source[index] === "{") depth++;
      if (source[index] === "}") depth--;
      if (depth) index++;
    }
    if (depth) unsupported = true;
    return source.slice(start, index++);
  };
  function atom() {
    skipSpace();
    const char = source[index++];
    if (!char) { unsupported = true; return ""; }
    if (char === "{") {
      const inner = sequence("}");
      if (source[index] === "}") index++; else unsupported = true;
      return row(inner);
    }
    if (char === "\\") {
      const name = source.slice(index).match(/^[a-zA-Z]+/)?.[0] || source[index++] || "";
      if (/^[a-zA-Z]+$/.test(name)) index += name.length;
      if (name === "frac" || name === "dfrac" || name === "tfrac") return "<mfrac>" + atom() + atom() + "</mfrac>";
      if (name === "sqrt") {
        skipSpace();
        if (source[index] === "[") {
          index++;
          const degree = sequence("]");
          if (source[index] === "]") index++; else unsupported = true;
          return "<mroot>" + atom() + row(degree) + "</mroot>";
        }
        return "<msqrt>" + atom() + "</msqrt>";
      }
      if (["text", "mathrm", "operatorname"].includes(name)) return text(readGroupText());
      if (["mathbf", "mathit", "mathsf"].includes(name)) return '<mstyle mathvariant="' + ({mathbf:"bold", mathit:"italic", mathsf:"sans-serif"})[name] + '">' + atom() + "</mstyle>";
      if (["left", "right", "displaystyle"].includes(name)) return "";
      if ([",", ";", "!", "quad", "qquad", " "].includes(name)) return '<mspace width="' + (name === "qquad" ? "2em" : name === "quad" ? "1em" : ".18em") + '"/>';
      if (Object.hasOwn(SYMBOLS, name)) return "<mi>" + SYMBOLS[name] + "</mi>";
      if (Object.hasOwn(OPS, name)) return "<mo>" + OPS[name] + "</mo>";
      if (["log", "ln", "sin", "cos", "tan", "min", "max", "lim"].includes(name)) return '<mi mathvariant="normal">' + name + "</mi>";
      if (["{", "}", "%", "#", "_", "$"].includes(name)) return "<mo>" + escapeHTML(name) + "</mo>";
      unsupported = true;
      return text("\\" + name);
    }
    if (/\d/.test(char)) {
      const rest = source.slice(index).match(/^[0-9]*(?:\.[0-9]+)?/)?.[0] || "";
      index += rest.length;
      return "<mn>" + char + rest + "</mn>";
    }
    if (/[a-zA-Zα-ωΑ-Ω]/.test(char)) return "<mi>" + escapeHTML(char) + "</mi>";
    if (char === "}") { unsupported = true; return ""; }
    if (/[+\-=*/(),.:;!|<>\[\]≤≥≠×÷]/.test(char)) return "<mo>" + escapeHTML(char) + "</mo>";
    if (char === "_" || char === "^") { unsupported = true; return text(char); }
    return text(char);
  }
  function sequence(end = "") {
    let result = "";
    while (index < source.length) {
      skipSpace();
      if (index >= source.length || (end && source[index] === end)) break;
      let base = atom();
      if (!base) continue;
      let sub = "", sup = "";
      skipSpace();
      while (source[index] === "_" || source[index] === "^") {
        const type = source[index++];
        const script = atom();
        if (type === "_") { if (sub) unsupported = true; sub = script; }
        else { if (sup) unsupported = true; sup = script; }
        skipSpace();
      }
      if (sub && sup) base = "<msubsup>" + base + sub + sup + "</msubsup>";
      else if (sub) base = "<msub>" + base + sub + "</msub>";
      else if (sup) base = "<msup>" + base + sup + "</msup>";
      result += base;
    }
    return result;
  }
  const body = sequence();
  if (!body || unsupported) return '<span class="math-fallback" title="Исходная формула LaTeX">' + escapeHTML(source) + "</span>";
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="' + (block ? "block" : "inline") + '" aria-label="' + escapeHTML(source) + '">' + row(body) + "</math>";
}

const originalMathCache=new Map();
function renderMath(source, block = false) {
  const formula=source.trim(),key=(block?"block:":"inline:")+formula;
  let original=originalMathCache.get(key);
  if(original===undefined&&Object.hasOwn(aaMathML,formula)){
    const xml=aaMathML[formula].replace(/ display="(?:block|inline)"/, "").replace("<math ", '<math display="'+(block?"block":"inline")+'" ');
    original=sanitizeXML(xml,"math");
    originalMathCache.set(key,original);
  }
  return '<' + (block ? 'div class="math-block"' : 'span class="math-inline"') + '>' +
    (original||latexToMathML(formula, block)) + "</" + (block ? "div" : "span") + ">";
}

/** Simple highlighting which escapes every token, including comments and strings. */
export function highlightCode(source, language = "") {
  if (!/^(js|javascript|ts|typescript|java|python|py|c|cpp|csharp|cs|go|sql|json|html|css|bash|sh)$/i.test(language)) return escapeHTML(source);
  const regex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|--[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|\b\d+(?:\.\d+)?\b|\b(?:async|await|const|let|var|function|return|class|extends|implements|interface|public|private|protected|static|void|new|null|true|false|if|else|for|while|switch|case|break|continue|throw|try|catch|finally|import|from|export|default|def|self|in|not|and|or|None|True|False|SELECT|FROM|WHERE|JOIN|GROUP BY|ORDER BY|INSERT|UPDATE|DELETE|CREATE|TABLE|int|string|bool)\b)/gi;
  let result = "", last = 0;
  for (const match of source.matchAll(regex)) {
    result += escapeHTML(source.slice(last, match.index));
    const token = match[0];
    const kind = /^(?:\/\/|\/\*|#|--)/.test(token) ? "comment" : /^["'\x60]/.test(token) ? "string" : /^\d/.test(token) ? "number" : "keyword";
    result += '<span class="syntax-' + kind + '">' + escapeHTML(token) + "</span>";
    last = match.index + token.length;
  }
  return result + escapeHTML(source.slice(last));
}

/**
 * Inline scanner. Avoids interpreting markup inside code and math.
 * Nested emphasis is supported for ordinary non-overlapping spans.
 */
export function renderInline(input = "", depth = 0) {
  const source = String(input);
  if (depth > 12) return escapeHTML(source);
  let html = "", i = 0;
  while (i < source.length) {
    if (source.startsWith("\\(", i)) {
      const end = source.indexOf("\\)", i + 2);
      if (end !== -1) { html += renderMath(source.slice(i + 2, end)); i = end + 2; continue; }
    }
    if (source[i] === "\\" && i + 1 < source.length && /[\\*_\x60\[\]$~!]/.test(source[i + 1])) {
      html += escapeHTML(source[i + 1]); i += 2; continue;
    }
    if (source[i] === "\x60") {
      const end = source.indexOf("\x60", i + 1);
      if (end !== -1) { html += "<code>" + escapeHTML(source.slice(i + 1, end)) + "</code>"; i = end + 1; continue; }
    }
    if (source[i] === "$" && source[i + 1] !== "$") {
      const end = source.indexOf("$", i + 1);
      if (end > i + 1 && !/\n/.test(source.slice(i + 1, end))) { html += renderMath(source.slice(i + 1, end)); i = end + 1; continue; }
    }
    const link = source.slice(i).match(/^\[([^\]\n]+)\]\(([^)\n]+)\)/);
    if (link) {
      const url = safeURL(link[2]);
      if (url) {
        const badge = /\.pdf(?:\?|#|$)/i.test(url) ? ' class="source-badge"' : "";
        const newTab = url.startsWith("#") ? "" : ' target="_blank" rel="noopener noreferrer"';
        html += "<a" + badge + ' href="' + escapeHTML(url) + '"' + newTab + ">" + renderInline(link[1], depth + 1) + "</a>";
      } else html += escapeHTML(link[0]);
      i += link[0].length; continue;
    }
    const delimiters = [["**","strong"], ["__","strong"], ["~~","del"], ["*","em"], ["_","em"]];
    let matched = false;
    for (const [mark, tag] of delimiters) {
      if (!source.startsWith(mark, i) || /\s/.test(source[i + mark.length] || "")) continue;
      if (mark === "_" && /[\p{L}\p{N}]/u.test(source[i - 1] || "")) continue;
      const end = source.indexOf(mark, i + mark.length);
      if (end <= i + mark.length) continue;
      html += "<" + tag + ">" + renderInline(source.slice(i + mark.length, end), depth + 1) + "</" + tag + ">";
      i = end + mark.length; matched = true; break;
    }
    if (matched) continue;
    html += escapeHTML(source[i++]);
  }
  return html;
}

const SVG_ELEMENTS = new Set(["svg","g","rect","circle","ellipse","path","line","polyline","polygon","text","tspan","title","desc","defs","marker","clipPath","linearGradient","radialGradient","stop"]);
const SVG_ATTRIBUTES = new Set(["xmlns","viewBox","width","height","x","y","x1","x2","y1","y2","cx","cy","r","rx","ry","d","points","transform","fill","fill-opacity","stroke","stroke-width","stroke-opacity","stroke-linecap","stroke-linejoin","stroke-dasharray","stroke-dashoffset","opacity","font-size","font-family","font-weight","text-anchor","dominant-baseline","dx","dy","id","clip-path","marker-start","marker-mid","marker-end","markerWidth","markerHeight","refX","refY","orient","markerUnits","gradientUnits","gradientTransform","offset","stop-color","stop-opacity","fx","fy","preserveAspectRatio","role","aria-label"]);
const MATH_ELEMENTS = new Set(["math","mrow","mi","mn","mo","mtext","mspace","mfrac","msqrt","mroot","msub","msup","msubsup","mover","munder","munderover","mtable","mtr","mtd","mfenced","mstyle","menclose","mpadded","mphantom","semantics","annotation"]);
const MATH_ATTRIBUTES = new Set(["xmlns","display","mathvariant","mathsize","mathcolor","mathbackground","stretchy","fence","separator","width","height","depth","columnalign","rowalign","rowspacing","columnspacing","notation","accent","accentunder","linethickness","displaystyle","scriptlevel","open","close","separators","encoding","aria-label","lspace","rspace","minsize","maxsize","largeop","movablelimits","symmetric"]);

function sanitizeXML(source, type) {
  if (typeof DOMParser === "undefined" || typeof XMLSerializer === "undefined") return "";
  if (/<!DOCTYPE|<!ENTITY/i.test(source)) return "";
  const ns = type === "svg" ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1998/Math/MathML";
  const allowedElements = type === "svg" ? SVG_ELEMENTS : MATH_ELEMENTS;
  const allowedAttributes = type === "svg" ? SVG_ATTRIBUTES : MATH_ATTRIBUTES;
  // Authors need not repeat the standard namespace in every fenced example.
  const rootPattern = new RegExp("^\\s*<" + type + "(?=[\\s>])([^>]*)>");
  const rootMatch = source.match(rootPattern);
  if (!rootMatch) return "";
  const normalized = /\bxmlns\s*=/.test(rootMatch[1]) ? source.trim() : source.trim().replace("<" + type, '<' + type + ' xmlns="' + ns + '"');
  const doc = new DOMParser().parseFromString(normalized, "application/xml");
  const root = doc.documentElement;
  if (!root || doc.querySelector("parsererror") || root.localName !== type || root.namespaceURI !== ns) return "";
  function clean(element) {
    if (!allowedElements.has(element.localName) || element.namespaceURI !== ns) { element.remove(); return; }
    for (const attr of [...element.attributes]) {
      const local = attr.name;
      const value = attr.value;
      const safeReference = /^url\(\s*#[\w:.-]+\s*\)$/i.test(value);
      if (!allowedAttributes.has(local) || /^on/i.test(local) || /javascript:|data:|https?:|expression\s*\(/i.test(value) && local !== "xmlns" || (/url\s*\(/i.test(value) && !safeReference)) element.removeAttributeNode(attr);
      if (local === "xmlns" && value !== ns) element.removeAttributeNode(attr);
    }
    for (const node of [...element.childNodes]) {
      if (node.nodeType === 1) clean(node);
      else if (node.nodeType !== 3) node.remove();
    }
  }
  clean(root);
  return new XMLSerializer().serializeToString(root);
}

function renderFence(language, content) {
  const lang = language.toLowerCase();
  if (lang === "svg-group") {
    // Preserve the original comparison diagrams as a single responsive group,
    // validating each independent SVG with the same strict allowlist.
    const parts = content.trim().split(/\r?\n(?=<svg(?:\s|>))/);
    const diagrams = parts.map(part => sanitizeXML(part, "svg"));
    if (diagrams.length > 1 && diagrams.every(Boolean)) {
      return '<div class="diagram diagram-group">' + diagrams.map(svg => '<div class="diagram-panel">' + svg + '</div>').join("") + '</div>';
    }
  }
  if (lang === "svg" || lang === "mathml") {
    const sanitized = sanitizeXML(content, lang === "svg" ? "svg" : "math");
    if (sanitized) return '<div class="' + (lang === "svg" ? "diagram" : "math-block") + '">' + sanitized + "</div>";
  }
  if (lang === "latex" || lang === "tex") return renderMath(content, true);
  return '<div class="code-block"><div class="code-label">' + escapeHTML(language || "Код") + '</div><pre><code>' + highlightCode(content, lang) + "</code></pre></div>";
}

const slugify = text => text.toLowerCase().normalize("NFKC").replace(/[\x60*_~]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-") || "section";
const indent = line => line.match(/^\s*/)[0].replace(/\t/g, "    ").length;
const listItem = line => line.match(/^(\s*)([-+*]|\d+[.)])\s+(.*)$/);
const pipeCells = line => line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map(cell => cell.replace(/\\\|/g, "|").trim());
const isTableSeparator = line => /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line || "");
const isFence = line => line.match(/^\s*(\x60{3,}|~{3,})([\w+-]*)\s*$/);
const isHeading = line => line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
const isRule = line => /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
const isCallout = line => line.match(/^\s*:::(summary|example|exam|remember|check)(?:\s+(.+))?\s*$/i);

function parseBlocks(lines, state, depth = 0) {
  if (depth > 32) return "<p>" + escapeHTML(lines.join("\n")) + "</p>";
  let i = 0, html = "";
  const startsBlock = (index) => {
    const line = lines[index] || "";
    return !line.trim() || isFence(line) || isHeading(line) || isRule(line) || isCallout(line) ||
      listItem(line) || /^\s*>/.test(line) || /^\s*(?:\$\$|\\\[)/.test(line) ||
      (line.includes("|") && isTableSeparator(lines[index + 1]));
  };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = isFence(line);
    if (fence) {
      const marker = fence[1][0];
      const length = fence[1].length;
      const body = [];
      i++;
      while (i < lines.length && !new RegExp("^\\s*" + marker + "{" + length + ",}\\s*$").test(lines[i])) body.push(lines[i++]);
      if (i < lines.length) i++;
      html += renderFence(fence[2], body.join("\n"));
      continue;
    }

    const callout = isCallout(line);
    if (callout) {
      const kind = callout[1].toLowerCase();
      let title = callout[2] || CALLOUTS[kind];
      const body = [], answer = [];
      let inAnswer = false, nesting = 0;
      i++;
      while (i < lines.length) {
        const current = lines[i];
        if (isCallout(current)) nesting++;
        if (/^\s*:::\s*$/.test(current)) {
          if (!nesting) { i++; break; }
          nesting--;
        }
        if (kind === "check" && nesting === 0 && /^\s*::answer\s*$/i.test(current)) { inAnswer = true; i++; continue; }
        (inAnswer ? answer : body).push(current);
        i++;
      }
      html += '<aside class="callout callout-' + kind + '"><div class="callout-title">' + renderInline(title) + '</div><div class="callout-body">' + parseBlocks(body, state, depth + 1);
      if (kind === "check" && answer.length) html += '<details><summary>Показать ответ</summary><div class="callout-answer">' + parseBlocks(answer, state, depth + 1) + "</div></details>";
      html += "</div></aside>";
      continue;
    }

    const heading = isHeading(line);
    if (heading) {
      const level = heading[1].length, title = heading[2].trim();
      const base = slugify(title);
      let id = base, suffix = 2;
      while (state.ids.has(id)) id = base + "-" + suffix++;
      state.ids.add(id);
      state.headings.push({ id, level, title: title.replace(/[\x60*_~]/g, "") });
      html += "<h" + level + ' id="' + escapeHTML(id) + '">' + renderInline(title) + "</h" + level + ">";
      i++; continue;
    }
    if (isRule(line)) { html += "<hr>"; i++; continue; }

    if (/^\s*(?:\$\$|\\\[)/.test(line)) {
      const trimmed = line.trim();
      const delimiter = trimmed.startsWith("$$") ? "$$" : "\\]";
      const start = trimmed.slice(2), body = [];
      if (start.endsWith(delimiter) && start.length >= delimiter.length) {
        body.push(start.slice(0, -delimiter.length));
        i++;
      } else {
        if (start.trim()) body.push(start);
        i++;
        while (i < lines.length) {
          const next = lines[i++];
          if (next.trimEnd().endsWith(delimiter)) { body.push(next.trimEnd().slice(0, -delimiter.length)); break; }
          body.push(next);
        }
      }
      html += renderMath(body.join("\n"), true);
      continue;
    }

    if (line.includes("|") && isTableSeparator(lines[i + 1])) {
      const headers = pipeCells(line);
      const alignments = pipeCells(lines[i + 1]).map(cell => cell.startsWith(":") && cell.endsWith(":") ? "center" : cell.endsWith(":") ? "right" : "left");
      if (headers.length === alignments.length) {
        html += '<div class="table-wrap" tabindex="0" role="region" aria-label="Таблица"><table><thead><tr>' + headers.map((cell,j) => '<th scope="col" data-align="' + alignments[j] + '">' + renderInline(cell) + "</th>").join("") + "</tr></thead><tbody>";
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
          const cells = pipeCells(lines[i++]);
          html += "<tr>" + headers.map((_,j) => '<td data-align="' + alignments[j] + '">' + renderInline(cells[j] || "") + "</td>").join("") + "</tr>";
        }
        html += "</tbody></table></div>";
        continue;
      }
    }

    if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""));
      html += "<blockquote>" + parseBlocks(body, state, depth + 1) + "</blockquote>";
      continue;
    }

    const firstItem = listItem(line);
    if (firstItem) {
      if (depth > 30) { html += "<p>" + escapeHTML(line) + "</p>"; i++; continue; }
      const baseIndent = indent(line), ordered = /^\d/.test(firstItem[2]);
      const tag = ordered ? "ol" : "ul";
      const start = ordered ? Number.parseInt(firstItem[2], 10) : 1;
      html += "<" + tag + (ordered && start !== 1 ? ' start="' + start + '"' : "") + ">";
      while (i < lines.length) {
        const item = listItem(lines[i]);
        if (!item || indent(lines[i]) !== baseIndent || /^\d/.test(item[2]) !== ordered) break;
        html += "<li>" + renderInline(item[3]);
        i++;
        const nested = [];
        while (i < lines.length && lines[i].trim() && indent(lines[i]) > baseIndent) {
          nested.push(lines[i].slice(Math.min(lines[i].length, baseIndent + 1)));
          i++;
        }
        if (nested.length) html += parseBlocks(nested, state, depth + 1);
        html += "</li>";
      }
      html += "</" + tag + ">";
      continue;
    }

    const paragraph = [line.trim()];
    i++;
    while (i < lines.length && !startsBlock(i)) paragraph.push(lines[i++].trim());
    html += "<p>" + renderInline(paragraph.join(" ")) + "</p>";
  }
  return html;
}

/** Returns HTML and headings, generated in the same traversal to keep anchors consistent. */
export function formatMarkdown(source = "") {
  const state = { ids: new Set(), headings: [] };
  const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
  const html = parseBlocks(lines, state);
  return { html, headings: state.headings };
}

export function renderMarkdown(source = "") { return formatMarkdown(source).html; }
export function extractHeadings(source = "") { return formatMarkdown(source).headings; }

export function renderTOC(headings = []) {
  return headings.filter(heading => heading.level >= 2 && heading.level <= 4)
    .map(heading => '<a href="#' + encodeURIComponent(heading.id) + '" data-heading-id="' + escapeHTML(heading.id) + '" data-level="' + heading.level + '">' + escapeHTML(heading.title) + "</a>").join("");
}

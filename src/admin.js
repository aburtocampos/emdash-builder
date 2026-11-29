import React from "react";
import {
  BREAKPOINTS,
  TEMPLATE_TYPES,
  appendWidget,
  createTemplate,
  createWidget,
  findNode,
  removeWidget,
  responsiveStyle,
  serializeTemplate,
} from "./builder/core.js";

const h = React.createElement;
const STORAGE_KEY = "emdash-builder.templates.v1";
const labels = { page: "Página", header: "Header", footer: "Footer", popup: "Popup" };

function readTemplates() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) && saved.length ? saved : [createTemplate()];
  } catch {
    return [createTemplate()];
  }
}

function WidgetPreview({ node, breakpoint, selected, onSelect }) {
  const style = responsiveStyle(node, breakpoint);
  const props = {
    className: `eb-preview-node ${selected === node.id ? "is-selected" : ""}`,
    style,
    onClick: (event) => { event.stopPropagation(); onSelect(node.id); },
  };
  if (node.type === "text") return h(node.tag || "p", props, node.content || "Texto");
  if (node.type === "image") return node.src ? h("img", { ...props, src: node.src, alt: node.alt || "" }) : h("div", props, "Imagen");
  if (node.type === "video") return node.src ? h("video", { ...props, src: node.src, controls: true }) : h("div", props, "Video");
  return h("div", { ...props, style: { ...style, display: node.layout === "block" ? "block" : node.layout } },
    node.children.length ? node.children.map((child) => h(WidgetPreview, { key: child.id, node: child, breakpoint, selected, onSelect })) : h("span", { className: "eb-empty" }, "Contenedor vacío"));
}

function Tree({ node, selected, onSelect }) {
  return h("div", { className: "eb-tree" },
    h("button", { className: selected === node.id ? "active" : "", onClick: () => onSelect(node.id) }, `${node.type} · ${node.id.slice(-5)}`),
    node.children?.map((child) => h(Tree, { key: child.id, node: child, selected, onSelect })));
}

function BuilderPage() {
  const [templates, setTemplates] = React.useState(readTemplates);
  const [activeId, setActiveId] = React.useState(templates[0].id);
  const [selected, setSelected] = React.useState(templates[0].root.id);
  const [breakpoint, setBreakpoint] = React.useState("desktop");
  const active = templates.find((item) => item.id === activeId) || templates[0];
  const selectedNode = findNode(active.root, selected) || active.root;

  const commit = React.useCallback((mutate) => {
    setTemplates((current) => current.map((template) => {
      if (template.id !== active.id) return template;
      const next = structuredClone(template);
      mutate(next);
      next.updatedAt = new Date().toISOString();
      return next;
    }));
  }, [active.id]);

  React.useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(templates)), [templates]);

  function add(type) {
    const widget = createWidget(type);
    commit((draft) => appendWidget(draft.root, selectedNode.type === "container" ? selectedNode.id : draft.root.id, widget));
    setSelected(widget.id);
  }

  function update(field, value) {
    commit((draft) => { const node = findNode(draft.root, selectedNode.id); node[field] = value; });
  }

  function updateStyle(property, value) {
    commit((draft) => {
      const node = findNode(draft.root, selectedNode.id);
      node.styles[breakpoint] = { ...node.styles[breakpoint], [property]: value || undefined };
    });
  }

  function download() {
    const blob = new Blob([serializeTemplate(active)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${active.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "template"}.json`;
    link.click(); URL.revokeObjectURL(link.href);
  }

  return h("section", { className: "eb-app" },
    h("style", null, `
      .eb-app{font:14px/1.4 system-ui;color:#18212f}.eb-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.eb-toolbar button,.eb-toolbar select,.eb-panel input,.eb-panel select{border:1px solid #d4dbe5;border-radius:7px;padding:7px 9px;background:#fff}.eb-toolbar button.active{background:#172033;color:#fff}.eb-layout{display:grid;grid-template-columns:210px minmax(320px,1fr) 250px;gap:12px;min-height:620px}.eb-panel{border:1px solid #e1e5eb;border-radius:10px;background:#fff;padding:12px;overflow:auto}.eb-panel h2{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#667085}.eb-palette{display:grid;grid-template-columns:1fr 1fr;gap:7px}.eb-palette button{padding:10px;border:1px solid #dce2ea;border-radius:8px;background:#f8fafc}.eb-tree{margin:5px 0 0 10px}.eb-tree>button{border:0;background:transparent;padding:4px;text-align:left;width:100%}.eb-tree>button.active{color:#5b45d6;font-weight:700}.eb-canvas{background:#e9edf3;border-radius:10px;padding:25px;overflow:auto}.eb-viewport{margin:auto;background:#fff;min-height:520px;box-shadow:0 5px 25px #17203318;transition:width .2s}.eb-preview-node{min-height:38px;padding:12px;border:1px dashed transparent}.eb-preview-node:hover{border-color:#a899ff}.eb-preview-node.is-selected{outline:2px solid #6c55e0;outline-offset:-2px}.eb-empty{display:block;color:#8b95a5;text-align:center;padding:25px}.eb-field{display:grid;gap:5px;margin-bottom:10px}.eb-danger{color:#b42318}.eb-note{color:#667085;font-size:12px}@media(max-width:900px){.eb-layout{grid-template-columns:1fr}.eb-panel{max-height:none}}
    `),
    h("div", { className: "eb-toolbar" },
      h("strong", null, "EmDash Builder"),
      h("select", { value: activeId, onChange: (e) => { const t = templates.find(x => x.id === e.target.value); setActiveId(e.target.value); setSelected(t.root.id); } }, templates.map((t) => h("option", { key: t.id, value: t.id }, `${labels[t.type]} · ${t.name}`))),
      h("button", { onClick: () => { const t = createTemplate("page", `Plantilla ${templates.length + 1}`); setTemplates([...templates, t]); setActiveId(t.id); setSelected(t.root.id); } }, "+ Plantilla"),
      ...Object.keys(BREAKPOINTS).map((bp) => h("button", { key: bp, className: breakpoint === bp ? "active" : "", onClick: () => setBreakpoint(bp) }, bp)),
      h("button", { onClick: download }, "Exportar JSON")),
    h("div", { className: "eb-layout" },
      h("aside", { className: "eb-panel" }, h("h2", null, "Widgets"), h("div", { className: "eb-palette" },
        ["container", "text", "image", "video"].map((type) => h("button", { key: type, onClick: () => add(type) }, type))),
        h("h2", null, "Árbol"), h(Tree, { node: active.root, selected, onSelect: setSelected })),
      h("main", { className: "eb-canvas", onClick: () => setSelected(active.root.id) }, h("div", { className: "eb-viewport", style: { width: breakpoint === "mobile" ? 375 : breakpoint === "tablet" ? 768 : "100%" } }, h(WidgetPreview, { node: active.root, breakpoint, selected, onSelect: setSelected }))),
      h("aside", { className: "eb-panel" }, h("h2", null, "Propiedades"),
        h("label", { className: "eb-field" }, "Nombre", h("input", { value: active.name, onChange: (e) => commit((d) => { d.name = e.target.value; }) })),
        h("label", { className: "eb-field" }, "Tipo", h("select", { value: active.type, onChange: (e) => commit((d) => { d.type = e.target.value; }) }, TEMPLATE_TYPES.map((type) => h("option", { key: type, value: type }, labels[type])))),
        h("label", { className: "eb-field" }, "Clase CSS", h("input", { value: selectedNode.className || "", onChange: (e) => update("className", e.target.value), placeholder: "clase-uno clase-dos" })),
        selectedNode.type === "container" && h("label", { className: "eb-field" }, "Layout", h("select", { value: selectedNode.layout, onChange: (e) => update("layout", e.target.value) }, ["block", "flex", "grid"].map((v) => h("option", { key: v }, v)))),
        selectedNode.type === "text" && h(React.Fragment, null, h("label", { className: "eb-field" }, "Texto", h("input", { value: selectedNode.content, onChange: (e) => update("content", e.target.value) })), h("label", { className: "eb-field" }, "Etiqueta", h("select", { value: selectedNode.tag, onChange: (e) => update("tag", e.target.value) }, ["p", "span", "h1", "h2", "h3"].map((v) => h("option", { key: v }, v))))),
        (selectedNode.type === "image" || selectedNode.type === "video") && h("label", { className: "eb-field" }, "URL", h("input", { value: selectedNode.src, onChange: (e) => update("src", e.target.value) })),
        h("h2", null, `Estilo · ${breakpoint}`),
        h("label", { className: "eb-field" }, "Ancho", h("input", { value: selectedNode.styles?.[breakpoint]?.width || "", onChange: (e) => updateStyle("width", e.target.value), placeholder: "100%, 40rem…" })),
        h("label", { className: "eb-field" }, "Padding", h("input", { value: selectedNode.styles?.[breakpoint]?.padding || "", onChange: (e) => updateStyle("padding", e.target.value), placeholder: "16px" })),
        h("label", { className: "eb-field" }, "Gap", h("input", { value: selectedNode.styles?.[breakpoint]?.gap || "", onChange: (e) => updateStyle("gap", e.target.value), placeholder: "12px" })),
        selectedNode.id !== active.root.id && h("button", { className: "eb-danger", onClick: () => { commit((d) => removeWidget(d.root, selectedNode.id)); setSelected(active.root.id); } }, "Eliminar widget"),
        h("p", { className: "eb-note" }, "MVP 0.1: las plantillas se guardan en este navegador. La persistencia en EmDash y el drag & drop llegarán en la siguiente fase."))));
}

export const pages = { "/builder": BuilderPage };


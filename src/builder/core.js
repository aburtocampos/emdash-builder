export const BREAKPOINTS = Object.freeze({ mobile: 0, tablet: 768, desktop: 1024 });
export const TEMPLATE_TYPES = Object.freeze(["page", "header", "footer", "popup"]);
export const WIDGET_TYPES = Object.freeze(["container", "text", "image", "video"]);

let sequence = 0;

export function createId(prefix = "node") {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}`;
}

export function createWidget(type, overrides = {}) {
  if (!WIDGET_TYPES.includes(type)) throw new TypeError(`Widget desconocido: ${type}`);
  const base = {
    id: createId(type),
    type,
    className: "",
    styles: { mobile: {}, tablet: {}, desktop: {} },
  };
  if (type === "container") Object.assign(base, { layout: "block", children: [] });
  if (type === "text") Object.assign(base, { tag: "p", content: "Escribe tu texto" });
  if (type === "image") Object.assign(base, { src: "", alt: "" });
  if (type === "video") Object.assign(base, { src: "", title: "Video" });
  return { ...base, ...overrides };
}

export function createTemplate(type = "page", name = "Sin título") {
  if (!TEMPLATE_TYPES.includes(type)) throw new TypeError(`Plantilla desconocida: ${type}`);
  return {
    schemaVersion: 1,
    id: createId("template"),
    name,
    type,
    updatedAt: new Date().toISOString(),
    root: createWidget("container", { className: "emdash-builder-root" }),
  };
}

export function findNode(root, id) {
  if (!root || typeof root !== "object") return null;
  if (root.id === id) return root;
  for (const child of root.children || []) {
    const match = findNode(child, id);
    if (match) return match;
  }
  return null;
}

export function appendWidget(root, parentId, widget) {
  const parent = findNode(root, parentId);
  if (!parent || parent.type !== "container") return false;
  parent.children = [...parent.children, widget];
  return true;
}

export function removeWidget(root, id) {
  if (!root?.children) return false;
  const index = root.children.findIndex((child) => child.id === id);
  if (index >= 0) {
    root.children = root.children.filter((child) => child.id !== id);
    return true;
  }
  return root.children.some((child) => removeWidget(child, id));
}

export function validateTemplate(template) {
  const errors = [];
  if (!template || typeof template !== "object") return ["La plantilla no es un objeto."];
  if (!TEMPLATE_TYPES.includes(template.type)) errors.push("Tipo de plantilla inválido.");
  if (!template.name?.trim()) errors.push("La plantilla necesita nombre.");
  const ids = new Set();
  function visit(node, path) {
    if (!node || !WIDGET_TYPES.includes(node.type)) errors.push(`${path}: widget inválido.`);
    if (!node?.id || ids.has(node.id)) errors.push(`${path}: id ausente o repetido.`);
    ids.add(node?.id);
    if (node?.type === "container") (node.children || []).forEach((child, i) => visit(child, `${path}.${i}`));
  }
  visit(template.root, "root");
  return errors;
}

export function serializeTemplate(template) {
  const errors = validateTemplate(template);
  if (errors.length) throw new TypeError(errors.join(" "));
  return JSON.stringify({ ...template, updatedAt: new Date().toISOString() }, null, 2);
}

export function responsiveStyle(node, breakpoint) {
  return {
    ...(node.styles?.mobile || {}),
    ...(breakpoint === "tablet" || breakpoint === "desktop" ? node.styles?.tablet || {} : {}),
    ...(breakpoint === "desktop" ? node.styles?.desktop || {} : {}),
  };
}


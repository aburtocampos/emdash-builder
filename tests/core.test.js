import test from "node:test";
import assert from "node:assert/strict";
import { appendWidget, createTemplate, createWidget, findNode, removeWidget, responsiveStyle, serializeTemplate, validateTemplate } from "../src/builder/core.js";

test("crea y valida una plantilla base", () => {
  const template = createTemplate("header", "Header principal");
  assert.equal(template.type, "header");
  assert.deepEqual(validateTemplate(template), []);
  assert.equal(JSON.parse(serializeTemplate(template)).schemaVersion, 1);
});

test("añade, busca y elimina widgets anidados", () => {
  const template = createTemplate();
  const row = createWidget("container", { layout: "flex" });
  const text = createWidget("text", { content: "Hola" });
  assert.equal(appendWidget(template.root, template.root.id, row), true);
  assert.equal(appendWidget(template.root, row.id, text), true);
  assert.equal(findNode(template.root, text.id).content, "Hola");
  assert.equal(removeWidget(template.root, row.id), true);
  assert.equal(findNode(template.root, text.id), null);
});

test("combina estilos mobile-first", () => {
  const node = createWidget("text", { styles: { mobile: { color: "red", width: "100%" }, tablet: { width: "50%" }, desktop: { color: "blue" } } });
  assert.deepEqual(responsiveStyle(node, "mobile"), { color: "red", width: "100%" });
  assert.deepEqual(responsiveStyle(node, "tablet"), { color: "red", width: "50%" });
  assert.deepEqual(responsiveStyle(node, "desktop"), { color: "blue", width: "50%" });
});

test("rechaza ids duplicados", () => {
  const template = createTemplate();
  const child = createWidget("text", { id: template.root.id });
  template.root.children.push(child);
  assert.match(validateTemplate(template).join(" "), /repetido/);
});


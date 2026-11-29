# EmDash Builder

Constructor visual nativo para EmDash CMS, renderizado por Astro con HTML pequeño y estilos mobile-first. El objetivo es ofrecer la comodidad de Elementor Pro v4 sin replicar su DOM pesado ni su dependencia de WordPress.

## Estado: 0.1.0 MVP

Incluye:

- página React dentro del administrador de EmDash;
- plantillas `page`, `header`, `footer` y `popup`;
- widgets container, texto, imagen y video;
- layouts block, flex y grid;
- clases CSS por widget;
- estilos por móvil, tablet y escritorio (0, 768 y 1024 px);
- vista previa de los tres breakpoints;
- guardado local automático y exportación JSON;
- componente Astro recursivo con marcado ligero.

Todavía no incluye persistencia en la base de EmDash, drag & drop, condiciones de publicación, historial, controles avanzados ni render automático de header/footer/popup. Esas funciones se desarrollarán por fases.

## Instalar el archivo local

Desde el proyecto EmDash:

```sh
npm install C:/ruta/aburto-emdash-builder-0.1.0.tgz
```

Registra el plugin en `astro.config.mjs`:

```js
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { emdashBuilder } from "@aburto/emdash-builder";

export default defineConfig({
  integrations: [
    emdash({
      plugins: [emdashBuilder()],
    }),
  ],
});
```

La interfaz aparecerá en `/_emdash/admin/plugins/emdash-builder/builder`.

## Renderizar una plantilla

```astro
---
import Builder from "@aburto/emdash-builder/astro";
import template from "../content/home.json";
---

<Builder {template} />
```

El renderer crea un nodo por widget. El único envoltorio adicional es la raíz de la plantilla, útil para identificarla y aplicar condiciones globales.

## Desarrollo

```sh
npm test
npm run pack:install
```

## Próximas fases

1. Persistencia nativa en EmDash y selector de contenido/medios.
2. Drag & drop, duplicar, copiar/pegar, undo/redo e historial.
3. Controles completos de flex/grid, espaciado, tipografía, fondos y estados.
4. Theme Builder con condiciones para headers, footers y popups.
5. Widgets dinámicos, formularios, menús, loops y datos de colecciones.
6. CSS compilado por plantilla y optimización de carga por ruta.


import React from "react";
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BeforeAfter } from "./BeforeAfter";
it("expone un comparador de teclado con etiquetas de ambas fases", () => {
  const html = renderToStaticMarkup(
    <BeforeAfter before="/antes.webp" after="/despues.webp" />,
  );
  expect(html).toContain('type="range"');
  expect(html).toContain("Estado anterior");
  expect(html).toContain("Estado posterior");
  expect(html).toContain('value="50"');
});

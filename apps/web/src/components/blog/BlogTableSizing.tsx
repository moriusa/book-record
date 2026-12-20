"use client";

import { useEffect } from "react";

// Only scrollable tables need a keyboard stop and a horizontal scroll hint.
export default function BlogTableSizing() {
  useEffect(() => {
    const regions = document.querySelectorAll<HTMLElement>(
      "#blog-article-content .table-scroll",
    );
    const observer = new ResizeObserver(() => {
      for (const region of regions) {
        const scrollable = region.scrollWidth > region.clientWidth;
        region.previousElementSibling?.toggleAttribute("hidden", !scrollable);
        region.tabIndex = scrollable ? 0 : -1;
        region.setAttribute(
          "aria-label",
          scrollable ? "表（横にスクロールできます）" : "表",
        );
      }
    });
    for (const region of regions) {
      observer.observe(region);
      const table = region.querySelector("table");
      if (table) observer.observe(table);
    }
    return () => observer.disconnect();
  }, []);

  return null;
}

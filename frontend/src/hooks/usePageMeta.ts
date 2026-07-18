import { useEffect } from "react";

interface Meta {
  title: string;
  description?: string;
  path?: string;
}

export function usePageMeta({ title, description, path }: Meta) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;

    const descEl =
      document.querySelector('meta[name="description"]') ??
      (() => {
        const el = document.createElement("meta");
        el.setAttribute("name", "description");
        document.head.appendChild(el);
        return el;
      })();

    const prevDesc = descEl.getAttribute("content") ?? "";
    if (description) descEl.setAttribute("content", description);

    const ogTitle =
      document.querySelector('meta[property="og:title"]') ??
      (() => {
        const el = document.createElement("meta");
        el.setAttribute("property", "og:title");
        document.head.appendChild(el);
        return el;
      })();
    ogTitle.setAttribute("content", title);

    const ogUrl =
      document.querySelector('meta[property="og:url"]') ??
      (() => {
        const el = document.createElement("meta");
        el.setAttribute("property", "og:url");
        document.head.appendChild(el);
        return el;
      })();
    if (path) {
      ogUrl.setAttribute("content", `${window.location.origin}${path}`);
    }

    return () => {
      document.title = prevTitle;
      descEl.setAttribute("content", prevDesc);
    };
  }, [title, description, path]);
}

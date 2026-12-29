import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import Providers from "./Providers";

/** The HTML for one page as it looks before any data loads. Used by scripts/prerender.mjs. */
export function render(url: string): string {
  return renderToStaticMarkup(
    <Providers>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </Providers>,
  );
}

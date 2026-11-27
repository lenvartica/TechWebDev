import handler from "../api/sitemap.js";
import { adapt } from "./_shared/adapt.js";
export const onRequest = adapt(handler, () => ({ type: "index" }));

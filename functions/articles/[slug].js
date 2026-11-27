import handler from "../../api/articles.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler, (p) => ({ kind: "article", slug: p.slug }));

import handler from "../../api/page.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler, (p) => ({ kind: "course", slug: p.slug }));

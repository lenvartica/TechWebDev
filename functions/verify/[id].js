import handler from "../../api/verify.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler, (p) => ({ id: p.id }));

import handler from "../../api/invite.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler, (p) => ({ code: p.code }));

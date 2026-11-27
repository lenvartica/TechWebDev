import handler from "../../api/site.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler);

import handler from "../../api/admin.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler);

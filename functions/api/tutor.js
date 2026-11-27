import handler from "../../api/tutor.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler);

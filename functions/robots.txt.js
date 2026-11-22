import handler from "../api/robots.js";
import { adapt } from "./_shared/adapt.js";
export const onRequest = adapt(handler);

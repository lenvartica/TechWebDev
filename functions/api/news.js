import handler from "../../api/news.js";
import { adapt } from "../_shared/adapt.js";
export const onRequest = adapt(handler);

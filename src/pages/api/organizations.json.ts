import type { APIRoute } from "astro";
import { orgs } from "../../lib/load";

/** All organizations as one JSON file, for people and AI assistants. */
export const GET: APIRoute = () => Response.json(orgs.map((o) => ({ id: o.id, ...o.data, stats: o.stats ?? null })));

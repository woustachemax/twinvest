import type { TopicScene } from "./types";

const found = import.meta.glob<TopicScene>("./scenes/*.ts", { eager: true, import: "default" });

export const scenes: Record<string, TopicScene> = Object.fromEntries(Object.values(found).map((s) => [s.id, s]));

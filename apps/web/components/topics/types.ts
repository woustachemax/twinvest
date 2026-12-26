import type { SceneFactory } from "@/components/vox/kit";

export type TopicScene = {
  id: string;
  duration: number;
  size: [number, number];
  still: number;
  label: string;
  badge?: { text: string; tone: "red" | "ink" };
  create: SceneFactory;
};

"use client";

import SceneLoop from "@/components/vox/SceneLoop";
import { scenes } from "./index";

export default function TopicLoop({ id }: { id: string }) {
  const s = scenes[id];
  if (!s) return <div className="aspect-[9/8] w-full bg-paper" />;
  return <SceneLoop create={s.create} duration={s.duration} aspect={s.size} still={s.still} label={s.label} />;
}

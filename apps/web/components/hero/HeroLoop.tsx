"use client";

import SceneLoop from "@/components/vox/SceneLoop";
import { D, H, W, createScene } from "./scene";

export default function HeroLoop({ label }: { label: string }) {
  return <SceneLoop create={createScene} duration={D} aspect={[W, H]} still={5.6} label={label} />;
}

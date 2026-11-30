import type { Metadata } from "next";
import dynamic from "next/dynamic";

const CinematicExpansionExperience = dynamic(() =>
  import("@/components/variants/CinematicExpansionExperience").then(
    (m) => m.CinematicExpansionExperience
  )
);

export const metadata: Metadata = {
  title: "01 · Cinematic Expansion",
  description:
    "NOIR COFFEE — концепция 01: чистый GPU-переход (clip-path + transform), эталон производительности.",
};

export default function CinematicExpansionPage() {
  return <CinematicExpansionExperience />;
}

import type { Metadata } from "next";
import dynamic from "next/dynamic";

const ZeroGravityExperience = dynamic(() =>
  import("@/components/variants/ZeroGravityExperience").then(
    (m) => m.ZeroGravityExperience
  )
);

export const metadata: Metadata = {
  title: "03 · Zero Gravity",
  description:
    "NOIR COFFEE — концепция 03: левитация вырезанной чашки между слоями типографики без WebGL.",
};

export default function ZeroGravityPage() {
  return <ZeroGravityExperience />;
}

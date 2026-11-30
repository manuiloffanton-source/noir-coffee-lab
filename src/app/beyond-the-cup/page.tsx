import type { Metadata } from "next";
import dynamic from "next/dynamic";

const BeyondTheCupExperience = dynamic(() =>
  import("@/components/variants/BeyondTheCupExperience").then(
    (m) => m.BeyondTheCupExperience
  )
);

export const metadata: Metadata = {
  title: "02 · Beyond the Cup",
  description:
    "NOIR COFFEE — концепция 02: match-cut погружение от чашки капучино в макросъёмку латте-арта и крема.",
};

export default function BeyondTheCupPage() {
  return <BeyondTheCupExperience />;
}

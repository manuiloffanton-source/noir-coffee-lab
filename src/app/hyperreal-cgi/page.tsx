import type { Metadata } from "next";
import dynamic from "next/dynamic";

const HyperrealCgiExperience = dynamic(() =>
  import("@/components/variants/HyperrealCgiExperience").then(
    (m) => m.HyperrealCgiExperience
  )
);

export const metadata: Metadata = {
  title: "04 · Hyperreal CGI",
  description:
    "NOIR COFFEE — концепция 04: покадровая Canvas 2D трансформация с LRU ImageBitmap кэшем и аннотациями ингредиентов.",
};

export default function HyperrealCgiPage() {
  return <HyperrealCgiExperience />;
}

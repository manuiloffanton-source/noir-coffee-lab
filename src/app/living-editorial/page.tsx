import type { Metadata } from "next";
import dynamic from "next/dynamic";

const LivingEditorialExperience = dynamic(() =>
  import("@/components/variants/LivingEditorialExperience").then(
    (m) => m.LivingEditorialExperience
  )
);

export const metadata: Metadata = {
  title: "05 · Living Editorial",
  description:
    "NOIR COFFEE — концепция 05: журнальный арт-дирекшн, маски раскрытия фотографий и смена палитры Ivory → Espresso.",
};

export default function LivingEditorialPage() {
  return <LivingEditorialExperience />;
}

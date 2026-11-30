import type { Metadata } from "next";
import dynamic from "next/dynamic";

const CinematicLuxuryExperience = dynamic(() =>
  import("@/components/variants/CinematicLuxuryExperience").then(
    (m) => m.CinematicLuxuryExperience
  )
);

export const metadata: Metadata = {
  title: "Вариант A · Cinematic Luxury",
  description:
    "NOIR COFFEE Finalist A — доведённый до совершенства кинематографичный GPU-переход с фирменной типографикой и мягким выходом в меню.",
};

export default function CinematicLuxuryPage() {
  return <CinematicLuxuryExperience />;
}

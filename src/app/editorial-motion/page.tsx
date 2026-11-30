import type { Metadata } from "next";
import dynamic from "next/dynamic";

const EditorialMotionExperience = dynamic(() =>
  import("@/components/variants/EditorialMotionExperience").then(
    (m) => m.EditorialMotionExperience
  )
);

export const metadata: Metadata = {
  title: "Вариант B · Editorial Motion",
  description:
    "NOIR COFFEE Finalist B — оживающий премиальный архитектурный журнал: асимметричные развороты, маски раскрытия, параллакс и смена оттенков.",
};

export default function EditorialMotionPage() {
  return <EditorialMotionExperience />;
}

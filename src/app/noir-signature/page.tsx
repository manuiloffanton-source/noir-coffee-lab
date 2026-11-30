import type { Metadata } from "next";
import dynamic from "next/dynamic";

const NoirSignatureExperience = dynamic(() =>
  import("@/components/variants/NoirSignatureExperience").then(
    (m) => m.NoirSignatureExperience
  )
);

export const metadata: Metadata = {
  title: "Вариант C · NOIR Signature",
  description:
    "NOIR COFFEE Finalist C — гибридная концепция: полноэкранный переход плавно трансформируется в асимметричный журнальный диптих с переходом Ivory → Espresso.",
};

export default function NoirSignaturePage() {
  return <NoirSignatureExperience />;
}

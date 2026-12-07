import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MathematicsLab } from "../../../src/learning/labs";
import type { Locale } from "../../../src/locales/types";
import "../../../src/redesign.css";

function Demo() {
  const [locale,setLocale] = useState<Locale>("pl");
  return <main lang={locale} style={{ maxWidth: 850, margin: "auto", padding: 8, display: "grid", gap: 16 }}>
    <button type="button" onClick={() => setLocale(l => l === "pl" ? "en" : "pl")}>{locale === "pl" ? "English" : "Polski"}</button>
    <MathematicsLab preset="sequence-approach" locale={locale} />
    <MathematicsLab preset="parabola-tangent" locale={locale} />
    <MathematicsLab preset="linear-left-sum" locale={locale} />
  </main>;
}
createRoot(document.getElementById("lab-demo")!).render(<Demo />);

import { useState } from "react";
import { createRoot } from "react-dom/client";
import { FunctionLab,LimitLab,SurfaceLab,StatisticsLab } from "../../../../src/learning/labs/remaining";
import type { Locale } from "../../../../src/locales/types";
import "../../../../src/redesign.css";
function Demo(){
  const [locale,setLocale]=useState<Locale>("pl");
  return <main lang={locale} style={{maxWidth:960,margin:"auto",padding:8,display:"grid",gap:16}}>
    <button type="button" onClick={()=>setLocale(l=>l==="pl"?"en":"pl")}>{locale==="pl"?"English":"Polski"}</button>
    <FunctionLab locale={locale}/><LimitLab locale={locale}/><SurfaceLab locale={locale}/><StatisticsLab locale={locale}/>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);

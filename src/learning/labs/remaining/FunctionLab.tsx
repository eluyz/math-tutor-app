import { MathNotation } from "../../MathNotation";
import { useState } from "react";
import { formatRational } from "../../../answers";
import { functionAt,num } from "./model";
import { Frame,Slider,Plot,Readings,samples,pathFor,tr,type LabProps } from "./parts";

export function FunctionLab({locale}:LabProps){
  const [h,setH]=useState(0),[k,setK]=useState(0),[open,setOpen]=useState(false),[x,setX]=useState(1);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const m=functionAt(h,k,open,x);
  return <Frame locale={locale} title={t("Funkcje i wykresy","Functions and graphs")} formula="f(x) = (x − h)² + k"
    prediction={t("Przesuń wierzchołek. Przewidź, czy wykluczenie lewego końca zmieni zbiór wartości.","Move the vertex. Predict whether excluding the left endpoint changes the range.")}
    explanation={t("Parametr h przesuwa wykres poziomo, a k pionowo. Otwarty punkt nie należy do wykresu. Zbiór wartości zawiera wszystkie osiągane wartości y, nawet jeśli ta sama wartość występuje także w wykluczonym punkcie.","Parameter h shifts the graph horizontally, k vertically. An open point is excluded. The range contains every attained y-value, even if the same value also occurs at an excluded point.")}
    question={t("Dla h = k = 0 usuń x = −2 z dziedziny. Czy wartość 4 nadal jest osiągana?","For h = k = 0 exclude x = −2. Is the value 4 still attained?")}
    answer={t("Tak, ponieważ f(2) = 4. Dziedzina zmienia się na (−2; 2], lecz zbiór wartości pozostaje [0; 4].","Yes, because f(2) = 4. The domain becomes (−2; 2], but the range remains [0; 4].")}>
    <div className="mt-remaining-workspace">
      <div className="mt-remaining-controls">
        <Slider locale={locale} label="h" min={-2} max={2} value={h} change={setH}/>
        <Slider locale={locale} label="k" min={-2} max={2} value={k} change={setK}/>
        <Slider locale={locale} label="x" min={open?-1.75:-2} max={2} step={.25} value={x} change={setX}/>
        <label className="mt-lab-control">{t("Lewy koniec dziedziny","Left domain endpoint")}
          <select value={open?"open":"closed"} onChange={e=>{const next=e.currentTarget.value==="open";if(next&&x===-2)setX(-1.75);setOpen(next);}}>
            <option value="closed">{t("Domknięty","Included")}</option><option value="open">{t("Otwarty","Excluded")}</option>
          </select>
        </label>
      </div>
      <div className="mt-remaining-visual">
        <Plot locale={locale} bounds={[-2.25,2.25,-3,19]} xticks={[-2,-1,0,1,2]} yticks={[-2,0,4,8,12,16]} xLabel="x" yLabel="f(x)">
          {(X,Y)=><>
            <path className="mt-lab-curve" d={pathFor(samples(-2,2,v=>(v-h)**2+k),X,Y)}/>
            <circle className={open?"mt-remaining-open":"mt-lab-point"} cx={X(-2)} cy={Y(m.left)} r="4"/>
            <circle className="mt-lab-point" cx={X(2)} cy={Y(m.right)} r="4"/>
            {m.minIncluded&&<rect className="mt-lab-secondary-point" x={X(h)-3} y={Y(k)-3} width="6" height="6"/>}
            <path className="mt-remaining-guide" d={pathFor([[x,0],[x,num(m.value)]],X,Y)}/>
            <circle className="mt-remaining-marker" cx={X(x)} cy={Y(num(m.value))} r="5"/>
          </>}
        </Plot>
        <p className="mt-lab-legend">{t("Puste kółko: wykluczony koniec. Kwadrat: osiągany wierzchołek. Wyróżniony punkt: f(x).","Open circle: excluded endpoint. Square: attained vertex. Highlighted point: f(x).")}</p>
      </div>
      <Readings items={[[t("Dziedzina","Domain"),open?"(−2; 2]":"[−2; 2]"],[t("Zbiór wartości","Range"),(m.minIncluded?"[":"(")+m.min+"; "+m.max+(m.maxIncluded?"]":")")],["f(x)",<MathNotation text={formatRational(m.value)} />],[t("Wierzchołek paraboli","Parabola vertex"),`(${h}; ${k})`],[t("Kres dolny / górny","Infimum / supremum"),`${m.min} / ${m.max}`]]}/>
    </div>
  </Frame>;
}

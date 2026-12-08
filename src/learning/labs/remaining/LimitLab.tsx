import { MathNotation } from "../../MathNotation";
import { useState } from "react";
import { formatRational } from "../../../answers";
import { distances,limitAt,num,type Side } from "./model";
import { Frame,Slider,Plot,Readings,fmt,pathFor,tr,type LabProps } from "./parts";

export function LimitLab({locale}:LabProps){
  const [c,setC]=useState(1),[j,setJ]=useState(0),[p,setP]=useState<number|null>(3),[side,setSide]=useState<Side>("left"),[delta,setDelta]=useState<number>(.5);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const m=limitAt(c,j,p,side,delta);
  const classification=m.continuity==="continuous"?t("Ciągła w 0","Continuous at 0"):m.continuity==="jump"?t("Nieciągłość skokowa","Jump discontinuity"):t("Nieciągłość usuwalna","Removable discontinuity");
  return <Frame locale={locale} title={t("Granice funkcji i ciągłość","Function limits and continuity")} formula={t("x < 0: f(x) = x + c; x > 0: f(x) = x + c + j; f(0) = p (jeśli określona).","x < 0: f(x) = x + c; x > 0: f(x) = x + c + j; f(0) = p (if defined).")}
    prediction={t("Zbliżaj się do zera z obu stron. Zmieniaj skok j i wartość w zerze niezależnie.","Approach zero from both sides. Change jump j and the value at zero independently.")}
    explanation={t("Granice jednostronne to c oraz c+j. Granica obustronna istnieje wtedy i tylko wtedy, gdy j=0. Ciągłość wymaga dodatkowo f(0)=c. Punkt obserwowany przy niezerowej odległości nie jest samą granicą.","The one-sided limits are c and c+j. The two-sided limit exists exactly when j=0. Continuity additionally requires f(0)=c. An observed value at nonzero distance is not the limit itself.")}
    question={t("Czy dla c=1, j=0, p=3 istnieje granica? Czy funkcja jest ciągła w 0?","For c=1, j=0, p=3 does the limit exist? Is the function continuous at 0?")}
    answer={t("Granica wynosi 1, lecz f(0)=3. Funkcja nie jest ciągła; zmiana p na 1 usuwa nieciągłość.","The limit is 1, but f(0)=3. The function is not continuous; changing p to 1 removes the discontinuity.")}>
    <div className="mt-remaining-workspace">
      <div className="mt-remaining-controls">
        <Slider locale={locale} label="c" min={-2} max={2} value={c} change={setC}/>
        <Slider locale={locale} label={t("Skok j","Jump j")} min={0} max={2} value={j} change={setJ}/>
        <label className="mt-lab-control">f(0)<select value={p===null?"undefined":p} onChange={e=>setP(e.currentTarget.value==="undefined"?null:Number(e.currentTarget.value))}>
          <option value="undefined">{t("Nieokreślona","Undefined")}</option>{Array.from({length:9},(_,i)=>i-3).map(n=><option key={n} value={n}>{n}</option>)}
        </select></label>
        <label className="mt-lab-control">{t("Strona","Side")}<select value={side} onChange={e=>setSide(e.currentTarget.value as Side)}><option value="left">{t("Lewa","Left")}</option><option value="right">{t("Prawa","Right")}</option></select></label>
        <label className="mt-lab-control">{t("Odległość od 0","Distance from 0")}<select value={delta} onChange={e=>setDelta(Number(e.currentTarget.value))}>{distances.map(d=><option value={d} key={d}>{fmt(locale,d)}</option>)}</select></label>
      </div>
      <div className="mt-remaining-visual">
        <Plot locale={locale} bounds={[-1.2,1.2,-4,6]} xticks={[-1,-.5,0,.5,1]} yticks={[-3,-1,1,3,5]} xLabel="x" yLabel="f(x)">
          {(X,Y)=><>
            <path className="mt-lab-curve" d={pathFor([[-1.2,c-1.2],[0,c]],X,Y)}/>
            <path className="mt-lab-reference" d={pathFor([[0,c+j],[1.2,c+j+1.2]],X,Y)}/>
            {[...new Set([m.left,m.right])].filter(v => v !== p).map(v=><circle key={v} className="mt-remaining-open" cx={X(0)} cy={Y(v)} r="4"/>)}
            {p!==null&&<circle className="mt-lab-point" cx={X(0)} cy={Y(p)} r="4"/>}
            <circle className="mt-remaining-marker" cx={X(m.x)} cy={Y(num(m.value))} r="3"/>
          </>}
        </Plot>
        <p className="mt-lab-legend">{t("Ciągła linia: lewa gałąź; przerywana: prawa. Puste kółko: granica gałęzi; pełne: f(0). Wyróżniony punkt: aktualne przybliżenie.","Solid line: left branch; dashed: right. Open circle: branch limit; filled: f(0). Highlighted point: current approximation.")}</p>
      </div>
      <Readings items={[["x",fmt(locale,m.x)],["f(x)",<MathNotation text={formatRational(m.value)} />],[t("Granica lewostronna","Left limit"),m.left],[t("Granica prawostronna","Right limit"),m.right],[t("Granica obustronna","Two-sided limit"),m.limit??t("Nie istnieje","Does not exist")],["f(0)",p??t("Nieokreślona","Undefined")],[t("Ciągłość","Continuity"),classification]]}/>
    </div>
  </Frame>;
}

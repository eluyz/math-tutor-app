import { MathNotation } from "../../MathNotation";
import { useState } from "react";
import { formatRational } from "../../../answers";
import { statisticsAt,num } from "./model";
import { Frame,Slider,Plot,Readings,fmt,pathFor,tr,type LabProps } from "./parts";

export function StatisticsLab({locale}:LabProps){
  const [z,setZ]=useState(4);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const m=statisticsAt(z),base=statisticsAt(4);
  const mean=num(m.mean),median=num(m.median);
  const exact=(v:typeof m.mean)=><>{fmt(locale,num(v))} <MathNotation text={`(${formatRational(v)})`} /></>;
  return <Frame locale={locale} title={t("Wartości odstające i statystyki","Outliers and statistics")} formula="D = [1, 2, 2, 3, z]; n = 5"
    prediction={t("Przesuń z daleko od pozostałych liczb. Przewidź, które miary zmienią się najbardziej.","Move z far from the other values. Predict which measures change the most.")}
    explanation={t("Średnia wykorzystuje wszystkie wartości. Mediana to środkowa obserwacja po uporządkowaniu; w tym przykładzie pozostaje 2 dla każdego z. Wariancja populacyjna to średnia kwadratów odchyleń od średniej (dzielimy przez 5, nie 4). Jej jednostka jest kwadratem jednostki danych. Odległe obserwacje mogą znacznie ją zwiększyć.","The mean uses all values. The median is the middle ordered observation; in this example it stays 2 for every z. Population variance is the mean squared deviation from the mean (divide by 5, not 4). Its unit is the square of the data unit. Distant observations can increase it substantially.")}
    question={t("Co stanie się ze średnią, medianą i wariancją populacyjną, gdy z zmieni się z 4 na 14?","What happens to mean, median and population variance as z changes from 4 to 14?")}
    answer={t("Średnia rośnie z 2,4 do 4,4; mediana nadal wynosi 2; wariancja rośnie z 1,04 do 23,44.","Mean increases from 2.4 to 4.4; median remains 2; variance increases from 1.04 to 23.44.")}>
    <div className="mt-remaining-workspace">
      <div className="mt-remaining-controls">
        <Slider locale={locale} label={t("Zmieniana obserwacja z","Editable observation z")} min={-10} max={20} value={z} change={setZ}/>
        <button type="button" onClick={()=>setZ(4)}>{t("Punkt odniesienia z=4","Baseline z=4")}</button>
        <button type="button" onClick={()=>setZ(14)}>{t("Wartość odstająca z=14","Outlier z=14")}</button>
      </div>
      <div className="mt-remaining-visual">
        <Plot locale={locale} bounds={[-11,21,0,5]} xticks={[-10,-5,0,5,10,15,20]} yticks={[0,1,2,3,4,5]} xLabel={t("Wartość","Value")} yLabel={t("Liczebność","Count")}>
          {(X,Y)=>{
            const counts=new Map<number,number>();
            return <>
              <path className="mt-remaining-mean" d={pathFor([[mean,0],[mean,5]],X,Y)}/>
              <path className="mt-remaining-median" d={pathFor([[median,0],[median,5]],X,Y)}/>
              {m.values.map((v,i)=>{const count=(counts.get(v)??0)+1;counts.set(v,count);return i===4?<rect key={i} className="mt-remaining-marker" x={X(v)-4} y={Y(count)-4} width="8" height="8"/>:<circle key={i} className="mt-remaining-dot" cx={X(v)} cy={Y(count)} r="4"/>;})}
            </>;
          }}
        </Plot>
        <p className="mt-lab-legend">{t("Kółka: cztery stałe wartości. Kwadrat: z. Długie kreski: średnia; krótkie: mediana. Gdy są równe, linie nakładają się.","Circles: four fixed values. Square: z. Long dashes: mean; short dashes: median. When equal, the lines overlap.")}</p>
        <div className="mt-remaining-variance" aria-hidden="true">
          <p>{t("Wariancja populacyjna (skala 0–55)","Population variance (scale 0–55)")}</p>
          {[{label:"z = 4",v:num(base.populationVariance)},{label:t("Aktualna","Current"),v:num(m.populationVariance)}].map((row,i)=><div key={i} className="mt-remaining-bar-row"><span>{row.label}</span><div className="mt-remaining-bar-track"><div className="mt-remaining-bar-fill" style={{width:row.v/55*100+"%"}}/></div><span>{fmt(locale,row.v)}</span></div>)}
        </div>
      </div>
      <Readings items={[[t("Dane uporządkowane","Sorted data"),m.ordered.join("; ")],[t("Suma","Sum"),m.sum],[t("Średnia","Mean"),exact(m.mean)],[t("Mediana","Median"),exact(m.median)],[t("Wariancja populacyjna","Population variance"),<>{exact(m.populationVariance)} {t("jedn.²", "units²")}</>],[t("Wariancja dla z=4","Variance at z=4"),<>{exact(base.populationVariance)} {t("jedn.²", "units²")}</>]]}/>
    </div>
    <table className="mt-remaining-table"><caption>{t("Liczebności i udziały","Counts and relative frequencies")}</caption><thead><tr><th scope="col">{t("Wartość","Value")}</th><th scope="col">{t("Liczebność","Count")}</th><th scope="col">{t("Udział","Share")}</th></tr></thead>
      <tbody>{m.frequencies.map(row=><tr key={row.value}><th scope="row">{row.value}</th><td>{row.count}</td><td><MathNotation text={formatRational(row.relative)} /></td></tr>)}</tbody>
    </table>
  </Frame>;
}

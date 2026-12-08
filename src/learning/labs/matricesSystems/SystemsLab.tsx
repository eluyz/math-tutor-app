import { useMemo,useState } from "react";
import { formatRational } from "../../../answers";
import { MathNotation } from "../../MathNotation";
import { systemAt,systemInitial,asNumber,visiblePoint,type Entries,type Pair } from "./model";
import { Controls,LabFrame,Readings,SquarePlot,pathFor,tr,type LabProps } from "./parts";

const extent = 6.5;
const equation = (m:number,b:number) => `y = ${m}x ${b<0?"−":"+"} ${Math.abs(b)}`;
export function SystemsLab({locale}:LabProps) {
  const [values,setValues]=useState<Entries>(systemInitial);
  const [m1,b1,m2,b2]=values;
  const result=useMemo(()=>systemAt(values),[values]);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const unique=result.kind==="system-one";
  const coincident=result.kind==="system-many";
  const point:Pair|undefined=result.kind==="system-one"?[asNumber(result.x),asNumber(result.y)]:undefined;
  const visible=point!==undefined&&visiblePoint(point,extent);
  const status=unique?t("Oznaczony – jedno rozwiązanie","Consistent independent – one solution")
    :coincident?t("Nieoznaczony – nieskończenie wiele rozwiązań","Dependent – infinitely many solutions")
    :t("Sprzeczny – brak rozwiązań","Inconsistent – no solutions");
  return <LabFrame locale={locale} title={t("Układy równań","Systems of equations")}
    formula={<><MathNotation text="{y = m₁x + b₁; y = m₂x + b₂}" />{" "}<MathNotation text="x ∈ ℝ" /></>}
    prediction={t("Zmień nachylenie lub wyraz wolny. Przewidź liczbę punktów wspólnych przed zmianą.","Change a slope or intercept. Predict the number of common points before the change.")}
    explanation={t("Rozwiązanie spełnia oba równania jednocześnie. Odejmując równania otrzymujemy (m₁−m₂)x = b₂−b₁. Jeśli m₁≠m₂, istnieje jeden punkt. Przy równych nachyleniach różne wyrazy wolne dają sprzeczność, a równe – tę samą prostą. Laboratorium nie obejmuje prostych pionowych.","A solution satisfies both equations simultaneously. Subtracting gives (m₁−m₂)x = b₂−b₁. If m₁≠m₂ there is one point. Equal slopes and different intercepts are inconsistent; equal slopes and intercepts give the same line. This lab excludes vertical lines.")}
    question={t("Ile rozwiązań mają y = 2x + 1 i y = 2x − 1? Co zmieni zastąpienie −1 przez +1?","How many solutions do y = 2x + 1 and y = 2x − 1 have? What changes if −1 is replaced by +1?")}
    answer={t("Najpierw brak rozwiązań: proste są równoległe i różne. Po zmianie pokrywają się, więc rozwiązań jest nieskończenie wiele.","First there are no solutions: the lines are distinct and parallel. After the change they coincide, so there are infinitely many solutions.")}>
    <Controls locale={locale} values={values} labels={[t("Nachylenie m₁","Slope m₁"),t("Wyraz wolny b₁","Intercept b₁"),t("Nachylenie m₂","Slope m₂"),t("Wyraz wolny b₂","Intercept b₂")]} onChange={setValues}/>
    <div className="mt-linear-actions">
      <button type="button" onClick={()=>setValues(systemInitial)}>{t("Jedno rozwiązanie","One solution")}</button>
      <button type="button" onClick={()=>setValues([1,1,1,-1])}>{t("Brak rozwiązań","No solutions")}</button>
      <button type="button" onClick={()=>setValues([1,1,1,1])}>{t("Nieskończenie wiele","Infinitely many")}</button>
    </div>
    <SquarePlot extent={extent} ticks={[-6,-4,-2,0,2,4,6]}>{(X,Y)=>{
      const line=(m:number,b:number)=>pathFor([[-extent,-extent*m+b],[extent,extent*m+b]],X,Y);
      return <>{coincident?<><path className="mt-linear-coincident" d={line(m1,b1)}/><path className="mt-linear-coincident-overlay" d={line(m1,b1)}/></>:<>
        <path className="mt-linear-u" d={line(m1,b1)}/><path className="mt-linear-v" d={line(m2,b2)}/>
      </>}
      {point&&visible&&<circle className="mt-linear-intersection" cx={X(point[0])} cy={Y(point[1])} r="5"/>}</>;
    }}</SquarePlot>
    <p className="mt-lab-legend">{coincident?t("Obie proste pokrywają się – podwójna linia.","The two lines coincide – double line."):t("Linia ciągła: pierwsza prosta. Przerywana: druga. Kółko: punkt wspólny, jeśli jest w oknie wykresu.","Solid line: first line. Dashed: second. Circle: intersection, if within the plot.")} {t("Skale osi jednakowe.","Equal axis scales.")}</p>
    {point&&!visible&&<p role="status">{t("Punkt przecięcia jest poza oknem wykresu. Dokładne współrzędne poniżej.","The intersection lies outside the plot. Exact coordinates are below.")}</p>}
    <Readings items={[
      [t("Prosta 1","Line 1"),equation(m1,b1)],[t("Prosta 2","Line 2"),equation(m2,b2)],
      ["m₁ − m₂",String(m1-m2)],["b₂ − b₁",String(b2-b1)],
      [t("Typ układu","System type"),status],
      [t("Zbiór rozwiązań","Solution set"),result.kind==="system-one"?`(${formatRational(result.x)}; ${formatRational(result.y)})`
        :result.kind==="system-none"?"∅":`{(x; y): ${equation(m1,b1)}, x ∈ ℝ}`]
    ]}/>
  </LabFrame>;
}

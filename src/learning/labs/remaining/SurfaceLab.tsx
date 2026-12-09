import { MathNotation } from "../../MathNotation";
import { useState } from "react";
import { formatRational } from "../../../answers";
import { surfaceAt,contours,num,type Surface } from "./model";
import { Frame,Slider,Plot,Readings,samples,pathFor,fmt,tr,type LabProps } from "./parts";

export function SurfaceLab({locale}:LabProps){
  const [mode,setMode]=useState<Surface>("bowl"),[x,setX]=useState(0),[y,setY]=useState(0),[level,setLevel]=useState(1);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const m=surfaceAt(mode,x,y),curves=contours(mode,level),value=num(m.value);
  const name=m.classification==="minimum"?t("Minimum lokalne","Local minimum"):m.classification==="maximum"?t("Maksimum lokalne","Local maximum"):t("Punkt siodłowy","Saddle point");
  const formula=mode==="bowl"?"f(x,y) = x² + y²":mode==="cap"?"f(x,y) = −x² − y²":"f(x,y) = x² − y²";
  const slice=(axis:"x"|"y")=>{
    const fixed=axis==="x"?y:x;
    const fn=(v:number)=>axis==="x"?m.a*v*v+m.c*fixed*fixed:m.a*fixed*fixed+m.c*v*v;
    return <figure><figcaption>{axis==="x"?"y = ":"x = "}{fmt(locale,fixed)}</figcaption>
      <Plot locale={locale} bounds={[-2.2,2.2,-8.5,8.5]} xticks={[-2,0,2]} yticks={[-8,-4,0,4,8]} xLabel={axis} yLabel="f">
        {(X,Y)=><><path className={axis==="x"?"mt-lab-curve":"mt-lab-reference"} d={pathFor(samples(-2,2,fn),X,Y)}/>
          <circle className="mt-remaining-marker" cx={X(axis==="x"?x:y)} cy={Y(value)} r="4"/></>}
      </Plot>
    </figure>;
  };
  return <Frame locale={locale} title={t("Funkcje dwóch zmiennych i ekstrema","Two-variable functions and extrema")} formula={formula+"; (x,y) ∈ ℝ²"}
    prediction={t("Porównaj miskę, kopułę i siodło. Przesuń punkt i poziom warstwicy. Sprawdź oba przekroje.","Compare bowl, cap and saddle. Move the point and contour level. Inspect both slices.")}
    explanation={t("Gradient wskazuje pochodne cząstkowe. W (0; 0) jest zerowy we wszystkich trzech modelach, lecz znak wyznacznika Hessiana i fₓₓ rozróżnia minimum, maksimum i siodło. Badamy punkt stacjonarny funkcji na ℝ², nie ekstrema na brzegu okna wykresu.","The gradient gives the partial derivatives. At (0; 0) it vanishes in all three models, but the Hessian determinant and fₓₓ distinguish a minimum, maximum and saddle. We classify the stationary point on ℝ², not extrema on the edge of the plot.")}
    question={t("Dlaczego (0; 0) dla x² − y² nie jest minimum, mimo że przekrój y=0 ma minimum?","Why is (0; 0) not a minimum for x² − y² even though the y=0 slice has a minimum?")}
    answer={t("Wzdłuż y=0 wartości są dodatnie poza początkiem, a wzdłuż x=0 ujemne. Dowolnie blisko początku występują wartości większe i mniejsze od zera.","Along y=0 values are positive away from the origin, while along x=0 they are negative. Arbitrarily close to the origin there are values above and below zero.")}>
    <div className="mt-remaining-workspace">
      <div className="mt-remaining-controls">
        <label className="mt-lab-control">{t("Kształt","Shape")}<select value={mode} onChange={e=>setMode(e.currentTarget.value as Surface)}>
          <option value="bowl">{t("Miska (minimum)","Bowl (minimum)")}</option><option value="cap">{t("Kopuła (maksimum)","Cap (maximum)")}</option><option value="saddle">{t("Siodło","Saddle")}</option>
        </select></label>
        <Slider locale={locale} label="x₀" min={-2} max={2} step={.25} value={x} change={setX}/>
        <Slider locale={locale} label="y₀" min={-2} max={2} step={.25} value={y} change={setY}/>
        <Slider locale={locale} label={t("Poziom warstwicy","Contour level")} min={-4} max={4} step={.5} value={level} change={setLevel}/>
      </div>
      <div className="mt-remaining-visual">
        <Plot locale={locale} square bounds={[-2.1,2.1,-2.1,2.1]} xticks={[-2,-1,0,1,2]} yticks={[-2,-1,0,1,2]} xLabel="x" yLabel="y">
          {(X,Y)=><>
            {curves.map((p,i)=>p.length===1||p.every(q=>q[0]===p[0][0]&&q[1]===p[0][1])?<circle key={i} className="mt-lab-point" cx={X(p[0][0])} cy={Y(p[0][1])} r="3"/>:<path key={i} className="mt-lab-curve" d={pathFor(p,X,Y)}/>)}
            <path className="mt-remaining-guide" d={pathFor([[-2,y],[2,y]],X,Y)}/><path className="mt-lab-reference" d={pathFor([[x,-2],[x,2]],X,Y)}/>
            <rect className="mt-remaining-open" x={X(0)-3} y={Y(0)-3} width="6" height="6"/>
            <circle className="mt-remaining-marker" cx={X(x)} cy={Y(y)} r="4"/>
          </>}
        </Plot>
        <p className="mt-lab-legend">{t("Zielona linia: warstwica. Linie przerywane: przekroje przez wybrany punkt. Kwadrat: początek. Okno warstwic: [−2; 2]².","Green line: contour. Dashed lines: slices through the selected point. Square: origin. Contour window: [−2; 2]².")}</p>
        {!curves.length&&<p role="status">{t("Brak punktów na tym poziomie w oknie warstwic.","No points at this level in the contour window.")}</p>}
      </div>
      <Readings items={[["f(x₀,y₀)",<MathNotation text={formatRational(m.value)} />],["∇f(x₀,y₀)",<MathNotation text={`(${m.gradient.map(formatRational).join("; ")})`} />],[t("Punkt stacjonarny?","Stationary point?"),m.stationary?t("Tak","Yes"):t("Nie","No")],["H",<MathNotation text={`[[${2*m.a}, 0], [0, ${2*m.c}]]`} />],["det H",formatRational(m.det)],[t("Klasyfikacja (0; 0)","Classification of (0; 0)"),name]]}/>
    </div>
    <div className="mt-remaining-slices">{slice("x")}{slice("y")}</div>
    <p className="mt-lab-legend">{t("Przekroje mają tę samą skalę pionową. Wyróżnione punkty przedstawiają tę samą wartość f(x₀,y₀).","Both slices share the same vertical scale. Highlighted points represent the same value f(x₀,y₀).")}</p>
  </Frame>;
}

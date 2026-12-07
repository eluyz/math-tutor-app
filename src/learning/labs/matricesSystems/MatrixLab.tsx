import { useId, useState } from "react";
import { matrixAt,matrixInitial,swapColumns,type Entries,type Pair } from "./model";
import { Controls,LabFrame,Readings,SquarePlot,pathFor,tr,type LabProps } from "./parts";

export function MatrixLab({locale}:LabProps) {
  const [values,setValues] = useState<Entries>(matrixInitial);
  const uArrow = useId(), vArrow = useId(), direction = useId();
  const [a,c,b,d] = values;
  const m = matrixAt(values);
  const t=(pl:string,en:string)=>tr(locale,pl,en);
  const pair=(p:Pair)=>`(${p[0]}; ${p[1]})`;
  const orientation = m.orientation === "positive" ? t("Dodatnia – przeciwnie do ruchu wskazówek zegara","Positive – counterclockwise")
    : m.orientation === "negative" ? t("Ujemna – zgodnie z ruchem wskazówek zegara","Negative – clockwise")
    : t("Brak orientacji – pole zerowe","No orientation – zero area");
  return <LabFrame locale={locale} title={t("Macierze i wyznaczniki","Matrices and determinants")}
    formula="A = [u v], u = (a; c), v = (b; d), det A = ad − bc"
    prediction={t("Przewidź, co stanie się ze znakiem wyznacznika i polem po zamianie kolumn. Zmień współrzędne lub zamień kolumny.","Predict what happens to the determinant sign and area when columns are swapped. Change coordinates or swap the columns.")}
    explanation={t("Kolumny macierzy są wektorami. Wyznacznik to pole ze znakiem, a pole geometryczne wynosi |det A|. Gdy det A = 0, wektory są liniowo zależne; równoległobok zapada się do odcinka lub punktu.","The matrix columns are vectors. The determinant is signed area, while geometric area is |det A|. When det A = 0, the vectors are linearly dependent; the parallelogram collapses to a segment or point.")}
    question={t("Czy det A = 0 oznacza, że wszystkie elementy macierzy są zerami? Podaj przykład.","Does det A = 0 mean that all matrix entries are zero? Give an example.")}
    answer={t("Nie. Dla u = (1; 1), v = (2; 2) mamy v = 2u, więc det A = 1·2 − 2·1 = 0, mimo że żaden element nie jest zerem.","No. For u = (1; 1), v = (2; 2), v = 2u, so det A = 1·2 − 2·1 = 0 although no entry is zero.")}>
    <Controls locale={locale} values={values} labels={["uₓ = a","uᵧ = c","vₓ = b","vᵧ = d"]} onChange={setValues}/>
    <div className="mt-linear-actions">
      <button type="button" onClick={()=>setValues(swapColumns)}>{t("Zamień kolumny","Swap columns")}</button>
      <button type="button" onClick={()=>setValues([1,1,2,2])}>{t("Wektory zależne","Dependent vectors")}</button>
      <button type="button" onClick={()=>setValues(matrixInitial)}>{t("Przywróć","Reset")}</button>
    </div>
    <SquarePlot extent={7} ticks={[-6,-4,-2,0,2,4,6]}>{(X,Y)=><>
      <defs>
        <marker id={uArrow} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3L0 6Z" fill="var(--ui-accent,#17634b)"/></marker>
        <marker id={vArrow} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3L0 6Z" fill="var(--ui-text,#172b35)"/></marker>
        <marker id={direction} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3L0 6Z" fill="var(--ui-focus,#245ec7)"/></marker>
      </defs>
      {m.rank===2 ? <>
        <path className="mt-lab-area" d={pathFor(m.vertices,X,Y)+"Z"}/>
        <path className="mt-linear-direction" d={pathFor([m.u,m.sum],X,Y)} markerEnd={`url(#${direction})`}/>
      </> : m.rank===1 ? <path className="mt-linear-direction" d={pathFor(m.segment,X,Y)}/> : null}
      {(a!==0||c!==0)&&<path className="mt-linear-u" d={pathFor([[0,0],m.u],X,Y)} markerEnd={`url(#${uArrow})`}/>}
      {(b!==0||d!==0)&&<path className="mt-linear-v" d={pathFor([[0,0],m.v],X,Y)} markerEnd={`url(#${vArrow})`}/>}
      <circle className="mt-linear-origin" cx={X(0)} cy={Y(0)} r="3"/>
      <circle className="mt-lab-point" cx={X(a)} cy={Y(c)} r="3"/>
      <rect x={X(b)-4} y={Y(d)-4} width="8" height="8" fill="none" stroke="var(--ui-text,#172b35)"/>
      {m.rank===2&&<><text x={X(a)+5} y={Y(c)-5}>u</text><text x={X(b)+5} y={Y(d)-5}>v</text></>}
    </>}</SquarePlot>
    <p className="mt-lab-legend">{t("Linia ciągła i kółko: u. Przerywana i kwadrat: v. Pole zaznaczone tylko dla rzędu 2. Strzałka na brzegu pokazuje kierunek od u do u+v. Skale osi jednakowe.","Solid line and circle: u. Dashed line and square: v. Area is filled only at rank 2. Edge arrow shows direction from u to u+v. Equal axis scales.")}</p>
    <Readings items={[
      ["A",<span className="mt-linear-matrix" aria-label={t(`Wiersze ${a}, ${b}; ${c}, ${d}`,`Rows ${a}, ${b}; ${c}, ${d}`)}><span>{a}</span><span>{b}</span><span>{c}</span><span>{d}</span></span>],
      ["u",pair(m.u)],["v",pair(m.v)],["u + v",pair(m.sum)],
      ["det A",String(m.signedArea)],[t("Pole","Area"),String(m.area)],[t("Orientacja","Orientation"),orientation],
      [t("Rząd","Rank"),String(m.rank)],[t("Wektory","Vectors"),m.rank===2?t("Liniowo niezależne","Linearly independent"):t("Liniowo zależne","Linearly dependent")]
    ]}/>
  </LabFrame>;
}

import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/redesign.css";
import "./studio.css";
import { Plot, Lab, labNames } from "./graphs";
import { Lesson, stages } from "./lesson";
import { Catalog } from "./catalog";

const links = [
  ["home", "⌂", "Pulpit", "Overview"],
  ["path", "→", "Nauka od zera", "Learn from scratch"],
  ["lesson/4", "✎", "Ćwiczenia", "Practice"],
  ["lab/0", "∫", "Laboratorium", "Laboratory"],
  ["review", "↻", "Powtórki", "Review"],
  ["exam", "▤", "Egzaminy", "Exams"],
  ["progress", "▥", "Postępy", "Progress"],
];
const reading = () => window.location.hash.slice(1) || "home";
const key = "mt-v2.prototype.bookmark.v1";
function readBookmark() {
  try {
    const saved = localStorage.getItem(key);
    return /^[0-5]$/.test(saved) ? Number(saved) : null;
  } catch {
    return null;
  }
}
const labTexts = [
  [
    "Zobacz, jak kolejne wyrazy zbliżają się do jednej liczby.",
    "Watch successive terms approach a single number.",
  ],
  [
    "Przesuń punkt i porównaj nachylenie stycznej.",
    "Move a point and compare tangent slopes.",
  ],
  [
    "Zwiększ liczbę prostokątów i oszacuj pole.",
    "Add rectangles and estimate the area.",
  ],
];
function LabCards({ l }) {
  return (
    <div className="cards">
      {labNames.map((name, i) => (
        <a className="labcard" key={i} href={"#lab/" + i}>
          <div className="mini">
            <Plot kind={i} value={[6, 1, 6][i]} compact />
          </div>
          <div className="cardbody">
            <h3>
              {name[l]} <span aria-hidden="true">→</span>
            </h3>
            <p>{labTexts[i][l]}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
function Studio() {
  const [route, setRoute] = useState(reading),
    [l, setLang] = useState(0),
    [menu, setMenu] = useState(false);
  const [bookmark, saveBookmark] = useState(readBookmark),
    [focus, setFocus] = useState(false);
  const [evidence, setEvidence] = useState({}),
    [anchor, setAnchor] = useState(null),
    main = useRef(null);
  const [page, part] = route.split("/"),
    stage = /^[0-5]$/.test(part) ? Number(part) : 0;
  const lab = /^[0-2]$/.test(part) ? Number(part) : 0;
  const t = (pl, en) => (l ? en : pl);
  useEffect(() => {
    const change = () => {
      setRoute(reading());
      setMenu(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.lang = l ? "en" : "pl";
    document.title =
      (main.current?.querySelector("h1")?.textContent || "Focus Studio") +
      " · Math Tutor";
  }, [l, route]);
  useEffect(() => {
    if (page === "lesson") {
      saveBookmark(stage);
      try {
        localStorage.setItem(key, String(stage));
      } catch {}
    } else setFocus(false);
    const heading = main.current?.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, [route]);
  const independent = Object.values(evidence).filter(
    (x) => x === "independent",
  ).length;
  const assisted = Object.values(evidence).filter(
    (x) => x === "assisted",
  ).length;
  const resume = "#lesson/" + (bookmark ?? 0);
  const focused = focus && page === "lesson";
  function reviewDate(offset) {
    const date = new Date(anchor);
    date.setDate(date.getDate() + offset);
    return date.toLocaleDateString(l ? "en-GB" : "pl-PL", {
      day: "numeric",
      month: "long",
    });
  }
  function record(variant, event) {
    if (event === "solved" && !evidence[variant])
      setAnchor((old) => old ?? Date.now());
    setEvidence((previous) => {
      const old = previous[variant];
      if (old === "independent" || old === "assisted") return previous;
      return {
        ...previous,
        [variant]:
          event === "solved"
            ? old === "exposed"
              ? "assisted"
              : "independent"
            : "exposed",
      };
    });
  }
  return (
    <div className={"studio " + (focused ? "focused" : "")}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          main.current.focus();
        }}
      >
        {t("Przejdź do treści", "Skip to content")}
      </a>
      <header className="mast">
        <a href="#home" className="brand">
          <b aria-hidden="true">∑</b>{" "}
          <span>
            math<span className="brand-accent">tutor</span>
          </span>
        </a>
        <span className="studioid">Focus Studio</span>
        <div className="tools">
          <button
            onClick={() => setLang(1 - l)}
            aria-label={t("Switch to English", "Zmień język na polski")}
          >
            {l ? "PL" : "EN"}
          </button>
          {!focused && (
            <button
              className="menutoggle"
              aria-expanded={menu}
              aria-controls="rail"
              onClick={() => setMenu(!menu)}
            >
              Menu
            </button>
          )}
        </div>
      </header>
      <div className="layout">
        {!focused && (
          <aside id="rail" className={menu ? "open" : ""}>
            <nav aria-label={t("Nawigacja główna", "Main navigation")}>
              {links.map(([target, icon, pl, en]) => (
                <a
                  key={target}
                  href={"#" + target}
                  aria-current={
                    route === target ||
                    (target === "lab/0" && page === "lab") ||
                    (target === "path" && page === "lesson" && stage !== 4)
                      ? "page"
                      : undefined
                  }
                  onClick={() => setMenu(false)}
                >
                  <i aria-hidden="true">{icon}</i>
                  {t(pl, en)}
                </a>
              ))}
              <a
                className="cataloglink"
                href="#catalog"
                aria-current={page === "catalog" ? "page" : undefined}
              >
                <i aria-hidden="true">▦</i>
                {t("Katalog tematów", "Topic catalogue")}
              </a>
            </nav>
          </aside>
        )}
        <main ref={main} tabIndex="-1" id="content">
          <div key={page} className="view">
            {page === "home" ? (
              <>
                <div className="sectiontop">
                  <div>
                    <small>{t("Przestrzeń nauki", "Learning workspace")}</small>
                    <h1>{t("Twój pulpit", "Your overview")}</h1>
                  </div>
                  <a href="#catalog">
                    {t("Katalog tematów", "Topic catalogue")} →
                  </a>
                </div>
                <section className="hero">
                  <div>
                    <small>
                      {t(
                        "Nauka od zera　/　Matematyka",
                        "Learn from scratch　/　Mathematics",
                      )}
                    </small>
                    <h2>{t("Granice ciągów", "Sequence limits")}</h2>
                    <p>
                      {t(
                        "Czy liczby mogą zbliżać się do celu, choć nigdy go nie osiągną? Sprawdź to na przykładzie jednego ciągu.",
                        "Can numbers get closer to a target without ever reaching it? Explore this through a single sequence.",
                      )}
                    </p>
                    <a className="primary" href={resume}>
                      {bookmark === null
                        ? t("Rozpocznij lekcję", "Start lesson")
                        : t("Kontynuuj lekcję", "Continue lesson")}{" "}
                      →
                    </a>
                  </div>
                  <figure>
                    <div className="math">
                      aₙ = 2 + <span>1/n</span>
                    </div>
                    <Plot />
                    <figcaption>
                      {t(
                        "Punkty zbliżają się do prostej y = 2.",
                        "The points approach the line y = 2.",
                      )}
                    </figcaption>
                  </figure>
                </section>
                <div className="sectiontop">
                  <div>
                    <h2>
                      {t("Laboratorium interaktywne", "Interactive laboratory")}
                    </h2>
                    <p>
                      {t(
                        "Zmień jedną wartość i obserwuj zależność.",
                        "Change one value and observe the relationship.",
                      )}
                    </p>
                  </div>
                </div>
                <LabCards l={l} />
              </>
            ) : page === "catalog" ? (
              <Catalog l={l} />
            ) : page === "path" ? (
              <>
                <small>
                  {t(
                    "Nauka od zera / Matematyka",
                    "Learn from scratch / Mathematics",
                  )}
                </small>
                <h1>{t("Ścieżka granic ciągów", "Sequence limits path")}</h1>
                <p>
                  {t(
                    "Zacznij od dzielenia całości na części. Na końcu samodzielnie wybierzesz metodę obliczenia granicy.",
                    "Start by dividing a whole into parts. By the end you will choose a method to compute a limit yourself.",
                  )}
                </p>
                <ol className="path">
                  {stages.map((s, i) => (
                    <li key={i}>
                      <a href={"#lesson/" + i}>
                        {s[l]} <span>→</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </>
            ) : page === "lesson" ? (
              <Lesson
                l={l}
                stage={stage}
                onEvidence={record}
                focus={focus}
                toggleFocus={() => setFocus(!focus)}
              />
            ) : page === "lab" ? (
              <>
                <small>
                  {t("Laboratorium interaktywne", "Interactive laboratory")}
                </small>
                <h1>{labNames[lab][l]}</h1>
                <div className="choices">
                  {labNames.map((n, i) => (
                    <a
                      href={"#lab/" + i}
                      key={i}
                      aria-current={lab === i ? "page" : undefined}
                    >
                      {n[l]}
                    </a>
                  ))}
                </div>
                <article className="sheet">
                  <Lab key={lab} kind={lab} l={l} />
                </article>
              </>
            ) : page === "progress" ? (
              <>
                <small>{t("Sesja prototypu", "Prototype session")}</small>
                <h1>{t("Postępy", "Progress")}</h1>
                <article className="sheet">
                  <h2>{t("Granice ciągów", "Sequence limits")}</h2>
                  <p>
                    {t(
                      "Liczniki obejmują różne warianty rozwiązane w tej sesji. Odświeżenie zeruje wyniki.",
                      "Counts cover distinct variants solved during this session. Reloading clears the results.",
                    )}
                  </p>
                  <dl className="metrics">
                    <div>
                      <dt>
                        {t(
                          "Samodzielnie za pierwszym razem",
                          "Independent first attempts",
                        )}
                      </dt>
                      <dd>{independent}</dd>
                    </div>
                    <div>
                      <dt>
                        {t(
                          "Po pomocy lub korekcie",
                          "With help or a correction",
                        )}
                      </dt>
                      <dd>{assisted}</dd>
                    </div>
                  </dl>
                  <p>
                    {t(
                      "Opanowanie wymaga jeszcze próby odroczonej i uzasadnienia metody.",
                      "Mastery still requires delayed recall and a justification of the method.",
                    )}
                  </p>
                  <a href="#review">{t("Plan powtórek", "Review plan")} →</a>
                </article>
              </>
            ) : page === "review" ? (
              <>
                <h1>{t("Powtórki", "Review")}</h1>
                <article className="sheet">
                  <small>
                    {anchor
                      ? t("Plan tej sesji", "This session’s schedule")
                      : t("Przykładowy plan", "Example schedule")}
                  </small>
                  <h2>
                    {t(
                      "Powroty do granic ciągów",
                      "Revisiting sequence limits",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Odstępy liczymy od dnia pierwszej samodzielnej próby. To wzór do zaplanowania nauki na kartce.",
                      "Count from the day of the first independent attempt. Use this example to plan your reviews on paper.",
                    )}
                  </p>
                  <ol className="working">
                    {[1, 3, 7, 14].map((d, i) => (
                      <li key={d}>
                        <strong>
                          {t("Dzień", "Day")} +{d}
                          {anchor ? " · " + reviewDate(d) : ""}
                        </strong>
                        <p>
                          {
                            [
                              [
                                "Odtwórz z pamięci znaczenie symbolu granicy.",
                                "Recall the meaning of the limit symbol.",
                              ],
                              [
                                "Rozwiąż świeży iloraz na kartce.",
                                "Solve a fresh ratio on paper.",
                              ],
                              [
                                "Porównaj podstawienie i dzielenie przez n.",
                                "Compare substitution and division by n.",
                              ],
                              [
                                "Uzasadnij wybór metody bez wskazówki.",
                                "Justify your choice of method unaided.",
                              ],
                            ][i][l]
                          }
                        </p>
                      </li>
                    ))}
                  </ol>
                  <a className="primary" href="#lesson/4">
                    {t("Ćwicz teraz", "Practise now")} →
                  </a>
                </article>
              </>
            ) : page === "exam" ? (
              <>
                <h1>{t("Egzaminy", "Exams")}</h1>
                <article className="sheet">
                  <h2>{t("Próba samodzielna", "Independent assessment")}</h2>
                  <p>
                    {t(
                      "W aplikacji wybierasz dział, poziom, 5, 10 lub 20 zadań i opcjonalny limit czasu. Rozwiązania poznajesz po oddaniu pracy.",
                      "In the app, choose a topic, a level, 5, 10 or 20 questions and an optional time limit. Worked answers follow submission.",
                    )}
                  </p>
                  <a href="../../" className="primary">
                    {t(
                      "Otwórz aplikację Math Tutor",
                      "Open the Math Tutor app",
                    )}{" "}
                    ↗
                  </a>
                </article>
              </>
            ) : (
              <>
                <h1>{t("Nie znaleziono widoku", "View not found")}</h1>
                <a href="#home">{t("Wróć na pulpit", "Return to overview")}</a>
              </>
            )}
          </div>
          <footer className="pagefoot">
            Math Tutor <span>Focus Studio · {t("Prototyp", "Prototype")}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
createRoot(document.getElementById("prototype")).render(<Studio />);

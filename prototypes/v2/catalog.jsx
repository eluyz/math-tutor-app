import React, { useState } from "react";
import {
  subjectCopy,
  subjectOrder,
  subjectStatus,
} from "../../src/subjectRoadmap";
import { statisticsCurriculum } from "../../src/statistics/curriculum";
import { statisticsPracticeCopy } from "../../src/locales/statistics";
import { uiCopy } from "../../src/locales/ui";

export function Catalog({ l }) {
  const [subject, select] = useState("mathematics");
  const lang = l ? "en" : "pl",
    copy = subjectCopy[lang],
    stats = statisticsPracticeCopy[lang];
  const t = (pl, en) => (l ? en : pl);
  return (
    <>
      <h1>{t("Katalog tematów", "Topic catalogue")}</h1>
      <div className="choices">
        {subjectOrder.map((id) => (
          <button
            key={id}
            aria-pressed={id === subject}
            onClick={() => select(id)}
          >
            {copy.subjects[id].label}
          </button>
        ))}
      </div>
      <article className="sheet">
        <small>{copy.status[subjectStatus[subject]]}</small>
        <h2>{copy.subjects[subject].label}</h2>
        {subject === "mathematics" ? (
          <>
            <p>
              {t(
                "Pełna ścieżka w prototypie obejmuje granice ciągów. Pozostałe pozycje pokazują zakres katalogu aplikacji.",
                "The prototype includes a complete sequence-limits lesson. The other entries show the scope of the existing catalogue.",
              )}
            </p>
            <a className="primary" href="#path">
              {t(
                "Otwórz ścieżkę granic ciągów",
                "Explore the sequence limits path",
              )}{" "}
              →
            </a>
            {["categories", "studyCategories"].map((group, i) => (
              <details key={group}>
                <summary>
                  {i
                    ? t("Matematyka zaawansowana", "Advanced mathematics")
                    : t("Podstawy", "Fundamentals")}
                </summary>
                <ul>
                  {uiCopy[lang][group].map((c) => (
                    <li key={c.id}>{c.label}</li>
                  ))}
                </ul>
              </details>
            ))}
          </>
        ) : subject === "statistics" ? (
          <>
            <p>{copy.subjects[subject].description}</p>
            {statisticsCurriculum.map((track) => (
              <details key={track.id}>
                <summary>{stats.trackLabels[track.id]}</summary>
                <ul>
                  {track.topics.map((topic) => (
                    <li key={topic.id}>
                      {stats.topicLabels[topic.id]} ·{" "}
                      {topic.lesson
                        ? t("Ćwiczenia w aplikacji", "Practice in the app")
                        : copy.status.planned}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </>
        ) : (
          <>
            <p>{copy.subjects[subject].description}</p>
            <ul>
              {copy.subjects[subject].topics.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
      </article>
    </>
  );
}

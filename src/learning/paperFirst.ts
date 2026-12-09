/// <reference types="vite/client" />
export const legacyScratchpad = import.meta.env.VITE_LEGACY_SCRATCHPAD === "1";

export const paperCopy = {
  pl: {
    work: "Obliczenia wykonaj na kartce.",
    loading: "Przygotowywanie zadania…",
    offline: "Zapis aktywności jest niedostępny. Wynik nie trafi do postępów w nauce.",
    blocked: "Nie można bezpiecznie otworzyć zadania. Sprawdź ustawienia pamięci witryny i spróbuj ponownie.",
    retry: "Spróbuj ponownie",
    startingHint: "Pokaż wskazówkę początkową",
  },
  en: {
    work: "Do your working on paper.",
    loading: "Preparing the exercise…",
    offline: "Learning activity storage is unavailable. This result will not appear in learning progress.",
    blocked: "The exercise could not be opened safely. Check site storage settings and try again.",
    retry: "Try again",
    startingHint: "Show the starting hint",
  },
};

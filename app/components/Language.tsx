"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Language = "vi" | "en";
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (vi: string, en: string) => string };

const LanguageContext = createContext<LanguageContextValue>({ language: "vi", setLanguage: () => {}, t: vi => vi });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("vi");
  useEffect(() => {
    const saved = localStorage.getItem("mh-language");
    if (saved === "en") setLanguageState("en");
  }, []);
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    localStorage.setItem("mh-language", next);
  };
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage, t: (vi, en) => language === "vi" ? vi : en }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return <div className={`language-toggle ${compact ? "compact" : ""}`} role="group" aria-label="Chọn ngôn ngữ / Choose language">
    <button type="button" className={language === "vi" ? "active" : ""} aria-pressed={language === "vi"} onClick={() => setLanguage("vi")}>VI</button>
    <span>/</span>
    <button type="button" className={language === "en" ? "active" : ""} aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
  </div>;
}

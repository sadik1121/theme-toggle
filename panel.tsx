import type { PanelProps, PanelTheme } from "@infinitary/contracts";
import { Switch } from "@infinitary/ui";
import { useEffect, useState } from "react";

const WORDS: Record<PanelTheme, string> = { dark: "Dark", light: "Light" };

export default function Panel({ theme, settings, rail }: PanelProps) {
  // The theme asked for on the captain's click, shown until the window follows it or the app refuses it.
  const [asked, setAsked] = useState<PanelTheme | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const shown = asked ?? theme;

  useEffect(() => setAsked(null), [theme]);

  useEffect(() => {
    rail?.summarize([{ text: WORDS[theme] }]);
  }, [rail, theme]);

  const choose = (light: boolean) => {
    if (!settings) return;
    const next: PanelTheme = light ? "light" : "dark";
    if (next === shown) return;
    setAsked(next);
    setRefusal(null);
    void settings.change("theme", { theme: next }).then(
      (result) => {
        if (result.ok) return;
        setAsked(null);
        setRefusal(result.text);
      },
      () => {
        setAsked(null);
        setRefusal("The theme did not change.");
      },
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)", minHeight: 24 }}>
        <span
          onClick={() => choose(shown !== "light")}
          style={{ fontSize: "var(--text-base)", color: "var(--fg-1)", cursor: settings ? "pointer" : "default", userSelect: "none" }}
        >
          Light theme
        </span>
        <Switch
          checked={shown === "light"}
          onChange={choose}
          aria-label="Light theme"
          off={!settings}
          note={settings ? undefined : "This window does not let the panel change the theme."}
        />
      </div>
      {refusal && <span style={{ fontSize: "var(--text-sm)", color: "var(--fg-3)" }}>{refusal}</span>}
    </div>
  );
}

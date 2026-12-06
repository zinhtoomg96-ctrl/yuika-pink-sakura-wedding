import type { Language } from "@/lib/copy";

const OPTIONS: { id: Language; label: string }[] = [
  { id: "my", label: "မြန်မာ" },
  { id: "ja", label: "日本語" },
  { id: "en", label: "English" },
];

export function LanguageSwitch({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A2230]">
      {OPTIONS.map((option, index) => (
        <span key={option.id} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden>|</span> : null}
          <button
            type="button"
            onClick={() => onChange(option.id)}
            className={
              language === option.id
                ? `underline decoration-[#B76E79] underline-offset-4 ${option.id === "my" ? "font-padauk" : option.id === "ja" ? "font-mincho" : "font-serif tracking-[0.14em]"}`
                : `opacity-70 ${option.id === "my" ? "font-padauk" : option.id === "ja" ? "font-mincho" : "font-serif tracking-[0.14em]"}`
            }
            aria-pressed={language === option.id}
          >
            {option.label}
          </button>
        </span>
      ))}
    </div>
  );
}

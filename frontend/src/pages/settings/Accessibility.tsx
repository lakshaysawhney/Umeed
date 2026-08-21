import { Type, Waves, Contrast, Volume2 } from "lucide-react";
import { Card, SectionHeading } from "../../components/ui";
import { SettingsTabs } from "./Account";
import { useApp } from "../../lib/store";

export default function Accessibility() {
  const { accessibility, updateAccessibility } = useApp();

  return (
    <div data-accent="sage">
      <SectionHeading title="Accessibility settings" subtitle="Adjust these anytime — changes apply immediately across Umeed." />
      <SettingsTabs />

      <div className="flex flex-col gap-5 max-w-2xl">
        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Waves size={20} className="text-sage-600" />
            <h2 className="text-base font-semibold text-ink m-0">Low-stimulation mode</h2>
          </div>
          <p className="text-ink-soft text-sm mb-4">Turns off transitions and animations across the whole app.</p>
          <Toggle
            checked={accessibility.reducedMotion}
            onChange={(v) => updateAccessibility({ reducedMotion: v })}
            label="Reduce motion"
          />
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Type size={20} className="text-sage-600" />
            <h2 className="text-base font-semibold text-ink m-0">Text size</h2>
          </div>
          <p className="text-ink-soft text-sm mb-4">Increase text size app-wide for easier reading.</p>
          <div className="flex gap-2">
            {(["default", "large", "xl"] as const).map((size) => (
              <button
                key={size}
                onClick={() => updateAccessibility({ fontSize: size })}
                className={`min-h-[44px] px-4 rounded-pill text-sm font-medium border-2 capitalize ${
                  accessibility.fontSize === size ? "border-sage-500 bg-sage-50 text-sage-700" : "border-border text-ink-soft"
                }`}
              >
                {size === "xl" ? "Extra large" : size}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Contrast size={20} className="text-sage-600" />
            <h2 className="text-base font-semibold text-ink m-0">High contrast</h2>
          </div>
          <p className="text-ink-soft text-sm mb-4">Increases text and border contrast against the cream background.</p>
          <Toggle
            checked={accessibility.highContrast}
            onChange={(v) => updateAccessibility({ highContrast: v })}
            label="Enable high contrast"
          />
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Volume2 size={20} className="text-sage-600" />
            <h2 className="text-base font-semibold text-ink m-0">Sound</h2>
          </div>
          <p className="text-ink-soft text-sm mb-4">
            Umeed never auto-plays sound. This controls whether gentle confirmation sounds (like milestone chimes) play at all.
          </p>
          <Toggle
            checked={accessibility.soundEnabled}
            onChange={(v) => updateAccessibility({ soundEnabled: v })}
            label="Sound effects enabled"
          />
        </Card>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 min-h-[44px]"
      role="switch"
      aria-checked={checked}
    >
      <span className={`w-12 h-7 rounded-pill p-1 transition-colors ${checked ? "bg-sage-500" : "bg-cream-200"}`}>
        <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : ""}`} />
      </span>
      <span className="text-ink text-sm font-medium">{label}</span>
    </button>
  );
}

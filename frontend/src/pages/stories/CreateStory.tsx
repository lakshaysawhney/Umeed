import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check, ShieldCheck } from "lucide-react";
import { Button, Card, SectionHeading, TrustBadge } from "../../components/ui";
import { useApp } from "../../lib/store";
import { CHILDREN, STORY_TEMPLATES } from "../../mock/data";
import { ACCENT_BG_50, ACCENT_TEXT_600 } from "../../lib/accent";
import { SCENARIO_ICON } from "../../lib/icons";

export default function CreateStory() {
  const navigate = useNavigate();
  const { activeChildId } = useApp();
  const child = CHILDREN.find((c) => c.id === activeChildId) ?? CHILDREN[0];
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [photoConfirmed, setPhotoConfirmed] = useState(child.photoConsent);

  const template = STORY_TEMPLATES.find((t) => t.id === templateId);

  function generate() {
    if (!template) return;
    navigate(`/stories/generate/${template.id}`);
  }

  return (
    <div data-accent="coral">
      <SectionHeading title="Create a story" subtitle={`A new personalized video for ${child.name}.`} />

      <h2 className="text-base font-semibold text-ink mb-3">1. Pick a scenario</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {STORY_TEMPLATES.map((t) => {
          const Icon = SCENARIO_ICON[t.scenario];
          return (
            <button key={t.id} onClick={() => setTemplateId(t.id)} className="text-left">
              <Card className={`h-full ${templateId === t.id ? "border-coral-500 ring-2 ring-coral-100" : ""}`}>
                <div className={`h-20 rounded-xl ${ACCENT_BG_50[t.accent]} flex items-center justify-center mb-3`}>
                  <Icon size={30} className={ACCENT_TEXT_600[t.accent]} />
                </div>
                <h3 className="font-semibold text-ink m-0 mb-1">{t.title}</h3>
                <p className="text-ink-soft text-sm m-0">{t.description}</p>
              </Card>
            </button>
          );
        })}
      </div>

      <h2 className="text-base font-semibold text-ink mb-3">2. Confirm consented photo</h2>
      <Card className="mb-8 max-w-xl">
        {child.photoConsent ? (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center">
              <Camera size={24} className="text-ink-faint" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-ink m-0">{child.name}'s consented photo on file</p>
              <p className="text-ink-faint text-sm m-0">Uploaded during onboarding · encrypted</p>
            </div>
            <button
              onClick={() => setPhotoConfirmed((v) => !v)}
              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${
                photoConfirmed ? "bg-coral-500 border-coral-500" : "border-border"
              }`}
            >
              {photoConfirmed && <Check size={16} className="text-white" />}
            </button>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-ink-soft mb-3">No consented photo on file for {child.name} yet.</p>
            <Button variant="outline" onClick={() => navigate("/onboarding/consent")}>Add consent & photo</Button>
          </div>
        )}
        <div className="mt-4"><TrustBadge label="This photo stays encrypted through the entire pipeline" /></div>
      </Card>

      <div className="flex items-center gap-3">
        <Button size="lg" disabled={!template || !photoConfirmed} onClick={generate}>
          Generate story
        </Button>
        {!template && <span className="text-ink-faint text-sm">Pick a scenario to continue</span>}
      </div>
      <p className="flex items-center gap-2 text-ink-faint text-xs mt-4">
        <ShieldCheck size={14} className="text-trust-500" /> Generation happens inside a secure, isolated pipeline.
      </p>
    </div>
  );
}

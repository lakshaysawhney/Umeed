import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { Mascot } from "../../components/Mascot";
import { Button, Card, ProgressBar, TrustBadge } from "../../components/ui";
import { STORY_TEMPLATES } from "../../mock/data";

const PIPELINE = [
  { key: "preprocessing", label: "Preprocessing", detail: "Reading the consented photo inside the secure enclave." },
  { key: "motion", label: "Motion Extraction", detail: "Mapping gentle, natural movement for the scene." },
  { key: "face", label: "Face Animation", detail: "Animating expressions to match the story's tone." },
  { key: "identity", label: "Identity Preservation", detail: "Double-checking the likeness stays accurate and consistent." },
  { key: "lipsync", label: "Lip-Sync", detail: "Aligning narration to the character's mouth movements." },
  { key: "render", label: "Rendering", detail: "Putting the final video together, still fully encrypted." },
] as const;

const STEP_MS = 1400;

export default function GenerationProgress() {
  const { id } = useParams();
  const navigate = useNavigate();
  const template = STORY_TEMPLATES.find((t) => t.id === id) ?? STORY_TEMPLATES[0];
  const [stepIndex, setStepIndex] = useState(0);
  const done = stepIndex >= PIPELINE.length;

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setStepIndex((i) => i + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [stepIndex, done]);

  return (
    <div data-accent="trust" className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl animate-fade-up">
        <div className="text-center mb-6">
          <Mascot mood="thinking" size={88} />
          <h1 className="text-2xl font-semibold text-ink mt-3 mb-1">
            {done ? "Your story is ready!" : `Creating "${template.title}"…`}
          </h1>
          <p className="text-ink-soft">
            {done ? "Generated safely, start to finish." : "Watch the pipeline work — every step happens inside a secure, encrypted space."}
          </p>
        </div>

        <Card className="border-trust-100">
          <ProgressBar value={done ? PIPELINE.length : stepIndex} max={PIPELINE.length} />
          <div className="flex flex-col gap-1 mt-5">
            {PIPELINE.map((step, i) => {
              const complete = i < stepIndex || done;
              const active = i === stepIndex && !done;
              return (
                <div key={step.key} className="flex items-start gap-3 py-2.5">
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5 ${
                      complete ? "bg-trust-500" : active ? "bg-trust-100 animate-breathe" : "bg-cream-200"
                    }`}
                  >
                    {complete ? <Check size={16} className="text-white" /> : <Lock size={13} className={active ? "text-trust-600" : "text-ink-faint"} />}
                  </span>
                  <div>
                    <p className={`m-0 font-medium ${complete || active ? "text-ink" : "text-ink-faint"}`}>{step.label}</p>
                    {active && <p className="m-0 text-ink-soft text-sm mt-0.5">{step.detail}</p>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-5 border-t border-border">
            <TrustBadge label="Processed end-to-end inside a Trusted Execution Environment" />
          </div>

          {done && (
            <Button size="lg" className="w-full mt-6" onClick={() => navigate("/stories/library")}>
              Watch it together
            </Button>
          )}
        </Card>

        <p className="flex items-center justify-center gap-2 text-ink-faint text-xs mt-4">
          <ShieldCheck size={14} className="text-trust-500" /> Nobody, including Umeed staff, can view this photo during processing.
        </p>
      </div>
    </div>
  );
}

import { useNavigate, useParams } from "react-router-dom";
import { Hand, ShieldAlert } from "lucide-react";
import { Mascot } from "../../components/Mascot";
import { Button, Card, MascotBubble, SectionHeading } from "../../components/ui";
import { VR_SCENARIOS } from "../../mock/data";

export default function PreVrBriefing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const scenario = VR_SCENARIOS.find((v) => v.id === id) ?? VR_SCENARIOS[0];

  return (
    <div data-accent="coral" className="px-4 py-8">
      <div className="max-w-xl mx-auto text-center">
        <SectionHeading eyebrow={scenario.title} title="Before we begin" />

        <Mascot mood="calm" size={120} />
        <MascotBubble className="text-left mt-4 mb-6">
          Hi, it's me. We're about to visit the {scenario.setting.toLowerCase()} together. Take your time —
          I'll be right here the whole time, and you can stop whenever you want.
        </MascotBubble>

        <Card className="text-left mb-4 border-coral-100">
          <div className="flex items-center gap-2 mb-2">
            <Hand size={20} className="text-coral-600" />
            <h3 className="font-semibold text-ink m-0">The pause gesture</h3>
          </div>
          <p className="text-ink-soft text-sm m-0">
            Hold your hand up in front of you, anytime, to pause. A grown-up can also tap the
            physical button on the side of the headset to exit immediately — no menus, no delay.
          </p>
        </Card>

        <Card className="text-left mb-6 bg-cream-100 border-none">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert size={20} className="text-ink-soft" />
            <h3 className="font-semibold text-ink m-0">What to expect</h3>
          </div>
          <p className="text-ink-soft text-sm m-0">
            Calm lighting, no sudden sounds, and no flashing at any point. The scenario lasts about {scenario.duration}.
          </p>
        </Card>

        <Button size="lg" className="w-full" onClick={() => navigate(`/vr/${scenario.id}/debrief`)}>
          I'm ready to begin
        </Button>
        <p className="text-ink-faint text-xs mt-3">This starts the {scenario.title} scenario now.</p>
      </div>
    </div>
  );
}

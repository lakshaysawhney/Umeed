import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Mascot } from "../../components/Mascot";
import { Button, Card, EmojiReactionPicker, MascotBubble, SectionHeading, type ReactionKey } from "../../components/ui";
import { VR_SCENARIOS } from "../../mock/data";

export default function PostVrDebrief() {
  const { id } = useParams();
  const navigate = useNavigate();
  const scenario = VR_SCENARIOS.find((v) => v.id === id) ?? VR_SCENARIOS[0];
  const [reaction, setReaction] = useState<ReactionKey | undefined>();
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <div data-accent="sage" className="px-4 py-8">
      <div className="max-w-xl mx-auto">
        <SectionHeading eyebrow={scenario.title} title="How did that go?" />

        <div className="flex items-center gap-3 mb-4">
          <Mascot mood="happy" size={56} />
          <MascotBubble>We made it through the {scenario.setting.toLowerCase()} together. Great job today!</MascotBubble>
        </div>

        <Card className="mb-5">
          <p className="text-sm font-semibold text-ink mb-3">For your child: how did it feel?</p>
          <EmojiReactionPicker value={reaction} onChange={setReaction} />
        </Card>

        <Card className="mb-6">
          <p className="text-sm font-semibold text-ink mb-2">For parent / therapist: notes</p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="What did you notice? Any signs of stress, engagement, or comfort?"
            className="w-full rounded-xl border border-border p-3 outline-none focus:border-sage-500 resize-none"
          />
        </Card>

        {saved ? (
          <Card className="text-center bg-sage-50 border-sage-100">
            <p className="text-sage-800 font-medium m-0 mb-3">Saved to {scenario.title}'s session log ✓</p>
            <Button variant="secondary" onClick={() => navigate("/vr")}>Back to VR library</Button>
          </Card>
        ) : (
          <Button size="lg" className="w-full" onClick={() => setSaved(true)}>
            Save debrief
          </Button>
        )}
      </div>
    </div>
  );
}

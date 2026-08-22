import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Shuffle, ArrowLeft } from "lucide-react";
import { Mascot } from "../../components/Mascot";
import { Button, Card, MascotBubble } from "../../components/ui";
import { STORIES, STORY_TEMPLATES } from "../../mock/data";

const LOCATIONS = ["Home classroom", "New classroom", "Local park", "Community center"];
const CHARACTERS = ["Just my child", "Child + one friend", "Child + sibling", "Child + whole class"];

export default function StoryRemix() {
  const { id } = useParams();
  const navigate = useNavigate();
  const story = STORIES.find((s) => s.id === id) ?? STORIES[0];
  const template = STORY_TEMPLATES.find((t) => t.id === story.templateId);
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [characters, setCharacters] = useState(CHARACTERS[0]);
  const [remixing, setRemixing] = useState(false);

  function startRemix() {
    setRemixing(true);
    setTimeout(() => navigate(`/stories/${story.id}`), 1600);
  }

  return (
    <div data-accent="coral" className="px-4 py-8">
      <div className="max-w-xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-ink-soft text-sm font-medium mb-4 min-h-[44px]">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="flex items-center gap-3 mb-6">
          <Mascot mood="curious" size={56} />
          <div>
            <h1 className="text-2xl font-semibold text-ink m-0">Remix "{story.title}"</h1>
            <p className="text-ink-soft m-0 text-sm">Swap the location or cast - no full re-generation needed.</p>
          </div>
        </div>

        <Card className="mb-4">
          <p className="text-sm font-semibold text-ink mb-2">Setting: {template?.title}</p>
          <p className="text-sm font-semibold text-ink mb-2 mt-4">Location</p>
          <div className="flex flex-wrap gap-2">
            {LOCATIONS.map((l) => (
              <button
                key={l}
                onClick={() => setLocation(l)}
                className={`min-h-[44px] px-4 rounded-pill text-sm font-medium border-2 ${
                  location === l ? "border-coral-500 bg-coral-50 text-coral-700" : "border-border text-ink-soft"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <p className="text-sm font-semibold text-ink mb-2 mt-5">Who's in the story</p>
          <div className="flex flex-wrap gap-2">
            {CHARACTERS.map((c) => (
              <button
                key={c}
                onClick={() => setCharacters(c)}
                className={`min-h-[44px] px-4 rounded-pill text-sm font-medium border-2 ${
                  characters === c ? "border-coral-500 bg-coral-50 text-coral-700" : "border-border text-ink-soft"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Card>

        {remixing ? (
          <Card className="text-center py-8">
            <Mascot mood="thinking" size={64} />
            <p className="text-ink-soft mt-3">Swapping the scene - this is quick since we're reusing the base story…</p>
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <Mascot mood="happy" size={40} animate={false} />
              <MascotBubble>Nice choice! This remix will reuse most of the original story, so it's much faster.</MascotBubble>
            </div>
            <Button size="lg" onClick={startRemix}><Shuffle size={18} /> Generate remix</Button>
          </>
        )}
      </div>
    </div>
  );
}

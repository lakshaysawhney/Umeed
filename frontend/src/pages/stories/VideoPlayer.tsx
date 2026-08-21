import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Play, Pause, ArrowLeft, Shuffle, Star } from "lucide-react";
import { Mascot } from "../../components/Mascot";
import { Button, Card, EmojiReactionPicker, MascotBubble, Pill, REACTIONS, type ReactionKey } from "../../components/ui";
import { STORIES } from "../../mock/data";

export default function VideoPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const story = STORIES.find((s) => s.id === id) ?? STORIES[0];
  const [playing, setPlaying] = useState(false);
  const [reaction, setReaction] = useState<ReactionKey | undefined>(story.reaction as ReactionKey | undefined);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <div data-accent="sage" className="px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-ink-soft text-sm font-medium mb-4 min-h-[44px]">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="rounded-card overflow-hidden bg-ink relative aspect-video flex items-center justify-center mb-4">
          <button
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors"
          >
            {playing ? <Pause size={28} className="text-ink" /> : <Play size={28} className="text-ink ml-1" />}
          </button>
          <span className="absolute bottom-3 left-3 text-white/80 text-xs bg-black/30 rounded-pill px-3 py-1">
            {playing ? "Playing…" : "Paused"} · no autoplay sound
          </span>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-ink m-0 mb-1 flex items-center gap-2">
              {story.title}
              {story.favorite && <Star size={16} className="text-yellow-500 fill-yellow-500" />}
            </h1>
            <Pill tone="neutral">{story.skillArea}</Pill>
          </div>
          <Link to={`/stories/${story.id}/remix`}>
            <Button variant="outline"><Shuffle size={16} /> Remix this story</Button>
          </Link>
        </div>

        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Mascot mood="curious" size={48} animate={false} />
            <MascotBubble>How did that feel to watch?</MascotBubble>
          </div>
          <EmojiReactionPicker value={reaction} onChange={setReaction} />
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-ink m-0 mb-3">Parent feedback log</h2>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Notes about how your child responded (visible to your care team)…"
            rows={3}
            className="w-full rounded-xl border border-border p-3 outline-none focus:border-sage-500 resize-none"
          />
          <div className="flex items-center gap-3 mt-3">
            <Button
              onClick={() => setSaved(true)}
              disabled={!note.trim()}
            >
              Save note
            </Button>
            {saved && <span className="text-sage-600 text-sm font-medium">Saved to shared journal ✓</span>}
          </div>
          {reaction && (
            <p className="text-ink-faint text-sm mt-3">
              Logged reaction: {REACTIONS.find((r) => r.key === reaction)?.emoji} {REACTIONS.find((r) => r.key === reaction)?.label}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

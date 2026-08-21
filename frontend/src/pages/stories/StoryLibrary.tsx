import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Plus, Sparkles } from "lucide-react";
import { Button, Card, Pill, SectionHeading } from "../../components/ui";
import { ACCENT_BG_50, ACCENT_TEXT_600 } from "../../lib/accent";
import { SCENARIO_ICON } from "../../lib/icons";
import { useApp } from "../../lib/store";
import { STORIES } from "../../mock/data";

const SKILL_AREAS = ["All", "Social situations", "Classroom routine", "Medical visits", "Transitions", "Community outings"];

export default function StoryLibrary() {
  const { activeChildId } = useApp();
  const [filter, setFilter] = useState("All");
  const [favOnly, setFavOnly] = useState(false);

  const stories = STORIES.filter(
    (s) =>
      s.childId === activeChildId &&
      (filter === "All" || s.skillArea === filter) &&
      (!favOnly || s.favorite)
  );

  return (
    <div data-accent="sage">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <SectionHeading title="Story Library" subtitle="Manage generated stories, tagged by skill area." />
        <Link to="/stories/create"><Button><Plus size={18} /> New story</Button></Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {SKILL_AREAS.map((a) => (
          <button
            key={a}
            onClick={() => setFilter(a)}
            className={`min-h-[44px] px-4 rounded-pill text-sm font-medium border-2 ${
              filter === a ? "border-sage-500 bg-sage-50 text-sage-700" : "border-border text-ink-soft"
            }`}
          >
            {a}
          </button>
        ))}
        <button
          onClick={() => setFavOnly((v) => !v)}
          className={`min-h-[44px] px-4 rounded-pill text-sm font-medium border-2 flex items-center gap-1.5 ${
            favOnly ? "border-yellow-500 bg-yellow-50 text-yellow-700" : "border-border text-ink-soft"
          }`}
        >
          <Star size={14} className={favOnly ? "fill-yellow-500" : ""} /> Favorites
        </button>
      </div>

      {stories.length === 0 ? (
        <Card className="text-center py-12">
          <Sparkles size={32} className="text-ink-faint mx-auto mb-3" />
          <p className="text-ink-soft mb-4">No stories yet in this filter.</p>
          <Link to="/stories/create"><Button>Create a story</Button></Link>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stories.map((s) => {
            const Icon = SCENARIO_ICON[s.thumbnail] ?? Sparkles;
            return (
            <Card key={s.id} className="flex flex-col">
              <Link to={`/stories/${s.id}`} className={`h-28 rounded-xl ${ACCENT_BG_50[s.accent]} flex items-center justify-center mb-3`}>
                <Icon size={34} className={ACCENT_TEXT_600[s.accent]} />
              </Link>
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-semibold text-ink m-0">{s.title}</h3>
                {s.favorite && <Star size={16} className="text-yellow-500 fill-yellow-500 shrink-0" />}
              </div>
              <Pill tone="neutral">{s.skillArea}</Pill>
              <p className="text-ink-faint text-xs mt-2 mb-3">Created {s.createdAt}</p>
              <div className="mt-auto flex gap-2">
                <Link to={`/stories/${s.id}`} className="flex-1"><Button variant="secondary" className="w-full">Watch</Button></Link>
                <Link to={`/stories/${s.id}/remix`} className="flex-1"><Button variant="outline" className="w-full">Remix</Button></Link>
              </div>
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Glasses } from "lucide-react";
import { Mascot, type MascotMood } from "../../components/Mascot";
import { Button, Card, MascotBubble, Screen } from "../../components/ui";
import { useApp } from "../../lib/store";

const SLIDES: { mood: MascotMood; title: string; body: string }[] = [
  { mood: "wave", title: "Hi, I'm Bloom!", body: "I'll be with you the whole way through Umeed - in stories, in VR, and whenever you need a friendly face." },
  { mood: "happy", title: "Personalized Stories", body: "We turn a photo you've consented to into a gentle video that walks your child through a real-life moment, before it happens." },
  { mood: "calm", title: "VR Training", body: "When your child is ready, we can practice the same moments in calm, low-stimulation VR - I'll be right there the whole time." },
  { mood: "curious", title: "A suggested starting point", body: "Based on your child's profile, we'll suggest a first story to try together. You're always in control of what comes next." },
];

export default function Tour() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const { completeOnboarding } = useApp();
  const slide = SLIDES[i];
  const isLast = i === SLIDES.length - 1;

  function finish() {
    completeOnboarding();
    navigate("/dashboard");
  }

  return (
    <Screen accent="coral" className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg text-center animate-fade-up">
        <Mascot mood={slide.mood} size={140} />
        <MascotBubble className="mt-4 mb-6 text-left">
          <span className="font-semibold block mb-1">{slide.title}</span>
          {slide.body}
        </MascotBubble>

        {isLast && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Card className="bg-sage-50 border-sage-100">
              <Sparkles size={22} className="text-sage-600 mb-2" />
              <p className="text-sm font-semibold m-0">Stories</p>
            </Card>
            <Card className="bg-coral-50 border-coral-100">
              <Glasses size={22} className="text-coral-600 mb-2" />
              <p className="text-sm font-semibold m-0">VR Training</p>
            </Card>
          </div>
        )}

        <div className="flex justify-center gap-2 mb-6">
          {SLIDES.map((_, idx) => (
            <span key={idx} className={`w-2.5 h-2.5 rounded-full ${idx === i ? "bg-coral-500" : "bg-cream-200"}`} />
          ))}
        </div>

        <div className="flex justify-center gap-3">
          {!isLast ? (
            <>
              <Button variant="ghost" onClick={finish}>Skip tour</Button>
              <Button onClick={() => setI(i + 1)}>Next</Button>
            </>
          ) : (
            <Button size="lg" onClick={finish}>Go to my dashboard</Button>
          )}
        </div>
      </div>
    </Screen>
  );
}

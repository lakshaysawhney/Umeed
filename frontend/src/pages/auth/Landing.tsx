import { Link } from "react-router-dom";
import { Sparkles, Glasses, ShieldCheck, HeartHandshake, Lock, Cpu, EyeOff } from "lucide-react";
import { Mascot } from "../../components/Mascot";
import { Button, Card, Screen, TrustBadge } from "../../components/ui";

export default function Landing() {
  return (
    <Screen accent="coral">
      <header className="flex items-center justify-between px-6 sm:px-10 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <Mascot mood="wave" size={40} animate={false} />
          <span className="text-xl font-semibold text-ink">Umeed</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-ink-soft font-medium px-3 py-2 min-h-[44px] flex items-center">
            Log in
          </Link>
          <Link
            to="/login"
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-full bg-coral-500 text-white font-semibold px-6 hover:brightness-95"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 pt-8 pb-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="animate-fade-up">
          <p className="inline-block text-sm font-semibold text-coral-700 bg-coral-50 rounded-pill px-3 py-1 mb-4">
            For families and therapists
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-ink leading-tight m-0">
            Practice real life, gently, before it happens.
          </h1>
          <p className="text-lg text-ink-soft mt-5 max-w-lg">
            Umeed creates personalized social story videos and calm VR training scenarios for
            children with autism, ADHD, and cerebral palsy — with clear progress you and your
            child's care team can see and trust.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/login"><Button size="lg">Get started free</Button></Link>
            <a href="#how-it-works"><Button size="lg" variant="secondary">See how it works</Button></a>
          </div>
          <div className="mt-8"><TrustBadge label="Every photo is encrypted, always" /></div>
        </div>
        <div className="flex justify-center">
          <div className="relative w-72 h-72 flex items-center justify-center">
            <div className="absolute w-72 h-72 rounded-full bg-coral-50" />
            <div className="absolute w-40 h-40 rounded-full bg-sage-100 -top-2 -right-4 opacity-80" />
            <div className="absolute w-24 h-24 rounded-full bg-yellow-100 bottom-2 -left-6 opacity-80" />
            <Mascot mood="happy" size={220} className="relative" />
          </div>
        </div>
      </section>

      {/* Two pillars */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-6 sm:px-10 py-10 grid sm:grid-cols-2 gap-6">
        <Card className="border-sage-100">
          <div className="w-12 h-12 rounded-2xl bg-sage-50 flex items-center justify-center mb-4">
            <Sparkles size={24} className="text-sage-600" />
          </div>
          <h2 className="text-xl font-semibold text-ink m-0 mb-2">Personalized story videos</h2>
          <p className="text-ink-soft m-0">
            Turn a consented photo into a gentle, familiar-faced story that walks your child
            through everyday moments — a birthday party, a classroom, a doctor visit — before
            they happen for real.
          </p>
        </Card>
        <Card className="border-coral-100">
          <div className="w-12 h-12 rounded-2xl bg-coral-50 flex items-center justify-center mb-4">
            <Glasses size={24} className="text-coral-600" />
          </div>
          <h2 className="text-xl font-semibold text-ink m-0 mb-2">Calm VR training</h2>
          <p className="text-ink-soft m-0">
            Low-stimulation, mascot-guided VR scenarios let your child rehearse a classroom,
            playground, or grocery store at their own pace — with a one-tap pause, always.
          </p>
        </Card>
      </section>

      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-10">
        <Card className="flex flex-col sm:flex-row items-center gap-6 bg-yellow-50 border-yellow-100">
          <HeartHandshake size={40} className="text-yellow-600 shrink-0" />
          <div>
            <h2 className="text-xl font-semibold text-ink m-0 mb-1">Built for the whole care team</h2>
            <p className="text-ink-soft m-0">
              Parents and therapists share one journal, one progress view, and one exportable
              report — so nothing gets lost between home, therapy, and school.
            </p>
          </div>
        </Card>
      </section>

      {/* Trust section — the one place blue takes real visual weight on this page */}
      <section data-accent="trust" className="bg-trust-50 border-y border-trust-100 mt-4">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-14">
          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="inline-flex w-14 h-14 rounded-full bg-paper items-center justify-center mb-3">
              <ShieldCheck size={28} className="text-trust-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink m-0">Privacy isn't a footnote here</h2>
            <p className="text-ink-soft mt-2">
              Every photo your family uploads goes through the same protected pipeline, every time.
              Here's exactly what that means.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            <TrustPoint icon={Lock} title="Encrypted on upload" body="Photos are encrypted before they ever leave your device." />
            <TrustPoint icon={Cpu} title="Processed in a TEE" body="Generation runs in an isolated, sealed compute space." />
            <TrustPoint icon={EyeOff} title="Never used to train models" body="Your child's likeness stays yours, always." />
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 sm:px-10 py-8 text-ink-faint text-sm flex items-center justify-between">
        <span>© 2026 Umeed</span>
        <Link to="/login" className="font-medium text-coral-600">Get started →</Link>
      </footer>
    </Screen>
  );
}

function TrustPoint({ icon: Icon, title, body }: { icon: typeof Lock; title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-paper border border-trust-100 p-5 text-center">
      <div className="w-10 h-10 rounded-xl bg-trust-50 flex items-center justify-center mx-auto mb-3">
        <Icon size={20} className="text-trust-500" />
      </div>
      <h3 className="text-[15px] font-semibold text-ink m-0 mb-1">{title}</h3>
      <p className="text-ink-soft text-sm m-0">{body}</p>
    </div>
  );
}

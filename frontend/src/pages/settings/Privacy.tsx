import { useState } from "react";
import { ShieldCheck, Lock, Trash2, Download, ChevronRight } from "lucide-react";
import { Card, LockRow, SectionHeading, TrustBadge } from "../../components/ui";
import { SettingsTabs } from "./Account";

export default function Privacy() {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div data-accent="trust">
      <SectionHeading title="Privacy & Security" subtitle="A live view into how your family's data is protected." />
      <SettingsTabs />

      <Card className="border-trust-100 mb-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck size={28} className="text-trust-500" />
            <div>
              <p className="font-semibold text-ink m-0">Encryption & TEE status</p>
              <p className="text-ink-faint text-sm m-0">All systems operating normally</p>
            </div>
          </div>
          <TrustBadge label="Active · Last verified just now" />
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <LockRow>
          <strong className="text-ink">At-rest encryption:</strong> all photos and generated videos are encrypted on our servers using AES-256.
        </LockRow>
        <LockRow>
          <strong className="text-ink">TEE processing:</strong> generation runs inside a sealed Trusted Execution Environment no one can inspect.
        </LockRow>
        <LockRow>
          <strong className="text-ink">Care team access:</strong> only therapists you've explicitly added can view your child's content.
        </LockRow>
        <LockRow>
          <strong className="text-ink">No model training:</strong> your child's likeness is never used to train shared or third-party models.
        </LockRow>
      </div>

      <Card className="mb-4">
        <h2 className="text-base font-semibold text-ink mb-3">Manage consent</h2>
        <button className="w-full flex items-center justify-between min-h-[44px] py-2 text-left border-b border-border last:border-0">
          <span className="text-ink text-sm">Review consent for each child</span>
          <ChevronRight size={18} className="text-ink-faint" />
        </button>
        <button className="w-full flex items-center justify-between min-h-[44px] py-2 text-left">
          <span className="text-ink text-sm flex items-center gap-2"><Download size={16} /> Download all my data</span>
          <ChevronRight size={18} className="text-ink-faint" />
        </button>
      </Card>

      <Card className="border-coral-100">
        <h2 className="text-base font-semibold text-ink mb-2 flex items-center gap-2">
          <Trash2 size={18} className="text-coral-600" /> Delete data
        </h2>
        <p className="text-ink-soft text-sm mb-3">
          Permanently delete all photos and generated videos for your account. This cannot be undone.
        </p>
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="min-h-[44px] px-5 rounded-full border-2 border-coral-500 text-coral-600 font-semibold text-sm"
          >
            Delete all my data
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button className="min-h-[44px] px-5 rounded-full bg-coral-500 text-white font-semibold text-sm">
              Confirm permanent deletion
            </button>
            <button onClick={() => setConfirmDelete(false)} className="min-h-[44px] px-4 text-ink-soft text-sm font-medium">
              Cancel
            </button>
          </div>
        )}
      </Card>

      <p className="flex items-center gap-2 text-ink-faint text-xs mt-5">
        <Lock size={14} className="text-trust-500" /> This screen reflects the same protections shown during onboarding consent.
      </p>
    </div>
  );
}

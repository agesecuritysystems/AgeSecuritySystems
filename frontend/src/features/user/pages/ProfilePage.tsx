// Logged-in user profile management page.
// Account roles are strictly read-only here — only ADMIN can change user roles.

import { useState, type FormEvent } from "react";

import { updateMyProfile } from "../api/user.api";
import { useUserProfile } from "../hooks/useUserProfile";

export default function ProfilePage() {
  const { profile, roles, isLoading, error, refetch } = useUserProfile();

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const name = draftName ?? profile?.name ?? "";
  const image = draftImage ?? profile?.image ?? "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setFeedback({
        type: "error",
        text: "Name must be at least 2 characters long.",
      });
      return;
    }

    const trimmedImage = image.trim();
    setSaving(true);

    try {
      await updateMyProfile({
        name: trimmedName,
        image: trimmedImage.length > 0 ? trimmedImage : null,
      });
      setDraftName(null);
      setDraftImage(null);
      await refetch();
      setFeedback({
        type: "success",
        text: "Profile updated successfully.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to save profile changes. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-8 text-sm text-slate-400">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          Account Profile
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage your personal details. Account roles are controlled exclusively
          by administrators.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {error}
        </div>
      )}

      {/* Read-only identity and role overview */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-blue-500/30 bg-blue-500/10 text-lg font-bold text-blue-300">
              {profile?.image ? (
                <img
                  src={profile.image}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                (profile?.name?.charAt(0).toUpperCase() ?? "U")
              )}
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {profile?.name ?? "—"}
              </h3>
              <p className="text-sm text-slate-400">{profile?.email ?? "—"}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-300"
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Editable profile details (name & avatar URL only) */}
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6">
        <h3 className="text-base font-semibold text-white">Personal Details</h3>
        <p className="mt-1 text-xs text-slate-400">
          You can update your display name and profile image URL. Email and role
          assignments cannot be changed here.
        </p>

        {feedback && (
          <div
            role="status"
            className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => setDraftName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={profile?.email ?? ""}
              readOnly
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="profile-image"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Profile Image URL (Optional)
            </label>
            <input
              id="profile-image"
              type="url"
              value={image}
              onChange={(event) => setDraftImage(event.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";

interface DonationCat {
  id: string;
  title: string;
  description: string;
  goalAmount: string;
  donationUrl: string;
  isActive: boolean;
}

export default function AdminDonationsPage() {
  const [items, setItems] = useState<DonationCat[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [donationUrl, setDonationUrl] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/donations?all=1");
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, donationUrl, goalAmount }),
    });
    if (res.ok) {
      setTitle("");
      setDescription("");
      setDonationUrl("");
      setGoalAmount("");
      setNotice("Donation category added!");
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this donation category?")) return;
    await fetch(`/api/donations?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-emerald-950">Donations</h1>
        <p className="text-sm text-emerald-900/70 mt-1">
          Configure donation funds and external payment links (Zelle, Stripe, LaunchGood, etc.).
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <form
        onSubmit={addCategory}
        className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm grid gap-3 sm:grid-cols-2"
      >
        <input
          type="text"
          required
          placeholder="Category Title (e.g. Zakat, Masjid Expansion) *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Donation URL (e.g. https://...)"
          value={donationUrl}
          onChange={(e) => setDonationUrl(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Goal Amount (Optional)"
          value={goalAmount}
          onChange={(e) => setGoalAmount(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
        <textarea
          rows={2}
          required
          placeholder="Description *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-2 rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
      </form>

      <div className="grid gap-4">
        {items.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex items-start justify-between gap-4"
          >
            <div>
              <h3 className="font-serif text-lg font-bold text-emerald-950">{cat.title}</h3>
              <p className="text-sm text-emerald-900/75 mt-1">{cat.description}</p>
              {cat.donationUrl && (
                <p className="text-xs text-emerald-700 mt-1">{cat.donationUrl}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => remove(cat.id)}
              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}


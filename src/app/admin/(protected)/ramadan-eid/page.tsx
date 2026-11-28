"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Archive, Trash2, CheckCircle2 } from "lucide-react";

interface EidSession {
  sessionName: string;
  khutbahTime: string;
  time: string;
  venue: string;
  address: string;
}

interface RamadanEidItem {
  id: string;
  type: string;
  title: string;
  hijriYear: string;
  startDate: string | null;
  confirmationStatus: string;
  firstTaraweehDate: string | null;
  firstTaraweehTime: string;
  dailyTaraweehInfo: string;
  iftarInfo: string;
  specialProgrammes: string;
  prayerSessionsJson: string;
  parkingInfo: string;
  specialInstructions: string;
  partyDate: string | null;
  partyStartTime: string;
  partyEndTime: string;
  partyVenue: string;
  partyDescription: string;
  partyRegistrationUrl: string;
  familyInfo: string;
  isActive: boolean;
  isArchived: boolean;
  showCountdown: boolean;
}

export default function AdminRamadanEidPage() {
  const [items, setItems] = useState<RamadanEidItem[]>([]);
  const [selected, setSelected] = useState<RamadanEidItem | null>(null);
  const [sessions, setSessions] = useState<EidSession[]>([]);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/ramadan-eid");
    if (res.ok) {
      const data = await res.json();
      setItems(data);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openEditor(item: RamadanEidItem) {
    setSelected({ ...item });
    try {
      setSessions(JSON.parse(item.prayerSessionsJson || "[]"));
    } catch {
      setSessions([]);
    }
  }

  function createNew(type: string) {
    setSelected({
      id: "",
      type,
      title: `${type.replace(/_/g, " ")} Announcement`,
      hijriYear: "",
      startDate: null,
      confirmationStatus: "TENTATIVE",
      firstTaraweehDate: null,
      firstTaraweehTime: "",
      dailyTaraweehInfo: "",
      iftarInfo: "",
      specialProgrammes: "",
      prayerSessionsJson: "[]",
      parkingInfo: "",
      specialInstructions: "",
      partyDate: null,
      partyStartTime: "",
      partyEndTime: "",
      partyVenue: "",
      partyDescription: "",
      partyRegistrationUrl: "",
      familyInfo: "",
      isActive: true,
      isArchived: false,
      showCountdown: true,
    });
    setSessions([]);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;

    const payload = {
      ...selected,
      prayerSessions: sessions,
    };

    const res = selected.id
      ? await fetch(`/api/ramadan-eid/${selected.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/ramadan-eid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setNotice("Saved Ramadan & Eid update! Homepage updated.");
      setSelected(null);
      load();
    }
  }

  async function toggleArchive(item: RamadanEidItem) {
    await fetch(`/api/ramadan-eid/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !item.isArchived }),
    });
    load();
  }

  async function removeItem(id: string) {
    if (!confirm("Delete this Ramadan/Eid entry?")) return;
    await fetch(`/api/ramadan-eid/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">
            Ramadan &amp; Eid Management
          </h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            Control Ramadan start dates, Taraweeh, Eid prayer sessions &amp; venues, and Eid community party details.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => createNew("RAMADAN")}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Ramadan
          </button>
          <button
            type="button"
            onClick={() => createNew("EID_UL_FITR")}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Eid-ul-Fitr
          </button>
          <button
            type="button"
            onClick={() => createNew("EID_PARTY")}
            className="inline-flex items-center gap-1 rounded-xl bg-[#c59b38] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Eid Party
          </button>
          <button
            type="button"
            onClick={() => createNew("EID_UL_ADHA")}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-950 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Eid-ul-Adha
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{notice}</span>
        </div>
      )}

      {selected && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-emerald-900/10 pb-3">
            <h2 className="font-serif text-xl font-bold text-emerald-950">
              {selected.id ? "Edit" : "New"} {selected.type.replace(/_/g, " ")}
            </h2>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-sm text-emerald-800 hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Banner Title *
              </label>
              <input
                type="text"
                required
                value={selected.title}
                onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Confirmation Status
              </label>
              <select
                value={selected.confirmationStatus}
                onChange={(e) => setSelected({ ...selected, confirmationStatus: e.target.value })}
                className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
              >
                <option value="TENTATIVE">Tentative (Subject to Moon Sighting)</option>
                <option value="CONFIRMED">Confirmed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Hijri Year
              </label>
              <input
                type="text"
                value={selected.hijriYear}
                onChange={(e) => setSelected({ ...selected, hijriYear: e.target.value })}
                placeholder="1448 AH"
                className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                Start / Eid Date
              </label>
              <input
                type="date"
                value={selected.startDate ? selected.startDate.slice(0, 10) : ""}
                onChange={(e) => setSelected({ ...selected, startDate: e.target.value || null })}
                className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.showCountdown}
                  onChange={(e) => setSelected({ ...selected, showCountdown: e.target.checked })}
                />
                Show countdown badge
              </label>
            </div>
          </div>

          {selected.type === "RAMADAN" && (
            <div className="grid gap-4 sm:grid-cols-2 border-t border-emerald-900/10 pt-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  First Taraweeh Date
                </label>
                <input
                  type="date"
                  value={selected.firstTaraweehDate ? selected.firstTaraweehDate.slice(0, 10) : ""}
                  onChange={(e) =>
                    setSelected({ ...selected, firstTaraweehDate: e.target.value || null })
                  }
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  First Taraweeh Time
                </label>
                <input
                  type="text"
                  value={selected.firstTaraweehTime}
                  onChange={(e) => setSelected({ ...selected, firstTaraweehTime: e.target.value })}
                  placeholder="08:15 PM"
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Daily Taraweeh Information
                </label>
                <textarea
                  rows={2}
                  value={selected.dailyTaraweehInfo}
                  onChange={(e) => setSelected({ ...selected, dailyTaraweehInfo: e.target.value })}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Community Iftar &amp; Special Programmes
                </label>
                <textarea
                  rows={2}
                  value={selected.iftarInfo}
                  onChange={(e) => setSelected({ ...selected, iftarInfo: e.target.value })}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {(selected.type === "EID_UL_FITR" || selected.type === "EID_UL_ADHA") && (
            <div className="space-y-4 border-t border-emerald-900/10 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-emerald-950">Eid Prayer Sessions &amp; Venues</h3>
                <button
                  type="button"
                  onClick={() =>
                    setSessions([
                      ...sessions,
                      {
                        sessionName: `Session ${sessions.length + 1}`,
                        khutbahTime: "",
                        time: "08:00 AM",
                        venue: "",
                        address: "",
                      },
                    ])
                  }
                  className="rounded-lg bg-emerald-900/10 px-3 py-1.5 text-xs font-semibold text-emerald-900"
                >
                  + Add Prayer Session
                </button>
              </div>
              {sessions.map((s, idx) => (
                <div key={idx} className="grid gap-3 sm:grid-cols-5 rounded-xl bg-stone-50 p-3">
                  <input
                    placeholder="Session Name"
                    value={s.sessionName}
                    onChange={(e) =>
                      setSessions(
                        sessions.map((x, i) => (i === idx ? { ...x, sessionName: e.target.value } : x))
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Khutbah Time"
                    value={s.khutbahTime}
                    onChange={(e) =>
                      setSessions(
                        sessions.map((x, i) => (i === idx ? { ...x, khutbahTime: e.target.value } : x))
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Prayer Time"
                    value={s.time}
                    onChange={(e) =>
                      setSessions(
                        sessions.map((x, i) => (i === idx ? { ...x, time: e.target.value } : x))
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="Venue"
                    value={s.venue}
                    onChange={(e) =>
                      setSessions(
                        sessions.map((x, i) => (i === idx ? { ...x, venue: e.target.value } : x))
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setSessions(sessions.filter((_, i) => i !== idx))}
                    className="text-xs text-red-600 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="grid gap-4 sm:grid-cols-2">
                <textarea
                  rows={2}
                  placeholder="Parking Information"
                  value={selected.parkingInfo}
                  onChange={(e) => setSelected({ ...selected, parkingInfo: e.target.value })}
                  className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Special Instructions (Zakat-ul-Fitr, prayer mats, etc.)"
                  value={selected.specialInstructions}
                  onChange={(e) => setSelected({ ...selected, specialInstructions: e.target.value })}
                  className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {selected.type === "EID_PARTY" && (
            <div className="grid gap-4 sm:grid-cols-3 border-t border-emerald-900/10 pt-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Party Date
                </label>
                <input
                  type="date"
                  value={selected.partyDate ? selected.partyDate.slice(0, 10) : ""}
                  onChange={(e) => setSelected({ ...selected, partyDate: e.target.value || null })}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Start Time
                </label>
                <input
                  type="text"
                  value={selected.partyStartTime}
                  onChange={(e) => setSelected({ ...selected, partyStartTime: e.target.value })}
                  placeholder="01:00 PM"
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  End Time
                </label>
                <input
                  type="text"
                  value={selected.partyEndTime}
                  onChange={(e) => setSelected({ ...selected, partyEndTime: e.target.value })}
                  placeholder="05:00 PM"
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Party Venue
                </label>
                <input
                  type="text"
                  value={selected.partyVenue}
                  onChange={(e) => setSelected({ ...selected, partyVenue: e.target.value })}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Registration Link
                </label>
                <input
                  type="text"
                  value={selected.partyRegistrationUrl}
                  onChange={(e) =>
                    setSelected({ ...selected, partyRegistrationUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold uppercase text-emerald-900/70 mb-1">
                  Description &amp; Family Info
                </label>
                <textarea
                  rows={2}
                  value={selected.partyDescription}
                  onChange={(e) => setSelected({ ...selected, partyDescription: e.target.value })}
                  className="w-full rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Save className="h-4 w-4" /> Save &amp; Publish
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="grid gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                  {item.type.replace(/_/g, " ")}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                  {item.confirmationStatus}
                </span>
                {item.isArchived && (
                  <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                    Archived
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-emerald-950">{item.title}</h3>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => openEditor(item)}
                className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => toggleArchive(item)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
              >
                <Archive className="h-3.5 w-3.5" /> {item.isArchived ? "Restore" : "Archive"}
              </button>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700"
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


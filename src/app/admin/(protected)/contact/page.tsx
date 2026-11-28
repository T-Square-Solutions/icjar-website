"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Trash2, Check } from "lucide-react";
import { formatShortDate } from "@/lib/constants";

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminContactPage() {
  const [messages, setMessages] = useState<Message[]>([]);

  async function load() {
    const res = await fetch("/api/contact");
    if (res.ok) setMessages(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleRead(m: Message) {
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, isRead: !m.isRead }),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/contact?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-emerald-950">Contact &amp; Inbox</h1>
          <p className="text-sm text-emerald-900/70 mt-1">
            View community inquiries submitted through the website contact form.
          </p>
        </div>
        <Link
          href="/admin/settings"
          className="rounded-xl border border-emerald-900/15 bg-white px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
        >
          Edit Masjid Address &amp; Phone
        </Link>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-emerald-900/60">
          <Mail className="mx-auto h-8 w-8 mb-2 opacity-40" />
          No contact messages yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                m.isRead ? "border-emerald-900/10 bg-white" : "border-emerald-400 bg-emerald-50/50"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-emerald-950">{m.subject}</h3>
                    {!m.isRead && (
                      <span className="rounded-full bg-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-900/70 mt-0.5">
                    From: {m.name} ({m.email}) {m.phone ? `• ${m.phone}` : ""} •{" "}
                    {formatShortDate(m.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1 text-xs font-semibold"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {m.isRead ? "Mark Unread" : "Mark Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-emerald-950/85 whitespace-pre-line">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


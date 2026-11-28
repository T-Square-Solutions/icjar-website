"use client";

import { useEffect, useState } from "react";
import { UserPlus, Shield, CheckCircle2 } from "lucide-react";
import { formatShortDate } from "@/lib/constants";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface AuditItem {
  id: string;
  userEmail: string;
  action: string;
  entityType: string;
  details: string | null;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EDITOR");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [uRes, aRes] = await Promise.all([fetch("/api/users"), fetch("/api/audit")]);
    if (uRes.ok) setUsers(await uRes.json());
    if (aRes.ok) setLogs(await aRes.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to create user");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setNotice(`Created ${data.role} account for ${data.email}`);
    load();
  }

  async function toggleActive(u: UserItem) {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-emerald-950">
          User Management &amp; Audit Logs
        </h1>
        <p className="text-sm text-emerald-900/70 mt-1">
          Manage Super Administrators, Administrators, and Editors, and review security audit logs.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <form
        onSubmit={createUser}
        className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm grid gap-3 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          placeholder="Full Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Email *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 chars) *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl border border-emerald-900/15 px-3 py-2 text-sm bg-white"
        >
          <option value="EDITOR">Editor</option>
          <option value="ADMIN">Administrator</option>
          <option value="SUPER_ADMIN">Super Administrator</option>
        </select>
        <button
          type="submit"
          className="sm:col-span-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <UserPlus className="h-4 w-4" /> Add Committee Member
        </button>
      </form>

      <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-3">
        <h2 className="font-serif text-xl font-bold text-emerald-950">Admin Accounts</h2>
        <div className="divide-y divide-emerald-900/10 text-sm">
          {users.map((u) => (
            <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-emerald-700" />
                <div>
                  <p className="font-semibold text-emerald-950">{u.name}</p>
                  <p className="text-xs text-emerald-900/65">
                    {u.email} • {u.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleActive(u)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  u.isActive
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {u.isActive ? "Active" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-3">
        <h2 className="font-serif text-xl font-bold text-emerald-950">Security Audit Log</h2>
        <div className="divide-y divide-emerald-900/10 text-xs">
          {logs.map((l) => (
            <div key={l.id} className="py-2.5 flex justify-between gap-4">
              <span>
                <strong>{l.action}</strong> ({l.entityType}) — {l.details || ""} by{" "}
                <em>{l.userEmail}</em>
              </span>
              <span className="text-emerald-900/60 shrink-0">{formatShortDate(l.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


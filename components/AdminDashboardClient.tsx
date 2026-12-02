'use client';

import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileCheck2,
  Inbox,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { REQUEST_CATEGORIES, REQUEST_STATUSES } from '@/lib/data';

interface AdminReply {
  id: string;
  senderType: string;
  senderName: string;
  message: string;
  isDraft: boolean;
  createdAt: string;
}

interface AdminRequest {
  id: string;
  ticketId: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  priority: string;
  status: string;
  agentDraft: string | null;
  agentConfidence: number | null;
  createdAt: string;
  replies: AdminReply[];
}

interface AgentLogRow {
  id: string;
  action: string;
  details: string;
  confidence: number | null;
  createdAt: string;
  request: { ticketId: string; subject: string } | null;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  approved: boolean;
  suggestedByAgent: boolean;
  sourceKeywords: string | null;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  parentEmail: string | null;
  createdAt: string;
  _count: { requests: number; enrollments: number };
  requests: Array<{
    id: string;
    ticketId: string;
    subject: string;
    status: string;
    createdAt: string;
  }>;
}

interface AdminOverviewData {
  metrics: {
    totalRequests: number;
    newToday: number;
    avgResponseMinutes: number;
    unanswered: number;
  };
  analytics: {
    categoryBreakdown: Array<{ category: string; count: number }>;
    trendingKeywords: Array<{ keyword: string; count: number }>;
    topQuestionsThisWeek: Array<{
      id: string;
      ticketId: string;
      subject: string;
      category: string;
      priority: string;
      status: string;
    }>;
  };
  autoReplyEnabled: boolean;
  requests: AdminRequest[];
  agentLogs: AgentLogRow[];
  faqs: FaqRow[];
  users: AdminUserRow[];
}

const STATUS_BADGE: Record<string, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Progress': 'bg-sky-50 text-sky-800 border-sky-200',
  Replied: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PRIORITY_BADGE: Record<string, string> = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function AdminDashboardClient() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'inbox' | 'analytics' | 'agent' | 'users'>('inbox');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority'>('newest');

  // Active request detail
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editingReplyText, setEditingReplyText] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [runningAgent, setRunningAgent] = useState(false);

  // User expansion
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.ok) {
        const json: AdminOverviewData = await res.json();
        setData(json);
        setSelectedId((prev) => prev ?? json.requests[0]?.id ?? null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRequests = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const priorityRank: Record<string, number> = { High: 3, Medium: 2, Low: 1 };

    return data.requests
      .filter((r) => {
        if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (dateFilter === 'today' && new Date(r.createdAt) < startToday) return false;
        if (dateFilter === 'week' && new Date(r.createdAt) < startWeek) return false;
        if (!q) return true;
        return (
          r.ticketId.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q) ||
          r.message.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === 'priority') {
          return (priorityRank[b.priority] ?? 0) - (priorityRank[a.priority] ?? 0);
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [data, searchQuery, categoryFilter, statusFilter, dateFilter, sortBy]);

  const selectedRequest =
    data?.requests.find((r) => r.id === selectedId) ?? filteredRequests[0] ?? null;

  async function handleToggleAutoReply() {
    if (!data) return;
    const nextVal = !data.autoReplyEnabled;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoReplyEnabled: nextVal }),
    });
    if (res.ok) {
      setData({ ...data, autoReplyEnabled: nextVal });
      setActionMsg(
        nextVal
          ? 'Auto-Reply is now ON: Muse Agent will reply and mark tickets Replied.'
          : 'Auto-Reply is now OFF: Muse Agent will save Draft replies for your approval.'
      );
    }
  }

  async function handleRunAgentNow() {
    setRunningAgent(true);
    setActionMsg(null);
    try {
      const res = await fetch('/api/admin/agent/run', { method: 'POST' });
      const result = await res.json();
      if (res.ok) {
        setActionMsg(
          `Agent scan complete: checked ${result.scanned} new request(s), processed ${result.processedCount}, suggested ${result.faqSuggested} FAQ(s).`
        );
        await loadData();
      }
    } finally {
      setRunningAgent(false);
    }
  }

  async function handleStatusChange(requestId: string, status: string) {
    const res = await fetch(`/api/admin/requests/${requestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_status', status }),
    });
    if (res.ok) {
      setActionMsg(`Updated status to ${status}.`);
      await loadData();
    }
  }

  async function handleSendAdminReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRequest || !adminReplyText.trim()) return;
    const res = await fetch(`/api/admin/requests/${selectedRequest.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send_admin_reply',
        message: adminReplyText.trim(),
        status: 'Replied',
      }),
    });
    if (res.ok) {
      setAdminReplyText('');
      setActionMsg(`Sent Admin reply on ${selectedRequest.ticketId}.`);
      await loadData();
    }
  }

  async function handleSaveEditedReply(requestId: string, replyId: string, isDraft: boolean) {
    if (!editingReplyText.trim()) return;
    const res = await fetch(`/api/admin/requests/${requestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: isDraft ? 'approve_draft' : 'edit_reply',
        replyId,
        message: editingReplyText.trim(),
      }),
    });
    if (res.ok) {
      setEditingReplyId(null);
      setEditingReplyText('');
      setActionMsg(isDraft ? 'Approved & published agent draft reply.' : 'Updated reply text.');
      await loadData();
    }
  }

  async function handleFaqApproval(faqId: string, approved: boolean) {
    const res = await fetch(`/api/admin/faqs/${faqId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approved }),
    });
    if (res.ok) {
      setActionMsg(approved ? 'FAQ published to Home page!' : 'FAQ moved to pending.');
      await loadData();
    }
  }

  async function handleFaqDelete(faqId: string) {
    const res = await fetch(`/api/admin/faqs/${faqId}`, { method: 'DELETE' });
    if (res.ok) {
      setActionMsg('FAQ removed.');
      await loadData();
    }
  }

  if (loading && !data) {
    return (
      <div className="container-page py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-teal-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Loading Admin Control Center...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container-page py-20 text-center text-sm text-rose-600">
        Unable to load admin overview.
      </div>
    );
  }

  const maxCategoryCount = Math.max(1, ...data.analytics.categoryBreakdown.map((c) => c.count));

  return (
    <div className="container-page py-8 space-y-7">
      {/* Top Bar */}
      <div className="rounded-3xl bg-navy-950 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-0.5 text-xs font-semibold text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin & Muse AI Agent Control Center
            </span>
            <h1 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
              GenAI Sprout Admin Dashboard
            </h1>
            <p className="text-sm text-slate-300">
              Learner inbox, analytics, and agent operations: monitor questions, manage AI replies,
              approve FAQs, and export reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Auto-Reply Switch */}
            <button
              type="button"
              onClick={handleToggleAutoReply}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                data.autoReplyEnabled
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
              }`}
            >
              <Bot className="h-4 w-4" />
              Auto-Reply: {data.autoReplyEnabled ? 'ON' : 'OFF (Draft Mode)'}
            </button>

            <button
              type="button"
              onClick={handleRunAgentNow}
              disabled={runningAgent}
              className="btn-primary py-2.5 text-xs"
            >
              {runningAgent ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Run Agent Watcher Now
            </button>

            <a
              href="/api/admin/export"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Download className="h-4 w-4 text-teal-300" />
              Export CSV
            </a>
          </div>
        </div>
      </div>

      {actionMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-700" />
            {actionMsg}
          </span>
          <button
            type="button"
            onClick={() => setActionMsg(null)}
            className="text-xs font-bold text-teal-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Requests',
            value: data.metrics.totalRequests,
            sub: 'All learner & guest tickets',
            icon: Inbox,
            tone: 'text-navy-900',
          },
          {
            label: 'New Today',
            value: data.metrics.newToday,
            sub: 'Submitted since midnight',
            icon: Sparkles,
            tone: 'text-teal-700',
          },
          {
            label: 'Avg Response Time',
            value: `${data.metrics.avgResponseMinutes} min`,
            sub: '2-min AI watcher + Admin',
            icon: Clock,
            tone: 'text-emerald-700',
          },
          {
            label: 'Unanswered',
            value: data.metrics.unanswered,
            sub: 'Needs reply or draft approval',
            icon: Bot,
            tone: data.metrics.unanswered > 0 ? 'text-amber-600' : 'text-emerald-700',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {kpi.label}
              </p>
              <kpi.icon className="h-4 w-4 text-teal-600" />
            </div>
            <p className={`mt-2 font-heading text-3xl font-extrabold ${kpi.tone}`}>{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'inbox', label: `Requests Inbox (${data.requests.length})`, icon: Inbox },
            { id: 'analytics', label: 'Analytics & Trends', icon: BarChart3 },
            {
              id: 'agent',
              label: `Agent Logs & FAQs (${data.faqs.filter((f) => !f.approved).length} pending)`,
              icon: Bot,
            },
            { id: 'users', label: `Users (${data.users.length})`, icon: Users },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === item.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* TAB 1: REQUESTS INBOX */}
      {tab === 'inbox' && (
        <div className="space-y-6">
          {/* Search & Filters */}
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search REQ-1001, name, email, keyword..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 md:col-span-2"
            >
              <option value="All">All Categories</option>
              {REQUEST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 md:col-span-2"
            >
              <option value="All">All Statuses</option>
              {REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 md:col-span-2"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
            </select>

            <select
              aria-label="Sort requests"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 md:col-span-2"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="priority">Sort: High Priority</option>
            </select>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card lg:col-span-7">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Ticket</th>
                      <th className="px-4 py-3">Learner</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.map((req) => {
                      const active = selectedRequest?.id === req.id;
                      return (
                        <tr
                          key={req.id}
                          onClick={() => setSelectedId(req.id)}
                          className={`cursor-pointer transition ${
                            active ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <span className="font-mono font-bold text-navy-900">{req.ticketId}</span>
                            <p className="mt-0.5 line-clamp-1 font-medium text-slate-700">
                              {req.subject}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-navy-900">{req.name}</p>
                            <p className="text-[11px] text-slate-500">{req.email}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">{req.category}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                                PRIORITY_BADGE[req.priority] ?? 'bg-slate-100'
                              }`}
                            >
                              {req.priority}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                                STATUS_BADGE[req.status] ?? 'bg-slate-100'
                              }`}
                            >
                              {req.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredRequests.length === 0 && (
                <div className="p-8 text-center text-sm text-slate-500">
                  No requests match your current search/filter.
                </div>
              )}
            </div>

            {/* Detail Panel */}
            <div className="card-surface p-6 lg:col-span-5 space-y-5">
              {selectedRequest ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-navy-900 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-300">
                          {selectedRequest.ticketId}
                        </span>
                        {selectedRequest.agentConfidence && (
                          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                            AI Confidence {Math.round(selectedRequest.agentConfidence * 100)}%
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 font-heading text-lg font-bold text-navy-900">
                        {selectedRequest.subject}
                      </h2>
                      <p className="text-xs text-slate-500">
                        From {selectedRequest.name} ({selectedRequest.email}) •{' '}
                        {new Date(selectedRequest.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <select
                      aria-label="Change ticket status"
                      value={selectedRequest.status}
                      onChange={(e) => handleStatusChange(selectedRequest.id, e.target.value)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-navy-900"
                    >
                      {REQUEST_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 whitespace-pre-line">
                    {selectedRequest.message}
                  </div>

                  {/* Replies Thread */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Conversation & Agent Drafts ({selectedRequest.replies.length})
                    </h3>

                    {selectedRequest.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`rounded-xl border p-3.5 text-xs ${
                          rep.isDraft
                            ? 'border-amber-300 bg-amber-50/70'
                            : rep.senderType === 'AGENT'
                            ? 'border-teal-200 bg-teal-50/50'
                            : 'border-navy-200 bg-navy-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-navy-900">
                            {rep.senderName}{' '}
                            {rep.isDraft && (
                              <span className="ml-1 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                                DRAFT
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReplyId(rep.id);
                              setEditingReplyText(rep.message);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                          >
                            <Edit3 className="h-3 w-3" />
                            {rep.isDraft ? 'Edit & Approve' : 'Edit / Override'}
                          </button>
                        </div>

                        {editingReplyId === rep.id ? (
                          <div className="mt-2 space-y-2">
                            <textarea
                              rows={5}
                              value={editingReplyText}
                              onChange={(e) => setEditingReplyText(e.target.value)}
                              className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 outline-none focus:border-teal-500"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSaveEditedReply(selectedRequest.id, rep.id, rep.isDraft)
                                }
                                className="btn-primary py-1.5 px-3 text-xs"
                              >
                                {rep.isDraft ? 'Approve & Send' : 'Save Override'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingReplyId(null)}
                                className="btn-secondary py-1.5 px-3 text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-2 whitespace-pre-line text-slate-800 leading-relaxed">
                            {rep.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Direct Admin Reply */}
                  <form
                    onSubmit={handleSendAdminReply}
                    className="space-y-2.5 border-t border-slate-100 pt-4"
                  >
                    <label className="block text-xs font-bold text-navy-900">
                      Send Admin Reply / Override
                    </label>
                    <textarea
                      rows={3}
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Write a reply as Team GenAI Sprout..."
                      className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-teal-500"
                    />
                    <button
                      type="submit"
                      disabled={!adminReplyText.trim()}
                      className="btn-navy py-2 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Admin Reply
                    </button>
                  </form>
                </>
              ) : (
                <p className="text-sm text-slate-500">Select a request to inspect details.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Categories Chart */}
          <div className="card-surface p-6 lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-navy-900">
                Most Asked Categories
              </h2>
              <BarChart3 className="h-5 w-5 text-teal-600" />
            </div>
            <div className="space-y-4">
              {data.analytics.categoryBreakdown.map((item) => {
                const pct = Math.round((item.count / maxCategoryCount) * 100);
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-navy-900">{item.category}</span>
                      <span className="text-teal-700">{item.count} requests</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-navy-800 to-teal-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trending Keywords */}
          <div className="card-surface p-6 lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-navy-900">
                Trending Questions & Keywords
              </h2>
              <TrendingUp className="h-5 w-5 text-teal-600" />
            </div>
            <div className="flex flex-wrap gap-2.5">
              {data.analytics.trendingKeywords.map((kw) => (
                <span
                  key={kw.keyword}
                  className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-navy-900"
                >
                  #{kw.keyword}
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                    {kw.count}
                  </span>
                </span>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Top Questions This Week
              </h3>
              <ul className="space-y-2.5">
                {data.analytics.topQuestionsThisWeek.map((q) => (
                  <li
                    key={q.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-teal-700">{q.ticketId}</span>{' '}
                      <span className="font-semibold text-navy-900">{q.subject}</span>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200">
                      {q.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AGENT LOGS & FAQ AUTO-SUGGESTIONS */}
      {tab === 'agent' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* FAQ Auto-Suggestions */}
          <div className="card-surface p-6 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold text-navy-900">
                  FAQ Auto-Suggestions & Published FAQs
                </h2>
                <p className="text-xs text-slate-500">
                  Muse Agent proposes FAQs from repeated learner questions. Approve to publish on
                  Home page.
                </p>
              </div>
              <FileCheck2 className="h-5 w-5 text-teal-600" />
            </div>

            <div className="space-y-3">
              {data.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    faq.approved
                      ? 'border-slate-200 bg-white'
                      : 'border-amber-300 bg-amber-50/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
                      {faq.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {faq.suggestedByAgent && (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                          Agent Suggested
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          faq.approved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {faq.approved ? 'Published' : 'Pending Approval'}
                      </span>
                    </div>
                  </div>
                  <p className="font-heading text-sm font-bold text-navy-900">{faq.question}</p>
                  <p className="text-xs leading-relaxed text-slate-600">{faq.answer}</p>

                  <div className="flex items-center gap-2 pt-1">
                    {!faq.approved ? (
                      <button
                        type="button"
                        onClick={() => handleFaqApproval(faq.id, true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve & Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleFaqApproval(faq.id, false)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleFaqDelete(faq.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Agent Activity Log */}
          <div className="card-surface p-6 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold text-navy-900">
                  Muse Agent Activity Log
                </h2>
                <p className="text-xs text-slate-500">
                  Every 2-minute scan, auto-reply, draft, and admin override is audited here.
                </p>
              </div>
              <Bot className="h-5 w-5 text-teal-600" />
            </div>

            <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {data.agentLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-navy-900 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                      {log.action}
                    </span>
                    <span className="text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-800">{log.details}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    {log.request?.ticketId && <span>Ticket: {log.request.ticketId}</span>}
                    {log.confidence !== null && (
                      <span>Confidence: {Math.round(log.confidence * 100)}%</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USER MANAGEMENT */}
      {tab === 'users' && (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Verified</th>
                  <th className="px-5 py-3.5">Parent Email</th>
                  <th className="px-5 py-3.5">Courses</th>
                  <th className="px-5 py-3.5">Requests</th>
                  <th className="px-5 py-3.5">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => (
                  <Fragment key={u.id}>
                    <tr className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-navy-900">{u.name}</p>
                        <p className="text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            u.role === 'ADMIN'
                              ? 'bg-navy-900 text-teal-300'
                              : 'bg-teal-50 text-teal-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {u.emailVerified ? (
                          <span className="text-emerald-700 font-semibold">Yes</span>
                        ) : (
                          <span className="text-amber-600 font-semibold">Pending</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{u.parentEmail || '—'}</td>
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {u._count.enrollments}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {u._count.requests}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedUserId((prev) => (prev === u.id ? null : u.id))
                          }
                          className="font-semibold text-teal-700 hover:underline"
                        >
                          {selectedUserId === u.id ? 'Hide' : 'View Requests'}
                        </button>
                      </td>
                    </tr>
                    {selectedUserId === u.id && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={7} className="px-5 py-4">
                          {u.requests.length === 0 ? (
                            <p className="text-slate-500">No requests submitted by {u.name}.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {u.requests.map((r) => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedId(r.id);
                                    setTab('inbox');
                                  }}
                                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left hover:border-teal-400"
                                >
                                  <span className="font-mono font-bold text-teal-700">
                                    {r.ticketId}
                                  </span>{' '}
                                  — <span className="font-semibold text-navy-900">{r.subject}</span>{' '}
                                  <span className="text-slate-500">({r.status})</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  MessageSquare,
  PlusCircle,
  Send,
  Settings,
  ShieldCheck,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { RequestForm } from '@/components/RequestForm';

export interface DashboardEnrollment {
  id: string;
  progress: number;
  enrolledAt: string;
  course: {
    id: string;
    slug: string;
    title: string;
    category: string;
    level: string;
    duration: string;
    image: string;
    linkedApp: string | null;
  };
}

export interface DashboardReply {
  id: string;
  senderType: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface DashboardRequest {
  id: string;
  ticketId: string;
  category: string;
  subject: string;
  message: string;
  priority: string;
  status: string;
  createdAt: string;
  replies: DashboardReply[];
}

export interface DashboardProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  parentEmail: string | null;
  bio: string | null;
  timezone: string | null;
  newsletterOptedIn: boolean;
}

const STATUS_STYLE: Record<string, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Progress': 'bg-sky-50 text-sky-800 border-sky-200',
  Replied: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function UserDashboardClient({
  initialProfile,
  initialEnrollments,
  initialRequests,
}: {
  initialProfile: DashboardProfile;
  initialEnrollments: DashboardEnrollment[];
  initialRequests: DashboardRequest[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'courses' | 'requests' | 'notifications' | 'settings'>('courses');
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [requests, setRequests] = useState(initialRequests);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    initialRequests[0]?.id ?? null
  );
  const [showNewRequestForm, setShowNewRequestForm] = useState(false);
  const [followUpText, setFollowUpText] = useState('');
  const [sendingFollowUp, setSendingFollowUp] = useState(false);

  // Profile form state
  const [profile, setProfile] = useState(initialProfile);
  const [nameInput, setNameInput] = useState(initialProfile.name);
  const [parentEmailInput, setParentEmailInput] = useState(initialProfile.parentEmail ?? '');
  const [bioInput, setBioInput] = useState(initialProfile.bio ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [verifyUrl, setVerifyUrl] = useState<string | null>(null);
  const [newsletterOptedIn, setNewsletterOptedIn] = useState(initialProfile.newsletterOptedIn);
  const [timezoneInput, setTimezoneInput] = useState(
    initialProfile.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [savingNewsletter, setSavingNewsletter] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  const selectedRequest = requests.find((r) => r.id === selectedRequestId) ?? requests[0] ?? null;

  async function refreshRequests() {
    const res = await fetch('/api/requests');
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests);
      if (data.requests[0] && !selectedRequestId) {
        setSelectedRequestId(data.requests[0].id);
      }
    }
  }

  async function updateCourseProgress(enrollmentId: string, newProgress: number) {
    setEnrollments((prev) =>
      prev.map((e) => (e.id === enrollmentId ? { ...e, progress: newProgress } : e))
    );
    await fetch('/api/enrollments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrollmentId, progress: newProgress }),
    });
  }

  async function handleFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRequest || !followUpText.trim()) return;
    setSendingFollowUp(true);
    try {
      const res = await fetch(`/api/requests/${selectedRequest.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: followUpText.trim() }),
      });
      if (res.ok) {
        setFollowUpText('');
        await refreshRequests();
      }
    } finally {
      setSendingFollowUp(false);
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput,
          parentEmail: parentEmailInput,
          bio: bioInput,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.user);
        setProfileMsg('From GenAI Sprout Learning Academy: your profile was saved successfully.');
        router.refresh();
      } else {
        setProfileMsg(data.error || 'Could not update profile.');
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleNewsletterSave() {
    setSavingNewsletter(true);
    setNewsletterMsg(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'newsletter_preferences',
          newsletterOptedIn,
          timezone: timezoneInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setProfile(data.user);
        setNewsletterOptedIn(data.user.newsletterOptedIn);
        setTimezoneInput(data.user.timezone ?? timezoneInput);
        setNewsletterMsg(
          data.user.newsletterOptedIn
            ? 'You are subscribed to GenAI Sprout Daily at 10:00 a.m. your time.'
            : 'You are unsubscribed from GenAI Sprout Daily.'
        );
      } else {
        setNewsletterMsg(data.error || 'Could not update newsletter preferences.');
      }
    } catch {
      setNewsletterMsg('Network error. Please try again.');
    } finally {
      setSavingNewsletter(false);
    }
  }

  async function handleResendVerification() {
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'resend_verification' }),
    });
    const data = await res.json();
    if (res.ok && data.verificationUrl) {
      setVerifyUrl(data.verificationUrl);
    }
  }

  const notifications = [
    ...(!profile.emailVerified
      ? [
          {
            id: 'verify-reminder',
            title: 'Verify your email address',
            detail: 'Click in Profile Settings to generate and open your verification link.',
            time: 'Action needed',
            type: 'alert',
          },
        ]
      : []),
    ...requests.flatMap((req) =>
      req.replies
        .filter((rep) => rep.senderType !== 'USER')
        .map((rep) => ({
          id: rep.id,
          title: `${rep.senderType === 'AGENT' ? 'Muse AI Agent' : 'Admin'} replied on ${req.ticketId}`,
          detail: `${req.subject}: "${rep.message.slice(0, 90)}..."`,
          time: new Date(rep.createdAt).toLocaleString(),
          type: 'reply',
        }))
    ),
  ];

  return (
    <div className="container-page py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-500/20 px-3 py-0.5 text-xs font-semibold text-teal-300">
                {profile.role} PORTAL
              </span>
              {profile.emailVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  Email Unverified
                </span>
              )}
            </div>
            <h1 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Welcome back to GenAI Sprout, {profile.name}
            </h1>
            <p className="text-sm text-slate-300">
              {profile.email}
              {profile.parentEmail ? ` • Parent Digest: ${profile.parentEmail}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setTab('requests');
                setShowNewRequestForm(true);
              }}
              className="btn-primary"
            >
              <PlusCircle className="h-4 w-4" />
              Ask a Question
            </button>
            {profile.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                <ShieldCheck className="h-4 w-4 text-teal-300" />
                Open Admin Control Center
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'courses', label: `My Courses (${enrollments.length})`, icon: BookOpen },
          { id: 'requests', label: `My Requests (${requests.length})`, icon: MessageSquare },
          { id: 'notifications', label: `Notifications (${notifications.length})`, icon: Bell },
          { id: 'settings', label: 'Profile Settings', icon: Settings },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MY COURSES */}
      {tab === 'courses' && (
        <div className="space-y-6">
          {enrollments.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-4">
              <BookOpen className="mx-auto h-10 w-10 text-teal-600" />
              <h2 className="font-heading text-xl font-bold text-navy-900">
                No enrolled courses yet
              </h2>
              <p className="mx-auto max-w-md text-sm text-slate-600">
                Browse our 8 academy courses across Tamil Heritage, AI Video, Databases, Home Lab,
                and Fitness to start tracking progress.
              </p>
              <Link href="/courses" className="btn-primary">
                Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {enrollments.map((enr) => (
                <div key={enr.id} className="card-surface overflow-hidden flex flex-col">
                  <div className="flex flex-col sm:flex-row">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={enr.course.image}
                      alt={enr.course.title}
                      className="h-40 w-full object-cover sm:h-auto sm:w-40"
                    />
                    <div className="flex-1 p-5 space-y-3">
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                        {enr.course.category}
                      </span>
                      <h3 className="font-heading text-lg font-bold text-navy-900">
                        <Link href={`/courses/${enr.course.slug}`} className="hover:text-teal-700">
                          {enr.course.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {enr.course.level} • {enr.course.duration}
                      </p>

                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-600">Completion Progress</span>
                          <span className="text-teal-700">{enr.progress}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-teal-600 transition-all"
                            style={{ width: `${enr.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateCourseProgress(enr.id, Math.min(100, enr.progress + 15))
                          }
                          className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                        >
                          + Mark Lesson Complete
                        </button>
                        <Link
                          href={`/courses/${enr.course.slug}`}
                          className="text-xs font-semibold text-navy-900 hover:underline"
                        >
                          Open Course →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY REQUESTS */}
      {tab === 'requests' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold text-navy-900">
                My Support Requests & Q&A Threads
              </h2>
              <p className="text-sm text-slate-600">
                View real-time ticket status and replies from Muse AI Agent and Team GenAI Sprout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewRequestForm((prev) => !prev)}
              className="btn-primary"
            >
              <PlusCircle className="h-4 w-4" />
              {showNewRequestForm ? 'Hide Request Form' : 'New Request'}
            </button>
          </div>

          {showNewRequestForm && (
            <div className="card-surface p-6">
              <h3 className="mb-4 font-heading text-lg font-bold text-navy-900">
                Submit a New Question
              </h3>
              <RequestForm
                compact
                defaultName={profile.name}
                defaultEmail={profile.email}
                onSuccess={async (newReq) => {
                  await refreshRequests();
                  setSelectedRequestId(newReq.id);
                  setShowNewRequestForm(false);
                }}
              />
            </div>
          )}

          {requests.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-3">
              <Ticket className="mx-auto h-10 w-10 text-teal-600" />
              <p className="font-heading text-lg font-bold text-navy-900">No requests yet</p>
              <p className="text-sm text-slate-600">
                Ask any course, technical, or admission question and track replies here.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* List */}
              <div className="space-y-3 lg:col-span-5">
                {requests.map((req) => {
                  const active = selectedRequest?.id === req.id;
                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setSelectedRequestId(req.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-teal-500 bg-teal-50/40 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-navy-900">
                          {req.ticketId}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_STYLE[req.status] ?? 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <p className="mt-2 font-heading text-sm font-bold text-navy-900 line-clamp-1">
                        {req.subject}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {req.category} • {req.replies.length} repl{req.replies.length === 1 ? 'y' : 'ies'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Detail Thread */}
              {selectedRequest && (
                <div className="card-surface p-6 lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-navy-900 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-300">
                          {selectedRequest.ticketId}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {selectedRequest.category} • Priority: {selectedRequest.priority}
                        </span>
                      </div>
                      <h3 className="mt-2 font-heading text-xl font-bold text-navy-900">
                        {selectedRequest.subject}
                      </h3>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${
                        STATUS_STYLE[selectedRequest.status] ?? 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {selectedRequest.status}
                    </span>
                  </div>

                  {/* Original Message */}
                  <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-navy-900">Your Question</span>
                      <span>{new Date(selectedRequest.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                      {selectedRequest.message}
                    </p>
                  </div>

                  {/* Replies */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Reply Thread ({selectedRequest.replies.length})
                    </h4>

                    {selectedRequest.replies.length === 0 ? (
                      <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-4 text-xs text-amber-900">
                        <Clock className="h-4 w-4 shrink-0 text-amber-600" />
                        Awaiting Muse AI Agent / Admin response (background watcher runs every 2 minutes).
                      </div>
                    ) : (
                      selectedRequest.replies.map((rep) => (
                        <div
                          key={rep.id}
                          className={`rounded-2xl border p-4 ${
                            rep.senderType === 'USER'
                              ? 'border-slate-200 bg-white'
                              : rep.senderType === 'AGENT'
                              ? 'border-teal-200 bg-teal-50/50'
                              : 'border-navy-200 bg-navy-50/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-bold text-navy-900">
                              {rep.senderType === 'AGENT' ? (
                                <Bot className="h-4 w-4 text-teal-600" />
                              ) : (
                                <UserIcon className="h-4 w-4 text-navy-700" />
                              )}
                              {rep.senderName}
                              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 border border-slate-200">
                                {rep.senderType}
                              </span>
                            </span>
                            <span className="text-slate-500">
                              {new Date(rep.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                            {rep.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Follow-up box */}
                  <form onSubmit={handleFollowUp} className="space-y-3 border-t border-slate-100 pt-4">
                    <label
                      htmlFor="followup-reply"
                      className="block text-xs font-semibold text-navy-900"
                    >
                      Add a follow-up note
                    </label>
                    <textarea
                      id="followup-reply"
                      rows={3}
                      value={followUpText}
                      onChange={(e) => setFollowUpText(e.target.value)}
                      placeholder="Reply to continue this conversation..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500"
                    />
                    <button
                      type="submit"
                      disabled={sendingFollowUp || !followUpText.trim()}
                      className="btn-navy"
                    >
                      <Send className="h-4 w-4" />
                      {sendingFollowUp ? 'Sending...' : 'Send Follow-up'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NOTIFICATIONS */}
      {tab === 'notifications' && (
        <div className="card-surface p-6 space-y-4">
          <h2 className="font-heading text-xl font-bold text-navy-900">Recent Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-600">You are all caught up!</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-navy-900">{n.title}</p>
                    <p className="text-xs text-slate-600">{n.detail}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PROFILE SETTINGS */}
      {tab === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-6 lg:col-span-7">
            <h2 className="font-heading text-xl font-bold text-navy-900">Profile Settings</h2>
            <p className="mt-1 text-sm text-slate-600">
              Update your learner details or link a parent email to share course progress.
            </p>

            {profileMsg && (
              <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900">
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Full Name</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">
                  Parent Email (Optional)
                </label>
                <input
                  type="email"
                  value={parentEmailInput}
                  onChange={(e) => setParentEmailInput(e.target.value)}
                  placeholder="parent@genaisprout.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">
                  Learning Goals / Bio
                </label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6 lg:col-span-5 space-y-4">
            <h3 className="font-heading text-lg font-bold text-navy-900">Email Verification</h3>
            {profile.emailVerified ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                Your email <strong>{profile.email}</strong> is verified.
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  Your email is currently unverified. Generate a simulated verification link below.
                </p>
                <button type="button" onClick={handleResendVerification} className="btn-secondary">
                  Generate Verification Link
                </button>
                {verifyUrl && (
                  <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs">
                    <p className="font-semibold text-teal-900">Simulated verification email:</p>
                    <Link href={verifyUrl} className="mt-1 inline-block font-bold text-navy-900 underline">
                      Click here to verify email →
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4">
              <h3 className="font-heading text-lg font-bold text-navy-900">GenAI Sprout Daily</h3>
              <p className="mt-1 text-sm text-slate-600">
                Top 5 AI stories in plain words, every morning. Only sent if you opt in.
              </p>
              {newsletterMsg && (
                <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900">
                  {newsletterMsg}
                </div>
              )}
              <div className="mt-4 flex items-start gap-3">
                <input
                  id="profile-newsletter"
                  type="checkbox"
                  checked={newsletterOptedIn}
                  onChange={(e) => setNewsletterOptedIn(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 accent-teal-600"
                />
                <label htmlFor="profile-newsletter" className="text-sm leading-relaxed text-slate-700">
                  Email me the GenAI Sprout Daily — top 5 AI stories at 10:00 a.m. my time.
                  Unsubscribe anytime.
                </label>
              </div>
              <div className="mt-4">
                <label htmlFor="profile-timezone" className="mb-1 block text-sm font-semibold text-navy-900">
                  Your timezone
                </label>
                <input
                  id="profile-timezone"
                  type="text"
                  value={timezoneInput}
                  onChange={(e) => setTimezoneInput(e.target.value)}
                  placeholder="e.g. America/New_York or Asia/Kolkata"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Detected from your browser; edit if you travel or move.
                </p>
              </div>
              <button
                type="button"
                onClick={handleNewsletterSave}
                disabled={savingNewsletter}
                className="btn-primary mt-4"
              >
                {savingNewsletter ? 'Saving...' : 'Save Newsletter Preferences'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

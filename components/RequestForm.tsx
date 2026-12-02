'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send, CheckCircle2, AlertCircle, Ticket, Sparkles } from 'lucide-react';
import { REQUEST_CATEGORIES, REQUEST_PRIORITIES } from '@/lib/data';

interface RequestFormProps {
  defaultName?: string;
  defaultEmail?: string;
  compact?: boolean;
  onSuccess?: (ticket: {
    id: string;
    ticketId: string;
    subject: string;
    status: string;
  }) => void;
}

export function RequestForm({
  defaultName = '',
  defaultEmail = '',
  compact = false,
  onSuccess,
}: RequestFormProps) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [category, setCategory] = useState<string>(REQUEST_CATEGORIES[0]);
  const [priority, setPriority] = useState<string>('Medium');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    subject: string;
    autoReplied: boolean;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!subject.trim()) {
      setError('Please enter a short subject for your request.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Please enter a detailed question or message (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          category,
          priority,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit request. Please try again.');
        return;
      }

      setSubmittedTicket({
        ticketId: data.request.ticketId,
        subject: data.request.subject,
        autoReplied: Boolean(data.autoReplied),
      });
      setSubject('');
      setMessage('');
      onSuccess?.(data.request);
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={compact ? '' : 'card-surface p-6 sm:p-8'}>
      {submittedTicket && (
        <div
          role="status"
          className="mb-6 rounded-2xl border border-sprout-200 bg-sprout-50/90 p-5 text-sprout-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sprout-600" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-heading text-base font-bold text-navy-900">
                  Confirmation From GenAI Sprout Learning Academy
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-navy-900 shadow-sm">
                  <Ticket className="h-3.5 w-3.5 text-sprout-600" />
                  {submittedTicket.ticketId}
                </span>
              </div>
              <p className="text-sm text-sprout-900">
                Your ticket for <strong>{submittedTicket.subject}</strong> has been saved by{' '}
                <strong>GenAI Sprout Learning Academy</strong>. Our Muse AI Agent monitors new
                requests every 2 minutes, and Team GenAI Sprout (support@genaisprout.com) reviews
                every thread.
              </p>
              <div className="pt-1 flex flex-wrap gap-3 text-xs font-semibold">
                <Link href="/dashboard" className="text-sprout-800 underline hover:text-navy-900">
                  Track status in My Requests →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="req-name" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="req-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Sundaram"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label htmlFor="req-email" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="req-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@genaisprout.com"
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sprout-500 focus:ring-2 focus:ring-sprout-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="req-category"
              className="mb-1.5 block text-sm font-semibold text-navy-900"
            >
              Category
            </label>
            <select
              id="req-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            >
              {REQUEST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-priority"
              className="mb-1.5 block text-sm font-semibold text-navy-900"
            >
              Priority
            </label>
            <select
              id="req-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            >
              {REQUEST_PRIORITIES.map((prio) => (
                <option key={prio} value={prio}>
                  {prio}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="req-subject" className="mb-1.5 block text-sm font-semibold text-navy-900">
            Subject <span className="text-rose-500">*</span>
          </label>
          <input
            id="req-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Which course covers Thirukkural Semantic Search?"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div>
          <label htmlFor="req-message" className="mb-1.5 block text-sm font-semibold text-navy-900">
            Your Question or Request <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="req-message"
            rows={compact ? 4 : 5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what you are learning, which app you're exploring, or how we can help..."
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-sprout-600" />
            From GenAI Sprout Learning Academy • Monitored every 2 min
          </p>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting Request...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
}

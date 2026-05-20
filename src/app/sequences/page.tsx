"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Plus, BarChart3 } from "lucide-react";

interface SequenceStep {
  id: number;
  order: number;
  subject: string;
  delayDays: number;
}

interface CampaignSummary {
  id: number;
  name: string;
  status: string;
  _count: { leads: number };
}

interface Sequence {
  id: number;
  name: string;
  createdAt: string;
  steps: SequenceStep[];
  campaigns: CampaignSummary[];
}

export default function SequencesPage() {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sequences")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setSequences(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sequences</h1>
          <p className="text-gray-500 mt-1">
            Create and manage outreach sequences
          </p>
        </div>
        <Link
          href="/sequences/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Sequence
        </Link>
      </div>

      {sequences.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Mail className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No sequences yet
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Create your first outreach sequence to start engaging leads.
          </p>
          <Link
            href="/sequences/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Create Sequence
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sequences.map((seq) => (
            <Link
              key={seq.id}
              href={`/sequences/${seq.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-semibold text-gray-900">
                  {seq.name}
                </h3>
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Steps</span>
                  <span className="font-medium text-gray-900">
                    {seq.steps.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Campaigns</span>
                  <span className="font-medium text-gray-900">
                    {seq.campaigns.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Created</span>
                  <span className="font-medium text-gray-900">
                    {new Date(seq.createdAt).toLocaleDateString("en-US")}
                  </span>
                </div>
              </div>
              {seq.campaigns.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <BarChart3 className="h-3 w-3" />
                    {seq.campaigns.reduce(
                      (sum, c) => sum + c._count.leads,
                      0
                    )}{" "}
                    total leads in campaigns
                  </div>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

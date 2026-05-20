"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Mail,
  Send,
  BarChart3,
  Loader2,
} from "lucide-react";

interface SequenceStep {
  id: number;
  order: number;
  subject: string;
  body: string;
  delayDays: number;
}

interface CampaignLead {
  id: number;
  leadId: number;
  status: string;
  sentAt: string | null;
  openedAt: string | null;
  repliedAt: string | null;
  lead: { id: number; name: string; email: string | null; phone: string | null };
}

interface Campaign {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  leads: CampaignLead[];
}

interface Sequence {
  id: number;
  name: string;
  createdAt: string;
  steps: SequenceStep[];
  campaigns: Campaign[];
}

export default function SequenceDetailPage() {
  const { id } = useParams();
  const [sequence, setSequence] = useState<Sequence | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLaunch, setShowLaunch] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [availableLeads, setAvailableLeads] = useState<
    { id: number; name: string; phone: string | null }[]
  >([]);
  const [selectedLeads, setSelectedLeads] = useState<Set<number>>(new Set());
  const [launching, setLaunching] = useState(false);

  const refetchSequence = () => {
    fetch(`/api/sequences/${id}`)
      .then((r) => r.json())
      .then((data) => setSequence(data));
  };

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/sequences/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setSequence(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const handleLaunchClick = async () => {
    const res = await fetch("/api/leads?limit=200");
    const data = await res.json();
    setAvailableLeads(data.leads);
    setCampaignName("");
    setSelectedLeads(new Set());
    setShowLaunch(true);
  };

  const toggleLead = (leadId: number) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(leadId)) next.delete(leadId);
      else next.add(leadId);
      return next;
    });
  };

  const handleLaunch = async () => {
    if (!campaignName.trim() || selectedLeads.size === 0) return;

    setLaunching(true);
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sequenceId: parseInt(id as string),
        name: campaignName,
        leadIds: Array.from(selectedLeads),
      }),
    });

    if (res.ok) {
      setShowLaunch(false);
      refetchSequence();
    }
    setLaunching(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <Send className="h-3 w-3 text-green-500" />;
      case "opened":
        return <Send className="h-3 w-3 text-blue-500" />;
      case "replied":
        return <Mail className="h-3 w-3 text-purple-500" />;
      default:
        return <Mail className="h-3 w-3 text-gray-300" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading...
      </div>
    );
  }

  if (!sequence) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Sequence not found
      </div>
    );
  }

  const allCampaignLeads = sequence.campaigns.flatMap((c) => c.leads);
  const sentCount = allCampaignLeads.filter((l) =>
    ["sent", "opened", "replied"].includes(l.status)
  ).length;
  const openedCount = allCampaignLeads.filter((l) =>
    ["opened", "replied"].includes(l.status)
  ).length;
  const repliedCount = allCampaignLeads.filter(
    (l) => l.status === "replied"
  ).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{sequence.name}</h1>
        <p className="text-gray-500 mt-1">
          Created {new Date(sequence.createdAt).toLocaleDateString("en-US")}
        </p>
      </div>

      {sequence.campaigns.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Send className="h-4 w-4" />
              Sent
            </div>
            <p className="text-2xl font-bold text-gray-900">{sentCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <BarChart3 className="h-4 w-4" />
              Opened
            </div>
            <p className="text-2xl font-bold text-gray-900">{openedCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Mail className="h-4 w-4" />
              Replied
            </div>
            <p className="text-2xl font-bold text-gray-900">{repliedCount}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">
              Sequence Steps
            </h2>
            <div className="space-y-3">
              {sequence.steps.map((step, i) => (
                <div key={step.id} className="relative">
                  {i < sequence.steps.length - 1 && (
                    <div className="absolute left-3 top-8 bottom-0 w-px bg-gray-200" />
                  )}
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium shrink-0">
                      {step.order}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {step.subject}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Delay: {step.delayDays} day{step.delayDays !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Campaigns</h2>
            <button
              onClick={handleLaunchClick}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              <Send className="h-4 w-4" />
              Launch Campaign
            </button>
          </div>

          {sequence.campaigns.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Mail className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No campaigns yet
              </h3>
              <p className="text-sm text-gray-500">
                Launch a campaign to start sending this sequence to leads.
              </p>
            </div>
          ) : (
            sequence.campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="bg-white rounded-xl border border-gray-200"
              >
                <div className="p-4 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {campaign.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {campaign.leads.length} leads ·{" "}
                    {new Date(campaign.createdAt).toLocaleDateString("en-US")}
                  </p>
                </div>
                <div className="divide-y divide-gray-100">
                  {campaign.leads.map((cl) => (
                    <div
                      key={cl.id}
                      className="flex items-center justify-between px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        {getStatusIcon(cl.status)}
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {cl.lead.name}
                          </p>
                          {cl.lead.email && (
                            <p className="text-xs text-gray-500">
                              {cl.lead.email}
                            </p>
                          )}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                          cl.status === "pending"
                            ? "bg-gray-100 text-gray-600"
                            : cl.status === "sent"
                              ? "bg-green-100 text-green-700"
                              : cl.status === "opened"
                                ? "bg-blue-100 text-blue-700"
                                : cl.status === "replied"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cl.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showLaunch && (
        <div
          className="fixed inset-0 bg-black/50 z-20 flex items-center justify-center"
          onClick={() => setShowLaunch(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Launch Campaign
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Campaign Name
              </label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="e.g. Q3 Outreach"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Leads ({selectedLeads.size} selected)
              </label>
              <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg divide-y">
                {availableLeads.map((lead) => (
                  <label
                    key={lead.id}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLeads.has(lead.id)}
                      onChange={() => toggleLead(lead.id)}
                      className="rounded border-gray-300 text-blue-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {lead.name}
                      </p>
                      {lead.phone && (
                        <p className="text-xs text-gray-500">{lead.phone}</p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleLaunch}
              disabled={
                launching || !campaignName.trim() || selectedLeads.size === 0
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {launching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Launch Campaign ({selectedLeads.size} leads)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

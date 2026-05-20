"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface LeadDetail {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  category: string | null;
  source: string;
  rating: number | null;
  reviewsCount: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
  tags: { tag: { id: number; name: string; color: string } }[];
  deals: {
    stage: { name: string };
    pipeline: { name: string };
    value: number;
  }[];
}

export default function LeadDetailPage() {
  const { id } = useParams();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/leads/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setLead(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading...
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Lead not found
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
        <p className="text-gray-500 mt-1">
          {lead.source === "google_maps" ? "Google Maps" : "Yellow Pages"} lead
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Contact Information
            </h2>
            <dl className="grid grid-cols-2 gap-4">
              {lead.phone && (
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase">
                    Phone
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">{lead.phone}</dd>
                </div>
              )}
              {lead.email && (
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase">
                    Email
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">{lead.email}</dd>
                </div>
              )}
              {lead.website && (
                <div className="col-span-2">
                  <dt className="text-xs font-medium text-gray-500 uppercase">
                    Website
                  </dt>
                  <dd className="text-sm text-blue-600 mt-1">
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                    >
                      {lead.website}
                    </a>
                  </dd>
                </div>
              )}
              {lead.address && (
                <div className="col-span-2">
                  <dt className="text-xs font-medium text-gray-500 uppercase">
                    Address
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">{lead.address}</dd>
                </div>
              )}
            </dl>
          </div>

          {lead.notes && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
              <p className="text-sm text-gray-700">{lead.notes}</p>
            </div>
          )}

          {lead.deals.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Pipeline Deals
              </h2>
              <div className="space-y-3">
                {lead.deals.map((deal, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {deal.pipeline.name}
                      </p>
                      <p className="text-xs text-gray-500">{deal.stage.name}</p>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      ${deal.value.toLocaleString("en-US")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">
                  Status
                </dt>
                <dd className="text-sm text-gray-900 mt-1 capitalize">
                  {lead.status.replace("_", " ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">
                  Category
                </dt>
                <dd className="text-sm text-gray-900 mt-1">
                  {lead.category || "-"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">
                  Rating
                </dt>
                <dd className="text-sm text-gray-900 mt-1">
                  {lead.rating ? `${lead.rating} ★` : "-"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">
                  Created
                </dt>
                <dd className="text-sm text-gray-900 mt-1">
                  {new Date(lead.createdAt).toLocaleDateString("en-US")}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Tags</h2>
            {lead.tags.length === 0 ? (
              <p className="text-sm text-gray-500">No tags</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {lead.tags.map((t) => (
                  <span
                    key={t.tag.id}
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                    style={{
                      backgroundColor: t.tag.color + "20",
                      color: t.tag.color,
                    }}
                  >
                    {t.tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

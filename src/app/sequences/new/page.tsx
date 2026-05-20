"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";

interface StepInput {
  subject: string;
  body: string;
  delayDays: number;
}

export default function NewSequencePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [steps, setSteps] = useState<StepInput[]>([
    { subject: "", body: "", delayDays: 1 },
  ]);
  const [saving, setSaving] = useState(false);

  const addStep = () => {
    setSteps((prev) => [...prev, { subject: "", body: "", delayDays: 1 }]);
  };

  const removeStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const updateStep = (
    index: number,
    field: keyof StepInput,
    value: string | number
  ) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const handleSave = async () => {
    if (!name.trim() || steps.some((s) => !s.subject.trim())) return;

    setSaving(true);
    const res = await fetch("/api/sequences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, steps }),
    });

    if (res.ok) {
      const seq = await res.json();
      router.push(`/sequences/${seq.id}`);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Sequence</h1>
        <p className="text-gray-500 mt-1">
          Create a multi-step email outreach sequence
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Sequence Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Cold Outreach - Real Estate"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Step {i + 1}
              </h3>
              {steps.length > 1 && (
                <button
                  onClick={() => removeStep(i)}
                  className="text-red-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={step.subject}
                  onChange={(e) => updateStep(i, "subject", e.target.value)}
                  placeholder='e.g. Hi {{firstName}}, quick question about {{company}}'
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Body
                </label>
                <textarea
                  value={step.body}
                  onChange={(e) => updateStep(i, "body", e.target.value)}
                  placeholder="Write your email body here. Use {{firstName}}, {{company}}, {{phone}} for personalization."
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-500">
                  Send after
                </label>
                <input
                  type="number"
                  min={0}
                  value={step.delayDays}
                  onChange={(e) =>
                    updateStep(i, "delayDays", parseInt(e.target.value) || 0)
                  }
                  className="w-16 px-2 py-1.5 border border-gray-300 rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-500">day(s)</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={addStep}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
        >
          <Plus className="h-4 w-4" />
          Add Step
        </button>

        <button
          onClick={handleSave}
          disabled={
            saving || !name.trim() || steps.some((s) => !s.subject.trim())
          }
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Sequence"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { Plus, GripVertical, X } from "lucide-react";

interface LeadInfo {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  website: string | null;
}

interface Deal {
  id: number;
  leadId: number;
  stageId: number;
  value: number;
  notes: string | null;
  expectedCloseDate: string | null;
  lead: LeadInfo;
  createdAt: string;
}

interface Stage {
  id: number;
  name: string;
  order: number;
  deals: Deal[];
}

interface Pipeline {
  id: number;
  name: string;
  stages: Stage[];
}

function DraggableDealCard({ deal }: { deal: Deal }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: `deal-${deal.id}`, data: { deal } });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-white rounded-lg border border-gray-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? "opacity-50 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="h-4 w-4 text-gray-300 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {deal.lead.name}
          </p>
          {deal.value > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              ${deal.value.toLocaleString("en-US")}
            </p>
          )}
          {deal.lead.phone && (
            <p className="text-xs text-gray-400 mt-0.5 truncate">
              {deal.lead.phone}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function DroppableColumn({
  stage,
  deals,
  onAddDeal,
}: {
  stage: Stage;
  deals: Deal[];
  onAddDeal: (stageId: number) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `stage-${stage.id}`,
    data: { stageId: stage.id },
  });

  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-72 bg-gray-50 rounded-xl border ${
        isOver ? "border-blue-400 bg-blue-50" : "border-gray-200"
      } flex flex-col max-h-full`}
    >
      <div className="p-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">{stage.name}</h3>
          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
            {deals.length}
          </span>
        </div>
        {totalValue > 0 && (
          <p className="text-xs text-gray-500 mt-1">
            ${totalValue.toLocaleString("en-US")}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {deals.map((deal) => (
          <DraggableDealCard key={deal.id} deal={deal} />
        ))}
        <button
          onClick={() => onAddDeal(stage.id)}
          className="w-full flex items-center justify-center gap-1 py-2 text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Plus className="h-3 w-3" />
          Add Deal
        </button>
      </div>
    </div>
  );
}

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const [showAddDeal, setShowAddDeal] = useState(false);
  const [addStageId, setAddStageId] = useState<number | null>(null);
  const [availableLeads, setAvailableLeads] = useState<LeadInfo[]>([]);

  const refetchPipeline = () => {
    fetch("/api/pipeline")
      .then((r) => r.json())
      .then((data) => setPipeline(data));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/pipeline")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setPipeline(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const deal = event.active.data.current?.deal as Deal | undefined;
    if (deal) setActiveDeal(deal);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveDeal(null);
    const { active, over } = event;
    if (!over) return;

    const dealId = active.data.current?.deal?.id;
    const stageId = over.data.current?.stageId;

    if (!dealId || !stageId) return;

    const currentStageId = active.data.current?.deal?.stageId;
    if (currentStageId === stageId) return;

    await fetch(`/api/deals/${dealId}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageId }),
    });

    refetchPipeline();
  };

  const handleAddDeal = async (stageId: number) => {
    setAddStageId(stageId);
    const res = await fetch("/api/leads?limit=100&status=new");
    const data = await res.json();
    setAvailableLeads(data.leads);
    setShowAddDeal(true);
  };

  const createDeal = async (leadId: number) => {
    if (!addStageId || !pipeline) return;

    await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId,
        pipelineId: pipeline.id,
        stageId: addStageId,
      }),
    });

    setShowAddDeal(false);
    setAvailableLeads([]);
    refetchPipeline();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading...
      </div>
    );
  }

  if (!pipeline) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No pipeline found
      </div>
    );
  }

  const totalValue = pipeline.stages.reduce(
    (sum, s) => sum + s.deals.reduce((s2, d) => s2 + d.value, 0),
    0
  );
  const totalDeals = pipeline.stages.reduce((sum, s) => sum + s.deals.length, 0);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{pipeline.name}</h1>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-sm text-gray-500">
            {totalDeals} deals · ${totalValue.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
          {pipeline.stages.map((stage) => (
            <DroppableColumn
              key={stage.id}
              stage={stage}
              deals={stage.deals}
              onAddDeal={handleAddDeal}
            />
          ))}
        </div>

        <DragOverlay>
          {activeDeal ? (
            <div className="bg-white rounded-lg border border-blue-400 shadow-xl p-3 w-72">
              <p className="text-sm font-medium text-gray-900">
                {activeDeal.lead.name}
              </p>
              {activeDeal.value > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  ${activeDeal.value.toLocaleString("en-US")}
                </p>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {showAddDeal && (
        <div
          className="fixed inset-0 bg-black/50 z-20 flex items-center justify-center"
          onClick={() => setShowAddDeal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 w-96 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Add Deal</h2>
              <button
                onClick={() => setShowAddDeal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {availableLeads.length === 0 ? (
              <p className="text-sm text-gray-500">
                No available leads.{" "}
                <Link
                  href="/scrape"
                  className="text-blue-600 hover:underline"
                >
                  Scrape new leads
                </Link>
              </p>
            ) : (
              <div className="space-y-2">
                {availableLeads.map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => createDeal(lead.id)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <p className="text-sm font-medium text-gray-900">
                      {lead.name}
                    </p>
                    {lead.phone && (
                      <p className="text-xs text-gray-500">{lead.phone}</p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

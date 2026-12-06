'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

export interface BackendAutomationRule {
  id: string;
  triggerEvent: string;
  status: string;
  conditions: Array<{ field: string; operator: string; value: any }>;
  actions: Array<{ type: string; config?: Record<string, any> }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface AutomationExecutionLog {
  id: string;
  ruleId: string;
  ruleName: string;
  triggeredBy: string;
  time: string;
  duration: string;
  status: 'SUCCESS' | 'FAILED';
  errorDetail?: string;
}

export interface AutomationRulePayload {
  name: string;
  triggerEvent: string;
  conditionKey: string;
  actionKey: string;
  webhookUrl?: string;
}

interface AutomationRulesViewProps {
  organizationId?: string;
  workspaceId?: string;
  apiBaseUrl?: string;
  backendRules?: BackendAutomationRule[];
  logs?: AutomationExecutionLog[];
  onCreateRule?: (payload: AutomationRulePayload) => Promise<void>;
  onUpdateRule?: (ruleId: string, payload: AutomationRulePayload) => Promise<void>;
  onToggleRule?: (ruleId: string) => Promise<void>;
  onDeleteRule?: (ruleId: string) => Promise<void>;
  onTestTrigger?: (eventName: string, payload?: Record<string, any>) => Promise<{ matchedCount: number } | void>;
  onRefreshLogs?: () => Promise<void>;
}

type RuleTab = 'rules' | 'builder' | 'history' | 'integrations';
type BlockType = 'trigger' | 'condition' | 'action';

const TRIGGER_OPTIONS = [
  { value: 'com.tavryqo.projects.task.created', label: 'Task is Created' },
  { value: 'com.tavryqo.projects.task.completed', label: 'Task is Marked Completed' },
  { value: 'com.tavryqo.projects.task.overdue', label: 'Task Becomes Overdue' },
  { value: 'com.tavryqo.client.deliverable.published', label: 'Deliverable is Published' },
];

const CONDITION_OPTIONS = [
  { value: 'always', label: 'Always (No Condition)' },
  { value: 'priority_high', label: 'Priority is High' },
  { value: 'assignee_any', label: 'Assignee is Assigned' },
];

const ACTION_OPTIONS = [
  { value: 'WEBHOOK_DISPATCH', label: 'Send Webhook Notification' },
  { value: 'NOTIFY_CHAT', label: 'Post update to #general Team Chat' },
  { value: 'ASSIGN_LEAD', label: 'Assign reviewer & notify Project Lead' },
  { value: 'CLIENT_PORTAL', label: 'Publish status to Client Portal' },
];

function inferConditionKey(conditions: Array<{ field: string; operator: string; value: any }>): string {
  if (!conditions || conditions.length === 0) return 'always';
  const first = conditions[0];
  if (first.field === 'priority' && first.value === 'HIGH') return 'priority_high';
  if (first.field === 'assigneeId') return 'assignee_any';
  return 'always';
}

export function buildConditionsFromKey(conditionKey: string) {
  if (conditionKey === 'priority_high') {
    return [{ field: 'priority', operator: 'equals', value: 'HIGH' }];
  }
  if (conditionKey === 'assignee_any') {
    return [{ field: 'assigneeId', operator: 'not_equals', value: '' }];
  }
  return [];
}

export function buildActionsFromPayload(payload: AutomationRulePayload) {
  return [
    {
      type: payload.actionKey,
      config: {
        ruleName: payload.name.trim(),
        conditionKey: payload.conditionKey,
        ...(payload.actionKey === 'WEBHOOK_DISPATCH' ? { targetUrl: payload.webhookUrl?.trim() || '' } : {}),
      },
    },
  ];
}

export function AutomationRulesView({
  organizationId = '',
  workspaceId = '',
  apiBaseUrl = 'http://localhost:4000',
  backendRules = [],
  logs = [],
  onCreateRule,
  onUpdateRule,
  onToggleRule,
  onDeleteRule,
  onTestTrigger,
  onRefreshLogs,
}: AutomationRulesViewProps) {
  const [activeTab, setActiveTab] = useState<RuleTab>('rules');
  const [ruleFilter, setRuleFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);

  // Visual Builder state
  const [selectedBlock, setSelectedBlock] = useState<BlockType>('trigger');
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingDraft, setGeneratingDraft] = useState(false);

  // Integrations & Webhooks state
  const [definitions, setDefinitions] = useState<Array<{ providerKey: string; name: string; category: string }>>([]);
  const [connections, setConnections] = useState<Array<{ id: string; providerKey: string; accountIdentifier: string; status: string }>>([]);
  const [webhooks, setWebhooks] = useState<Array<{ id: string; endpointUrl: string; isActive: boolean; subscribedEvents: string[]; deliveries?: any[] }>>([]);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [newWebhookSecret, setNewWebhookSecret] = useState<string | null>(null);

  const loadIntegrationsAndWebhooks = useCallback(async () => {
    if (!organizationId) return;
    try {
      const headers = { 'x-organization-id': organizationId };
      const [dRes, cRes, wRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/v1/integrations/definitions`, { credentials: 'include' }),
        fetch(`${apiBaseUrl}/api/v1/integrations/connections`, { credentials: 'include', headers }),
        fetch(`${apiBaseUrl}/api/v1/integrations/webhooks`, { credentials: 'include', headers }),
      ]);
      if (dRes.ok) setDefinitions(await dRes.json());
      if (cRes.ok) setConnections(await cRes.json());
      if (wRes.ok) setWebhooks(await wRes.json());
    } catch {}
  }, [apiBaseUrl, organizationId]);

  useEffect(() => {
    if (activeTab === 'integrations') {
      loadIntegrationsAndWebhooks();
    }
  }, [activeTab, loadIntegrationsAndWebhooks]);
  const [ruleName, setRuleName] = useState('New Workflow Automation');
  const [triggerVal, setTriggerVal] = useState(TRIGGER_OPTIONS[0].value);
  const [conditionVal, setConditionVal] = useState(CONDITION_OPTIONS[0].value);
  const [actionVal, setActionVal] = useState(ACTION_OPTIONS[0].value);
  const [webhookUrl, setWebhookUrl] = useState('https://webhook.site/tavryqo-demo');

  const [saving, setSaving] = useState(false);
  const [busyRuleId, setBusyRuleId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const triggerLabel = TRIGGER_OPTIONS.find((t) => t.value === triggerVal)?.label || triggerVal;
  const conditionLabel = CONDITION_OPTIONS.find((c) => c.value === conditionVal)?.label || conditionVal;
  const actionLabel = ACTION_OPTIONS.find((a) => a.value === actionVal)?.label || actionVal;

  const readableSummary = `When "${triggerLabel}", ${
    conditionVal === 'always' ? 'always' : `if "${conditionLabel}",`
  } then "${actionLabel}".`;

  const normalizedRules = useMemo(() => {
    return backendRules.map((br) => {
      const firstAction = br.actions?.[0];
      const actionType = firstAction?.type === 'WEBHOOK' ? 'WEBHOOK_DISPATCH' : firstAction?.type || 'WEBHOOK_DISPATCH';
      const conditionKey = firstAction?.config?.conditionKey || inferConditionKey(br.conditions || []);
      const tLabel = TRIGGER_OPTIONS.find((t) => t.value === br.triggerEvent)?.label || br.triggerEvent;
      const cLabel = CONDITION_OPTIONS.find((c) => c.value === conditionKey)?.label || 'Always (No Condition)';
      const aLabel = ACTION_OPTIONS.find((a) => a.value === actionType)?.label || actionType;
      const name =
        firstAction?.config?.ruleName ||
        br.triggerEvent.split('.').slice(-2).map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
      const ruleLogs = logs.filter((l) => l.ruleId === br.id);

      return {
        id: br.id,
        name,
        triggerEvent: br.triggerEvent,
        triggerLabel: tLabel,
        conditionKey,
        actionType,
        webhookUrl: firstAction?.config?.targetUrl || firstAction?.config?.url || '',
        summary: `When "${tLabel}", ${conditionKey === 'always' ? 'always' : `if "${cLabel}",`} then "${aLabel}".`,
        status: (br.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE') as 'ACTIVE' | 'PAUSED',
        executions: ruleLogs.length,
        lastRun: ruleLogs[0]?.time || 'Never run',
      };
    });
  }, [backendRules, logs]);

  const filteredRules = normalizedRules.filter((r) => ruleFilter === 'ALL' || r.status === ruleFilter);
  const activeCount = normalizedRules.filter((r) => r.status === 'ACTIVE').length;
  const pausedCount = normalizedRules.filter((r) => r.status === 'PAUSED').length;
  const failedCount = logs.filter((l) => l.status === 'FAILED').length;

  const resetBuilder = () => {
    setEditingRuleId(null);
    setRuleName('New Workflow Automation');
    setTriggerVal(TRIGGER_OPTIONS[0].value);
    setConditionVal(CONDITION_OPTIONS[0].value);
    setActionVal(ACTION_OPTIONS[0].value);
    setWebhookUrl('https://webhook.site/tavryqo-demo');
    setSelectedBlock('trigger');
  };

  const handleOpenCreate = () => {
    resetBuilder();
    setActiveTab('builder');
  };

  const handleEditRule = (rule: (typeof normalizedRules)[number]) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.name);
    setTriggerVal(rule.triggerEvent);
    setConditionVal(rule.conditionKey);
    setActionVal(rule.actionType);
    setWebhookUrl(rule.webhookUrl || 'https://webhook.site/tavryqo-demo');
    setSelectedBlock('trigger');
    setActiveTab('builder');
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;
    setSaving(true);
    setStatusBanner(null);

    const payload: AutomationRulePayload = {
      name: ruleName.trim(),
      triggerEvent: triggerVal,
      conditionKey: conditionVal,
      actionKey: actionVal,
      webhookUrl: actionVal === 'WEBHOOK_DISPATCH' ? webhookUrl.trim() : undefined,
    };

    try {
      if (editingRuleId && onUpdateRule) {
        await onUpdateRule(editingRuleId, payload);
        setStatusBanner({ type: 'success', text: `Updated rule "${payload.name}".` });
      } else if (onCreateRule) {
        await onCreateRule(payload);
        setStatusBanner({ type: 'success', text: `Created rule "${payload.name}".` });
      }
      resetBuilder();
      setActiveTab('rules');
    } catch (err: any) {
      setStatusBanner({ type: 'error', text: err?.message || 'Could not save automation rule.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (ruleId: string) => {
    if (!onToggleRule) return;
    setBusyRuleId(ruleId);
    setStatusBanner(null);
    try {
      await onToggleRule(ruleId);
    } catch (err: any) {
      setStatusBanner({ type: 'error', text: err?.message || 'Could not toggle rule status.' });
    } finally {
      setBusyRuleId(null);
    }
  };

  const handleDelete = async (ruleId: string, name: string) => {
    if (!onDeleteRule) return;
    setBusyRuleId(ruleId);
    setStatusBanner(null);
    try {
      await onDeleteRule(ruleId);
      setStatusBanner({ type: 'success', text: `Deleted rule "${name}".` });
    } catch (err: any) {
      setStatusBanner({ type: 'error', text: err?.message || 'Could not delete rule.' });
    } finally {
      setBusyRuleId(null);
    }
  };

  const handleTest = async (rule: (typeof normalizedRules)[number]) => {
    if (!onTestTrigger) return;
    setBusyRuleId(rule.id);
    setStatusBanner(null);
    try {
      const samplePayload: Record<string, any> = {
        source: `Manual Test (${rule.name})`,
        priority: rule.conditionKey === 'priority_high' ? 'HIGH' : 'NORMAL',
        assigneeId: rule.conditionKey === 'assignee_any' ? 'test-assignee' : '',
      };
      const res = await onTestTrigger(rule.triggerEvent, samplePayload);
      const count = res?.matchedCount ?? 0;
      setStatusBanner({
        type: 'success',
        text: `Test event "${rule.triggerEvent}" evaluated (${count} active ${count === 1 ? 'rule' : 'rules'} executed).`,
      });
    } catch (err: any) {
      setStatusBanner({ type: 'error', text: err?.message || 'Test trigger failed.' });
    } finally {
      setBusyRuleId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Automation Rules</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Automate repetitive project workflows using visual Trigger → Condition → Action rules.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition shrink-0"
        >
          + Create Automation
        </button>
      </div>

      {/* Feedback Banner */}
      {statusBanner && (
        <div
          className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-medium ${
            statusBanner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span>{statusBanner.text}</span>
          <button onClick={() => setStatusBanner(null)} className="ml-3 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* 2. Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Total Automations</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{normalizedRules.length}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Active Rules</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Paused Rules</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{pausedCount}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Failed Runs</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{failedCount}</div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-6 text-xs font-semibold">
        {(
          [
            { id: 'rules', label: `Rules (${normalizedRules.length})` },
            { id: 'builder', label: editingRuleId ? 'Edit Rule' : 'Visual Builder & AI' },
            { id: 'history', label: `Execution History & Failure Logs (${logs.length})` },
            { id: 'integrations', label: 'Integrations & Webhooks' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 border-b-2 transition ${
              activeTab === tab.id
                ? 'border-slate-900 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: RULES LIST */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs">
            {(
              [
                { id: 'ALL', label: 'All Rules' },
                { id: 'ACTIVE', label: 'Active Rules' },
                { id: 'PAUSED', label: 'Paused Rules' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setRuleFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                  ruleFilter === f.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredRules.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center space-y-3">
              <div className="text-sm font-bold text-slate-800">No automation rules yet</div>
              <p className="text-xs text-slate-500">
                Create a Trigger → Condition → Action workflow to automate tasks, webhooks, or notifications.
              </p>
              <button
                onClick={handleOpenCreate}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                + Create First Automation
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRules.map((rule) => (
                <div
                  key={rule.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm text-slate-900">{rule.name}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rule.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {rule.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{rule.summary}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>Runs: {rule.executions}</span>
                      <span>•</span>
                      <span>Last run: {rule.lastRun}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      disabled={busyRuleId === rule.id || rule.status !== 'ACTIVE'}
                      onClick={() => handleTest(rule)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition"
                    >
                      Test Run
                    </button>
                    <button
                      disabled={busyRuleId === rule.id}
                      onClick={() => handleToggle(rule.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 transition"
                    >
                      {rule.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      onClick={() => handleEditRule(rule)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition"
                    >
                      Edit Flow
                    </button>
                    <button
                      disabled={busyRuleId === rule.id}
                      onClick={() => handleDelete(rule.id, rule.name)}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VISUAL AUTOMATION BUILDER */}
      {activeTab === 'builder' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe an automation in plain English to draft a workflow"
              className="flex-1 min-w-[240px] px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="button"
              disabled={generatingDraft || !aiPrompt.trim()}
              onClick={async () => {
                setGeneratingDraft(true);
                try {
                  const res = await fetch(`${apiBaseUrl}/api/v1/automation/ai-draft`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ prompt: aiPrompt.trim() }),
                  });
                  if (res.ok) {
                    const draft = await res.json();
                    setRuleName(draft.title || 'AI Proposed Workflow');
                    setTriggerVal(draft.triggerEvent || TRIGGER_OPTIONS[0].value);
                    setConditionVal(draft.conditionKey || CONDITION_OPTIONS[0].value);
                    setActionVal(draft.actionKey || ACTION_OPTIONS[0].value);
                    setStatusBanner({
                      type: 'success',
                      text: draft.summary || 'AI draft loaded into builder. Review and save to activate.',
                    });
                  }
                } finally {
                  setGeneratingDraft(false);
                }
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {generatingDraft ? 'Drafting...' : 'Generate AI Draft'}
            </button>
          </div>
        <form onSubmit={handleSaveRule} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                required
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="Automation Rule Name"
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {editingRuleId && (
                <button
                  type="button"
                  onClick={() => {
                    resetBuilder();
                    setActiveTab('rules');
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="bg-indigo-50/70 border border-indigo-200/70 rounded-xl p-3 text-xs text-indigo-900 font-medium">
              <span className="font-bold">Summary:</span> {readableSummary}
            </div>

            <div className="space-y-3 py-2">
              <button
                type="button"
                onClick={() => setSelectedBlock('trigger')}
                className={`w-full text-left p-4 rounded-xl border-2 transition ${
                  selectedBlock === 'trigger'
                    ? 'bg-white border-indigo-600 shadow-md'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] uppercase font-bold tracking-wider text-indigo-600">1. Trigger</div>
                <div className="text-sm font-bold text-slate-900 mt-1">{triggerLabel}</div>
              </button>

              <div className="flex justify-center">
                <div className="w-0.5 h-4 bg-slate-300" />
              </div>

              <button
                type="button"
                onClick={() => setSelectedBlock('condition')}
                className={`w-full text-left p-4 rounded-xl border-2 transition ${
                  selectedBlock === 'condition'
                    ? 'bg-white border-indigo-600 shadow-md'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] uppercase font-bold tracking-wider text-amber-600">2. Condition</div>
                <div className="text-sm font-bold text-slate-900 mt-1">{conditionLabel}</div>
              </button>

              <div className="flex justify-center">
                <div className="w-0.5 h-4 bg-slate-300" />
              </div>

              <button
                type="button"
                onClick={() => setSelectedBlock('action')}
                className={`w-full text-left p-4 rounded-xl border-2 transition ${
                  selectedBlock === 'action'
                    ? 'bg-white border-indigo-600 shadow-md'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-600">3. Action</div>
                <div className="text-sm font-bold text-slate-900 mt-1">{actionLabel}</div>
              </button>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition"
            >
              {saving
                ? 'Saving...'
                : editingRuleId
                  ? 'Save Changes to Automation'
                  : 'Save & Activate Automation'}
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Configure {selectedBlock.charAt(0).toUpperCase() + selectedBlock.slice(1)}
            </h3>

            {selectedBlock === 'trigger' && (
              <div className="space-y-3 text-xs">
                <label className="font-semibold text-slate-700 block">Select Trigger Event</label>
                <select
                  value={triggerVal}
                  onChange={(e) => setTriggerVal(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800"
                >
                  {TRIGGER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400">
                  Evaluated whenever this workspace event occurs.
                </p>
              </div>
            )}

            {selectedBlock === 'condition' && (
              <div className="space-y-3 text-xs">
                <label className="font-semibold text-slate-700 block">If Condition Matches</label>
                <select
                  value={conditionVal}
                  onChange={(e) => setConditionVal(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800"
                >
                  {CONDITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400">
                  Filter executions so rules only run when criteria are met.
                </p>
              </div>
            )}

            {selectedBlock === 'action' && (
              <div className="space-y-3 text-xs">
                <label className="font-semibold text-slate-700 block">Select Action</label>
                <select
                  value={actionVal}
                  onChange={(e) => setActionVal(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800"
                >
                  {ACTION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                {actionVal === 'WEBHOOK_DISPATCH' && (
                  <div className="space-y-1.5 pt-2">
                    <label className="font-semibold text-slate-700 block">Target Webhook URL</label>
                    <input
                      type="url"
                      required
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="Enter webhook URL"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
        </div>
      )}

      {/* TAB 3: EXECUTION HISTORY & FAILURE LOGS */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Rule Name</th>
                  <th className="py-3 px-4">Triggered By</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No executions recorded yet. Click &quot;Test Run&quot; on an active rule to run and log it.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div>{log.ruleName}</div>
                        {log.errorDetail && (
                          <div className="text-[11px] text-rose-600 font-normal mt-0.5">{log.errorDetail}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{log.triggeredBy}</td>
                      <td className="py-3.5 px-4 text-slate-500">{log.time}</td>
                      <td className="py-3.5 px-4 text-slate-500">{log.duration}</td>
                      <td className="py-3.5 px-4 flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {log.status}
                        </span>
                        {log.status === 'FAILED' && workspaceId && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`${apiBaseUrl}/api/v1/automation/logs/${log.id}/retry`, {
                                method: 'POST',
                                credentials: 'include',
                                headers: { 'x-workspace-id': workspaceId },
                              });
                              await onRefreshLogs?.();
                            }}
                            className="text-[11px] font-semibold text-[#7042F5] hover:underline cursor-pointer"
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: INTEGRATIONS & WEBHOOKS */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Integration Marketplace</h2>
            <div className="space-y-2.5">
              {definitions.map((def) => {
                const activeConn = connections.find(
                  (c) => c.providerKey === def.providerKey && c.status === 'CONNECTED',
                );
                return (
                  <div
                    key={def.providerKey}
                    className="p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{def.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {def.category} • {activeConn ? `Connected (${activeConn.accountIdentifier})` : 'Not connected'}
                      </div>
                    </div>
                    {activeConn ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`${apiBaseUrl}/api/v1/integrations/connections/${activeConn.id}`, {
                            method: 'DELETE',
                            credentials: 'include',
                            headers: { 'x-organization-id': organizationId },
                          });
                          await loadIntegrationsAndWebhooks();
                        }}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-semibold cursor-pointer"
                      >
                        Disconnect
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`${apiBaseUrl}/api/v1/integrations/connect`, {
                            method: 'POST',
                            credentials: 'include',
                            headers: {
                              'Content-Type': 'application/json',
                              'x-organization-id': organizationId,
                            },
                            body: JSON.stringify({
                              workspaceId,
                              providerKey: def.providerKey,
                              accountIdentifier: `${def.providerKey}-workspace`,
                            }),
                          });
                          await loadIntegrationsAndWebhooks();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#7042F5] text-white font-semibold cursor-pointer"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Outgoing Webhooks (HMAC-SHA256 Signed)</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newWebhookUrl.trim() || !organizationId) return;
                const res = await fetch(`${apiBaseUrl}/api/v1/integrations/webhooks`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-organization-id': organizationId,
                  },
                  body: JSON.stringify({ endpointUrl: newWebhookUrl.trim() }),
                });
                if (res.ok) {
                  const created = await res.json();
                  setNewWebhookSecret(created.signingSecret || null);
                  setNewWebhookUrl('');
                  await loadIntegrationsAndWebhooks();
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="url"
                required
                value={newWebhookUrl}
                onChange={(e) => setNewWebhookUrl(e.target.value)}
                placeholder="Enter outgoing webhook URL"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Add Webhook
              </button>
            </form>

            {newWebhookSecret && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                Signing secret (save now): <code className="font-mono font-bold">{newWebhookSecret}</code>
              </div>
            )}

            <div className="space-y-2.5">
              {webhooks.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No outgoing webhooks registered yet.</p>
              ) : (
                webhooks.map((wh) => (
                  <div
                    key={wh.id}
                    className="p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{wh.endpointUrl}</div>
                      <div className="text-[11px] text-slate-500">
                        Events: {wh.subscribedEvents?.join(', ') || '*'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`${apiBaseUrl}/api/v1/integrations/webhooks/${wh.id}`, {
                          method: 'DELETE',
                          credentials: 'include',
                          headers: { 'x-organization-id': organizationId },
                        });
                        await loadIntegrationsAndWebhooks();
                      }}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

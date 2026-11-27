'use client';

import React, { useState } from 'react';

export interface BackendAutomationRule {
  id: string;
  triggerEvent: string;
  status: string;
  conditions: any[];
  actions: any[];
}

interface AutomationRulesViewProps {
  backendRules?: BackendAutomationRule[];
  onCreateBackendRule?: (triggerEvent: string, webhookUrl: string) => Promise<void> | void;
}

type RuleTab = 'rules' | 'builder' | 'history';
type BlockType = 'trigger' | 'condition' | 'action';

interface WorkflowRule {
  id: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  summary: string;
  status: 'ACTIVE' | 'PAUSED';
  executions: number;
  lastRun: string;
}

interface ExecutionLog {
  id: string;
  ruleName: string;
  triggeredBy: string;
  time: string;
  duration: string;
  status: 'SUCCESS' | 'FAILED';
  errorDetail?: string;
}

const TRIGGER_OPTIONS = [
  { value: 'com.tavryqo.projects.task.created', label: 'Task is Created' },
  { value: 'com.tavryqo.projects.task.completed', label: 'Task is Marked Completed' },
  { value: 'com.tavryqo.projects.task.overdue', label: 'Task Becomes Overdue' },
  { value: 'com.tavryqo.client.deliverable.published', label: 'Deliverable is Published' },
];

const CONDITION_OPTIONS = [
  { value: 'priority_high', label: 'Priority is High' },
  { value: 'project_apollo', label: 'Project is Project Apollo' },
  { value: 'assignee_any', label: 'Assignee is Assigned' },
  { value: 'always', label: 'Always (No Condition)' },
];

const ACTION_OPTIONS = [
  { value: 'notify_chat', label: 'Post update to #general Team Chat' },
  { value: 'assign_lead', label: 'Assign reviewer & notify Project Lead' },
  { value: 'webhook', label: 'Send Webhook Notification' },
  { value: 'client_portal', label: 'Publish status to Client Portal' },
];

const INITIAL_RULES: WorkflowRule[] = [
  {
    id: 'rule-1',
    name: 'High-Priority Task Escalation',
    trigger: 'Task is Created',
    condition: 'Priority is High',
    action: 'Post update to #general Team Chat',
    summary: 'When a task is created, if priority is High, then post an update to #general Team Chat.',
    status: 'ACTIVE',
    executions: 142,
    lastRun: '14 mins ago',
  },
  {
    id: 'rule-2',
    name: 'Deliverable Client Notification',
    trigger: 'Deliverable is Published',
    condition: 'Project is Project Apollo',
    action: 'Publish status to Client Portal',
    summary: 'When a deliverable is published in Project Apollo, automatically notify reviewers in the Client Portal.',
    status: 'ACTIVE',
    executions: 38,
    lastRun: '2 hours ago',
  },
  {
    id: 'rule-3',
    name: 'Overdue Task Reminder',
    trigger: 'Task Becomes Overdue',
    condition: 'Assignee is Assigned',
    action: 'Assign reviewer & notify Project Lead',
    summary: 'When an assigned task becomes overdue, notify the Project Lead for workload rebalancing.',
    status: 'PAUSED',
    executions: 19,
    lastRun: '3 days ago',
  },
];

const INITIAL_LOGS: ExecutionLog[] = [
  {
    id: 'log-1',
    ruleName: 'High-Priority Task Escalation',
    triggeredBy: 'Task: Review UX Feedback',
    time: 'Today, 13:05',
    duration: '120 ms',
    status: 'SUCCESS',
  },
  {
    id: 'log-2',
    ruleName: 'Deliverable Client Notification',
    triggeredBy: 'File: Project_Apollo_Architecture_v2.pdf',
    time: 'Today, 11:20',
    duration: '245 ms',
    status: 'SUCCESS',
  },
  {
    id: 'log-3',
    ruleName: 'External Webhook Sync',
    triggeredBy: 'Task: API Integration Sign-off',
    time: 'Yesterday, 17:42',
    duration: '2,010 ms',
    status: 'FAILED',
    errorDetail: 'Target endpoint returned HTTP 502 Bad Gateway (timeout after 2000ms).',
  },
];

export function AutomationRulesView({
  backendRules = [],
  onCreateBackendRule,
}: AutomationRulesViewProps) {
  const [activeTab, setActiveTab] = useState<RuleTab>('rules');
  const [ruleFilter, setRuleFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [rules, setRules] = useState<WorkflowRule[]>(INITIAL_RULES);
  const [logs, setLogs] = useState<ExecutionLog[]>(INITIAL_LOGS);

  // Visual Builder state
  const [selectedBlock, setSelectedBlock] = useState<BlockType>('trigger');
  const [ruleName, setRuleName] = useState('New Workflow Automation');
  const [triggerVal, setTriggerVal] = useState(TRIGGER_OPTIONS[0].value);
  const [conditionVal, setConditionVal] = useState(CONDITION_OPTIONS[0].value);
  const [actionVal, setActionVal] = useState(ACTION_OPTIONS[0].value);
  const [webhookUrl, setWebhookUrl] = useState('https://webhook.site/tavryqo-demo');

  const triggerLabel = TRIGGER_OPTIONS.find((t) => t.value === triggerVal)?.label || triggerVal;
  const conditionLabel = CONDITION_OPTIONS.find((c) => c.value === conditionVal)?.label || conditionVal;
  const actionLabel = ACTION_OPTIONS.find((a) => a.value === actionVal)?.label || actionVal;

  const readableSummary = `When "${triggerLabel}", ${
    conditionVal === 'always' ? 'always' : `if "${conditionLabel}",`
  } then "${actionLabel}".`;

  const allRules: WorkflowRule[] = [
    ...rules,
    ...backendRules
      .filter((br) => !rules.some((r) => r.id === br.id))
      .map((br) => ({
        id: br.id,
        name: br.triggerEvent.split('.').slice(-2).join(' '),
        trigger: br.triggerEvent,
        condition: 'Workspace Default',
        action: 'Notify Connected Endpoint',
        summary: `When event "${br.triggerEvent}" occurs, trigger the configured workspace action.`,
        status: (br.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE') as 'ACTIVE' | 'PAUSED',
        executions: 1,
        lastRun: 'Just now',
      })),
  ];

  const visibleRules = allRules.filter(
    (r) => ruleFilter === 'ALL' || r.status === ruleFilter
  );

  const toggleRuleStatus = (id: string) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : r
      )
    );
  };

  const handleSaveWorkflow = async () => {
    const newRule: WorkflowRule = {
      id: `rule-${Date.now()}`,
      name: ruleName.trim() || 'Custom Automation',
      trigger: triggerLabel,
      condition: conditionLabel,
      action: actionLabel,
      summary: readableSummary,
      status: 'ACTIVE',
      executions: 0,
      lastRun: 'Not run yet',
    };
    setRules((prev) => [newRule, ...prev]);

    if (onCreateBackendRule) {
      await onCreateBackendRule(triggerVal, webhookUrl);
    }
    setActiveTab('rules');
  };

  const handleRetryLog = (id: string) => {
    setLogs((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, status: 'SUCCESS', duration: '140 ms', errorDetail: undefined } : l
      )
    );
  };

  const activeCount = allRules.filter((r) => r.status === 'ACTIVE').length;
  const pausedCount = allRules.filter((r) => r.status === 'PAUSED').length;
  const failedLogsCount = logs.filter((l) => l.status === 'FAILED').length;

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
          onClick={() => setActiveTab('builder')}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition"
        >
          + Create Automation
        </button>
      </div>

      {/* 2. Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Total Automations</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{allRules.length}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Active Rules</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{activeCount}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Paused Rules</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{pausedCount}</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500">Failed Runs</div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">{failedLogsCount}</div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'rules' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Rules ({allRules.length})
        </button>
        <button
          onClick={() => setActiveTab('builder')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'builder' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Visual Builder
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'history' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Execution History & Failure Logs ({logs.length})
        </button>
      </div>

      {/* TAB 1: ACTIVE & PAUSED RULES */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {(['ALL', 'ACTIVE', 'PAUSED'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setRuleFilter(st)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  ruleFilter === st ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st === 'ALL' ? 'All Rules' : st === 'ACTIVE' ? 'Active Rules' : 'Paused Rules'}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {visibleRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-slate-900">{rule.name}</h3>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        rule.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {rule.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{rule.summary}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span>Runs: {rule.executions}</span>
                    <span>•</span>
                    <span>Last run: {rule.lastRun}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleRuleStatus(rule.id)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    {rule.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    onClick={() => {
                      setRuleName(rule.name);
                      setActiveTab('builder');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition"
                  >
                    Edit Flow
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: VISUAL TRIGGER -> CONDITION -> ACTION BUILDER */}
      {activeTab === 'builder' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          {/* Builder Top Bar */}
          <div className="p-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              className="text-sm font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-0.5"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('rules')}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveWorkflow}
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs"
              >
                Save Workflow
              </button>
            </div>
          </div>

          {/* Readable Textual Summary Banner */}
          <div className="px-5 py-3 bg-indigo-50/70 border-b border-indigo-100 text-xs text-indigo-900 flex items-center gap-2">
            <span className="font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-indigo-600 text-white">
              Summary
            </span>
            <span className="font-medium">{readableSummary}</span>
          </div>

          {/* Split Canvas + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-3 min-h-[420px]">
            {/* Visual Flow Canvas */}
            <div className="lg:col-span-2 p-8 bg-slate-50/50 flex flex-col items-center justify-center space-y-3">
              {/* Node 1: Trigger */}
              <button
                onClick={() => setSelectedBlock('trigger')}
                className={`w-full max-w-sm bg-white rounded-2xl border p-4 text-left shadow-xs transition ${
                  selectedBlock === 'trigger' ? 'border-rose-400 ring-2 ring-rose-100' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 inline-block px-2 py-0.5 rounded-md mb-2">
                  Trigger
                </div>
                <div className="text-xs font-bold text-slate-900">{triggerLabel}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Starting event in workspace</div>
              </button>

              <div className="h-6 w-0.5 bg-slate-300" />

              {/* Node 2: Condition */}
              <button
                onClick={() => setSelectedBlock('condition')}
                className={`w-full max-w-sm bg-white rounded-2xl border p-4 text-left shadow-xs transition ${
                  selectedBlock === 'condition' ? 'border-purple-400 ring-2 ring-purple-100' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-50 inline-block px-2 py-0.5 rounded-md mb-2">
                  If / Condition
                </div>
                <div className="text-xs font-bold text-slate-900">{conditionLabel}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Evaluates before running action</div>
              </button>

              <div className="h-6 w-0.5 bg-slate-300" />

              {/* Node 3: Action */}
              <button
                onClick={() => setSelectedBlock('action')}
                className={`w-full max-w-sm bg-white rounded-2xl border p-4 text-left shadow-xs transition ${
                  selectedBlock === 'action' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded-md mb-2">
                  Do This / Action
                </div>
                <div className="text-xs font-bold text-slate-900">{actionLabel}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Automated workflow outcome</div>
              </button>
            </div>

            {/* Right-hand Block Inspector */}
            <div className="border-t lg:border-t-0 lg:border-l border-slate-200/80 p-5 space-y-5 bg-white">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Configure {selectedBlock}
              </div>

              {selectedBlock === 'trigger' && (
                <div className="space-y-3 text-xs">
                  <label className="font-semibold text-slate-700 block">Select Trigger Event</label>
                  <select
                    value={triggerVal}
                    onChange={(e) => setTriggerVal(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800"
                  >
                    {TRIGGER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedBlock === 'condition' && (
                <div className="space-y-3 text-xs">
                  <label className="font-semibold text-slate-700 block">Condition Type</label>
                  <select
                    value={conditionVal}
                    onChange={(e) => setConditionVal(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800"
                  >
                    {CONDITION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedBlock === 'action' && (
                <div className="space-y-3 text-xs">
                  <label className="font-semibold text-slate-700 block">Action to Execute</label>
                  <select
                    value={actionVal}
                    onChange={(e) => setActionVal(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>

                  {actionVal === 'webhook' && (
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1 mt-2">Webhook Endpoint</label>
                      <input
                        type="url"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXECUTION HISTORY & FAILURE LOGS */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Rule</th>
                <th className="py-3 px-4">Triggered By</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{log.ruleName}</div>
                    {log.errorDetail && (
                      <div className="text-[11px] text-rose-600 mt-0.5">{log.errorDetail}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{log.triggeredBy}</td>
                  <td className="py-3.5 px-4 text-slate-500">{log.time}</td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">{log.duration}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {log.status === 'FAILED' && (
                      <button
                        onClick={() => handleRetryLog(log.id)}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

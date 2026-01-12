"use client";

import type { NodeProps } from "@xyflow/react";
import { useAtomValue } from "jotai";
import {
  AlertTriangle,
  Check,
  Code,
  Database,
  EyeOff,
  GitBranch,
  XCircle,
  Zap,
} from "lucide-react";
import { memo } from "react";
import {
  Node,
  NodeDescription,
  NodeTitle,
} from "@/components/workflow/nodes/base-node";
import {
  integrationIdsAtom,
  integrationsLoadedAtom,
} from "@/lib/integrations-store";
import { cn } from "@/lib/utils";
import {
  pendingIntegrationNodesAtom,
  type WorkflowNodeData,
} from "@/lib/workflow-store";
import { findActionById, getIntegration } from "@/plugins";

// System action labels (non-plugin actions)
const SYSTEM_ACTION_LABELS: Record<string, string> = {
  "HTTP Request": "System",
  "Database Query": "Database",
  Condition: "Condition",
  "Execute Code": "System",
};

// Helper to get integration name from action type
const getIntegrationFromActionType = (actionType: string): string => {
  // Check if it's a system action first
  if (SYSTEM_ACTION_LABELS[actionType]) {
    return SYSTEM_ACTION_LABELS[actionType];
  }

  // Look up in plugin registry
  const action = findActionById(actionType);
  if (action?.integration) {
    const plugin = getIntegration(action.integration);
    return plugin?.label || "System";
  }

  return "System";
};

// Helper to check if an action requires an integration
const requiresIntegration = (actionType: string): boolean => {
  // System actions that require integration configuration
  const systemActionsRequiringIntegration = ["Database Query"];
  if (systemActionsRequiringIntegration.includes(actionType)) {
    return true;
  }

  // Plugin actions always require integration
  const action = findActionById(actionType);
  return action !== undefined;
};

// Helper to get provider logo for action type
const getProviderLogo = (actionType: string) => {
  // Check for system actions first (non-plugin)
  switch (actionType) {
    case "HTTP Request":
      return <Zap className="size-12 text-amber-300" strokeWidth={1.5} />;
    case "Database Query":
      return <Database className="size-12 text-blue-300" strokeWidth={1.5} />;
    case "Execute Code":
      return <Code className="size-12 text-green-300" strokeWidth={1.5} />;
    case "Condition":
      return <GitBranch className="size-12 text-pink-300" strokeWidth={1.5} />;
    default:
      // Not a system action, continue to check plugin registry
      break;
  }

  // Look up action in plugin registry and get the integration icon
  const action = findActionById(actionType);
  if (action) {
    const plugin = getIntegration(action.integration);
    if (plugin?.icon) {
      const PluginIcon = plugin.icon;
      return <PluginIcon className="size-12" />;
    }
  }

  // Fallback for unknown actions
  return <Zap className="size-12 text-amber-300" strokeWidth={1.5} />;
};

// Status badge component
const StatusBadge = ({
  status,
}: {
  status?: "idle" | "running" | "success" | "error";
}) => {
  // Don't show badge for idle or running (running has BorderBeam animation)
  if (!status || status === "idle" || status === "running") {
    return null;
  }

  return (
    <div
      className={cn(
        "absolute top-2 right-2 rounded-full p-1",
        status === "success" && "bg-green-500/50",
        status === "error" && "bg-red-500/50"
      )}
    >
      {status === "success" && (
        <Check className="size-3.5 text-white" strokeWidth={2.5} />
      )}
      {status === "error" && (
        <XCircle className="size-3.5 text-white" strokeWidth={2.5} />
      )}
    </div>
  );
};

type ActionNodeProps = NodeProps & {
  data?: WorkflowNodeData;
  id: string;
};

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Complex UI logic with multiple conditions including disabled state
export const ActionNode = memo(({ data, selected, id }: ActionNodeProps) => {
  const pendingIntegrationNodes = useAtomValue(pendingIntegrationNodesAtom);
  const availableIntegrationIds = useAtomValue(integrationIdsAtom);
  const integrationsLoaded = useAtomValue(integrationsLoadedAtom);

  if (!data) {
    return null;
  }

  const actionType = (data.config?.actionType as string) || "";
  const status = data.status;

  // Handle empty action type (new node without selected action)
  if (!actionType) {
    const isDisabled = data.enabled === false;
    return (
      <Node
        className={cn(
          "flex h-48 w-48 flex-col items-center justify-center shadow-none transition-all duration-150 ease-out",
          selected && "border-primary",
          isDisabled && "opacity-50"
        )}
        data-testid={`action-node-${id}`}
        handles={{ target: true, source: true }}
        status={status}
      >
        {isDisabled && (
          <div className="absolute top-2 left-2 rounded-full bg-gray-500/50 p-1">
            <EyeOff className="size-3.5 text-white" />
          </div>
        )}
        <div className="flex flex-col items-center justify-center gap-3 p-6">
          <Zap className="size-12 text-muted-foreground" strokeWidth={1.5} />
          <div className="flex flex-col items-center gap-1 text-center">
            <NodeTitle className="text-base">
              {data.label || "Action"}
            </NodeTitle>
            <NodeDescription className="text-xs">
              Select an action
            </NodeDescription>
          </div>
        </div>
      </Node>
    );
  }

  // Get human-readable label from registry if no custom label is set
  const actionInfo = findActionById(actionType);
  const displayTitle = data.label || actionInfo?.label || actionType;
  const displayDescription =
    data.description || getIntegrationFromActionType(actionType);

  const needsIntegration = requiresIntegration(actionType);
  // Don't show missing indicator if we're still checking for auto-select
  const isPendingIntegrationCheck = pendingIntegrationNodes.has(id);
  // Check both that integrationId is set AND that it exists in available integrations
  const configuredIntegrationId = data.config?.integrationId as
    | string
    | undefined;
  const hasValidIntegration =
    configuredIntegrationId &&
    availableIntegrationIds.has(configuredIntegrationId);
  // Only show missing indicator after integrations have been loaded
  const integrationMissing =
    integrationsLoaded &&
    needsIntegration &&
    !hasValidIntegration &&
    !isPendingIntegrationCheck;

  const isDisabled = data.enabled === false;

  return (
    <Node
      className={cn(
        "relative flex h-48 w-48 flex-col items-center justify-center shadow-none transition-all duration-150 ease-out",
        selected && "border-primary",
        isDisabled && "opacity-50"
      )}
      data-testid={`action-node-${id}`}
      handles={{ target: true, source: true }}
      status={status}
    >
      {/* Disabled badge in top left */}
      {isDisabled && (
        <div className="absolute top-2 left-2 rounded-full bg-gray-500/50 p-1">
          <EyeOff className="size-3.5 text-white" />
        </div>
      )}

      {/* Integration warning badge in top left (only if not disabled) */}
      {!isDisabled && integrationMissing && (
        <div className="absolute top-2 left-2 rounded-full bg-orange-500/50 p-1">
          <AlertTriangle className="size-3.5 text-white" />
        </div>
      )}

      {/* Status indicator badge in top right */}
      <StatusBadge status={status} />

      <div className="flex flex-col items-center justify-center gap-3 p-6">
        {getProviderLogo(actionType)}
        <div className="flex flex-col items-center gap-1 text-center">
          <NodeTitle className="text-base">{displayTitle}</NodeTitle>
          {displayDescription && (
            <NodeDescription className="text-xs">
              {displayDescription}
            </NodeDescription>
          )}
        </div>
      </div>
    </Node>
  );
});

ActionNode.displayName = "ActionNode";

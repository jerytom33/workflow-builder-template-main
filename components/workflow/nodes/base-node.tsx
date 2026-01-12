"use client";

import { Handle, Position } from "@xyflow/react";
import { cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const nodeVariants = cva(
  "relative flex flex-col justify-between rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md",
  {
    variants: {
      selected: {
        true: "border-primary ring-1 ring-primary",
        false: "border-border",
      },
      status: {
        idle: "",
        running: "border-blue-500 ring-1 ring-blue-500",
        success: "border-green-500",
        error: "border-red-500",
      },
    },
    defaultVariants: {
      selected: false,
      status: "idle",
    },
  }
);

interface NodeProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  status?: "idle" | "running" | "success" | "error";
  handles?: {
    source?: boolean;
    target?: boolean;
  };
}

export const Node = React.forwardRef<HTMLDivElement, NodeProps>(
  ({ className, selected, status, handles, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(nodeVariants({ selected, status }), className)}
        {...props}
      >
        {handles?.target && (
          <Handle
            className="!h-3 !w-3 !-left-1.5 !border-2 !border-background !bg-black hover:!bg-black/90 hover:!scale-125 !transition-all !duration-150 shadow-sm"
            position={Position.Left}
            type="target"
          />
        )}
        {children}
        {handles?.source && (
          <Handle
            className="!h-3 !w-3 !-right-1.5 !border-2 !border-background !bg-black hover:!bg-black/90 hover:!scale-125 !transition-all !duration-150 shadow-sm"
            position={Position.Right}
            type="source"
          />
        )}
      </div>
    );
  }
);
Node.displayName = "Node";

export const NodeTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
NodeTitle.displayName = "NodeTitle";

export const NodeDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-muted-foreground text-sm", className)}
    {...props}
  />
));
NodeDescription.displayName = "NodeDescription";

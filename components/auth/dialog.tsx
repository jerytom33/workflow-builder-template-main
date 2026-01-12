"use client";

import { type ReactNode } from "react";

type AuthDialogProps = {
  children?: ReactNode;
};

// No-op component since auth is disabled
export const AuthDialog = ({ children }: AuthDialogProps) => {
  return <>{children}</>;
};

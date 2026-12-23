"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { requestAuth } from "@/lib/auth-client";

type DoctorApproval = {
  status: "Pending" | "Approved" | "Rejected" | "Suspended";
  isVerified: boolean;
};

const approvalLabels: Record<DoctorApproval["status"], string> = {
  Pending: "Approval pending",
  Approved: "Approved",
  Rejected: "Application rejected",
  Suspended: "Account suspended",
};

export function DoctorApprovalBadge() {
  const [approval, setApproval] = useState<DoctorApproval | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadApproval = useCallback(async () => {
    const result = await requestAuth<DoctorApproval>("doctors/me", { method: "GET" });
    if (result.success) {
      setApproval(result.data);
      setLoadFailed(false);
    } else setLoadFailed(true);
    setLoading(false);
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => void loadApproval(), 0);
    const interval = window.setInterval(() => void loadApproval(), 30_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [loadApproval]);

  if (loading && !approval) return <span aria-label="Loading doctor approval status" className="h-6 w-32 animate-pulse rounded-full bg-muted" role="status" />;
  if (!approval) return <Badge variant="outline">{loadFailed ? "Approval status unavailable" : "No doctor profile found"}</Badge>;

  const label = approval.status === "Approved" && approval.isVerified
    ? "Verified doctor"
    : approvalLabels[approval.status];
  const variant = approval.status === "Approved" ? "success" : approval.status === "Pending" ? "warning" : "outline";

  return <Badge className="px-3 py-1 text-sm" variant={variant}>{label}</Badge>;
}

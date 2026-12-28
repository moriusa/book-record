"use client";
import { useAuth } from "@/components/providers/AuthProvider";
import { authFetcher, AuthRequestError } from "@/lib/fetcher";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useReducer } from "react";
import { membershipDisplay, type Membership } from "./membership";
export { statusLabels } from "./membership";
export function useMembership(enabled = true) {
  const { user } = useAuth();
  const id = user?.userId;
  const info = useQuery({
    queryKey: ["membership", id],
    enabled: enabled && !!id,
    queryFn: ({ signal }) =>
      authFetcher<Membership>(
        "/membership",
        { cache: "no-store", signal },
        { expectedUser: id },
      ),
    staleTime: 30000,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
  });
  const data = info.isError ? undefined : info.data;
  const [clock, tick] = useReducer(() => Date.now(), 0);
  const { refetch, dataUpdatedAt } = info;
  const { paid, limits, until } = membershipDisplay(
    data,
    Math.max(dataUpdatedAt, clock),
  );
  useEffect(() => {
    if (!enabled || !until) return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const left = until * 1000 - Date.now();
      if (left <= 0) {
        tick();
        void refetch();
        return;
      }
      timer = setTimeout(check, Math.min(left, 86400000));
    };
    if (until * 1000 > dataUpdatedAt) check();
    return () => clearTimeout(timer);
  }, [enabled, until, refetch, dataUpdatedAt]);
  return {
    info,
    data,
    id,
    paid,
    limits,
    until,
  };
}
export function listError(error: unknown) {
  if (!(error instanceof AuthRequestError)) return;
  switch (error.code) {
    case "LIST_LIMIT":
      return "無料枠に達しました。既存のリストは引き続き使えます。";
    case "LIST_BOOK_LIMIT":
      return "このリストの無料枠に達しました。別のリストをお選びください。";
    case "LIST_ACCESS_UNAVAILABLE":
      return "会員情報を確認できません。少し待ってからお試しください。";
    case "LIST_DESIGN_REQUIRED":
      return "装丁の変更には書斎の会員資格が必要です。";
  }
}

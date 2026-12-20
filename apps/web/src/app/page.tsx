"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import GuestHome from "@/components/home/GuestHome";
import ReadingRoom from "@/components/home/ReadingRoom";

export default function Home() {
  const { user, isLoading: isAuthLoading } = useAuth();

  if (isAuthLoading) {
    // 認証状態の確定前にも、公開用の紹介コンテンツをHTMLとして返す。
    // これによりクローラーと初回訪問者のどちらにもサービス概要が伝わる。
    return <GuestHome />;
  }

  return user ? <ReadingRoom key={user.userId} /> : <GuestHome />;
}

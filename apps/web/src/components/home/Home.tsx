"use client";

import dynamic from "next/dynamic";
import { useGetBooks } from "@/app/bookshelf/hooks/useGetBooks";
import { useAuth } from "../providers/AuthProvider";
import ReadingLoader from "../ui/ReadingLoader";
import GuestHome, { type GuestHomeProps } from "./GuestHome";
import type { Update } from "./HomeNews";

const ReadingRoom = dynamic(() => import("./ReadingRoom"), {
  loading: () => <ReadingLoader>書斎を開いています</ReadingLoader>,
});

function MemberHome({ updates }: { updates: Update[] }) {
  // Start the shelf request in parallel with the member-only UI.
  const shelf = useGetBooks();
  return <ReadingRoom shelf={shelf} updates={updates} />;
}

export default function Home(props: GuestHomeProps) {
  const { user, isLoading } = useAuth();

  // Keep the public introduction in the prerendered HTML.
  if (isLoading || !user) return <GuestHome {...props} />;
  return <MemberHome key={user.userId} updates={props.updates} />;
}

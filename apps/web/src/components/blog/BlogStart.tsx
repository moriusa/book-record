"use client";

import Link from "next/link";
import { RiArrowRightLine, RiLockLine } from "react-icons/ri";
import MastIcon from "../layout/MastIcon";
import { useAuth } from "../providers/AuthProvider";
import LoginButton from "../ui/LoginButton";

export default function BlogStart() {
  const { user, isLoading } = useAuth();
  const label = (
    <>
      <MastIcon item="/bookshelf" />
      {user ? "わたしの本棚を開く" : "無料で本棚をつくる"}
      <RiArrowRightLine aria-hidden="true" />
    </>
  );
  if (user)
    return (
      <Link href="/bookshelf" className="journal-start">
        {label}
      </Link>
    );
  return (
    <>
      {isLoading ? (
        <button className="journal-start" disabled>
          ログイン状態を確認中…
        </button>
      ) : (
        <LoginButton className="journal-start" label={label} />
      )}
      <small>
        <RiLockLine aria-hidden="true" />
        Googleでログイン・本棚は非公開
      </small>
    </>
  );
}

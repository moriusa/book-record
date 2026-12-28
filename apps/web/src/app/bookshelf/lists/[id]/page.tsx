"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine, RiDeleteBinLine, RiEditLine } from "react-icons/ri";
import { authFetcher } from "@/lib/fetcher";
import { ListBooks, ListHeader } from "../ListBooks";
import { ListDesign } from "../ListDesign";
import { NameDialog, ListDialog } from "../ListDialog";
import styles from "../lists.module.css";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { PageError } from "@/components/ui/Recovery";
import type { ReadingList } from "@/types/readingList";

export default function ReadingListDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);
  const {
    data: list,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["reading-list", id],
    queryFn: () => authFetcher<ReadingList>(`/reading-lists/${id}`),
  });
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    queryClient.invalidateQueries({ queryKey: ["reading-list", id] });
  };
  const renameMutation = useMutation({
    mutationFn: () =>
      authFetcher(`/reading-lists/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      setIsRenameDialogOpen(false);
      invalidate();
    },
  });
  const removeMutation = useMutation({
    mutationFn: (userBookId: string) =>
      authFetcher(`/reading-lists/${id}/items/${userBookId}`, {
        method: "DELETE",
      }),
    onSuccess: invalidate,
  });
  const deleteMutation = useMutation({
    mutationFn: () =>
      authFetcher(
        `/reading-lists/${id}`,
        { method: "DELETE" },
        { allowNull: true },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
      router.push("/bookshelf/lists");
    },
  });

  if (isLoading) return <ReadingLoader>リストを開いています</ReadingLoader>;
  if (isError || !list)
    return <PageError title="リストを開けませんでした" onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/bookshelf/lists">
          <RiArrowLeftLine aria-hidden="true" />
          リストへ戻る
        </Link>
        <button
          aria-label="リスト名を変更"
          aria-haspopup="dialog"
          type="button"
          onClick={() => {
            renameMutation.reset();
            setTitle(list.title);
            setIsRenameDialogOpen(true);
          }}
        >
          <RiEditLine aria-hidden="true" />
          名前を変更
        </button>
        <button
          aria-label="リストを削除"
          aria-haspopup="dialog"
          type="button"
          onClick={() => {
            deleteMutation.reset();
            setIsDeleteConfirmationOpen(true);
          }}
        >
          <RiDeleteBinLine aria-hidden="true" />
          <span>削除</span>
        </button>
      </div>
      <ListHeader
        title={list.title}
        appearance={list.appearance}
        books={list.items}
      />
      <ListDesign key={id} list={list} />
      <ListBooks
        books={list.items}
        pending={removeMutation.isPending}
        error={removeMutation.isError}
        onReset={removeMutation.reset}
        onRemove={(id, close) =>
          removeMutation.mutate(id, { onSuccess: close })
        }
      />
      {isRenameDialogOpen && (
        <NameDialog
          rename
          title={title}
          onTitleChange={setTitle}
          pending={renameMutation.isPending}
          error={renameMutation.isError}
          onConfirm={() => renameMutation.mutate()}
          onDismiss={() => setIsRenameDialogOpen(false)}
        />
      )}
      {isDeleteConfirmationOpen && (
        <ListDialog
          heading="リストを削除しますか？"
          action="削除する"
          destructive
          pending={deleteMutation.isPending}
          error={deleteMutation.isError}
          onConfirm={() => deleteMutation.mutate()}
          onDismiss={() => setIsDeleteConfirmationOpen(false)}
        >
          <p className={styles.subject}>{list.title}</p>
          <p>リスト内の本や読書記録は削除されません。</p>
        </ListDialog>
      )}
    </div>
  );
}

import BookRecordHeader from "@/components/ui/BookRecordHeader";
import BookRecordSummary from "@/components/ui/BookRecordSummary";
import { getBookDetailsByIsbn } from "@/lib/getBookDetailsByIsbn";
import { AddBookForm } from "./AddBookForm";

type Props = {
  params: Promise<{ isbn: string }>;
};

const Page = async ({ params }: Props) => {
  const { isbn } = await params;
  const book = await getBookDetailsByIsbn(isbn);

  if (!book) {
    return (
      <div className="p-6 text-sm text-[#75817b]">
        本が見つかりませんでした。
      </div>
    );
  }

  return (
    <main className="record-form">
      <BookRecordHeader
        title="本棚に追加する"
        backHref={`/books/${isbn}`}
        backLabel="書籍詳細に戻る"
      />

      <div className="record-form-spread">
        <BookRecordSummary
          label="登録する本"
          title={book.title}
          author={book.author}
          publisher={book.publisherName}
          series={book.seriesName}
          imageUrl={book.largeImageUrl}
        />
        <AddBookForm bookData={book} />
      </div>
    </main>
  );
};

export default Page;

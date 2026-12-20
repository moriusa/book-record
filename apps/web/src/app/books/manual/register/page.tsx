import BookRecordHeader from "@/components/ui/BookRecordHeader";
import ManualBookForm from "./ManualBookForm";

export default function ManualBookRegisterPage() {
  return (
    <main className="record-form">
      <BookRecordHeader
        title="本を手動で登録"
        backHref="/books/search"
        backLabel="本の検索に戻る"
      />
      <ManualBookForm />
    </main>
  );
}

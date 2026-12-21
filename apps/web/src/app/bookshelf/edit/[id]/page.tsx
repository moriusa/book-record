import BookRecordHeader from "@/components/ui/BookRecordHeader";
import EditBookForm from "./EditBookForm";

type Props = {
  params: Promise<{ id: string }>;
};

const Page = async ({ params }: Props) => {
  const { id } = await params;

  return (
    <div className="record-form">
      <BookRecordHeader
        title="読書記録を編集"
        backHref="/bookshelf"
        backLabel="本棚に戻る"
      />

      <EditBookForm key={id} id={id} />
    </div>
  );
};

export default Page;

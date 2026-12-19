import type { ReactNode } from "react";

type Props = {
  details: ReactNode;
  record: ReactNode;
  actions: ReactNode;
  recordFirst: boolean;
};

export default function BookDetailLayout({
  details,
  record,
  actions,
  recordFirst,
}: Props) {
  const detailsColumn = (
    <div
      key="details"
      className="book-text min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"
    >
      {details}
    </div>
  );
  const recordColumn = (
    <div key="record" className="min-w-0 lg:col-start-2 lg:row-start-1">
      {record}
    </div>
  );

  return (
    <div className="book-columns grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,34%)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
      {recordFirst
        ? [recordColumn, detailsColumn]
        : [detailsColumn, recordColumn]}
      <div className="min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
        {actions}
      </div>
    </div>
  );
}

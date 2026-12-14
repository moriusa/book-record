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
      className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"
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
    <div className="mt-4 grid items-start gap-6 sm:mt-6 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-4">
      {recordFirst
        ? [recordColumn, detailsColumn]
        : [detailsColumn, recordColumn]}
      <div className="min-w-0 space-y-4 lg:col-start-2 lg:row-start-2">
        {actions}
      </div>
    </div>
  );
}

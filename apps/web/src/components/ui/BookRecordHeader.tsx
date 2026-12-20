import Link from "next/link";
import { RiArrowLeftLine } from "react-icons/ri";
import "./journal.css";

type Props = {
  title: string;
  backHref: string;
  backLabel: string;
};

export default function BookRecordHeader({
  title,
  backHref,
  backLabel,
}: Props) {
  return (
    <header className="record-form-header">
      <Link href={backHref}>
        <RiArrowLeftLine aria-hidden="true" />
        {backLabel}
      </Link>
      <h1>
        <span aria-hidden="true" />
        {title}
        <span aria-hidden="true" />
      </h1>
    </header>
  );
}

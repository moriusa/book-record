"use client";

import Link from "next/link";
import { LuBookPlus } from "react-icons/lu";

export const AddBookLabel = () => (
  <>
    <LuBookPlus className="text-xl text-[#f8d68f]" aria-hidden="true" />
    本棚に追加
  </>
);

type Props = {
  isbn: string;
};

export const AddToBookshelfButton = ({ isbn }: Props) => (
  <Link href={`/books/${isbn}/register`} className="book-primary">
    <AddBookLabel />
  </Link>
);

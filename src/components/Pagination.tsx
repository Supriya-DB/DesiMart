import Link from "next/link";

type PaginationProps = {
  basePath: string;
  currentPage: number;
  totalPages: number;
};

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | "...")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push("...");
    }
    result.push(page);
  });

  return result;
}

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) =>
    page === 1 ? basePath : `${basePath}?page=${page}`;

  const baseClass =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium";
  const disabledClass = `${baseClass} cursor-not-allowed text-gray-300`;

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className={`${baseClass} bg-white hover:bg-gray-50`}>
          ← Prev
        </Link>
      ) : (
        <span className={disabledClass}>← Prev</span>
      )}

      {getPageNumbers(currentPage, totalPages).map((item, index) =>
        item === "..." ? (
          <span key={`gap-${index}`} className="flex h-10 items-center px-1 text-gray-400">
            …
          </span>
        ) : item === currentPage ? (
          <span
            key={item}
            aria-current="page"
            className={`${baseClass} border-[#176B45] bg-[#176B45] text-white`}
          >
            {item}
          </span>
        ) : (
          <Link key={item} href={hrefFor(item)} className={`${baseClass} bg-white hover:bg-gray-50`}>
            {item}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link href={hrefFor(currentPage + 1)} className={`${baseClass} bg-white hover:bg-gray-50`}>
          Next →
        </Link>
      ) : (
        <span className={disabledClass}>Next →</span>
      )}
    </nav>
  );
}
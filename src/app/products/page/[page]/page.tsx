
import { notFound } from "next/navigation";
import ProductListing from "@/components/ProductListing";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

type Props = {
  params: Promise<{ page: string }>;
};

export async function generateStaticParams() {
  const totalProducts = await prisma.product.count({
    where: { isActive: true },
  });

  const totalPages = Math.ceil(totalProducts / 12);

  return Array.from({ length: totalPages }, (_, index) => ({
    page: String(index + 2),
  }));
}

export default async function PaginatedProductsPage({
  params,
}: Props) {
  const { page } = await params;
  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 2) {
    notFound();
  }

  return <ProductListing page={pageNumber} />;
}

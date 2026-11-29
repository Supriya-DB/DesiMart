import ProductListing from "@/components/ProductListing";

export const revalidate = 60;

export default function Home() {
  return <ProductListing page={1} />;
}
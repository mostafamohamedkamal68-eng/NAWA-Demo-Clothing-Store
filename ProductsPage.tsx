import { useSearchParams } from "react-router-dom";
import ProductsApi from "./Api/ProductsApi.tsx";

export default function ProductsPage({ view }) {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  return <ProductsApi key={category || "all"} view={view} query={searchParams.get("q") || ""} category={category} />;
}

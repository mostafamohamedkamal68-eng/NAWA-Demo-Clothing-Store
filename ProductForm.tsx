import { useState, type ChangeEvent, type FormEvent } from "react";
import type { ShopProduct } from "../../types.ts";
import { productCategories } from "../../data/productCategories.ts";
import { useSaveProduct } from "./useProducts.ts";

const emptyProduct = { name: "", category: "T-shirts", collection: "New Arrivals", price: "", originalPrice: "", image: "", description: "" };

type Props = { product?: ShopProduct; onCancel?: () => void; onDone?: () => void };

export default function ProductForm({ product: original, onCancel, onDone }: Props) {
  const saveProduct = useSaveProduct();
  const [product, setProduct] = useState<Record<string, any>>(original || emptyProduct);
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await saveProduct.mutateAsync({ id: original?.id, values: { ...product, price: Number(product.price), originalPrice: product.originalPrice ? Number(product.originalPrice) : null } });
      if (!original) setProduct(emptyProduct);
      onDone?.();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this product.");
    }
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <label>Piece name<input name="name" value={product.name} onChange={handleChange} required maxLength={80} placeholder="e.g. The weekend shirt" /></label>
      <div className="product-form__row">
        <label>Category<select name="category" value={product.category} onChange={handleChange}>{productCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Collection<select name="collection" value={product.collection || "New Arrivals"} onChange={handleChange}><option>New Arrivals</option><option>Top Selling</option></select></label>
      </div>
      <div className="product-form__row">
        <label>Price (USD)<input name="price" type="number" value={product.price} onChange={handleChange} min="1" step="1" required /></label>
        <label>Previous price<input name="originalPrice" type="number" value={product.originalPrice ?? ""} onChange={handleChange} min="0" step="1" /></label>
      </div>
      <label>Image URL<input name="image" type="url" value={product.image ?? ""} onChange={handleChange} placeholder="https://…" /></label>
      <label>Short description<textarea name="description" value={product.description ?? ""} onChange={handleChange} rows={3} maxLength={240} placeholder="What makes this piece worth keeping?" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="product-form__actions">
        <button className="button button--dark" type="submit" disabled={saveProduct.isPending}>{saveProduct.isPending ? "Saving…" : original ? "Save changes" : "Add to collection"}</button>
        <button className="button button--light" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

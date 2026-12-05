import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { shopApi } from "./shopApi.ts";


export const productQueryKey = ["products"];
type SaveProductInput = { id?: string; values: Record<string, any> };

export function useProducts() {
  return useQuery({
    queryKey: productQueryKey,
    queryFn: shopApi.getProducts,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, SaveProductInput>({
    mutationFn: ({ id, values }) => id == null ? shopApi.createProduct(values) : shopApi.updateProduct({ id, values }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productQueryKey }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shopApi.deleteProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productQueryKey }),
  });
}

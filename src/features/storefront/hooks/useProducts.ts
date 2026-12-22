import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoryApi } from '../api/categoryApi.ts'
import { productApi } from '../api/productApi.ts'
import { queryKeys } from '../../../lib/queryKeys.ts'
import type {
  AdjustStockRequest,
  CreateProductRequest,
  ProductsListParams,
  UpdateProductRequest,
} from '../types/product.ts'

export function useProductsList(params: ProductsListParams) {
  return useQuery({
    queryKey: queryKeys.products.list(params as Record<string, unknown>),
    queryFn: () => productApi.getList(params),
    placeholderData: (prev) => prev,
  })
}

export function useProductDetail(productId?: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId ?? ''),
    queryFn: () => productApi.getById(productId!),
    enabled: Boolean(productId),
  })
}

export function useCategoryOptions() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => categoryApi.getAll(),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateProductRequest) => productApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    },
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      productId,
      payload,
    }: {
      productId: string
      payload: UpdateProductRequest
    }) => productApi.update(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
    },
  })
}

export function useAdjustProductStock() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      productId,
      payload,
    }: {
      productId: string
      payload: AdjustStockRequest
    }) => productApi.adjustStock(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (productId: string) => productApi.remove(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    },
  })
}

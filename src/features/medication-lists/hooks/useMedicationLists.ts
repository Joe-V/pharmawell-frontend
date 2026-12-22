import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { isCustomerRole } from '../../auth/types/auth.ts'
import { queryKeys } from '../../../lib/queryKeys.ts'
import { medicationListApi } from '../api/medicationListApi.ts'
import type {
  CreateMedicationListRequest,
  OrderMedicationListRequest,
  UpdateMedicationListRequest,
} from '../types/medicationList.ts'

export function useMedicationLists() {
  const { user } = useAuth()
  const isCustomer = isCustomerRole(user?.role)

  return useQuery({
    queryKey: queryKeys.medicationLists.all,
    queryFn: medicationListApi.getAll,
    enabled: isCustomer,
  })
}

export function useMedicationList(listId?: number) {
  const listsQuery = useMedicationLists()
  const list = listsQuery.data?.find((item) => item.listId === listId)

  return {
    ...listsQuery,
    data: list,
    isNotFound: Boolean(
      listId !== undefined &&
        !listsQuery.error &&
        !listsQuery.isLoading &&
        !listsQuery.isFetching &&
        !list
    ),
  }
}

function invalidateMedicationListViews(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.medicationLists.all })
}

export function useCreateMedicationList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateMedicationListRequest) => medicationListApi.create(payload),
    onSuccess: () => invalidateMedicationListViews(queryClient),
  })
}

export function useUpdateMedicationList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      listId,
      payload,
    }: {
      listId: number
      payload: UpdateMedicationListRequest
    }) => medicationListApi.update(listId, payload),
    onSuccess: () => invalidateMedicationListViews(queryClient),
  })
}

export function useDeleteMedicationList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (listId: number) => medicationListApi.remove(listId),
    onSuccess: () => invalidateMedicationListViews(queryClient),
  })
}

export function useOrderMedicationList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      listId,
      payload,
    }: {
      listId: number
      payload: OrderMedicationListRequest
    }) => medicationListApi.order(listId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all })
      invalidateMedicationListViews(queryClient)
    },
  })
}

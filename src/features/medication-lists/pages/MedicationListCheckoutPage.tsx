import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { AlertCircle, ArrowLeft, CircleDollarSign, FileText, Lock, MapPin, Pill, Truck } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { ApiException } from '../../../types/api.ts'
import { formatEgp } from '../../../lib/formatters'
import { ESTIMATED_DELIVERY_FEE } from '../../../lib/commerce.ts'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { useMedicationList, useOrderMedicationList } from '../hooks/useMedicationLists.ts'
import { medicationListCheckoutSchema, type MedicationListCheckoutValues } from '../schemas/medicationListSchema.ts'
import { MedicationListPricingSummary } from '../components/MedicationListPricingSummary.tsx'

export function MedicationListCheckoutPage() {
  const { user } = useAuth()
  const { listId: listIdParam } = useParams<{ listId: string }>()
  const navigate = useNavigate()
  const parsedListId = Number(listIdParam)
  const validListId = Number.isInteger(parsedListId) && parsedListId > 0
  const listQuery = useMedicationList(validListId ? parsedListId : undefined)
  const orderMutation = useOrderMedicationList()
  const list = listQuery.data
  const requiresPrescription = Boolean(list?.items.some((item) => item.requiresPrescription))
  const schema = useMemo(() => medicationListCheckoutSchema(requiresPrescription), [requiresPrescription])
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MedicationListCheckoutValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      shippingAddress: '',
      phoneNumber: user?.phoneNumber ?? '',
      prescriptionNote: '',
    },
  })

  useEffect(() => {
    reset({ shippingAddress: '', phoneNumber: user?.phoneNumber ?? '', prescriptionNote: '' })
  }, [reset, user?.phoneNumber])

  const handlePlaceOrder = async (values: MedicationListCheckoutValues) => {
    if (!list || orderMutation.isPending) return
    try {
      const order = await orderMutation.mutateAsync({
        listId: list.listId,
        payload: {
          shippingAddress: values.shippingAddress.trim(),
          phoneNumber: values.phoneNumber.trim() || undefined,
          prescriptionNote: values.prescriptionNote?.trim() || undefined,
        },
      })
      navigate(`/my-orders/${order.orderId}`, { replace: true, state: { orderPlaced: true } })
    } catch {
      // The API error is rendered in the page banner.
    }
  }

  if (!validListId || listQuery.isNotFound) {
    return <main className="mx-auto grid min-h-96 max-w-3xl place-items-center px-5 py-16 text-center"><div><AlertCircle className="mx-auto h-11 w-11 text-primary" /><h1 className="mt-4 text-2xl font-bold text-foreground">Medication list not found</h1><p className="mt-1 text-sm text-muted-foreground">Return to your saved lists and choose an available list.</p><Link to="/medication-lists" className="mt-5 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">Back to My Lists</Link></div></main>
  }
  if (listQuery.isLoading) return <main className="mx-auto max-w-[1600px] px-5 py-10 sm:px-8 xl:px-10"><div className="h-96 animate-pulse rounded-3xl bg-muted/40" /></main>
  if (listQuery.error || !list) {
    const message = listQuery.error instanceof ApiException ? listQuery.error.message : 'Could not load this medication list.'
    return <main className="mx-auto grid min-h-96 max-w-3xl place-items-center px-5 py-16 text-center"><div><AlertCircle className="mx-auto h-11 w-11 text-destructive" /><h1 className="mt-4 text-2xl font-bold text-foreground">Could not load checkout</h1><p className="mt-1 text-sm text-muted-foreground">{message}</p><Button variant="secondary" className="mt-5" onClick={() => void listQuery.refetch()}>Retry</Button></div></main>
  }

  const deliveryAmount = list.items.length ? ESTIMATED_DELIVERY_FEE : 0
  const grandTotal = list.estimatedTotal + deliveryAmount
  const errorMessage = orderMutation.error instanceof ApiException ? orderMutation.error.message : orderMutation.error ? 'Could not place this order. Please review the list and try again.' : null

  return (
    <main className="pb-16">
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-primary-soft/40">
        <div className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 xl:px-10">
          <Link to={`/medication-lists/${list.listId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> Back to {list.title}</Link>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Order Medication List</h1>
          <p className="mt-1 text-sm text-muted-foreground">Confirm delivery details for <strong className="text-foreground">{list.title}</strong>.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        <form id="medication-list-checkout-form" onSubmit={handleSubmit(handlePlaceOrder)} noValidate className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            {errorMessage ? <div className="flex items-start gap-2 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-sm font-medium text-destructive-soft-foreground"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /><div><p>{errorMessage}</p><button type="button" onClick={() => void listQuery.refetch()} className="mt-2 cursor-pointer text-xs font-bold underline">Refresh list data</button></div></div> : null}
            <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary"><MapPin className="h-4 w-4" /></span>Delivery details</h2>
              <div className="mt-4 space-y-4">
                <Input label="Full Delivery Address" required maxLength={300} placeholder="Street name, building number, apartment/floor, city" error={errors.shippingAddress?.message} {...register('shippingAddress')} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label="Contact Phone Number" type="tel" maxLength={20} placeholder="+20 10 1234 5678" helperText="Optional if we can use another contact method." error={errors.phoneNumber?.message} {...register('phoneNumber')} />
                  <Input label="Account Email" disabled defaultValue={user?.email ?? ''} helperText="Receipt and status updates will be sent here." />
                </div>
              </div>
            </section>

            {requiresPrescription ? <section className="rounded-2xl border border-warning-border bg-warning-soft/70 p-6"><div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-warning"><FileText className="h-5 w-5" /></span><div><h2 className="text-base font-bold text-warning-soft-foreground">Prescription verification required</h2><p className="mt-0.5 text-xs text-muted-foreground">Add your doctor reference, clinic name, or prescription code.</p></div></div><div className="mt-4 flex flex-col gap-1.5"><label htmlFor="medication-list-prescription-note" className="text-sm font-semibold text-foreground">Prescription Reference / Doctor Note<span className="ml-1 text-destructive">*</span></label><textarea id="medication-list-prescription-note" rows={4} maxLength={1000} placeholder="e.g., Dr. Samir Mahmoud — Clinic Rx #88412" aria-invalid={Boolean(errors.prescriptionNote)} className={`w-full rounded-xl border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-subtle-foreground focus:outline-none focus:ring-3 ${errors.prescriptionNote ? 'border-destructive focus:border-destructive focus:ring-destructive/20' : 'border-input focus:border-ring focus:ring-focus-halo'}`} {...register('prescriptionNote')} />{errors.prescriptionNote?.message ? <p className="text-xs font-medium text-destructive">{errors.prescriptionNote.message}</p> : null}</div></section> : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-primary/30 bg-primary-soft/40 p-5"><div className="flex items-center gap-3"><Truck className="h-5 w-5 text-primary" /><div><p className="text-sm font-bold text-foreground">Standard Delivery</p><p className="text-xs text-muted-foreground">Arrives within 1–2 days · EGP 25.00</p></div></div></div><div className="rounded-2xl border border-primary/30 bg-primary-soft/40 p-5"><div className="flex items-center gap-3"><CircleDollarSign className="h-5 w-5 text-primary" /><div><p className="text-sm font-bold text-foreground">Cash on Delivery</p><p className="text-xs text-muted-foreground">Pay upon receiving your order</p></div></div></div></div>
          </div>

          <aside className="h-fit space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs"><h2 className="border-b border-border pb-3.5 text-lg font-bold text-foreground">{list.title} ({list.items.length})</h2><div className="max-h-80 divide-y divide-border overflow-y-auto pr-1">{list.items.map((item) => <div key={`${item.productId}-${item.productName}`} className="flex items-center gap-3 py-3 text-sm"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40"><Pill className="h-5 w-5 text-primary" /></div><div className="min-w-0 flex-1"><p className="truncate font-semibold text-foreground">{item.productName}</p><p className="text-xs text-muted-foreground">{item.quantity} × {formatEgp(item.unitPrice)}</p></div><strong className="text-right text-sm tabular-nums">{formatEgp(item.quantity * item.unitPrice)}</strong></div>)}</div><div className="mt-4"><MedicationListPricingSummary subtotal={list.estimatedTotal} deliveryFee={deliveryAmount} total={grandTotal} /></div><Button type="submit" form="medication-list-checkout-form" size="lg" fullWidth isLoading={orderMutation.isPending} leftIcon={<Lock className="h-4 w-4" />} className="mt-5">Confirm &amp; Place Order</Button><p className="mt-3 text-center text-xs text-muted-foreground">The backend checks current stock, prescription requirements and final pricing when submitted.</p></div>
          </aside>
        </form>
      </section>
    </main>
  )
}

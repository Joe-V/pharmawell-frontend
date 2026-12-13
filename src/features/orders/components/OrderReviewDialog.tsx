import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, X, XCircle } from 'lucide-react'
import { Button } from '../../../components/ui/Button'

type OrderReviewDialogProps = {
  open: boolean
  orderId: number | null
  mode: 'approve' | 'reject'
  requiresPrescription?: boolean
  isLoading?: boolean
  errorMessage?: string | null
  onConfirm: (payload: { approve: boolean; reason?: string }) => void
  onClose: () => void
}

export function OrderReviewDialog({
  open,
  orderId,
  mode,
  requiresPrescription = false,
  isLoading = false,
  errorMessage,
  onConfirm,
  onClose,
}: OrderReviewDialogProps) {
  const titleId = useId()
  const reasonId = useId()
  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, isLoading, onClose])

  if (!open || !orderId) return null

  const isApprove = mode === 'approve'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isApprove && reason.trim().length < 3) {
      setValidationError('Please enter a brief rejection reason (at least 3 characters).')
      return
    }
    setValidationError('')
    onConfirm({
      approve: isApprove,
      reason: isApprove ? undefined : reason.trim(),
    })
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-overlay"
        onClick={isLoading ? undefined : onClose}
      />

      <form
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[92vw] rounded-2xl border border-border bg-card p-6 shadow-xl animate-dialog-in sm:max-w-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={
                isApprove
                  ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success'
                  : 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive-soft text-destructive'
              }
            >
              {isApprove ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </span>
            <div>
              <h3 id={titleId} className="text-base font-bold text-foreground">
                {isApprove
                  ? `Approve Order #${orderId}`
                  : `Reject Order #${orderId}`}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {isApprove
                  ? requiresPrescription
                    ? 'Confirm you verified the prescription note and approve this order for dispatch.'
                    : 'Confirm and approve this order for fulfillment.'
                  : 'Rejecting will cancel the order and restore all reserved stock.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isApprove && (
          <div className="mt-4 flex flex-col gap-1.5">
            <label
              htmlFor={reasonId}
              className="text-sm font-semibold text-foreground"
            >
              Rejection Reason<span className="ml-1 text-destructive">*</span>
            </label>
            <textarea
              id={reasonId}
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (validationError) setValidationError('')
              }}
              placeholder="e.g., Prescription note is missing or unclear."
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-focus-halo"
            />
            {validationError ? (
              <p className="text-xs font-medium text-destructive">
                {validationError}
              </p>
            ) : null}
          </div>
        )}

        {errorMessage ? (
          <div className="mt-4 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-soft-foreground">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={isApprove ? 'primary' : 'destructive'}
            isLoading={isLoading}
          >
            {isApprove ? 'Approve Order' : 'Reject Order'}
          </Button>
        </div>
      </form>
    </div>,
    document.body
  )
}

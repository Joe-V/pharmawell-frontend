import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import type { Order } from '../types/order.ts'
import { generateOrderReceipt } from '../utils/generateOrderReceipt.ts'

export function ReceiptActions({ order }: { order: Order }) {
  const [busyAction, setBusyAction] = useState<'download' | 'print' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleDownload = async () => {
    setBusyAction('download')
    setError(null)
    try {
      const document = await generateOrderReceipt(order)
      document.save(`PharmaWell-Order-${order.orderId}.pdf`)
    } catch {
      setError('Could not generate the receipt. Please try again.')
    } finally {
      setBusyAction(null)
    }
  }

  const handlePrint = async () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setError('Please allow pop-ups to print the receipt.')
      return
    }

    printWindow.document.write('<p style="font-family: sans-serif; padding: 24px">Preparing receipt…</p>')
    setBusyAction('print')
    setError(null)
    try {
      const document = await generateOrderReceipt(order)
      document.autoPrint()
      const pdfUrl = document.output('bloburl')
      printWindow.location.href = pdfUrl.toString()
    } catch {
      printWindow.close()
      setError('Could not generate the receipt. Please try again.')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Download className="h-4 w-4" />}
        isLoading={busyAction === 'download'}
        disabled={busyAction !== null}
        onClick={() => void handleDownload()}
      >
        Download Receipt
      </Button>
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Printer className="h-4 w-4" />}
        isLoading={busyAction === 'print'}
        disabled={busyAction !== null}
        onClick={() => void handlePrint()}
      >
        Print Receipt
      </Button>
      {error ? <span className="text-xs font-medium text-destructive">{error}</span> : null}
    </div>
  )
}

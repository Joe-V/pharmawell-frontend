import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatEgp, formatOrderDateTime } from '../../../lib/formatters'
import { getOrderPricing } from './orderPricing.ts'
import type { Order } from '../types/order.ts'

const BRAND = { red: 56, green: 85, blue: 166 } as const
const INK = { red: 31, green: 41, blue: 55 } as const
const MUTED = { red: 100, green: 116, blue: 139 } as const
const BORDER = { red: 226, green: 232, blue: 240 } as const

type AutoTableDocument = jsPDF & {
  lastAutoTable?: { finalY: number }
}

function valueOrDash(value: string | null | undefined): string {
  return value?.trim() || '—'
}

async function loadLogoDataUrl(): Promise<string | null> {
  try {
    const response = await fetch('/pharmawell-logo.png')
    if (!response.ok) return null

    const blob = await response.blob()
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result)
        else reject(new Error('Could not read the PharmaWell logo.'))
      }
      reader.onerror = () => reject(reader.error ?? new Error('Could not read the PharmaWell logo.'))
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

function drawLabelValue(
  document: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number
): number {
  document.setFont('helvetica', 'bold')
  document.setFontSize(7.5)
  document.setTextColor(MUTED.red, MUTED.green, MUTED.blue)
  document.text(label.toUpperCase(), x, y)

  document.setFont('helvetica', 'normal')
  document.setFontSize(8.5)
  document.setTextColor(INK.red, INK.green, INK.blue)
  const lines = document.splitTextToSize(value, width) as string[]
  document.text(lines, x, y + 4)
  return y + 4 + lines.length * 3.5
}

function drawPageFooter(document: jsPDF, orderId: number, page: number): void {
  const pageWidth = document.internal.pageSize.getWidth()
  const pageHeight = document.internal.pageSize.getHeight()
  document.setDrawColor(BORDER.red, BORDER.green, BORDER.blue)
  document.line(12, pageHeight - 15, pageWidth - 12, pageHeight - 15)
  document.setFont('helvetica', 'normal')
  document.setFontSize(7)
  document.setTextColor(MUTED.red, MUTED.green, MUTED.blue)
  document.text('Thank you for shopping with PharmaWell.', 12, pageHeight - 9)
  document.text(`Order reference: #${orderId}`, pageWidth / 2, pageHeight - 9, {
    align: 'center',
  })
  document.text(`Page ${page}`, pageWidth - 12, pageHeight - 9, { align: 'right' })
}

export async function generateOrderReceipt(order: Order): Promise<jsPDF> {
  const document = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
  const pageWidth = document.internal.pageSize.getWidth()
  const pageHeight = document.internal.pageSize.getHeight()
  const margin = 12
  const contentWidth = pageWidth - margin * 2
  const pricing = getOrderPricing(order)
  const logoDataUrl = await loadLogoDataUrl()

  document.setProperties({
    title: `PharmaWell Order #${order.orderId}`,
    subject: 'PharmaWell order receipt',
    author: 'PharmaWell',
    creator: 'PharmaWell',
  })

  if (logoDataUrl) {
    document.addImage(logoDataUrl, 'PNG', margin, margin, 16, 16)
  } else {
    document.setFillColor(BRAND.red, BRAND.green, BRAND.blue)
    document.circle(margin + 8, margin + 8, 8, 'F')
  }

  document.setFont('helvetica', 'bold')
  document.setFontSize(17)
  document.setTextColor(BRAND.red, BRAND.green, BRAND.blue)
  document.text('PharmaWell', margin + 21, margin + 7)
  document.setFont('helvetica', 'normal')
  document.setFontSize(7.5)
  document.setTextColor(MUTED.red, MUTED.green, MUTED.blue)
  document.text('Online Pharmacy & Healthcare Store', margin + 21, margin + 12)
  document.setFont('helvetica', 'bold')
  document.setFontSize(10)
  document.setTextColor(INK.red, INK.green, INK.blue)
  document.text('Order Receipt', pageWidth - margin, margin + 5, { align: 'right' })
  document.setFont('helvetica', 'normal')
  document.setFontSize(8)
  document.setTextColor(MUTED.red, MUTED.green, MUTED.blue)
  document.text(`#${order.orderId}`, pageWidth - margin, margin + 10, { align: 'right' })
  document.text(formatOrderDateTime(order.createdAt), pageWidth - margin, margin + 14, {
    align: 'right',
  })

  let y = margin + 25
  document.setDrawColor(BORDER.red, BORDER.green, BORDER.blue)
  document.line(margin, y, pageWidth - margin, y)
  y += 8

  document.setFont('helvetica', 'bold')
  document.setFontSize(8.5)
  document.setTextColor(INK.red, INK.green, INK.blue)
  document.text('ORDER INFORMATION', margin, y)
  document.setFont('helvetica', 'normal')
  document.setFontSize(8.5)
  document.text('Payment: Cash on Delivery', pageWidth - margin, y + 5, { align: 'right' })
  y += 16

  const columnGap = 8
  const columnWidth = (contentWidth - columnGap) / 2
  y = drawLabelValue(document, 'Customer', valueOrDash(order.customerName), margin, y, columnWidth)
  drawLabelValue(
    document,
    'Delivery address',
    valueOrDash(order.shippingAddress),
    margin + columnWidth + columnGap,
    y - 8,
    columnWidth
  )
  y = drawLabelValue(document, 'Email', valueOrDash(order.customerEmail), margin, y + 5, columnWidth)
  drawLabelValue(
    document,
    'Delivery method',
    'Standard Delivery',
    margin + columnWidth + columnGap,
    y - 8,
    columnWidth
  )
  y = drawLabelValue(document, 'Phone', valueOrDash(order.phoneNumber), margin, y + 5, columnWidth)
  y += 4

  if (order.prescriptionNote || order.requiresPrescription) {
    document.setFillColor(248, 250, 252)
    document.roundedRect(margin, y, contentWidth, 13, 2, 2, 'F')
    document.setFont('helvetica', 'bold')
    document.setFontSize(7.5)
    document.setTextColor(INK.red, INK.green, INK.blue)
    document.text('PRESCRIPTION NOTE', margin + 4, y + 5)
    document.setFont('helvetica', 'normal')
    document.setFontSize(7.5)
    document.text(
      document.splitTextToSize(valueOrDash(order.prescriptionNote), contentWidth - 40) as string[],
      margin + 4,
      y + 9
    )
    y += 18
  }

  document.setFont('helvetica', 'bold')
  document.setFontSize(9)
  document.setTextColor(INK.red, INK.green, INK.blue)
  document.text('ORDER ITEMS', margin, y)
  y += 3

  autoTable(document, {
    startY: y,
    margin: { left: margin, right: margin, top: margin, bottom: 21 },
    head: [['Product', 'Unit price', 'Qty', 'Line total']],
    body: order.items.map((item) => [
      `${valueOrDash(item.name)}${item.requiresPrescription ? ' [Rx]' : ''}`,
      formatEgp(item.unitPrice),
      String(item.quantity),
      formatEgp(item.lineTotal),
    ]),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      textColor: [INK.red, INK.green, INK.blue],
      lineColor: [BORDER.red, BORDER.green, BORDER.blue],
      lineWidth: 0.2,
      cellPadding: 2.2,
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: [BRAND.red, BRAND.green, BRAND.blue],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 54 },
      1: { cellWidth: 26, halign: 'right' },
      2: { cellWidth: 14, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    showHead: 'everyPage',
  })

  const finalY = (document as AutoTableDocument).lastAutoTable?.finalY ?? y + 10
  let summaryY = finalY + 8
  if (summaryY > pageHeight - 42) {
    document.addPage()
    summaryY = margin
  }

  document.setDrawColor(BORDER.red, BORDER.green, BORDER.blue)
  document.line(pageWidth - margin - 62, summaryY, pageWidth - margin, summaryY)
  document.setFontSize(8)
  document.setFont('helvetica', 'normal')
  document.setTextColor(MUTED.red, MUTED.green, MUTED.blue)
  document.text('Subtotal', pageWidth - margin - 62, summaryY + 6)
  document.text(formatEgp(pricing.subtotal), pageWidth - margin, summaryY + 6, { align: 'right' })
  document.text('Delivery fee', pageWidth - margin - 62, summaryY + 11)
  document.text(formatEgp(pricing.deliveryFee), pageWidth - margin, summaryY + 11, { align: 'right' })
  document.setFont('helvetica', 'bold')
  document.setFontSize(10)
  document.setTextColor(BRAND.red, BRAND.green, BRAND.blue)
  document.text('Grand total', pageWidth - margin - 62, summaryY + 19)
  document.text(formatEgp(pricing.totalPrice), pageWidth - margin, summaryY + 19, { align: 'right' })

  const pageCount = document.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    document.setPage(page)
    drawPageFooter(document, order.orderId, page)
  }

  return document
}

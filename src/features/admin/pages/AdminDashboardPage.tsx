import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Clock,
  FileText,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'
import { OrderStatusBadge } from '../../orders/components/OrderStatusBadge.tsx'
import { PrescriptionBadge, StockBadge } from '../../../components/shared'
import { Button } from '../../../components/ui/Button'
import { useAdminDashboard } from '../hooks/useAdminDashboard.ts'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { DEFAULT_LOW_STOCK_THRESHOLD, formatEgp } from '../../../lib/formatters'
import { ApiException } from '../../../types/api'
import { OrderStatus } from '../../orders/types/order.ts'

function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function AdminDashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const dashboardQuery = useAdminDashboard({
    recentOrdersLimit: 10,
    productsLimit: 12,
  })

  const data = dashboardQuery.data

  const lowStockProducts = useMemo(() => {
    const items = data?.products ?? []
    return [...items]
      .filter((p) => p.stockQuantity <= DEFAULT_LOW_STOCK_THRESHOLD)
      .sort((a, b) => a.stockQuantity - b.stockQuantity)
  }, [data?.products])

  const statusCounts = useMemo(() => {
    const orders = data?.recentOrders ?? []
    return {
      pending: orders.filter((o) => o.status === OrderStatus.PendingApproval).length,
      confirmed: orders.filter((o) => o.status === OrderStatus.Confirmed).length,
      delivery: orders.filter((o) => o.status === OrderStatus.OutForDelivery).length,
      delivered: orders.filter((o) => o.status === OrderStatus.Delivered).length,
      cancelled: orders.filter((o) => o.status === OrderStatus.Cancelled).length,
    }
  }, [data?.recentOrders])

  const errorMessage =
    dashboardQuery.error instanceof ApiException
      ? dashboardQuery.error.message
      : dashboardQuery.error
        ? 'Could not load dashboard metrics.'
        : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Admin'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Pharmacy Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live snapshot of orders, prescription reviews, and inventory levels.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          isLoading={dashboardQuery.isFetching}
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={() => dashboardQuery.refetch()}
        >
          Refresh Data
        </Button>
      </div>

      {errorMessage ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => dashboardQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : null}

      {/* 4 Server KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Link
          to="/admin/products"
          className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Total Products
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
            {dashboardQuery.isLoading ? '—' : (data?.totalProducts ?? 0)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
            Manage inventory <ArrowRight className="h-3.5 w-3.5" />
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Total Orders
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-soft text-secondary-soft-foreground">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
            {dashboardQuery.isLoading ? '—' : (data?.totalOrders ?? 0)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
            View all orders <ArrowRight className="h-3.5 w-3.5" />
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pending Approval
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pending-bg text-pending">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
            {dashboardQuery.isLoading ? '—' : (data?.pendingApprovalOrders ?? 0)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Orders awaiting review
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Prescription Orders
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-prescription-bg text-prescription">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
            {dashboardQuery.isLoading ? '—' : (data?.prescriptionOrders ?? 0)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Orders with Rx items
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Recent Delivered Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-soft text-success">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-foreground tabular-nums">
            {dashboardQuery.isLoading ? '—' : data ? formatEgp(data.revenue) : '—'}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Up to 10 delivered orders by creation date
          </p>
        </Link>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders Table Card */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-foreground">Recent Orders</h2>
              <p className="text-xs text-muted-foreground">
                Latest {data?.recentOrders.length ?? 0} orders · recent-order status statistics
              </p>
            </div>
            <Link to="/admin/orders">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                All Orders
              </Button>
            </Link>
          </div>

          {dashboardQuery.isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : (data?.recentOrders.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No orders have been placed yet.
            </div>
          ) : (
            <div className="divide-y divide-grid-divider">
              {data?.recentOrders.map((order) => (
                <button
                  key={order.orderId}
                  type="button"
                  onClick={() => navigate(`/admin/orders/${order.orderId}`)}
                  className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-grid-row-hover"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-foreground tabular-nums">
                        #{order.orderId}
                      </span>
                      <span className="truncate text-sm font-semibold text-foreground">
                        {order.customerName}
                      </span>
                      <PrescriptionBadge
                        requiresPrescription={order.requiresPrescription}
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} ·{' '}
                      {formatShortDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="min-w-0 text-right text-sm font-bold text-foreground tabular-nums">
                      {formatEgp(order.totalPrice)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Recent Status Mix + Low Stock Watch */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Status Breakdown from Recent Orders */}
          <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold text-foreground">
              Recent Order Statuses
            </h2>
            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-pending-bg px-3 py-2.5 text-pending">
                <span className="block font-semibold">Pending</span>
                <span className="text-lg font-extrabold tabular-nums">
                  {statusCounts.pending}
                </span>
              </div>
              <div className="rounded-xl bg-confirmed-bg px-3 py-2.5 text-confirmed">
                <span className="block font-semibold">Confirmed</span>
                <span className="text-lg font-extrabold tabular-nums">
                  {statusCounts.confirmed}
                </span>
              </div>
              <div className="rounded-xl bg-delivery-bg px-3 py-2.5 text-delivery">
                <span className="block font-semibold">Out for Delivery</span>
                <span className="text-lg font-extrabold tabular-nums">
                  {statusCounts.delivery}
                </span>
              </div>
              <div className="rounded-xl bg-delivered-bg px-3 py-2.5 text-delivered">
                <span className="block font-semibold">Delivered</span>
                <span className="text-lg font-extrabold tabular-nums">
                  {statusCounts.delivered}
                </span>
              </div>
            </div>
            {statusCounts.cancelled > 0 ? (
              <div className="flex items-center justify-between rounded-xl bg-cancelled-bg px-3 py-2 text-xs font-semibold text-cancelled">
                <span>Cancelled</span>
                <span className="tabular-nums">{statusCounts.cancelled}</span>
              </div>
            ) : null}
          </section>

          {/* Low-Stock Alerts */}
          <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <h2 className="text-base font-bold text-foreground">
                  Low Stock Alerts
                </h2>
              </div>
              <Link
                to="/admin/products"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Inventory
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="rounded-xl border border-border bg-muted/40 px-3.5 py-3 text-xs text-muted-foreground">
                All sampled products are well stocked (above{' '}
                {DEFAULT_LOW_STOCK_THRESHOLD} units).
              </p>
            ) : (
              <div className="space-y-2.5">
                {lowStockProducts.slice(0, 6).map((product) => (
                  <div
                    key={product.productId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {product.name}
                      </p>
                      <div className="mt-1">
                        <StockBadge
                          quantity={product.stockQuantity}
                          threshold={DEFAULT_LOW_STOCK_THRESHOLD}
                          showCount
                        />
                      </div>
                    </div>

                    <Link to={`/admin/products?restock=${product.productId}`}>
                      <Button variant="outline" size="sm">
                        Restock
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

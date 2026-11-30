import { useState } from 'react'
import {
  AlertCircle,
  Calendar,
  Coins,
  Layers,
  Package,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react'
import { KPICard } from '../../components/admin/KPICard'
import { OrderStatusChart } from '../../components/admin/OrderStatusChart'
import { InventoryWarningPanel } from '../../components/admin/InventoryWarningPanel'
import { RecentOrders } from '../../components/admin/RecentOrders'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { useAdminRecentOrders, useAdminSummary } from '../../hooks/useAdminDashboard'
import { useAuth } from '../../hooks/useAuth'
import { formatEgp } from '../../lib/formatters'
import { ApiException } from '../../types/api'
import type { DashboardTimeframe } from '../../types/admin'

const TIMEFRAME_OPTIONS = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 90 Days', value: '90d' },
]

export function AdminDashboardPage() {
  const { user } = useAuth()
  const [timeframe, setTimeframe] = useState<DashboardTimeframe>('30d')

  const summaryQuery = useAdminSummary(timeframe)
  const recentOrdersQuery = useAdminRecentOrders(5)

  const summary = summaryQuery.data
  const kpis = summary?.kpis

  const errorMessage =
    summaryQuery.error instanceof ApiException
      ? summaryQuery.error.message
      : summaryQuery.error
        ? 'Could not load dashboard summary.'
        : null

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Admin'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your pharmacy operations, orders, inventory, and approvals.
          </p>
        </div>

        <div className="w-44">
          <Select
            aria-label="Dashboard timeframe"
            leftIcon={<Calendar className="h-4 w-4" />}
            value={timeframe}
            options={TIMEFRAME_OPTIONS}
            onChange={(e) => setTimeframe(e.target.value as DashboardTimeframe)}
          />
        </div>
      </div>

      {/* API Error Alert */}
      {errorMessage ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={() => summaryQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Revenue"
          value={kpis ? formatEgp(kpis.totalRevenue) : 'EGP 0'}
          icon={<Coins className="h-5 w-5" />}
          trendPercent={kpis?.revenueChangePercent}
          isLoading={summaryQuery.isLoading}
        />
        <KPICard
          title="Orders"
          value={kpis ? kpis.totalOrders.toLocaleString('en-US') : '0'}
          icon={<ShoppingCart className="h-5 w-5" />}
          trendPercent={kpis?.ordersChangePercent}
          isLoading={summaryQuery.isLoading}
        />
        <KPICard
          title="Products"
          value={kpis ? kpis.totalProducts.toLocaleString('en-US') : '0'}
          icon={<Package className="h-5 w-5" />}
          trendPercent={kpis?.productsChangePercent}
          isLoading={summaryQuery.isLoading}
        />
        <KPICard
          title="Pending Approval"
          value={kpis ? kpis.pendingApprovalCount.toLocaleString('en-US') : '0'}
          icon={<Layers className="h-5 w-5" />}
          note={
            <>
              <AlertCircle className="h-3.5 w-3.5" />
              Requires your review
            </>
          }
          noteTone="warning"
          isLoading={summaryQuery.isLoading}
        />
      </div>

      {/* Middle Row: Order Status Breakdown + Inventory Warnings */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <OrderStatusChart
            items={summary?.orderStatusBreakdown ?? []}
            totalOrders={kpis?.totalOrders ?? 0}
            isLoading={summaryQuery.isLoading}
          />
        </div>

        <div className="xl:col-span-7">
          <InventoryWarningPanel
            items={summary?.inventoryWarnings ?? []}
            isLoading={summaryQuery.isLoading}
          />
        </div>
      </div>

      {/* Bottom Row: Recent Orders */}
      <RecentOrders
        orders={recentOrdersQuery.data ?? []}
        isLoading={recentOrdersQuery.isLoading}
      />
    </div>
  )
}
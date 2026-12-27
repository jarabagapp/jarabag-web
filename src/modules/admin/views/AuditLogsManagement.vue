<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { refDebounced } from '@vueuse/core'
import AdminLayout from '../components/AdminLayout.vue'
import { useAdminAuditLogs } from '../composables/useAdminQuery'
import type { AdminAuditLog, AdminActorSummary } from '@/types'

const route = useRoute()
const router = useRouter()

const ACTION_OPTIONS = [
  { value: 'VENDOR_VERIFIED', label: 'Vendor Verified' },
  { value: 'VENDOR_GOLD_GRANTED', label: 'Gold Partner Granted' },
  { value: 'VENDOR_UNVERIFIED', label: 'Vendor Unverified' },
  { value: 'VENDOR_UNSUSPENDED', label: 'Vendor Unsuspended' },
  { value: 'USER_BLOCKED', label: 'User Suspended' },
  { value: 'USER_UNBLOCKED', label: 'User Restored' },
  { value: 'ADMIN_CREATED', label: 'Admin Created' },
  { value: 'ADMIN_PERMISSIONS_UPDATED', label: 'Permissions Updated' },
  { value: 'USER_WALLET_CREDITED', label: 'Wallet Credited' },
  { value: 'USER_WALLET_DEBITED', label: 'Wallet Debited' },
  { value: 'VENDOR_LISTING_MODERATED', label: 'Listing Moderated' },
  { value: 'ORDER_STATUS_OVERRIDDEN', label: 'Order Overridden' },
  { value: 'ORDER_DISPUTE_RESOLVED', label: 'Dispute Resolved' },
  { value: 'ROLE_UPDATED', label: 'Role Updated' },
  { value: 'ROLE_DELETED', label: 'Role Deleted' },
] as const

const page = ref(1)
const pageSize = ref(20)
const filterTargetType = ref('')
const filterActorId = ref('')
const filterAction = ref('')
const filterStartDate = ref('')
const filterEndDate = ref('')
const filterTargetId = ref((route.query.targetId as string) || '')
const filterTargetName = ref((route.query.targetName as string) || '')
const searchQuery = ref('')
const debouncedSearch = refDebounced(searchQuery, 300)

watch(
  () => [route.query.targetId, route.query.targetName],
  ([nextId, nextName]) => {
    filterTargetId.value = (nextId as string) || ''
    filterTargetName.value = (nextName as string) || ''
    page.value = 1
  },
)

const listParams = computed(() => ({
  page: page.value,
  pageSize: pageSize.value,
  targetType: filterTargetType.value || undefined,
  actorId: filterActorId.value || undefined,
  action: filterAction.value || undefined,
  targetId: filterTargetId.value || undefined,
  startDate: filterStartDate.value || undefined,
  endDate: filterEndDate.value || undefined,
  search: debouncedSearch.value.trim() || undefined,
}))

const { data, isLoading: loading, error } = useAdminAuditLogs(() => listParams.value)

const logs = computed<AdminAuditLog[]>(() => data.value?.logs || [])
const total = computed(() => data.value?.total || 0)
const admins = computed<AdminActorSummary[]>(() => data.value?.admins || [])

const hasActiveFilters = computed(() =>
  Boolean(
    filterTargetType.value ||
      filterActorId.value ||
      filterAction.value ||
      filterStartDate.value ||
      filterEndDate.value ||
      filterTargetId.value ||
      searchQuery.value.trim(),
  ),
)

watch(
  [filterTargetType, filterActorId, filterAction, filterStartDate, filterEndDate, debouncedSearch],
  () => {
    page.value = 1
  },
)

const clearTargetFilter = () => {
  filterTargetId.value = ''
  filterTargetName.value = ''
  page.value = 1
  if (route.query.targetId || route.query.targetName) {
    const nextQuery = { ...route.query }
    delete nextQuery.targetId
    delete nextQuery.targetName
    router.replace({ query: nextQuery })
  }
}

const clearAllFilters = () => {
  filterTargetType.value = ''
  filterActorId.value = ''
  filterAction.value = ''
  filterStartDate.value = ''
  filterEndDate.value = ''
  searchQuery.value = ''
  clearTargetFilter()
}

const handlePageChange = (nextPage: number) => {
  page.value = nextPage
}

// Inspection Modal State
const selectedLog = ref<AdminAuditLog | null>(null)

const openDetailModal = (log: AdminAuditLog) => {
  selectedLog.value = log
}

const closeDetailModal = () => {
  selectedLog.value = null
}

const ACTION_META: Record<string, { label: string; badgeClass: string }> = {
  VENDOR_VERIFIED: {
    label: 'Vendor Verified',
    badgeClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  VENDOR_GOLD_GRANTED: {
    label: 'Gold Partner Granted',
    badgeClass: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  },
  VENDOR_UNVERIFIED: {
    label: 'Vendor Unverified',
    badgeClass: 'bg-red-500/10 text-red-500 border-red-500/20',
  },
  VENDOR_UNSUSPENDED: {
    label: 'Vendor Unsuspended',
    badgeClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  USER_BLOCKED: {
    label: 'User Suspended',
    badgeClass: 'bg-red-500/10 text-red-500 border-red-500/20',
  },
  USER_UNBLOCKED: {
    label: 'User Restored',
    badgeClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  ADMIN_CREATED: {
    label: 'Admin Created',
    badgeClass: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  },
  ADMIN_PERMISSIONS_UPDATED: {
    label: 'Permissions Updated',
    badgeClass: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  },
  USER_WALLET_CREDITED: {
    label: 'Wallet Credited',
    badgeClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  USER_WALLET_DEBITED: {
    label: 'Wallet Debited',
    badgeClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  VENDOR_LISTING_MODERATED: {
    label: 'Listing Moderated',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  },
  ORDER_STATUS_OVERRIDDEN: {
    label: 'Order Overridden',
    badgeClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  ORDER_DISPUTE_RESOLVED: {
    label: 'Dispute Resolved',
    badgeClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  ROLE_UPDATED: {
    label: 'Role Updated',
    badgeClass: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  },
  ROLE_DELETED: {
    label: 'Role Deleted',
    badgeClass: 'bg-red-500/10 text-red-500 border-red-500/20',
  },
}

const getActionMeta = (action: string) =>
  ACTION_META[action] || {
    label: action.replace(/_/g, ' '),
    badgeClass: 'bg-surface-base text-text-sub border-border-strong',
  }

const formatTimestamp = (iso: string) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatRelativeTime = (iso: string) => {
  if (!iso) return ''
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const formatFieldLabel = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())

const formatChangeValue = (val: unknown): string => {
  if (val === null || val === undefined || val === '') return 'None'
  if (typeof val === 'boolean') return val ? 'Yes' : 'No'
  if (Array.isArray(val)) return val.length ? val.join(', ') : 'None'
  if (typeof val === 'object') return JSON.stringify(val)
  return String(val)
}

const getChangeEntries = (log: AdminAuditLog) => Object.entries(log.changes || {})

const getMetadataEntries = (log: AdminAuditLog) =>
  Object.entries(log.metadata || {}).filter(
    ([, val]) => val !== null && val !== undefined && val !== '',
  )

const escapeCsvCell = (val: unknown) => {
  const str = String(val ?? '')
  const safeStr = /^[=+\-@]/.test(str) ? `'${str}` : str
  return `"${safeStr.replace(/"/g, '""')}"`
}

const exportCsv = () => {
  if (!logs.value.length) return
  const headers = [
    'Timestamp',
    'Admin Name',
    'Admin Email',
    'Admin Role',
    'Action',
    'Target Type',
    'Target Name',
    'Target Email',
    'Target ID',
    'Summary',
    'Changes',
    'IP Address',
  ]
  const rows = logs.value.map((log) => [
    log.createdAt,
    log.actorName,
    log.actorEmail || '',
    log.actorRole,
    getActionMeta(log.action).label,
    log.targetType,
    log.targetName,
    log.targetEmail || '',
    log.targetId,
    log.summary,
    JSON.stringify(log.changes || {}),
    log.ipAddress || '',
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute(
    'download',
    `jarabag-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
  )
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <AdminLayout>
    <div class="space-y-8">
      <!-- Header Actions -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-black text-text-main tracking-tight font-display">
            Admin Audit Logs
          </h2>
          <p class="text-text-sub text-sm mt-1">
            Track every change made by administrators to user and vendor accounts.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <button
            data-testid="export-audit-csv-btn"
            :disabled="logs.length === 0"
            @click="exportCsv"
            class="px-4 py-2.5 bg-surface-raised hover:bg-surface-base border border-border-strong disabled:opacity-50 text-text-main font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      <!-- Active Account Deep-Link Banner -->
      <div
        v-if="filterTargetId"
        data-testid="active-target-filter-banner"
        class="bg-orange-500/10 border border-orange-500/25 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
      >
        <div class="text-xs text-text-main">
          <span class="font-bold text-orange-500 uppercase tracking-wider mr-2">
            Account Filter:
          </span>
          <span class="font-semibold">{{ filterTargetName || filterTargetId }}</span>
          <span class="text-text-muted font-mono ml-2">({{ filterTargetId }})</span>
        </div>
        <button
          data-testid="clear-target-filter-btn"
          @click="clearTargetFilter"
          class="text-xs font-bold text-orange-500 hover:text-orange-400 px-2 py-1 rounded hover:bg-orange-500/10 cursor-pointer"
        >
          Clear ✕
        </button>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="bg-surface-raised border border-border-subtle p-4 rounded-xl space-y-3">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <!-- Account Type -->
            <div class="flex items-center gap-2">
              <label class="text-xs font-bold text-text-muted uppercase tracking-wide">
                Account:
              </label>
              <select
                v-model="filterTargetType"
                data-testid="filter-target-type"
                class="bg-surface-base border border-border-strong rounded-lg px-3 py-1.5 text-sm text-text-main focus:outline-none"
              >
                <option value="">All Accounts</option>
                <option value="user">User Accounts</option>
                <option value="vendor">Vendor Accounts</option>
              </select>
            </div>

            <!-- Admin Actor -->
            <div class="flex items-center gap-2">
              <label class="text-xs font-bold text-text-muted uppercase tracking-wide">
                Admin:
              </label>
              <select
                v-model="filterActorId"
                data-testid="filter-actor-id"
                class="bg-surface-base border border-border-strong rounded-lg px-3 py-1.5 text-sm text-text-main focus:outline-none"
              >
                <option value="">All Admins</option>
                <option v-for="admin in admins" :key="admin.id" :value="admin.id">
                  {{ admin.name }} ({{ admin.role }})
                </option>
              </select>
            </div>

            <!-- Action -->
            <div class="flex items-center gap-2">
              <label class="text-xs font-bold text-text-muted uppercase tracking-wide">
                Action:
              </label>
              <select
                v-model="filterAction"
                data-testid="filter-action"
                class="bg-surface-base border border-border-strong rounded-lg px-3 py-1.5 text-sm text-text-main focus:outline-none"
              >
                <option value="">All Actions</option>
                <option
                  v-for="opt in ACTION_OPTIONS"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </option>
              </select>
            </div>
          </div>

          <!-- Search Box -->
          <div class="relative w-full lg:w-72">
            <input
              v-model="searchQuery"
              data-testid="audit-search-input"
              type="text"
              placeholder="Search admin, account, summary..."
              class="w-full bg-surface-base border border-border-strong rounded-xl pl-9 pr-4 py-2 text-sm text-text-main focus:outline-none focus:border-orange-500"
            />
            <span class="absolute left-3 top-2.5 text-text-muted text-xs">🔍</span>
          </div>
        </div>

        <!-- Date Range & Reset -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle/70">
          <div class="flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-2">
              <label class="text-[11px] font-bold text-text-muted uppercase tracking-wide">
                From:
              </label>
              <input
                v-model="filterStartDate"
                data-testid="filter-start-date"
                type="date"
                class="bg-surface-base border border-border-strong rounded-lg px-2.5 py-1 text-xs text-text-main focus:outline-none"
              />
            </div>

            <div class="flex items-center gap-2">
              <label class="text-[11px] font-bold text-text-muted uppercase tracking-wide">
                To:
              </label>
              <input
                v-model="filterEndDate"
                data-testid="filter-end-date"
                type="date"
                class="bg-surface-base border border-border-strong rounded-lg px-2.5 py-1 text-xs text-text-main focus:outline-none"
              />
            </div>
          </div>

          <button
            v-if="hasActiveFilters"
            data-testid="clear-all-filters-btn"
            @click="clearAllFilters"
            class="text-xs font-bold text-orange-500 hover:text-orange-400 px-2.5 py-1 rounded hover:bg-orange-500/10 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-20">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500"></div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error"
        class="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-xl text-sm"
      >
        {{ (error as any)?.message || error }}
      </div>

      <!-- Empty State -->
      <div
        v-else-if="logs.length === 0"
        class="bg-surface-raised border border-border-subtle rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4"
      >
        <span class="text-5xl">📜</span>
        <h3 class="text-lg font-bold text-text-main font-display">No Audit Records Found</h3>
        <p class="text-text-sub text-sm max-w-sm">
          No administrator actions match the active filters yet.
        </p>
        <button
          v-if="hasActiveFilters"
          @click="clearAllFilters"
          class="bg-orange-600 hover:bg-orange-500 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      <!-- Audit Table -->
      <div
        v-else
        class="bg-surface-raised border border-border-subtle rounded-2xl overflow-hidden shadow-xl"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-border-subtle bg-surface-base/30 text-xs font-bold uppercase tracking-wider text-text-muted">
                <th class="py-4 px-5">When</th>
                <th class="py-4 px-5">Admin Actor</th>
                <th class="py-4 px-5">Action</th>
                <th class="py-4 px-5">Target Account</th>
                <th class="py-4 px-5">Changes</th>
                <th class="py-4 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-subtle">
              <tr
                v-for="log in logs"
                :key="log.id"
                data-testid="audit-log-row"
                class="hover:bg-surface-base/20 text-sm align-top"
              >
                <td class="py-4 px-5 whitespace-nowrap">
                  <div class="text-xs font-semibold text-text-main">
                    {{ formatTimestamp(log.createdAt) }}
                  </div>
                  <div class="text-[11px] text-text-muted mt-0.5">
                    {{ formatRelativeTime(log.createdAt) }}
                  </div>
                </td>

                <td class="py-4 px-5">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-text-main">{{ log.actorName }}</span>
                    <span
                      :class="
                        log.actorRole === 'superadmin'
                          ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                          : 'bg-surface-base text-text-sub border border-border-strong'
                      "
                      class="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded"
                    >
                      {{ log.actorRole }}
                    </span>
                  </div>
                  <div class="text-xs text-text-muted mt-0.5">
                    {{ log.actorEmail || '—' }}
                  </div>
                </td>

                <td class="py-4 px-5 whitespace-nowrap">
                  <span
                    :class="getActionMeta(log.action).badgeClass"
                    class="inline-block border text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                  >
                    {{ getActionMeta(log.action).label }}
                  </span>
                </td>

                <td class="py-4 px-5">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs">{{ log.targetType === 'vendor' ? '🏪' : '👤' }}</span>
                    <span class="font-semibold text-text-main">{{ log.targetName }}</span>
                  </div>
                  <div class="text-xs text-text-muted mt-0.5">
                    {{ log.targetEmail || '—' }}
                  </div>
                </td>

                <td class="py-4 px-5 max-w-md">
                  <div class="text-xs text-text-main font-medium leading-relaxed">
                    {{ log.summary }}
                  </div>
                  <div
                    v-if="getChangeEntries(log).length > 0"
                    class="flex flex-wrap gap-1.5 mt-2"
                  >
                    <span
                      v-for="[field, diff] in getChangeEntries(log)"
                      :key="field"
                      class="inline-flex items-center gap-1 bg-surface-base border border-border-strong rounded-md px-2 py-0.5 text-[10px] text-text-sub"
                    >
                      <strong class="text-text-main">{{ formatFieldLabel(field) }}:</strong>
                      <span class="text-red-400 line-through">
                        {{ formatChangeValue(diff?.before) }}
                      </span>
                      <span>→</span>
                      <span class="text-emerald-500 font-semibold">
                        {{ formatChangeValue(diff?.after) }}
                      </span>
                    </span>
                  </div>
                </td>

                <td class="py-4 px-5 text-right whitespace-nowrap">
                  <button
                    data-testid="inspect-audit-btn"
                    @click="openDetailModal(log)"
                    class="text-xs font-bold text-orange-500 hover:text-orange-400 hover:bg-orange-500/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Details
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="p-6 bg-surface-base/30 border-t border-border-subtle flex items-center justify-between">
          <div class="text-xs text-text-muted">
            Showing {{ (page - 1) * pageSize + 1 }} to
            {{ Math.min(page * pageSize, total) }} of {{ total }} records
          </div>
          <div class="flex gap-2">
            <button
              :disabled="page <= 1"
              @click="handlePageChange(page - 1)"
              class="px-3 py-1.5 bg-surface-base hover:bg-surface-raised border border-border-strong rounded-lg text-xs disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              :disabled="page * pageSize >= total"
              @click="handlePageChange(page + 1)"
              class="px-3 py-1.5 bg-surface-base hover:bg-surface-raised border border-border-strong rounded-lg text-xs disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Inspection Detail Modal -->
    <div
      v-if="selectedLog"
      data-testid="audit-detail-modal"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div class="bg-surface-raised border border-border-subtle max-w-2xl w-full rounded-2xl p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <span
              :class="getActionMeta(selectedLog.action).badgeClass"
              class="inline-block border text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2"
            >
              {{ getActionMeta(selectedLog.action).label }}
            </span>
            <h3 class="text-xl font-bold text-text-main font-display">
              Audit Event Details
            </h3>
            <p class="text-xs text-text-sub mt-1">{{ selectedLog.summary }}</p>
          </div>
          <button
            data-testid="close-audit-detail-btn"
            @click="closeDetailModal"
            class="px-2.5 py-1 rounded-lg border border-border-strong text-xs font-bold text-text-sub hover:text-text-main cursor-pointer"
          >
            ✕
          </button>
        </div>

        <!-- Actor & Target Summary Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="bg-surface-base border border-border-strong rounded-xl p-4 space-y-1.5">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Acting Administrator
            </div>
            <div class="font-bold text-text-main text-sm">{{ selectedLog.actorName }}</div>
            <div class="text-text-sub">{{ selectedLog.actorEmail || '—' }}</div>
            <div class="text-[10px] font-mono text-text-muted">
              ID: {{ selectedLog.actorId }} • Role: {{ selectedLog.actorRole }}
            </div>
          </div>

          <div class="bg-surface-base border border-border-strong rounded-xl p-4 space-y-1.5">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Affected {{ selectedLog.targetType === 'vendor' ? 'Vendor' : 'User' }} Account
            </div>
            <div class="font-bold text-text-main text-sm">{{ selectedLog.targetName }}</div>
            <div class="text-text-sub">{{ selectedLog.targetEmail || '—' }}</div>
            <div class="text-[10px] font-mono text-text-muted">
              Target ID: {{ selectedLog.targetId }}
              <span v-if="selectedLog.targetUserId && selectedLog.targetUserId !== selectedLog.targetId">
                • Owner User ID: {{ selectedLog.targetUserId }}
              </span>
            </div>
          </div>
        </div>

        <!-- Field Changes Table -->
        <div v-if="getChangeEntries(selectedLog).length > 0" class="space-y-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-text-muted">
            Field-by-Field Changes
          </h4>
          <div class="bg-surface-base border border-border-strong rounded-xl overflow-hidden">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                  <th class="py-2.5 px-4">Field</th>
                  <th class="py-2.5 px-4">Before</th>
                  <th class="py-2.5 px-4">After</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-subtle">
                <tr v-for="[field, diff] in getChangeEntries(selectedLog)" :key="field">
                  <td class="py-2.5 px-4 font-bold text-text-main">
                    {{ formatFieldLabel(field) }}
                  </td>
                  <td class="py-2.5 px-4 text-red-400">
                    {{ formatChangeValue(diff?.before) }}
                  </td>
                  <td class="py-2.5 px-4 text-emerald-500 font-semibold">
                    {{ formatChangeValue(diff?.after) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Metadata -->
        <div v-if="getMetadataEntries(selectedLog).length > 0" class="space-y-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-text-muted">
            Additional Metadata
          </h4>
          <div class="bg-surface-base border border-border-strong rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div v-for="[key, val] in getMetadataEntries(selectedLog)" :key="key">
              <span class="text-text-muted font-semibold">{{ formatFieldLabel(key) }}: </span>
              <span class="text-text-main font-medium">{{ formatChangeValue(val) }}</span>
            </div>
          </div>
        </div>

        <!-- Request Context -->
        <div class="bg-surface-base border border-border-strong rounded-xl p-4 space-y-1.5 text-xs">
          <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Request Trace
          </div>
          <div>
            <span class="text-text-muted font-semibold">Timestamp: </span>
            <span class="text-text-main">{{ formatTimestamp(selectedLog.createdAt) }}</span>
          </div>
          <div>
            <span class="text-text-muted font-semibold">IP Address: </span>
            <span class="text-text-main font-mono">{{ selectedLog.ipAddress || '—' }}</span>
          </div>
          <div>
            <span class="text-text-muted font-semibold">User-Agent: </span>
            <span class="text-text-sub break-all">{{ selectedLog.userAgent || '—' }}</span>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

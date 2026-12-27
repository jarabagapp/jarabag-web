import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { apiClient } from '@/services/api'
import AuditLogsManagement from '@/modules/admin/views/AuditLogsManagement.vue'

vi.mock('@/services/api', () => ({
  apiClient: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}))

const mockAuditResponse = {
  logs: [
    {
      id: 'audit-1',
      actorId: 'admin-1',
      actorName: 'Ngozi Superadmin',
      actorEmail: 'ngozi@jarabagapp.com',
      actorRole: 'superadmin',
      action: 'VENDOR_GOLD_GRANTED',
      targetType: 'vendor',
      targetId: 'vendor-99',
      targetUserId: 'user-vendor-99',
      targetName: 'Mama T Kitchen',
      targetEmail: 'mamat@gmail.com',
      targetRole: 'vendor',
      summary: 'Verified vendor "Mama T Kitchen" (tier: gold)',
      changes: {
        verificationLevel: { before: 'verified', after: 'gold' },
      },
      metadata: { notifySent: true },
      ipAddress: '102.89.10.5',
      userAgent: 'Mozilla/5.0 Chrome/130.0',
      createdAt: '2026-12-27T09:15:00.000Z',
    },
    {
      id: 'audit-2',
      actorId: 'admin-2',
      actorName: 'Tunde Ops',
      actorEmail: 'tunde@jarabagapp.com',
      actorRole: 'admin',
      action: 'USER_BLOCKED',
      targetType: 'user',
      targetId: 'user-44',
      targetUserId: 'user-44',
      targetName: 'John Consumer',
      targetEmail: 'john@gmail.com',
      targetRole: 'consumer',
      summary: 'Suspended consumer account "John Consumer"',
      changes: {
        isBlocked: { before: false, after: true },
      },
      metadata: { notifySent: false },
      ipAddress: '41.58.100.2',
      userAgent: 'Safari/605.1.15',
      createdAt: '2026-12-27T08:00:00.000Z',
    },
  ],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  admins: [
    {
      id: 'admin-1',
      name: 'Ngozi Superadmin',
      email: 'ngozi@jarabagapp.com',
      role: 'superadmin',
    },
    {
      id: 'admin-2',
      name: 'Tunde Ops',
      email: 'tunde@jarabagapp.com',
      role: 'admin',
    },
  ],
}

describe('AuditLogsManagement & Superadmin Audit Access', () => {
  let queryClient: QueryClient

  beforeEach(async () => {
    setActivePinia(createPinia())
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    })
    vi.clearAllMocks()

    const auth = useAuthStore()
    auth.user = {
      id: 'admin-1',
      name: 'Ngozi Superadmin',
      email: 'ngozi@jarabagapp.com',
      phone: '+2348000000000',
      role: 'superadmin',
      walletBalance: 0,
      createdAt: new Date().toISOString(),
    }
    auth.authStep = 'authenticated'

    vi.mocked(apiClient.get).mockResolvedValue({
      data: { success: true, data: mockAuditResponse },
    } as any)

    await router.push('/admin/audit-logs')
    await router.isReady()
  })

  it('fetches /admin/audit-logs and renders actor, target account, action badge, and field diffs', async () => {
    const wrapper = mount(AuditLogsManagement, {
      global: {
        plugins: [router, [VueQueryPlugin, { queryClient }]],
      },
    })

    await flushPromises()

    expect(apiClient.get).toHaveBeenCalledWith(
      '/admin/audit-logs',
      expect.objectContaining({
        params: expect.objectContaining({ page: 1, pageSize: 20 }),
      }),
    )

    const text = wrapper.text()
    expect(text).toContain('Admin Audit Logs')
    expect(text).toContain('Audit Logs')
    expect(text).toContain('Ngozi Superadmin')
    expect(text).toContain('Mama T Kitchen')
    expect(text).toContain('Gold Partner Granted')
    expect(text).toContain('Tunde Ops')
    expect(text).toContain('John Consumer')
    expect(text).toContain('User Suspended')
    expect(text).toContain('verified')
    expect(text).toContain('gold')
  })

  it('passes targetType and action filters to /admin/audit-logs', async () => {
    const wrapper = mount(AuditLogsManagement, {
      global: {
        plugins: [router, [VueQueryPlugin, { queryClient }]],
      },
    })

    await flushPromises()

    await wrapper.find('[data-testid="filter-target-type"]').setValue('vendor')
    await flushPromises()

    expect(apiClient.get).toHaveBeenLastCalledWith(
      '/admin/audit-logs',
      expect.objectContaining({
        params: expect.objectContaining({ targetType: 'vendor', page: 1 }),
      }),
    )

    await wrapper.find('[data-testid="filter-action"]').setValue('VENDOR_GOLD_GRANTED')
    await flushPromises()

    expect(apiClient.get).toHaveBeenLastCalledWith(
      '/admin/audit-logs',
      expect.objectContaining({
        params: expect.objectContaining({
          targetType: 'vendor',
          action: 'VENDOR_GOLD_GRANTED',
        }),
      }),
    )
  })

  it('opens the inspection modal with IP, User-Agent, and before/after table on Details click', async () => {
    const wrapper = mount(AuditLogsManagement, {
      global: {
        plugins: [router, [VueQueryPlugin, { queryClient }]],
      },
    })

    await flushPromises()

    const inspectButtons = wrapper.findAll('[data-testid="inspect-audit-btn"]')
    expect(inspectButtons.length).toBe(2)

    await inspectButtons[0]!.trigger('click')

    const modal = wrapper.find('[data-testid="audit-detail-modal"]')
    expect(modal.exists()).toBe(true)
    expect(modal.text()).toContain('Audit Event Details')
    expect(modal.text()).toContain('102.89.10.5')
    expect(modal.text()).toContain('Mozilla/5.0 Chrome/130.0')
    expect(modal.text()).toContain('Verification Level')
    expect(modal.text()).toContain('gold')

    await wrapper.find('[data-testid="close-audit-detail-btn"]').trigger('click')
    expect(wrapper.find('[data-testid="audit-detail-modal"]').exists()).toBe(false)
  })

  it('hides Audit Logs sidebar link for standard admin and shows it for superadmin', async () => {
    const auth = useAuthStore()

    // Superadmin sees the link
    const superWrapper = mount(AuditLogsManagement, {
      global: {
        plugins: [router, [VueQueryPlugin, { queryClient }]],
      },
    })
    await flushPromises()
    expect(superWrapper.find('a[href="/admin/audit-logs"]').exists()).toBe(true)

    // Standard admin does not see the sidebar link
    auth.user = {
      id: 'admin-2',
      name: 'Standard Ops',
      email: 'ops@jarabagapp.com',
      phone: '+2348000000002',
      role: 'admin',
      walletBalance: 0,
      createdAt: new Date().toISOString(),
    }

    const adminWrapper = mount(AuditLogsManagement, {
      global: {
        plugins: [router, [VueQueryPlugin, { queryClient }]],
      },
    })
    await flushPromises()
    expect(adminWrapper.find('a[href="/admin/audit-logs"]').exists()).toBe(false)
  })
})

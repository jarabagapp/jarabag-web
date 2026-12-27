import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  // ─── Public Pages ───
  {
    path: '/',
    name: 'landing',
    component: () => import('@/modules/admin/views/LandingPage.vue'),
    meta: {
      title: 'JaraBag — Cheap Food Near You | Sell Fast, No Ads Needed',
      description: 'Discover discounted meals from local sellers near you — or list your own food and sell out in minutes. Secure payments, no ads needed.',
      canonical: 'https://jarabagapp.com/',
      layout: 'none',
      scrollTop: true,
    },
  },
  {
    path: '/bag/:id',
    name: 'bag-deal-preview',
    component: () => import('@/modules/admin/views/BagDealPreviewPage.vue'),
    meta: {
      title: 'Food Deal on JaraBag — Reserve Before It Sells Out',
      description: 'View this discounted food deal on JaraBag. Reserve online and verify collection with your 4-digit pickup code.',
      layout: 'none',
      scrollTop: true,
    },
  },
  {
    path: '/terms',
    name: 'terms',
    component: () => import('@/modules/admin/views/TermsPage.vue'),
    meta: {
      title: 'Terms of Service — JaraBag | User Agreement & Payment Policies',
      description: 'Read the official Terms of Service for using the Jarabag food marketplace, including order payments, pickup verification, vendor settlement, and refund policies.',
      canonical: 'https://jarabagapp.com/terms',
      layout: 'none',
      scrollTop: true,
    },
  },
  {
    path: '/privacy',
    name: 'privacy',
    component: () => import('@/modules/admin/views/PrivacyPage.vue'),
    meta: {
      title: 'Privacy Policy — JaraBag | Data Protection & Location Privacy',
      description: 'Learn how Jarabag protects your personal data, location, and payment details in compliance with NDPR and international privacy standards.',
      canonical: 'https://jarabagapp.com/privacy',
      layout: 'none',
      scrollTop: true,
    },
  },

  // ─── Admin Authentication ───
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/modules/admin/views/AdminLogin.vue'),
    meta: {
      title: 'Admin Sign In — Jarabag Superadmin Portal',
      description: 'Sign in to the Jarabag superadmin operator control panel.',
      layout: 'none',
      scrollTop: true,
    },
  },

  // ─── Super Admin Control Panel ───
  {
    path: '/admin',
    name: 'admin-dashboard',
    component: () => import('@/modules/admin/views/DashboardOverview.vue'),
    meta: {
      title: 'Overview — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('@/modules/admin/views/UserManagement.vue'),
    meta: {
      title: 'User Control — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/vendors',
    name: 'admin-vendors',
    component: () => import('@/modules/admin/views/VendorManagement.vue'),
    meta: {
      title: 'Vendor Profiles — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/bags',
    name: 'admin-bags',
    component: () => import('@/modules/admin/views/BagListingsManagement.vue'),
    meta: {
      title: 'Deal Listings — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/roles',
    name: 'admin-roles',
    component: () => import('@/modules/admin/views/RolesManagement.vue'),
    meta: {
      title: 'Roles & Permissions — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/audit-logs',
    name: 'admin-audit-logs',
    component: () => import('@/modules/admin/views/AuditLogsManagement.vue'),
    meta: {
      title: 'Audit Logs — Jarabag Admin',
      requiresAdmin: true,
      requiresSuperAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/wallets',
    name: 'admin-wallets',
    component: () => import('@/modules/admin/views/WalletManagement.vue'),
    meta: {
      title: 'Wallets & Ledger — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/orders',
    name: 'admin-orders',
    component: () => import('@/modules/admin/views/OrderOverride.vue'),
    meta: {
      title: 'Order Overrides — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/disputes',
    name: 'admin-disputes',
    component: () => import('@/modules/admin/views/DisputesManagement.vue'),
    meta: {
      title: 'Disputes Management — Jarabag Admin',
      requiresAdmin: true,
      requiresAuth: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/emails',
    name: 'admin-emails',
    component: () => import('@/modules/admin/views/EmailScheduler.vue'),
    meta: {
      title: 'Scheduled Emails — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },
  {
    path: '/admin/settings',
    name: 'admin-settings',
    component: () => import('@/modules/admin/views/PlatformSettings.vue'),
    meta: {
      title: 'Platform Settings — Jarabag Admin',
      requiresAdmin: true,
      scrollTop: true,
    },
  },

  // ─── Catch-all ───
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/modules/admin/views/LandingPage.vue'),
    meta: {
      title: 'Page Not Found — Jarabag',
      layout: 'none',
      scrollTop: true,
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// ─── Navigation Guards ───
router.beforeEach((to) => {
  const auth = useAuthStore()
  const normalizedPath = to.path.replace(/\/+$/, '') || '/'

  // Route admin subdomain root (https://admin.jarabagapp.com/) directly to the Admin Portal
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.startsWith('admin.') &&
    normalizedPath === '/'
  ) {
    return '/admin'
  }

  const isAdminLogin = normalizedPath === '/admin/login'
  const isAdminRoute = normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')

  // Guard admin routes: user must be authenticated AND have role admin or superadmin
  if (to.meta.requiresAdmin || (isAdminRoute && !isAdminLogin)) {
    if (!auth.isAuthenticated) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (auth.user?.role !== 'admin' && auth.user?.role !== 'superadmin') {
      auth.logout()
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (to.meta.requiresSuperAdmin && auth.user?.role !== 'superadmin') {
      return '/admin'
    }
  }

  // Redirect authenticated admin users away from login
  if (isAdminLogin && auth.isAuthenticated) {
    if (auth.user?.role === 'admin' || auth.user?.role === 'superadmin') {
      const redirectUrl = (to.query.redirect as string) || '/admin'
      return redirectUrl.startsWith('/admin') ? redirectUrl : '/admin'
    }
  }
})

// ─── Title, Meta, OpenGraph & Canonical Link Sync ───
router.afterEach((to) => {
  if (typeof document === 'undefined') return

  if (to.path.startsWith('/admin')) {
    document.body.classList.add('admin-mode')
  } else {
    document.body.classList.remove('admin-mode')
  }

  const title = (to.meta.title as string) ?? 'JaraBag — Cheap Food Near You | Sell Fast, No Ads Needed'
  const description = (to.meta.description as string) ?? 'Discover discounted meals nearby or sell your food fast with Jarabag. Secure payments, zero ad spend.'
  const canonicalUrl = (to.meta.canonical as string) ?? `https://jarabagapp.com${to.path}`

  document.title = title

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector)
    if (!el) {
      el = document.createElement('meta')
      if (selector.startsWith('meta[name=')) {
        const name = selector.match(/name="([^"]+)"/)?.[1]
        if (name) el.setAttribute('name', name)
      } else if (selector.startsWith('meta[property=')) {
        const prop = selector.match(/property="([^"]+)"/)?.[1]
        if (prop) el.setAttribute('property', prop)
      }
      document.head.appendChild(el)
    }
    el.setAttribute(attr, value)
  }

  // Meta Description & Title
  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[name="title"]', 'content', title)

  // Open Graph
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[property="og:url"]', 'content', canonicalUrl)

  // Twitter Card
  setMeta('meta[name="twitter:title"]', 'content', title)
  setMeta('meta[name="twitter:description"]', 'content', description)
  setMeta('meta[name="twitter:url"]', 'content', canonicalUrl)

  // Canonical Tag
  let canonicalEl = document.querySelector('link[rel="canonical"]')
  if (!canonicalEl) {
    canonicalEl = document.createElement('link')
    canonicalEl.setAttribute('rel', 'canonical')
    document.head.appendChild(canonicalEl)
  }
  canonicalEl.setAttribute('href', canonicalUrl)

  // Scroll-to-top: scroll container and document
  if (to.meta.scrollTop !== false) {
    nextTick(() => {
      requestAnimationFrame(() => {
        const appContainer = document.getElementById('app')
        if (appContainer) {
          appContainer.scrollTop = 0
        }
        window.scrollTo(0, 0)
        document.documentElement.scrollTop = 0
        document.body.scrollTop = 0
      })
    })
  }
})

export default router

'use client'

import type { ReactNode } from 'react'
import {
  RootErrorBoundary,
  useGlobalErrorHandler,
} from '@/components/error-boundary/RootErrorBoundary'
import { ErrorBoundary } from '@/components/error-boundary'
import { I18nProvider } from '@/components/i18n-provider'
import { PWAInstallPrompt } from '@/components/pwa-install-prompt'
import { ServiceWorkerRegistration } from '@/components/service-worker-registration'
import { UIProvider } from '@/lib/store/ui-store'

interface ClientLayoutProps {
  children: ReactNode
}

export function ClientLayout({ children }: ClientLayoutProps) {
  // Set up global error handlers
  useGlobalErrorHandler()

  // 서버와 브라우저가 같은 나무를 그린다. 예전에는 마운트 뒤 <div> 를 <RootErrorBoundary> 로 바꿔치기해
  // 서버가 그린 화면 전체를 버리고 새로 만들었다(모든 페이지가 두 번 마운트됐다)
  // ✅ 개선: RootErrorBoundary는 최상위에 하나만 사용
  // ✅ 개선: PWA 기능은 독립적인 ErrorBoundary로 처리 (fallback=null로 조용히 실패)
  return (
    <RootErrorBoundary>
      <UIProvider>
        <I18nProvider>
          <div className='min-h-screen bg-paper text-ink'>
            {children}

            {/* PWA 기능 - 독립적인 ErrorBoundary로 감싸기 (fallback=null로 조용히 실패) */}
            <ErrorBoundary fallback={null}>
              <ServiceWorkerRegistration />
            </ErrorBoundary>
            <ErrorBoundary fallback={null}>
              <PWAInstallPrompt />
            </ErrorBoundary>
          </div>
        </I18nProvider>
      </UIProvider>
    </RootErrorBoundary>
  )
}

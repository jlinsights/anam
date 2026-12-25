import { useEffect } from 'react'
import { render, screen } from '@testing-library/react'
import { ClientLayout } from '@/components/client-layout'

// 예전에는 마운트 뒤 <div> 를 <RootErrorBoundary> 로 바꿔치기해, 서버가 그린 화면 전체를 버리고
// 새로 만들었다. 그림이 다시 붙고 화면 상태가 초기화됐다
it('화면을 한 번만 붙인다', async () => {
  const mounted = jest.fn()
  function Page() {
    useEffect(() => {
      mounted()
    }, [])
    return <p>본문</p>
  }

  render(
    <ClientLayout>
      <Page />
    </ClientLayout>
  )

  expect(await screen.findByText('본문')).toBeInTheDocument()
  expect(mounted).toHaveBeenCalledTimes(1)
})

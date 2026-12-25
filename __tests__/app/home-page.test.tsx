import { act, fireEvent, render, screen } from '@testing-library/react'
import { HomeFallback } from '@/components/home/HomeFallback'
import { HomeView } from '@/components/home/HomeView'

// 홈은 서버가 그린다(home-server-render.test.tsx). 서버가 데이터를 못 받았을 때만 HomeFallback 이
// 브라우저에서 /api 로 다시 받는다. 예전에는 마운트 직후·300ms·1초·API 오류 때마다 브라우저에서
// getArtworks() 를 불러(브라우저엔 데이터 출처 키가 없음) 지어낸 작품('Tranquility' 등)을 먼저 그렸다.
// 이제 /api/artworks(useArtworks) 만 쓰고, 실패하면 오류와 다시 시도를 보여 준다
const getArtworks = jest.fn()
jest.mock('@/lib/artworks', () => ({
  getArtworks: (...args: unknown[]) => getArtworks(...args),
}))

const retry = jest.fn()
const artworksState = {
  data: null as unknown,
  loading: false,
  error: null as string | null,
  retry,
}
jest.mock('@/hooks/use-artwork-api', () => ({
  useArtworks: () => artworksState,
  useArtist: () => ({ data: null, loading: false, error: 'HTTP 503' }),
}))

// 대표작 그림이 작품 칸 개수 세기에 섞이지 않게 첫 화면은 뺀다
jest.mock('@/components/sections/HeroSection', () => ({
  HeroSection: () => null,
}))

const realArtwork = {
  id: 'rec1',
  slug: 'anam-35',
  title: '남도의 아침 Ⅱ',
  year: 2024,
  medium: '화선지',
  dimensions: '70 x 140 cm',
  imageUrl: '/Images/Artworks/anam-35.jpg',
}

beforeEach(() => {
  jest.clearAllMocks()
  artworksState.data = null
  artworksState.loading = false
  artworksState.error = null
})

describe('홈 작품 갤러리', () => {
  it('API 의 실제 작품을 보여 주고, 브라우저에서 getArtworks() 를 부르지 않는다', async () => {
    artworksState.data = [realArtwork]

    render(<HomeFallback />)

    expect(
      (await screen.findAllByText('남도의 아침 Ⅱ')).length
    ).toBeGreaterThan(0)
    expect(getArtworks).not.toHaveBeenCalled()
  })

  it('API 가 실패하면 지어낸 작품 대신 오류와 다시 시도를 보여 준다', async () => {
    artworksState.error = 'HTTP error! status: 503'

    render(<HomeFallback />)

    expect(
      await screen.findByText('작품을 불러오지 못했습니다.')
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(retry).toHaveBeenCalled()

    // 예전의 1초 타이머 fallback 도 돌지 않아야 한다
    await new Promise((resolve) => setTimeout(resolve, 1200))
    expect(getArtworks).not.toHaveBeenCalled()
  })
})

// 2026-11-01 홈 작품 칸이 "로딩 중" 처럼 보였다. 칸마다 animate-pulse + opacity-0 덮개가 있었는데
// Tailwind pulse 키프레임이 opacity 를 0.5 로 올려 덮개가 늘 회색으로 깜빡였고, 작품 칸 전체도
// opacity-0 에서 순서대로 페이드인했다(회전할 때마다 다시). 성곡(seonggok.com)처럼 그림은 바로 보여 준다
describe('홈 작품 칸 이미지 표시', () => {
  it('작품 칸에 깜빡이는 로딩 덮개·투명 페이드가 없다', async () => {
    artworksState.data = [realArtwork]

    const { container } = render(<HomeFallback />)
    const img = await screen.findByRole('img', { name: '남도의 아침 Ⅱ' })
    const tile = img.closest('a') as HTMLElement

    expect(tile).not.toBeNull()
    expect(tile.className).not.toMatch(/opacity-0|animate-fade-in/)
    expect(tile.querySelector('.animate-pulse, .animate-spin')).toBeNull()
    expect(container.querySelector('#gallery .animate-spin')).toBeNull()
  })
})

// 2026-11-01 사용자: "작품 이미지 전환이 너무 끊긴다". 8칸이 4초마다 한꺼번에 바뀌며 새 그림을 받느라
// 빈 칸이 번쩍였다. 이제 저절로 넘어가지 않고, "다른 작품 보기"를 누르면 다음 그림을 받아 둔 뒤 바꾼다
describe('홈 작품 칸 넘김', () => {
  const many = Array.from({ length: 12 }, (_, i) => ({
    ...realArtwork,
    id: `rec${i + 1}`,
    slug: `anam-${String(i + 1).padStart(2, '0')}`,
    number: i + 1,
    title: `작품 ${i + 1}`,
  }))

  afterEach(() => jest.useRealTimers())

  it('저절로 넘어가지 않는다', async () => {
    jest.useFakeTimers()
    render(<HomeView artworks={many} artist={null} />)
    const before = (await screen.findAllByRole('img')).map((i) =>
      i.getAttribute('alt')
    )
    act(() => {
      jest.advanceTimersByTime(20000)
    })
    const after = screen.getAllByRole('img').map((i) => i.getAttribute('alt'))
    expect(after).toEqual(before)
  })

  it('작품 칸은 잘리지 않은 미리보기 이미지를 쓴다', async () => {
    render(<HomeView artworks={many} artist={null} />)
    const imgs = await screen.findAllByRole('img')
    expect(imgs.length).toBe(8)
    imgs.forEach((img) =>
      expect(img.getAttribute('src')).toMatch(/-preview\.jpg$/)
    )
  })

  it('"다른 작품 보기"로 다음 여덟 점으로 바꾼다', async () => {
    render(<HomeView artworks={many} artist={null} />)
    const first = (await screen.findAllByRole('img')).map((i) =>
      i.getAttribute('alt')
    )
    fireEvent.click(screen.getByRole('button', { name: '다른 작품 보기' }))
    const fresh = await screen.findAllByRole('img', {
      name: (n) => !first.includes(n),
    })
    expect(fresh.length).toBeGreaterThan(0)
  })
})

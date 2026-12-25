/**
 * @jest-environment node
 */
import { renderToString } from 'react-dom/server'
import type { ReactElement } from 'react'

const fetchArtworksFromSupabase = jest.fn()
const fetchArtistFromSupabase = jest.fn()
jest.mock('@/lib/supabase/artworks', () => ({
  fetchArtworksFromSupabase: () => fetchArtworksFromSupabase(),
  fetchArtistFromSupabase: () => fetchArtistFromSupabase(),
}))

import HomePage, { revalidate } from '@/app/page'

// 예전 홈은 하이드레이션 뒤에야 본문을 그려, 서버 HTML 에는 "작품을 불러오는 중입니다." 한 줄뿐이었다.
// 검색 로봇과 느린 회선 방문자는 작품도 작가 이름도 보지 못했다
const works = Array.from({ length: 12 }, (_, i) => ({
  id: `rec${i + 1}`,
  slug: `anam-${String(i + 1).padStart(2, '0')}`,
  number: i + 1,
  title: `작품 ${i + 1}`,
  year: 2024,
  medium: '화선지',
  dimensions: '70 x 140 cm',
  aspectRatio: '2/1',
  description: '홈에서 쓰지 않는 긴 해설',
  imageUrl: `/Images/Artworks/anam-${i + 1}.jpg`,
}))
const artist = {
  id: 'a',
  name: '芽南 裵玉永',
  bio: '서예가 소개',
  birthYear: 1955,
  phone: '010-0000-0000',
  exhibitions: ['2026 | 개인전 | 제7회 개인전'],
}

const html = async () => renderToString((await HomePage()) as ReactElement)
const count = (text: string, pattern: RegExp) =>
  (text.match(pattern) ?? []).length

beforeEach(() => {
  fetchArtworksFromSupabase.mockReset().mockResolvedValue(works)
  fetchArtistFromSupabase.mockReset().mockResolvedValue(artist)
})

describe('홈 서버 렌더링', () => {
  it('서버 HTML 에 제목·대표작·작품 여덟 점·작가·전시 이력이 들어 있다', async () => {
    const page = await html()
    expect(page).toMatch(/<h1[^>]*>아남 배옥영<\/h1>/)
    expect(count(page, /<img /g)).toBe(9)
    expect(count(page, /-preview\.jpg/g)).toBe(9)
    expect(page).toContain('芽南 裵玉永')
    expect(page).toContain('제7회 개인전')
    expect(page).not.toContain('불러오는 중')
  })

  it('홈에서 쓰지 않는 칸(해설·전화번호)은 브라우저로 보내지 않는다', async () => {
    const props = JSON.stringify(((await HomePage()) as ReactElement).props)
    expect(props).toContain('작품 1')
    expect(props).not.toContain('긴 해설')
    expect(props).not.toContain('010-0000-0000')
  })

  describe.each([
    ['작품', () => fetchArtworksFromSupabase.mockResolvedValue(null)],
    ['작가', () => fetchArtistFromSupabase.mockResolvedValue(null)],
  ])('%s 데이터를 못 받으면', (_name, fail) => {
    const ORIGINAL_ENV = { ...process.env }
    const setEnv = (env: Record<string, string>) => {
      process.env = { ...ORIGINAL_ENV, ...env } as NodeJS.ProcessEnv
    }
    afterEach(() => {
      process.env = ORIGINAL_ENV
    })

    it('빌드 때는 대체 화면을 그려 브라우저에서 다시 받게 한다', async () => {
      setEnv({
        NODE_ENV: 'production',
        NEXT_PHASE: 'phase-production-build',
      })
      fail()
      const page = await html()
      expect(page).toMatch(/<h1[^>]*>아남 배옥영<\/h1>/)
      expect(page).toContain('작품을 불러오는 중입니다.')
      expect(page).not.toContain('표시할 작품이 없습니다.')
    })

    // 정상 화면을 대체 화면으로 바꿔 5분 동안 굳히지 않는다(Codex 리뷰 #32)
    it('운영 중 다시 만들 때는 오류를 던져 이전 정상 화면을 남긴다', async () => {
      setEnv({ NODE_ENV: 'production' })
      fail()
      await expect(HomePage()).rejects.toThrow('홈 데이터를 받지 못했습니다')
    })
  })

  it('5분마다 다시 그린다(/artist 와 같다)', () => {
    expect(revalidate).toBe(300)
  })
})

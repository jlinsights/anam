import { readdirSync, readFileSync } from 'fs'
import { basename, dirname, join } from 'path'
import { metadata as artistMetadata } from '@/app/artist/page'
import { metadata as siteMetadata } from '@/app/layout'
import { STRUCTURED_DATA } from '@/lib/constants/site-config'

jest.mock('next/font/google', () => ({
  IBM_Plex_Sans_KR: () => ({ variable: '' }),
  Noto_Serif_KR: () => ({ variable: '' }),
}))
jest.mock('@/lib/artist', () => ({ fetchArtist: jest.fn() }))
jest.mock('@/components/single-page/EnhancedArtistSection', () => ({
  EnhancedArtistSection: () => null,
}))
jest.mock('@/components/client-layout', () => ({ ClientLayout: () => null }))

// 예전 공유 이미지는 없는 파일(/Images/Artist/배옥영.jpeg, artist.jpg)을 가리켜
// 첫 화면·작품·작가 소개를 메신저로 보내면 그림이 나오지 않았다.
// 운영(Linux)은 대소문자를 가리므로 existsSync 대신 폴더 목록의 이름과 정확히 비교한다
function publicFile(url: string): string {
  const path = decodeURIComponent(new URL(url, 'https://x.test').pathname)
  const dir = join(process.cwd(), 'public', dirname(path))
  expect(readdirSync(dir)).toContain(basename(path))
  return join(dir, basename(path))
}

// JPEG 의 SOF 표식에서 실제 가로·세로를 읽는다
function jpegSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file)
  let at = 2
  while (at < bytes.length) {
    const marker = bytes[at + 1]
    if (marker >= 0xc0 && marker <= 0xc2) {
      return {
        height: bytes.readUInt16BE(at + 5),
        width: bytes.readUInt16BE(at + 7),
      }
    }
    at += 2 + bytes.readUInt16BE(at + 2)
  }
  throw new Error(`JPEG 크기를 읽지 못했습니다: ${file}`)
}

type ShareImage = { url: string; width: number; height: number }
const ogImage = (meta: typeof siteMetadata) =>
  (meta.openGraph?.images as ShareImage[])[0]

describe('공유 미리보기 이미지', () => {
  it.each([
    ['사이트 공통(첫 화면·작품·문의)', siteMetadata],
    ['작가 소개', artistMetadata],
  ])('%s: 실제로 있는 파일이고 적어 둔 크기와 같다', (_name, meta) => {
    const image = ogImage(meta)
    const { width, height } = jpegSize(publicFile(image.url))
    expect({ width, height }).toEqual({
      width: image.width,
      height: image.height,
    })
  })

  // 여기에 제목·그림을 적으면 모든 페이지가 물려받아, 작품 링크를 X 에 올려도 첫 화면 제목과
  // 작가 사진이 나온다. 비워 두면 Next.js 가 각 페이지의 openGraph 값으로 채운다
  it('X 카드의 제목·설명·그림을 사이트 공통으로 못 박지 않는다', () => {
    expect(siteMetadata.twitter).toMatchObject({ card: 'summary_large_image' })
    expect(siteMetadata.twitter).not.toHaveProperty('title')
    expect(siteMetadata.twitter).not.toHaveProperty('description')
    expect(siteMetadata.twitter).not.toHaveProperty('images')
  })

  it('구조화 데이터의 이미지도 모두 있는 파일이다', () => {
    const images = JSON.stringify(STRUCTURED_DATA).match(
      /https?:[^"]+\.(?:jpe?g|png)/gi
    )
    expect(images?.length).toBeGreaterThan(0)
    images?.forEach(publicFile)
  })
})

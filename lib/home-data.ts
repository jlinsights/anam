import type { Artist, Artwork } from '@/lib/types'

// 홈에서 실제로 그리는 칸만 브라우저로 보낸다. 작품 전체(해설·작가 노트 포함)를 넘기면
// 그만큼 서버 HTML 이 커지고, 작가 행에는 홈에서 쓰지 않는 연락처도 들어 있다
export type HomeArtwork = Pick<
  Artwork,
  'id' | 'slug' | 'number' | 'title' | 'year' | 'medium' | 'imageUrl'
>
export type HomeArtist = Pick<
  Artist,
  'name' | 'bio' | 'birthYear' | 'profileImageUrl' | 'exhibitions'
>

export function toHomeArtwork(artwork: Artwork): HomeArtwork {
  const { id, slug, number, title, year, medium, imageUrl } = artwork
  return { id, slug, number, title, year, medium, imageUrl }
}

export function toHomeArtist(artist: Artist): HomeArtist {
  const { name, bio, birthYear, profileImageUrl, exhibitions } = artist
  return { name, bio, birthYear, profileImageUrl, exhibitions }
}

export function shuffle<T>(items: readonly T[]): T[] {
  return items
    .map((item) => ({ item, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

import { HomeFallback } from '@/components/home/HomeFallback'
import { HomeView } from '@/components/home/HomeView'
import { shuffle, toHomeArtist, toHomeArtwork } from '@/lib/home-data'
import {
  fetchArtistFromSupabase,
  fetchArtworksFromSupabase,
} from '@/lib/supabase/artworks'

// 서버가 작품·작가까지 다 그려서 보낸다. 5분마다 다시 만들고(/artist 와 같다), 그때 작품 순서도 섞는다.
// 순서를 브라우저에서 섞으면 서버 HTML 과 어긋나거나 그려진 대표작이 바뀌어 번쩍인다
export const revalidate = 300

export default async function HomePage() {
  const [artworks, artist] = await Promise.all([
    fetchArtworksFromSupabase(),
    fetchArtistFromSupabase(),
  ])

  // 하나라도 못 받으면 빈 화면을 5분 동안 굳히지 않는다. 브라우저가 /api 로 다시 받는다
  if (!artworks?.length || !artist) return <HomeFallback />

  return (
    <HomeView
      artworks={shuffle(artworks).map(toHomeArtwork)}
      artist={toHomeArtist(artist)}
    />
  )
}

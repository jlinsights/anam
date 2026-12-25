import {
  fetchArtistFromSupabase,
  fetchArtworksFromSupabase,
} from '@/lib/supabase/artworks'
import type { Artist, Artwork } from '@/lib/types'

export interface HomeData {
  artworks: Artwork[]
  artist: Artist
}

// 첫 화면에 필요한 작품·작가를 함께 읽는다. 하나라도 못 받으면 null (서버 전용)
export async function loadHomeData(): Promise<HomeData | null> {
  const [artworks, artist] = await Promise.all([
    fetchArtworksFromSupabase(),
    fetchArtistFromSupabase(),
  ])
  return artworks?.length && artist ? { artworks, artist } : null
}

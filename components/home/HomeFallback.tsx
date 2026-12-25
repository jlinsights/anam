'use client'

import { useEffect, useState } from 'react'
import { HomeView } from '@/components/home/HomeView'
import { useArtist, useArtworks } from '@/hooks/use-artwork-api'
import { exhibitionHistory } from '@/lib/exhibition-history'
import { shuffle, type HomeArtwork } from '@/lib/home-data'

// 서버가 작품이나 작가를 받지 못했을 때만 쓴다(app/page.tsx). /api 로 다시 받고, 그것도 실패하면
// 오류와 다시 시도를 보여 준다. 지어낸 작품으로 채우지 않는다
export function HomeFallback() {
  const { data: artworks, error, retry } = useArtworks()
  const { data: artist } = useArtist()
  const [order, setOrder] = useState<HomeArtwork[] | null>(null)

  // 처음 받은 순서를 유지한다. 창으로 돌아올 때마다 다시 받는데 그때 또 섞으면 보던 작품이 바뀐다
  useEffect(() => {
    if (artworks) setOrder((prev) => prev ?? shuffle(artworks))
  }, [artworks])

  // /exhibition → /#exhibition: 이 경로에서는 전시 이력이 나중에 그려지므로 그때 한 번 맞춘다
  const exhibitionRendered = exhibitionHistory(artist?.exhibitions).length > 0
  useEffect(() => {
    if (!exhibitionRendered || window.location.hash !== '#exhibition') return
    document.getElementById('exhibition')?.scrollIntoView()
  }, [exhibitionRendered])

  const status = order ? 'ready' : error ? 'error' : 'loading'
  return (
    <HomeView
      artworks={order ?? []}
      artist={artist}
      status={status}
      onRetry={retry}
    />
  )
}

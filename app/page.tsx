import { HomeFallback } from '@/components/home/HomeFallback'
import { HomeView } from '@/components/home/HomeView'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { shuffle, toHomeArtist, toHomeArtwork } from '@/lib/home-data'
import { loadHomeData } from '@/lib/home-loader'

// 서버가 작품·작가까지 다 그려서 보낸다. 5분마다 다시 만들고(/artist 와 같다), 그때 작품 순서도 섞는다.
// 순서를 브라우저에서 섞으면 서버 HTML 과 어긋나거나 그려진 대표작이 바뀌어 번쩍인다
export const revalidate = 300

function isLiveRegeneration(): boolean {
  return (
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD
  )
}

export default async function HomePage() {
  const data = await loadHomeData()

  if (!data) {
    // 운영 중 다시 만들다 실패하면 오류를 던진다. 그래야 Next 가 이전 정상 화면을 남기고 곧 다시 시도한다.
    // 대체 화면을 돌려주면 성공으로 보고 5분 동안 굳힌다
    if (isLiveRegeneration()) throw new Error('홈 데이터를 받지 못했습니다')
    // 빌드(CI 에는 데이터 키가 없다)와 개발에서는 브라우저가 /api 로 다시 받는다
    return <HomeFallback />
  }

  return (
    <HomeView
      artworks={shuffle(data.artworks).map(toHomeArtwork)}
      artist={toHomeArtist(data.artist)}
    />
  )
}

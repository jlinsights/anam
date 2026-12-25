import { revalidatePath } from 'next/cache'
import { loadHomeData } from '@/lib/home-loader'

// 서버가 미리 그려 5분 동안 두는 화면. API 캐시만 비우면 동기화 뒤에도 이전 내용이 남는다
const PRERENDERED_PATHS = ['/', '/artist']

// 새 데이터를 읽을 수 있을 때만 버린다. revalidatePath 는 이전 화면을 남기지 않아서, 데이터베이스가
// 멈춘 동안 버리면 복구될 때까지 첫 화면이 500 이 된다. 버리지 않아도 5분 안에 저절로 다시 그린다
export async function refreshPrerenderedPages(): Promise<void> {
  try {
    if (!(await loadHomeData())) {
      console.error('Prerendered pages kept: site data is unavailable')
      return
    }
    PRERENDERED_PATHS.forEach((path) => revalidatePath(path))
  } catch (error) {
    console.error('Failed to refresh prerendered pages:', error)
  }
}

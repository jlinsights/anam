/**
 * @jest-environment node
 */
import { fetchArtistFromAirtable } from '@/lib/airtable'
import { getCachedData, setCachedData } from '@/lib/cache'

const mockFields = jest.fn<Record<string, unknown>, []>()
jest.mock('@/lib/airtable-client', () => ({
  getBase: async () => () => ({
    select: () => ({
      all: async () => [{ id: 'rec1', fields: mockFields() }],
      eachPage: (
        page: (records: unknown[], next: () => void) => void,
        done: () => void
      ) => page([{ id: 'rec1', fields: mockFields() }], done),
    }),
  }),
  safeAirtableRequest: (request: () => Promise<unknown>) => request(),
}))
jest.mock('@/lib/cache', () => ({
  getCachedData: jest.fn(() => null),
  setCachedData: jest.fn(),
}))

const photoFor = async (fields: Record<string, unknown>) => {
  mockFields.mockReturnValue({ name: '芽南 裵玉永 (b.1955)', ...fields })
  const artist = await fetchArtistFromAirtable()
  expect(artist?.name).toBe('芽南 裵玉永')
  return artist?.profileImageUrl
}

// 예전에는 사진이 없으면 저장소에 없는 /images/artist/artist.jpg 를 돌려줘 깨진 그림이 나왔다.
// 비워 두면 화면이 "芽南" 글자 자리를 보여 준다
describe('Airtable 작가 사진', () => {
  it('사진이 없으면 비워 둔다', async () => {
    expect(await photoFor({})).toBeUndefined()
    expect(getCachedData).toHaveBeenCalled()
    expect(setCachedData).toHaveBeenCalled()
  })

  it('첨부에 주소가 없어도 비워 둔다', async () => {
    expect(await photoFor({ profileImage: [{}] })).toBeUndefined()
  })

  it('첨부 사진과 직접 적은 주소는 그대로 쓴다', async () => {
    const attached = 'https://example.test/attached.jpg'
    const direct = 'https://example.test/direct.jpg'
    expect(await photoFor({ profileImage: [{ url: attached }] })).toBe(attached)
    expect(
      await photoFor({
        profileImageUrl: direct,
        profileImage: [{ url: attached }],
      })
    ).toBe(direct)
  })
})

describe('Airtable 논문·금석문과 강의·방송', () => {
  it('원문 그대로 읽는다', async () => {
    const papers = ['금석문 : <국토수호비>']
    const lectures = ['2016년 3월 STB방송 <콜로키움 서예학>']
    mockFields.mockReturnValue({ name: '芽南 裵玉永', papers, lectures })
    const artist = await fetchArtistFromAirtable()
    expect(artist?.papers).toEqual(papers)
    expect(artist?.lectures).toEqual(lectures)
  })

  it('없으면 비어 있다', async () => {
    mockFields.mockReturnValue({ name: '芽南 裵玉永' })
    const artist = await fetchArtistFromAirtable()
    expect(artist?.papers).toEqual([])
    expect(artist?.lectures).toEqual([])
  })
})

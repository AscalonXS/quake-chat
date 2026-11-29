// Один источник, на который ссылается ответ.
export type Source = {
  title: string
  page: number
  snippet: string
}

// То, что бэкенд возвращает на вопрос (POST /api/chat в контракте Damir).
export type ChatResponse = {
  answer: string
  sources: Source[]
  grounded: boolean // false — ответа в документах нет
}

// Одно сообщение в ленте чата.
export type Message = {
  id: string
  role: 'user' | 'assistant'
  text: string
  status?: 'pending' | 'error' // ждём ответ / запрос не удался
  sources?: Source[]
  grounded?: boolean
}

// Одно землетрясение из ленты (GET /api/earthquakes).
export type Quake = {
  id: string
  mag: number
  place: string

  latitude: number
  longitude: number
  depth_km: number

  time: number
  url: string | null
}

export type EarthquakesResponse = {
  events: Quake[]
  updated_at: number | null
  source: 'usgs' | 'sample'
  stale: boolean
}

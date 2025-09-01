const API_BASE_URL = 'http://localhost:8080'

class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

// 공통 에러 메시지 매핑 (서버 메시지를 우선 사용)
const getErrorMessage = (status, serverMessage, fallback = '요청 처리 중 오류가 발생했습니다.') => {
  const msg = serverMessage?.toString().trim()
  if (msg) return msg
  switch (status) {
    case 0: return '네트워크 오류가 발생했습니다. 서버에 연결할 수 없습니다.'
    case 400: return '잘못된 요청입니다.'
    case 401: return '인증이 필요합니다.'
    case 403: return '접근 권한이 없습니다.'
    case 404: return '요청한 리소스를 찾을 수 없습니다.'
    case 409: return '중복된 데이터가 있습니다.'
    case 422: return '검증에 실패했습니다.'
    case 500: return '서버 내부 오류입니다.'
    default: return fallback
  }
}

const request = async (endpoint, { method = 'GET', body = null, headers = {}, fallbackMessage } = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const options = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers }
  }
  if (body !== null && body !== undefined) options.body = JSON.stringify(body)

  let response
  try {
    response = await fetch(url, options)
  } catch (e) {
    throw new ApiError(0, getErrorMessage(0), null)
  }

  if (!response.ok) {
    let data = null
    try { data = await response.json() } catch {}
    const serverMsg = data?.message || data?.error || response.statusText
    const message = getErrorMessage(response.status, serverMsg, fallbackMessage)
    throw new ApiError(response.status, message, data)
  }

  if (response.status === 204 || method === 'DELETE') return null
  try { return await response.json() } catch { return null }
}

export const apiService = {
  // 도서 목록 조회
  getBooks: async () => {
    return await request('/api/books', { fallbackMessage: '도서 목록을 불러오지 못했습니다.' })
  },

  // 도서 단건 조회 - 1단계: 입력값 검증 (방어적 프로그래밍)
  getBook: async (bookId) => {
    if (bookId == null) {
      throw new Error('도서 ID가 필요합니다.')
    }
    return await request(`/api/books/${bookId}`, { fallbackMessage: '도서 정보를 불러오지 못했습니다.' })
  },

  // 도서 등록 - 1단계: 입력값 검증
  createBook: async (bookData) => {
    if (!bookData) {
      throw new Error('도서 데이터가 필요합니다.')
    }
    return await request('/api/books', { method: 'POST', body: bookData, fallbackMessage: '도서 등록에 실패했습니다.' })
  },

  // 도서 수정 - 1단계: 입력값 검증
  updateBook: async (bookId, bookData) => {
    if (bookId == null) {
      throw new Error('도서 ID가 필요합니다.')
    }
    if (!bookData) {
      throw new Error('도서 데이터가 필요합니다.')
    }
    return await request(`/api/books/${bookId}`, { method: 'PUT', body: bookData, fallbackMessage: '도서 수정에 실패했습니다.' })
  },

  // 도서 삭제 - 1단계: 입력값 검증
  deleteBook: async (bookId) => {
    if (bookId == null) {
      throw new Error('도서 ID가 필요합니다.')
    }
    return await request(`/api/books/${bookId}`, { method: 'DELETE', fallbackMessage: '도서 삭제에 실패했습니다.' })
  }
}

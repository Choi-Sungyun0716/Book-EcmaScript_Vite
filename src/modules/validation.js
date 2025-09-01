export const validateBook = (book) => {
    if (!book) return { isValid: false, message: '도서 데이터가 필요합니다.' }
    const { title, author, isbn, price, detailRequest } = book


    if (!title) return { isValid: false, message: '제목을 입력해주세요.', field: 'title' }
    if (!author) return { isValid: false, message: '저자를 입력해주세요.', field: 'author' }
    if (!isbn) return { isValid: false, message: 'ISBN을 입력해주세요.', field: 'isbn' }


    const isbnPattern = /^(?=(?:\D*\d){10}(?:(?:\D*\d){3})?$)[\d-]+$/
    if (!isbnPattern.test(isbn)) return { isValid: false, message: 'ISBN 형식이 올바르지 않습니다.', field: 'isbn' }


    if (price != null && price < 0) return { isValid: false, message: '가격은 0 이상이어야 합니다.', field: 'price' }


    if (detailRequest?.pageCount != null && detailRequest.pageCount < 0)
        return { isValid: false, message: '페이지 수는 0 이상이어야 합니다.', field: 'pageCount' }


    if (detailRequest?.coverImageUrl) {
        try { new URL(detailRequest.coverImageUrl) } catch { return { isValid: false, message: '표지 이미지 URL 형식이 잘못되었습니다.', field: 'coverImageUrl' } }
    }


    return { isValid: true }
}
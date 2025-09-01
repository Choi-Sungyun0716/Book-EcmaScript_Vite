import './css/style.css'
import { apiService } from './modules/api.js'
import { validateBook } from './modules/validation.js'
import { uiService } from './modules/ui.js'

let editingBookId = null
let elements = {}

document.addEventListener('DOMContentLoaded', async () => {
    findElements()
    setupEvents()
    await loadBooks()
})

const findElements = () => {
    elements = {
        form: document.getElementById('bookForm'),
        tableBody: document.getElementById('bookTableBody'),
        submitButton: document.querySelector('button[type="submit"]'),
        cancelButton: document.querySelector('.cancel-btn'),
        errorSpan: document.getElementById('formError')
    }
}

const setupEvents = () => {
    elements.form.addEventListener('submit', async (e) => {
        e.preventDefault()
        await handleFormSubmit()
    })
    elements.cancelButton.addEventListener('click', () => resetForm())
}

const handleFormSubmit = async () => {
    const bookData = getFormData()
    const validation = validateBook(bookData)
    if (!validation.isValid) {
        uiService.showError(validation.message)
        focusField(validation.field)
        return
    }

    if (editingBookId) await updateBook(editingBookId, bookData)
    else await createBook(bookData)
}

const getFormData = () => {
    const f = new FormData(elements.form)
    return {
        title: f.get('title')?.trim(),
        author: f.get('author')?.trim(),
        isbn: f.get('isbn')?.trim(),
        price: f.get('price') ? parseInt(f.get('price')) : null,
        publishDate: f.get('publishDate') || null,
        detailRequest: {
            publisher: f.get('publisher')?.trim(),
            language: f.get('language')?.trim(),
            pageCount: f.get('pageCount') ? parseInt(f.get('pageCount')) : null,
            edition: f.get('edition')?.trim(),
            coverImageUrl: f.get('coverImageUrl')?.trim(),
            description: f.get('description')?.trim()
        }
    }
}

const createBook = async (data) => {
    try {
        uiService.setButtonLoading(elements.submitButton, true, '등록 중...')
        await apiService.createBook(data)
        uiService.showSuccess('도서가 등록되었습니다!')
        resetForm()
        await loadBooks()
    } catch (e) { uiService.showError(e.message) }
    finally { uiService.setButtonLoading(elements.submitButton, false, '도서 등록') }
}

const updateBook = async (id, data) => {
    try {
        uiService.setButtonLoading(elements.submitButton, true, '수정 중...')
        await apiService.updateBook(id, data)
        uiService.showSuccess('도서가 수정되었습니다!')
        resetForm()
        await loadBooks()
    } catch (e) { uiService.showError(e.message) }
    finally { uiService.setButtonLoading(elements.submitButton, false, '도서 등록') }
}

window.deleteBook = async (id, title) => {
    if (!id) { uiService.showError('도서 ID가 필요합니다.'); return }
    if (!confirm(`${title} 도서를 삭제하시겠습니까?`)) return
    try {
        await apiService.deleteBook(id)
        uiService.showSuccess('도서가 삭제되었습니다!')
        await loadBooks()
    } catch (e) { uiService.showError(e.message) }
}

window.editBook = async (id) => {
    if (!id) { uiService.showError('도서 ID가 필요합니다.'); return }
    try {
        const book = await apiService.getBook(id)
        fillFormWithBookData(book)
        setEditMode(id)
    } catch (e) { uiService.showError(e.message) }
}

const fillFormWithBookData = (book) => {
    const { title, author, isbn, price, publishDate, detail = {} } = book
    elements.form.elements.title.value = title || ''
    elements.form.elements.author.value = author || ''
    elements.form.elements.isbn.value = isbn || ''
    elements.form.elements.price.value = price || ''
    elements.form.elements.publishDate.value = publishDate || ''
    elements.form.elements.publisher.value = detail.publisher || ''
    elements.form.elements.language.value = detail.language || ''
    elements.form.elements.pageCount.value = detail.pageCount || ''
    elements.form.elements.edition.value = detail.edition || ''
    elements.form.elements.coverImageUrl.value = detail.coverImageUrl || ''
    elements.form.elements.description.value = detail.description || ''
}

const setEditMode = (id) => {
    editingBookId = id
    elements.submitButton.textContent = '도서 수정'
    elements.cancelButton.style.display = 'inline-block'
}

const resetForm = () => {
    elements.form.reset()
    editingBookId = null
    elements.submitButton.textContent = '도서 등록'
    elements.cancelButton.style.display = 'none'
    uiService.hideMessage()
}

const loadBooks = async () => {
    try {
        const books = await apiService.getBooks()
        renderBookTable(books)
    } catch (e) {
        uiService.showError(e.message)
        renderErrorTable(e.message)
    }
}

const renderBookTable = (books) => {
    elements.tableBody.innerHTML = ''
    if (books.length === 0) {
        renderErrorTable('등록된 도서가 없습니다.')
        return
    }
    for (let book of books) {
        const row = createBookRow(book)
        elements.tableBody.appendChild(row)
    }
}

const createBookRow = (book) => {
    const { id, title, author, isbn, price, publishDate, detail } = book
    const publisher = detail?.publisher || '-'
    const formattedPrice = price ? `₩${price.toLocaleString()}` : '-'

    const row = document.createElement('tr')
    row.innerHTML = `
    <td>${title}</td>
    <td>${author}</td>
    <td>${isbn}</td>
    <td>${formattedPrice}</td>
    <td>${publishDate || '-'}</td>
    <td>${publisher}</td>
    <td>
      <button class="edit-btn" onclick="editBook(${id})">수정</button>
      <button class="delete-btn" onclick="deleteBook(${id}, '${title}')">삭제</button>
    </td>`
    return row
}

const renderErrorTable = (msg) => {
    elements.tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#dc3545;">${msg}</td></tr>`
}

const focusField = (field) => {
    const el = elements.form.elements[field]
    if (el) el.focus()
}
import { Controller } from '@hotwired/stimulus'

type OrderedItem = {
  id: number | string
  display_name: string
  thumb?: string
  additional_info?: string
  published?: boolean
}

export default class OrderedRecordListController extends Controller {
  static targets = ['list', 'hiddenContainer', 'searchInput', 'results', 'rowTemplate', 'row', 'add']

  static values = {
    items: { type: Array, default: [] as OrderedItem[] },
    searchUrl: String,
    preview: { type: String, default: 'thumb' },
    dimUnpublished: { type: Boolean, default: true },
  }

  declare listTarget: HTMLElement
  declare hiddenContainerTarget: HTMLElement
  declare searchInputTarget: HTMLInputElement
  declare resultsTarget: HTMLElement
  declare rowTemplateTarget: HTMLTemplateElement
  declare hasAddTarget: boolean
  declare addTarget: HTMLElement
  declare itemsValue: OrderedItem[]
  declare searchUrlValue: string
  declare previewValue: string
  declare dimUnpublishedValue: boolean

  selectedIds!: Set<string>
  fetchAbort: AbortController | null = null
  debounceTimer: number | null = null
  draggingRow: HTMLElement | null = null
  onDocMouseUp!: () => void

  connect() {
    this.selectedIds = new Set(this.itemsValue.map((item) => String(item.id)))
    this.renderRows()
    this.onDocMouseUp = this.handleDocMouseUp.bind(this)
    document.addEventListener('mouseup', this.onDocMouseUp)
  }

  disconnect() {
    document.removeEventListener('mouseup', this.onDocMouseUp)
    this.clearDebounce()
    this.abortFetch()
  }

  onSearchInput() {
    this.clearDebounce()
    this.debounceTimer = window.setTimeout(() => this.refreshResults(), 200)
  }

  onSearchFocus() {
    if (this.searchInputTarget.value.trim().length >= 1) {
      this.refreshResults()
    }
  }

  onSearchBlur() {
    window.setTimeout(() => {
      if (!this.element.contains(document.activeElement)) {
        this.closeResults()
      }
    }, 150)
  }

  onSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.closeResults()
    }
  }

  refreshResults() {
    const query = this.searchInputTarget.value.trim()
    if (query.length < 1) {
      this.closeResults()
      return
    }
    this.abortFetch()
    this.fetchAbort = new AbortController()
    const url = new URL(this.searchUrlValue, window.location.origin)
    url.searchParams.set('q', query)

    fetch(url.toString(), { headers: { Accept: 'application/json' }, signal: this.fetchAbort.signal })
      .then((response) => response.json())
      .then((payload) => {
        const rows = (Array.isArray(payload) ? payload : [])
          .map((entry) => this.normalizeSearchEntry(entry))
          .filter((entry): entry is OrderedItem => entry != null && !this.selectedIds.has(String(entry.id)))
        this.renderResults(rows)
      })
      .catch(() => this.renderResults([]))
  }

  normalizeSearchEntry(entry: unknown): OrderedItem | null {
    if (!entry || typeof entry !== 'object') return null
    const record = entry as Record<string, unknown>
    const returnObject = record.return_object as Record<string, unknown> | undefined
    const id = record.id ?? returnObject?.id
    if (id == null) return null
    const pick = returnObject || record
    const statusInfo = pick.status_info as Record<string, unknown> | undefined
    const published = statusInfo?.published ?? pick.published ?? true
    return {
      id: id as number | string,
      display_name: String(pick.display_name || pick.label || `Record #${id}`),
      thumb: pick.thumb as string | undefined,
      additional_info: pick.additional_info as string | undefined,
      published: Boolean(published),
    }
  }

  renderResults(options: OrderedItem[]) {
    this.resultsTarget.innerHTML = ''
    if (options.length === 0) {
      const empty = document.createElement('li')
      empty.className = 'kubik-interface-ordered-record-list__empty'
      empty.setAttribute('role', 'presentation')
      empty.textContent = 'No matches — try another name, or every result is already in the list.'
      this.resultsTarget.appendChild(empty)
      this.openResults()
      return
    }
    options.forEach((option) => {
      const item = document.createElement('li')
      item.className = 'kubik-interface-typeahead__option kubik-interface-ordered-record-list__result'
      item.setAttribute('role', 'option')
      item.textContent = option.display_name
      item.addEventListener('mousedown', (event) => {
        event.preventDefault()
        this.addItem(option)
        this.searchInputTarget.value = ''
        this.closeResults()
      })
      this.resultsTarget.appendChild(item)
    })
    this.openResults()
  }

  openResults() {
    this.resultsTarget.hidden = false
    if (this.hasAddTarget) {
      this.addTarget.classList.add('kubik-interface-typeahead--open')
    }
  }

  closeResults() {
    this.resultsTarget.innerHTML = ''
    this.resultsTarget.hidden = true
    if (this.hasAddTarget) {
      this.addTarget.classList.remove('kubik-interface-typeahead--open')
    }
  }

  addItem(item: OrderedItem) {
    this.itemsValue = [...this.itemsValue, item]
    this.selectedIds.add(String(item.id))
    this.renderRows()
    this.syncHiddenFields()
  }

  removeRow(event: Event) {
    const currentTarget = event.currentTarget as HTMLElement
    const row = currentTarget.closest('[data-kubik-ordered-record-list-target="row"]') as HTMLElement | null
    if (!row) return
    const id = row.dataset.recordId
    if (!id) return
    this.itemsValue = this.itemsValue.filter((item) => String(item.id) !== id)
    this.selectedIds.delete(id)
    this.renderRows()
    this.syncHiddenFields()
  }

  renderRows() {
    this.listTarget.innerHTML = ''
    const template = this.rowTemplateTarget.content
    this.itemsValue.forEach((item) => {
      const row = template.firstElementChild?.cloneNode(true) as HTMLElement
      if (!row) return
      row.dataset.recordId = String(item.id)
      if (this.dimUnpublishedValue && item.published === false) {
        row.classList.add('kubik-interface-ordered-record-list__row--unpublished')
      }
      const nameEl = row.querySelector('[data-role="name"]')
      if (nameEl) nameEl.textContent = item.display_name
      const meta = row.querySelector('[data-role="meta"]')
      if (meta) {
        if (item.additional_info) {
          meta.textContent = item.additional_info
        } else {
          meta.remove()
        }
      }
      const visual = row.querySelector('[data-role="visual"]')
      if (visual) visual.innerHTML = this.visualMarkup(item)
      row.addEventListener('dragstart', (e) => this.onDragStart(e, row))
      row.addEventListener('dragover', (e) => this.onDragOver(e, row))
      row.addEventListener('drop', (e) => this.onDrop(e))
      row.addEventListener('dragend', () => row.classList.remove('kubik-interface-ordered-record-list__row--dragging'))
      this.listTarget.appendChild(row)
    })
  }

  visualMarkup(item: OrderedItem) {
    if (this.previewValue === 'thumb' && item.thumb) {
      return `<img src="${this.escapeAttr(item.thumb)}" alt="" class="kubik-interface-ordered-record-list__thumb" />`
    }
    return `<span class="material-symbols-outlined kubik-interface-ordered-record-list__icon" aria-hidden="true">place</span>`
  }

  escapeAttr(value: string) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
  }

  syncHiddenFields() {
    const fieldName = this.hiddenContainerTarget.dataset.fieldName
    if (!fieldName) return
    this.hiddenContainerTarget.innerHTML = ''
    this.itemsValue.forEach((item) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = `${fieldName}[]`
      input.value = String(item.id)
      this.hiddenContainerTarget.appendChild(input)
    })
  }

  onDragStart(event: DragEvent, row: HTMLElement) {
    this.draggingRow = row
    row.classList.add('kubik-interface-ordered-record-list__row--dragging')
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', row.dataset.recordId || '')
    }
  }

  onDragOver(event: DragEvent, row: HTMLElement) {
    if (!this.draggingRow || this.draggingRow === row) return
    event.preventDefault()
    const rect = row.getBoundingClientRect()
    const before = event.clientY < rect.top + rect.height / 2
    this.listTarget.insertBefore(this.draggingRow, before ? row : row.nextSibling)
  }

  onDrop(event: DragEvent) {
    event.preventDefault()
    this.persistOrderFromDom()
  }

  handleDocMouseUp() {
    if (this.draggingRow) {
      this.persistOrderFromDom()
      this.draggingRow = null
    }
  }

  persistOrderFromDom() {
    const order = Array.from(this.listTarget.querySelectorAll('[data-record-id]')).map(
      (row) => (row as HTMLElement).dataset.recordId,
    )
    const byId: Record<string, OrderedItem> = {}
    this.itemsValue.forEach((item) => {
      byId[String(item.id)] = item
    })
    this.itemsValue = order.map((id) => (id ? byId[id] : undefined)).filter(Boolean) as OrderedItem[]
    this.syncHiddenFields()
  }

  onDragHandle(event: Event) {
    const currentTarget = event.currentTarget as HTMLElement
    const row = currentTarget.closest('[data-kubik-ordered-record-list-target="row"]') as HTMLElement | null
    if (row) row.draggable = true
  }

  clearDebounce() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }
  }

  abortFetch() {
    if (this.fetchAbort) {
      this.fetchAbort.abort()
      this.fetchAbort = null
    }
  }
}
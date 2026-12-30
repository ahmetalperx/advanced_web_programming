// ---------------------------------------------------------------------------------------------- //

(() => {

// ---------------------------------------------------------------------------------------------- //

const STRIP_GRID_CLS = 'w-full grid grid-flow-col gap-4 auto-cols-[calc((100%-1rem)/2)] sm:auto-cols-[calc((100%-2rem)/3)] md:auto-cols-[calc((100%-3rem)/4)] lg:auto-cols-[calc((100%-4rem)/5)] xl:auto-cols-[calc((100%-5rem)/6)]'

function make_element(tag, class_name) {

    const el = document.createElement(tag)

    if (class_name) el.className = class_name

    return el

}

function extract_youtube_id(value) {

    const text = String(value || '').trim()

    if (!text) return ''

    if (/^[A-Za-z0-9_-]{6,20}$/.test(text)) return text

    const match = text.match(/(?:[?&]v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed|shorts)\/)([A-Za-z0-9_-]{6,20})/)

    return match ? match[1] : ''

}

function extract_imdb_id(url) {

    const match = (url || '').match(/tt\d+/)

    return match ? match[0] : ''

}

function enable_horizontal_wheel(container) {

    container?.addEventListener('wheel', (event) => {

        if (container.scrollWidth > container.clientWidth && event.deltaY && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {

            event.preventDefault()

            container.scrollLeft += event.deltaY

        }

    }, { passive: false })

}

function show_image_fallback(image) {

    const box = image.parentElement

    if (!box) return

    box.classList.remove('animate-pulse')

    image.classList.add('opacity-0')

    if (!box.querySelector('[data-img-fallback]')) {

        const fallback = document.createElement('div')

        fallback.dataset.imgFallback = '1'

        fallback.className = 'pointer-events-none absolute inset-0 flex items-center justify-center text-slate-600 text-2xl'

        const icon = document.createElement('i')

        icon.className = 'fa-solid fa-film'

        fallback.appendChild(icon)

        box.appendChild(fallback)

    }

}

function clear_image_fallback(image) {

    image.parentElement?.querySelector('[data-img-fallback]')?.remove()

}

function init_card_image(image) {

    const reveal_image = async () => {

        try { await image.decode() } catch {}

        if (image.naturalWidth === 0) {

            show_image_fallback(image)

            return

        }

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                clear_image_fallback(image)

                image.parentElement?.classList.remove('animate-pulse')

                image.classList.remove('opacity-0')

            })

        })

    }

    if (!image.dataset.imgBound) {

        image.dataset.imgBound = '1'

        image.addEventListener('load', reveal_image)

        image.addEventListener('error', () => show_image_fallback(image))

    }

    if (!image.getAttribute('src')) {

        show_image_fallback(image)

        return

    }

    if (image.complete) {

        if (image.naturalWidth > 0) reveal_image()
        else show_image_fallback(image)

    }

}

// ---------------------------------------------------------------------------------------------- //

function init_auth() {

    const auth_button = document.getElementById('auth_button')

    const auth_modal = document.getElementById('auth_modal')

    const auth_form = document.getElementById('auth_form')

    const auth_username = document.getElementById('auth_username')

    const auth_password = document.getElementById('auth_password')

    const auth_error = document.getElementById('auth_error')

    const auth_close = document.getElementById('auth_close')

    const logout_button = document.getElementById('logout_button')

    function close_auth_modal() {

        if (!auth_modal || auth_modal.classList.contains('hidden')) return

        auth_modal.classList.add('hidden')

        auth_modal.classList.remove('flex')

        document.body.classList.remove('overflow-hidden')

    }

    if (auth_button && auth_modal && auth_form) {

        auth_button.addEventListener('click', () => {

            auth_error.textContent = ''

            auth_error.classList.add('hidden')

            auth_password.value = ''

            auth_modal.classList.remove('hidden')

            auth_modal.classList.add('flex')

            document.body.classList.add('overflow-hidden')

            auth_password.focus()

        })

        auth_username.addEventListener('change', () => auth_password.focus())

        auth_close?.addEventListener('click', close_auth_modal)

        auth_modal.addEventListener('click', (event) => {

            if (event.target === auth_modal) close_auth_modal()

        })

        document.addEventListener('keydown', (event) => {

            if (event.key === 'Escape' && !auth_modal.classList.contains('hidden')) close_auth_modal()

        })

        auth_form.addEventListener('submit', async (event) => {

            event.preventDefault()

            if (auth_form.dataset.submitting) return

            auth_form.dataset.submitting = '1'

            auth_error.classList.add('hidden')

            try {

                const res = await fetch('/api/v1/login', {

                    method: 'POST',

                    headers: { 'Content-Type': 'application/json' },

                    body: JSON.stringify({ username: auth_username.value.trim(), password: auth_password.value }),

                })

                const data = await res.json().catch(() => ({}))

                if (!res.ok) {

                    auth_error.textContent = data.message || 'Login failed'

                    auth_error.classList.remove('hidden')

                    delete auth_form.dataset.submitting

                    return

                }

                location.reload()

            } catch {

                auth_error.textContent = 'Network error'

                auth_error.classList.remove('hidden')

                delete auth_form.dataset.submitting

            }

        })

    }

    logout_button?.addEventListener('click', async () => {

        try { await fetch('/api/v1/logout', { method: 'POST' }) } catch {}

        location.reload()

    })

    return { auth_modal }

}

// ---------------------------------------------------------------------------------------------- //


function init_modals() {

    const poster_modal = document.getElementById('poster_modal')

    const poster_modal_title = document.getElementById('poster_modal_title')

    const poster_modal_close = document.getElementById('poster_modal_close')

    const poster_modal_body = document.getElementById('poster_modal_body')

    const duplicate_modal = document.getElementById('duplicate_modal')

    const duplicate_modal_text = document.getElementById('duplicate_modal_text')

    const duplicate_cancel = document.getElementById('duplicate_cancel')

    const duplicate_replace = document.getElementById('duplicate_replace')

    function close_poster_modal() {

        if (!poster_modal || poster_modal.classList.contains('hidden')) return

        poster_modal.classList.add('hidden')

        poster_modal.classList.remove('flex')

        poster_modal_body.textContent = ''

        document.body.classList.remove('overflow-hidden')

    }

    function close_duplicate_modal() {

        if (!duplicate_modal || duplicate_modal.classList.contains('hidden')) return

        duplicate_modal.classList.add('hidden')

        duplicate_modal.classList.remove('flex')

        duplicate_replace.onclick = null

        document.body.classList.remove('overflow-hidden')

    }

    function open_duplicate_modal(title, on_replace) {

        duplicate_modal_text.textContent = `"${title}" is already in the list. Delete the existing entry and add it at the top with the latest data?`

        duplicate_replace.onclick = () => {

            close_duplicate_modal()

            on_replace()

        }

        duplicate_modal.classList.remove('hidden')

        duplicate_modal.classList.add('flex')

        document.body.classList.add('overflow-hidden')

    }

    function build_poster_strip(posters, { title, current_url, row_cls, card_cls, img_cls, on_pick }) {

        const poster_row = make_element('div', row_cls || 'flex gap-4 w-max pb-2')

        posters.forEach((poster_url) => {

            const selected = current_url && poster_url === current_url

            const border_cls = current_url !== undefined
                ? `border-2 ${selected ? 'border-white' : 'border-transparent hover:border-slate-500'} transition-colors duration-200`
                : ''

            const card = make_element('div', `${card_cls} aspect-2/3 shrink-0 rounded-md bg-slate-800 overflow-hidden cursor-pointer ${border_cls}`.trim())

            const img = make_element('img', `w-full h-full object-cover ${img_cls || ''}`.trim())

            img.src = poster_url

            img.alt = title

            img.loading = 'lazy'

            img.decoding = 'async'

            card.appendChild(img)

            card.addEventListener('click', () => on_pick(poster_url))

            poster_row.appendChild(card)

        })

        return poster_row

    }

    function open_poster_modal(title, current_url, on_pick) {

        poster_modal_title.textContent = title

        poster_modal_body.textContent = ''

        const loading = make_element('div', 'py-8 text-center text-sm text-slate-400')

        loading.textContent = 'Loading posters...'

        poster_modal_body.appendChild(loading)

        poster_modal.classList.remove('hidden')

        poster_modal.classList.add('flex')

        document.body.classList.add('overflow-hidden')

        poster_modal_body.scrollLeft = 0

        return (posters) => {

            poster_modal_body.textContent = ''

            if (!posters?.length) {

                const empty = make_element('div', 'py-8 text-center text-sm text-slate-400')

                empty.textContent = 'No posters found'

                poster_modal_body.appendChild(empty)

                return

            }

            poster_modal_body.appendChild(build_poster_strip(posters, {

                title,

                current_url,

                card_cls: 'w-52 sm:w-64 md:w-72',

                on_pick: (poster_url) => {

                    close_poster_modal()

                    on_pick(poster_url)

                },

            }))

        }

    }

    if (duplicate_modal) {

        duplicate_cancel.addEventListener('click', close_duplicate_modal)

        duplicate_modal.addEventListener('click', (event) => {

            if (event.target === duplicate_modal) close_duplicate_modal()

        })

    }

    if (poster_modal) {

        poster_modal_close.addEventListener('click', close_poster_modal)

        poster_modal.addEventListener('click', (event) => {

            if (event.target === poster_modal) close_poster_modal()

        })

        enable_horizontal_wheel(poster_modal_body)

    }

    return {
        poster_modal,
        duplicate_modal,
        close_poster_modal,
        close_duplicate_modal,
        open_duplicate_modal,
        build_poster_strip,
        open_poster_modal,
    }

}

// ---------------------------------------------------------------------------------------------- //


function init_overlay({ get_nav_cards, on_after_close }) {

    const overlay = document.getElementById('overlay')

    const overlay_left = document.getElementById('overlay_left')

    const overlay_link = document.getElementById('overlay_link')

    const overlay_image = document.getElementById('overlay_image')

    const overlay_title = document.getElementById('overlay_title')

    const overlay_meta = document.getElementById('overlay_meta')

    const overlay_controls = document.getElementById('overlay_controls')

    const overlay_prev = document.getElementById('overlay_prev')

    const overlay_reroll = document.getElementById('overlay_reroll')

    const overlay_next = document.getElementById('overlay_next')

    const overlay_trailer_wrap = document.getElementById('overlay_trailer_wrap')

    const overlay_trailer = document.getElementById('overlay_trailer')

    const overlay_trailer_empty = document.getElementById('overlay_trailer_empty')

    let current_card = null

    let overlay_frame

    let close_timer

    overlay_image?.addEventListener('error', () => show_image_fallback(overlay_image))

    function find_overlay_index(cards, card) {

        const exact = cards.indexOf(card)

        if (exact >= 0) return exact

        return cards.findIndex((item) => item.title === card.title && item.dataset.imdb === card.dataset.imdb)

    }

    function sync_overlay_heights() {

        if (!overlay_left || !overlay_trailer_wrap || overlay.classList.contains('hidden')) return

        if (window.innerWidth >= 1024) {

            const row = overlay_left.parentElement

            const row_style = getComputedStyle(row)

            const pad_x = parseFloat(row_style.paddingLeft) + parseFloat(row_style.paddingRight)

            const gap_x = parseFloat(row_style.columnGap || row_style.gap) || 32

            const avail_w = row.clientWidth - pad_x - gap_x

            overlay_left.style.width = ''

            const fixed_h = overlay_left.getBoundingClientRect().height - overlay_link.getBoundingClientRect().height

            const w = Math.max(140, Math.round((avail_w - fixed_h * 16 / 9) / (1 + 1.5 * 16 / 9)))

            overlay_left.style.width = `${w}px`

            const h = Math.round(overlay_left.getBoundingClientRect().height)

            overlay_trailer_wrap.style.height = `${h}px`

            overlay_trailer_wrap.style.width = `${Math.round(h * 16 / 9)}px`

        } else {

            overlay_left.style.width = ''

            overlay_trailer_wrap.style.height = ''

            overlay_trailer_wrap.style.width = ''

        }

    }

    window.addEventListener('resize', sync_overlay_heights)

    function open_overlay(card) {

        if (!overlay) return

        clearTimeout(close_timer)

        cancelAnimationFrame(overlay_frame)

        current_card = card

        const image = card.querySelector('img')

        const has_valid_src = Boolean(image?.getAttribute('src')) && !(image.complete && image.naturalWidth === 0) && !card.querySelector('[data-img-fallback]')

        if (card.dataset.imdb) {

            overlay_link.href = card.dataset.imdb

            overlay_link.target = '_blank'

            overlay_link.classList.add('cursor-pointer')

        } else {

            overlay_link.removeAttribute('href')

            overlay_link.removeAttribute('target')

            overlay_link.classList.remove('cursor-pointer')

        }

        if (has_valid_src) {

            clear_image_fallback(overlay_image)

            overlay_image.classList.remove('opacity-0')

            overlay_image.src = image.src

            overlay_image.alt = image.alt

        } else {

            overlay_image.removeAttribute('src')

            overlay_image.alt = card.title

            show_image_fallback(overlay_image)

        }

        overlay_title.textContent = card.title

        overlay_title.title = card.title

        const year_text = card.dataset.year || '?'

        const rating_text = `${card.dataset.rate || '?'} / 10`

        const runtime_text = card.dataset.time || '?'

        overlay_meta.textContent = `${year_text}  -  ${rating_text}\n${runtime_text}`

        const has_multiple = get_nav_cards().length > 1

        overlay_controls?.classList.toggle('hidden', !has_multiple)

        overlay_controls?.classList.toggle('flex', has_multiple)

        const trailer_key = extract_youtube_id(card.dataset.youtube)

        overlay_trailer.classList.toggle('hidden', !trailer_key)

        overlay_trailer_empty.classList.toggle('hidden', Boolean(trailer_key))

        overlay_trailer_empty.classList.toggle('flex', !trailer_key)

        if (trailer_key) {

            if (overlay_trailer.dataset.key !== trailer_key) {

                overlay_trailer.dataset.key = trailer_key

                overlay_trailer.src = `https://www.youtube-nocookie.com/embed/${trailer_key}?rel=0`

            }

        } else {

            overlay_trailer.dataset.key = ''

            overlay_trailer.removeAttribute('src')

        }

        document.body.classList.add('overflow-hidden')

        if (overlay.classList.contains('hidden')) {

            overlay.classList.remove('hidden')

            overlay.classList.add('flex')

            sync_overlay_heights()

            overlay_frame = requestAnimationFrame(() => {

                overlay_frame = requestAnimationFrame(() => {

                    overlay.classList.remove('opacity-0')

                })

            })

        } else {

            sync_overlay_heights()

            overlay.classList.remove('opacity-0')

        }

    }

    function step_overlay(delta) {

        const cards = get_nav_cards()

        if (cards.length < 2) return

        const index = find_overlay_index(cards, current_card)

        const next_index = index >= 0 ? (index + delta + cards.length) % cards.length : 0

        open_overlay(cards[next_index])

    }

    function pick_random() {

        const cards = get_nav_cards()

        if (!cards.length) return

        const others = cards.length > 1 ? cards.filter((card) => card !== current_card) : cards

        open_overlay(others[Math.floor(Math.random() * others.length)])

    }

    function close_overlay() {

        if (!overlay || overlay.classList.contains('hidden')) return

        clearTimeout(close_timer)

        cancelAnimationFrame(overlay_frame)

        overlay.classList.add('opacity-0')

        close_timer = setTimeout(() => {

            overlay.classList.add('hidden')

            overlay.classList.remove('flex')

            document.body.classList.remove('overflow-hidden')

            overlay_trailer.dataset.key = ''

            overlay_trailer.removeAttribute('src')

            current_card = null

            on_after_close?.()

        }, 100)

    }

    if (overlay) {

        let overlay_press_inside = false

        overlay_prev?.addEventListener('click', () => step_overlay(-1))

        overlay_reroll?.addEventListener('click', pick_random)

        overlay_next?.addEventListener('click', () => step_overlay(1))

        overlay.addEventListener('pointerdown', (event) => {

            overlay_press_inside = Boolean(event.target.closest('#overlay_link, #overlay_trailer_wrap, #overlay_info, #overlay_controls'))

        })

        overlay.addEventListener('click', (event) => {

            if (!overlay_press_inside && !event.target.closest('#overlay_link, #overlay_trailer_wrap, #overlay_info, #overlay_controls')) close_overlay()

            overlay_press_inside = false

        })

    }

    return { overlay, open_overlay, close_overlay, step_overlay }

}

// ---------------------------------------------------------------------------------------------- //

function init_drag({ grid, get_cards, is_edit_mode }) {

    const move_node_before = 'moveBefore' in Element.prototype
        ? (parent, node, ref) => parent.moveBefore(node, ref)
        : (parent, node, ref) => parent.insertBefore(node, ref)

    const reduced_motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let drag_session = null

    function swap_with_flip(card, ref_node) {

        const visible = get_cards().filter((c) => !c.classList.contains('hidden') && c !== card)

        const prev_rects = new Map(visible.map((c) => [c, c.getBoundingClientRect()]))

        move_node_before(grid, card, ref_node)

        if (reduced_motion()) return

        visible.forEach((c) => {

            c.getAnimations().forEach((a) => a.cancel())

            const prev = prev_rects.get(c)

            const next = c.getBoundingClientRect()

            const dx = prev.left - next.left

            const dy = prev.top - next.top

            if (!dx && !dy) return

            c.animate(
                [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
                { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
            )

        })

    }

    function find_drop_target(drag_card, client_x, client_y) {

        const grid_rect = grid.getBoundingClientRect()

        const px = client_x - grid_rect.left

        const py = client_y - grid_rect.top

        const visible = get_cards().filter((c) => !c.classList.contains('hidden'))

        if (visible.length < 2) return null

        const self_left = drag_card.offsetLeft

        const self_top = drag_card.offsetTop

        if (px >= self_left && px <= self_left + drag_card.offsetWidth && py >= self_top && py <= self_top + drag_card.offsetHeight) return null

        for (const candidate of visible) {

            if (candidate === drag_card) continue

            const cl = candidate.offsetLeft

            const ct = candidate.offsetTop

            if (px >= cl && px <= cl + candidate.offsetWidth && py >= ct && py <= ct + candidate.offsetHeight) return candidate

        }

        const first = visible[0]

        const last = visible[visible.length - 1]

        if (py < first.offsetTop) return first

        if (py > last.offsetTop + last.offsetHeight) return last

        let best = null

        let best_dist = Infinity

        for (const candidate of visible) {

            const cx = candidate.offsetLeft + candidate.offsetWidth / 2

            const cy = candidate.offsetTop + candidate.offsetHeight / 2

            const in_row = py >= candidate.offsetTop && py <= candidate.offsetTop + candidate.offsetHeight

            const dist = (px - cx) ** 2 + ((in_row ? 0.25 : 4) * (py - cy)) ** 2

            if (dist < best_dist) {

                best_dist = dist

                best = candidate

            }

        }

        return best === drag_card ? null : best

    }

    function update_drag_frame() {

        if (!drag_session?.active) return

        const { card, client_x, client_y, grab_offset_x, grab_offset_y } = drag_session

        const target = find_drop_target(card, client_x, client_y)

        if (target) {

            const visible = get_cards().filter((c) => !c.classList.contains('hidden'))

            const ref_node = visible.indexOf(card) < visible.indexOf(target) ? target.nextElementSibling : target

            swap_with_flip(card, ref_node)

        }

        const grid_rect = grid.getBoundingClientRect()

        const tx = (client_x - grab_offset_x) - (grid_rect.left + card.offsetLeft)

        const ty = (client_y - grab_offset_y) - (grid_rect.top + card.offsetTop)

        card.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.03)`

    }

    function finish_drag(cancelled = false) {

        if (!drag_session) return

        const session = drag_session

        drag_session = null

        clearTimeout(session.hold_timer)

        cancelAnimationFrame(session.scroll_raf)

        document.removeEventListener('pointermove', on_drag_pointermove)

        document.removeEventListener('pointerup', on_drag_pointerup)

        document.removeEventListener('pointercancel', on_drag_pointerup)

        document.removeEventListener('touchmove', on_drag_touchmove)

        if (!session.active) return

        const { card, initial_next } = session

        const released_rect = card.getBoundingClientRect()

        document.documentElement.classList.remove('is-dragging-grid')

        card.style.position = ''

        card.style.zIndex = ''

        card.style.pointerEvents = ''

        card.style.willChange = ''

        card.style.transform = ''

        card.querySelector('[data-poster-box]')?.classList.remove('ring-2', 'ring-white/80', 'shadow-2xl')

        if (cancelled && (!initial_next || initial_next.parentElement === grid)) {

            swap_with_flip(card, initial_next)

        }

        if (!reduced_motion()) {

            const final_rect = card.getBoundingClientRect()

            const dx = released_rect.left - final_rect.left

            const dy = released_rect.top - final_rect.top

            card.animate(
                [
                    { transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.03)` },
                    { transform: 'translate3d(0, 0, 0) scale(1)' },
                ],
                { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
            )

        }

    }

    function activate_drag() {

        if (!drag_session || drag_session.active) return

        const { card, start_x, start_y } = drag_session

        const rect = card.getBoundingClientRect()

        drag_session.active = true

        drag_session.grab_offset_x = start_x - rect.left

        drag_session.grab_offset_y = start_y - rect.top

        document.documentElement.classList.add('is-dragging-grid')

        card.style.position = 'relative'

        card.style.zIndex = '40'

        card.style.pointerEvents = 'none'

        card.style.willChange = 'transform'

        card.querySelector('[data-poster-box]')?.classList.add('ring-2', 'ring-white/80', 'shadow-2xl')

        const tick_scroll = () => {

            if (!drag_session?.active) return

            const edge = 80

            const y = drag_session.client_y

            let dy = 0

            if (y < edge) dy = -Math.min(18, Math.ceil((edge - y) / 4))
            else if (y > window.innerHeight - edge) dy = Math.min(18, Math.ceil((y - (window.innerHeight - edge)) / 4))

            if (dy) {

                window.scrollBy(0, dy)

                update_drag_frame()

            }

            drag_session.scroll_raf = requestAnimationFrame(tick_scroll)

        }

        drag_session.scroll_raf = requestAnimationFrame(tick_scroll)

        update_drag_frame()

    }

    function on_drag_touchmove(event) {

        if (drag_session?.active) event.preventDefault()

    }

    function on_drag_pointermove(event) {

        if (!drag_session || event.pointerId !== drag_session.pointer_id) return

        drag_session.client_x = event.clientX

        drag_session.client_y = event.clientY

        if (!drag_session.active) {

            if (Math.hypot(event.clientX - drag_session.start_x, event.clientY - drag_session.start_y) > 10) finish_drag(false)

            return

        }

        update_drag_frame()

    }

    function on_drag_pointerup(event) {

        if (!drag_session || event.pointerId !== drag_session.pointer_id) return

        finish_drag(false)

    }

    grid.addEventListener('dragstart', (event) => {

        if (is_edit_mode()) event.preventDefault()

    })

    grid.addEventListener('contextmenu', (event) => {

        if (is_edit_mode() && event.target.closest('[data-poster-box]')) event.preventDefault()

    })

    grid.addEventListener('pointerdown', (event) => {

        if (!is_edit_mode() || drag_session || event.button !== 0 || event.target.closest('[data-action]')) return

        const poster_box = event.target.closest('[data-poster-box]')

        const card = poster_box?.closest('[data-card]')

        if (!card) return

        const is_mouse = event.pointerType === 'mouse'

        drag_session = {

            card,

            pointer_id: event.pointerId,

            start_x: event.clientX,

            start_y: event.clientY,

            client_x: event.clientX,

            client_y: event.clientY,

            initial_next: card.nextElementSibling,

            active: false,

            scroll_raf: 0,

            hold_timer: is_mouse ? 0 : setTimeout(activate_drag, 200),

        }

        document.addEventListener('pointermove', on_drag_pointermove)

        document.addEventListener('pointerup', on_drag_pointerup)

        document.addEventListener('pointercancel', on_drag_pointerup)

        if (is_mouse) {

            activate_drag()

        } else {

            document.addEventListener('touchmove', on_drag_touchmove, { passive: false })

        }

    })

    return {
        is_drag_active: () => Boolean(drag_session?.active),
        finish_drag,
    }

}

// ---------------------------------------------------------------------------------------------- //


function init_tmdb({
    tmdb_search,
    tmdb_search_spinner,
    tmdb_results,
    tmdb_results_body,
    grid,
    get_cards,
    get_edit_state,
    create_grid_card,
    toggle_card_edit_ui,
    apply_visibility,
    build_poster_strip,
    open_duplicate_modal,
}) {

    let search_timer

    let search_req_id = 0

    enable_horizontal_wheel(tmdb_results_body)

    function clear_tmdb_search() {

        clearTimeout(search_timer)

        search_req_id++

        if (tmdb_search) tmdb_search.value = ''

        tmdb_search_spinner?.classList.add('hidden')

        if (tmdb_results) {

            tmdb_results.classList.add('hidden')

            tmdb_results.classList.remove('flex')

        }

        if (tmdb_results_body) tmdb_results_body.textContent = ''

    }

    function show_tmdb_message(text) {

        tmdb_results_body.textContent = ''

        const msg = make_element('div', 'py-8 text-center text-sm text-slate-400')

        msg.textContent = text

        tmdb_results_body.appendChild(msg)

        tmdb_results.classList.remove('hidden')

        tmdb_results.classList.add('flex')

    }

    function find_duplicate_rows(details) {

        const target_id = extract_imdb_id(details.imdb_url)

        return get_cards().filter((card) => {

            if (target_id) return extract_imdb_id(card.dataset.imdb) === target_id

            return (card.dataset.year || '') === (details.year || '') && card.title.toLowerCase() === details.title.toLowerCase()

        })

    }

    function show_poster_picker(details, duplicates = []) {

        if (!details.posters?.length) {

            alert('No posters found on TMDB for this title.')

            return

        }

        const title = [details.title, details.year].filter(Boolean).join('  -  ')

        tmdb_results_body.textContent = ''

        tmdb_results.classList.remove('hidden')

        tmdb_results.classList.add('flex')

        tmdb_results_body.scrollLeft = 0

        tmdb_results_body.appendChild(build_poster_strip(details.posters, {

            title,

            row_cls: STRIP_GRID_CLS,

            card_cls: 'w-full',

            img_cls: 'transition-[filter] duration-300 hover:brightness-120',

            on_pick: (poster_url) => {

                duplicates.forEach((card) => card.remove())

                const new_card = create_grid_card({

                    title: details.title,

                    year: details.year,

                    rate: details.rate,

                    time: details.time,

                    poster_url: poster_url,

                    imdb_url: details.imdb_url,

                    youtube_url: details.youtube_url,

                })

                toggle_card_edit_ui(new_card, true)

                grid.prepend(new_card)

                apply_visibility(false)

                clear_tmdb_search()

            },

        }))

    }

    function render_search_results(results) {

        tmdb_results_body.textContent = ''

        tmdb_results.classList.remove('hidden')

        tmdb_results.classList.add('flex')

        tmdb_results_body.scrollLeft = 0

        const result_row = make_element('div', STRIP_GRID_CLS)

        results.forEach((item) => {

            const card = make_element('div', 'w-full flex flex-col gap-2 cursor-pointer group')

            card.title = item.title

            const thumb_box = make_element('div', 'relative aspect-2/3 rounded-md bg-slate-800 overflow-hidden')

            if (item.poster_url) {

                const thumb = make_element('img', 'w-full h-full object-cover transition-[filter] duration-300 group-hover:brightness-120')

                thumb.src = item.poster_url

                thumb.alt = item.title

                thumb.loading = 'lazy'

                thumb.decoding = 'async'

                thumb_box.appendChild(thumb)

            } else {

                const placeholder = make_element('div', 'w-full h-full flex items-center justify-center text-slate-500 text-2xl')

                placeholder.appendChild(make_element('i', 'fa-solid fa-film'))

                thumb_box.appendChild(placeholder)

            }

            const loading_overlay = make_element('div', 'hidden absolute inset-0 bg-slate-950/60 items-center justify-center')

            loading_overlay.appendChild(make_element('i', 'fa-solid fa-spinner fa-spin text-white text-xl'))

            thumb_box.appendChild(loading_overlay)

            const name = make_element('div', 'text-xs sm:text-sm font-semibold text-center leading-snug line-clamp-2')

            name.textContent = item.title

            card.append(thumb_box, name)

            let is_loading = false

            card.addEventListener('click', async () => {

                const state = get_edit_state()

                if (is_loading || !state.edit_mode) return

                const session = state.edit_session_id

                is_loading = true

                loading_overlay.classList.remove('hidden')

                loading_overlay.classList.add('flex')

                try {

                    const details_res = await fetch(`/api/v1/tmdb/details?media_type=${encodeURIComponent(item.media_type)}&id=${encodeURIComponent(item.id)}`)

                    const details = await details_res.json().catch(() => ({}))

                    const cur = get_edit_state()

                    if (!cur.edit_mode || session !== cur.edit_session_id) return

                    if (!details_res.ok) {

                        alert(details.message || 'Failed to load details')

                        return

                    }

                    const duplicates = find_duplicate_rows(details)

                    if (duplicates.length) {

                        open_duplicate_modal(details.title, () => show_poster_picker(details, duplicates))

                        return

                    }

                    show_poster_picker(details)

                } catch {

                    const cur = get_edit_state()

                    if (cur.edit_mode && session === cur.edit_session_id) alert('Network error')

                } finally {

                    is_loading = false

                    loading_overlay.classList.add('hidden')

                    loading_overlay.classList.remove('flex')

                }

            })

            result_row.appendChild(card)

        })

        tmdb_results_body.appendChild(result_row)

    }

    async function run_tmdb_search() {

        const query = tmdb_search.value.trim()

        if (!query) {

            clear_tmdb_search()

            return

        }

        const req_id = ++search_req_id

        tmdb_search_spinner?.classList.remove('hidden')

        try {

            const response = await fetch(`/api/v1/tmdb/search?q=${encodeURIComponent(query)}`)

            const data = await response.json().catch(() => ({}))

            if (req_id !== search_req_id) return

            if (!response.ok) {

                show_tmdb_message(data.message || 'Search failed')

                return

            }

            if (!data.results?.length) {

                show_tmdb_message('No results found')

                return

            }

            render_search_results(data.results)

        } catch {

            if (req_id === search_req_id) show_tmdb_message('Network error')

        } finally {

            if (req_id === search_req_id) tmdb_search_spinner?.classList.add('hidden')

        }

    }

    if (tmdb_search) {

        tmdb_search.addEventListener('input', () => {

            clearTimeout(search_timer)

            if (!tmdb_search.value.trim()) {

                clear_tmdb_search()

                return

            }

            search_timer = setTimeout(run_tmdb_search, 300)

        })

        tmdb_search.addEventListener('keydown', (event) => {

            if (event.key === 'Enter') {

                event.preventDefault()

                clearTimeout(search_timer)

                run_tmdb_search()

            }

        })

    }

    return { clear_tmdb_search }

}

// ---------------------------------------------------------------------------------------------- //

document.querySelectorAll('.diag-track img').forEach((img) => {

    if (img.complete && img.naturalWidth === 0) img.classList.add('opacity-0')
    else img.addEventListener('error', () => img.classList.add('opacity-0'))

})

const home_search = document.getElementById('home_search')

if (home_search) {

    const home_box = document.getElementById('home_box')

    const user_links = Array.from(document.querySelectorAll('#home_users a'))

    const lock_home_box_width = () => {

        if (!home_box) return

        home_box.style.width = ''

        const hidden_links = user_links.filter((link) => link.classList.contains('hidden'))

        hidden_links.forEach((link) => link.classList.remove('hidden'))

        home_box.style.width = `${Math.ceil(home_box.getBoundingClientRect().width)}px`

        hidden_links.forEach((link) => link.classList.add('hidden'))

    }

    lock_home_box_width()

    document.fonts?.ready?.then(lock_home_box_width)

    window.addEventListener('resize', lock_home_box_width)

    const filter_users = () => {

        const query = home_search.value.trim().toLowerCase()

        user_links.forEach((link) => {

            const show = !query || link.textContent.trim().toLowerCase().includes(query)

            link.classList.toggle('hidden', !show)

        })

    }

    home_search.addEventListener('input', filter_users)

    home_search.addEventListener('keydown', (event) => {

        if (event.key === 'Escape' && home_search.value) {

            home_search.value = ''

            filter_users()

        } else if (event.key === 'Enter') {

            const query = home_search.value.trim().toLowerCase()

            const visible = user_links.filter((link) => !link.classList.contains('hidden'))

            const target = visible.find((link) => link.textContent.trim().toLowerCase() === query) || (visible.length === 1 ? visible[0] : null)

            if (target) {

                event.preventDefault()

                target.click()

            }

        }

    })

    document.addEventListener('keydown', (event) => {

        if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return

        const modal = document.getElementById('auth_modal')

        if (modal && !modal.classList.contains('hidden')) return

        const tag = document.activeElement?.tagName

        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

        event.preventDefault()

        home_search.focus()

    })

}

// ---------------------------------------------------------------------------------------------- //


const { auth_modal } = init_auth()

const grid = document.getElementById('watchlist_grid')

if (grid) {

    const page_user = document.body.dataset.pageUser || ''

    let db_version = document.body.dataset.dbVersion || ''

    const db_sync_key = page_user ? `db_sync_${page_user}` : ''

    let pending_tab_sync = false

    const edit_storage_key = page_user ? `edit_mode_${page_user}` : 'edit_mode'

    const intersection_button = document.getElementById('intersection_button')

    const edit_button = document.querySelector('.fa-solid.fa-pen-to-square')?.parentElement

    const normal_header = document.getElementById('normal_header')

    const edit_bar = document.getElementById('edit_bar')

    const tmdb_search = document.getElementById('tmdb_search')

    const tmdb_search_spinner = document.getElementById('tmdb_search_spinner')

    const tmdb_results = document.getElementById('tmdb_results')

    const tmdb_results_body = document.getElementById('tmdb_results_body')

    const edit_cancel = document.getElementById('edit_cancel')

    const edit_save = document.getElementById('edit_save')

    const get_cards = () => Array.from(grid.querySelectorAll(':scope > [data-card]'))

    const get_nav_cards = () => get_cards().filter((item) => !item.classList.contains('hidden'))

    let intersection_active = false

    let filter_frame

    let edit_mode = false

    let edit_session_id = 0

    let edit_snapshot = null

    const try_sync_reload = () => {

        if (!pending_tab_sync || edit_mode) return

        if (overlay && !overlay.classList.contains('hidden')) return

        pending_tab_sync = false

        location.reload()

    }

    function fade_grid_in(animate) {

        if (!animate) {

            grid.classList.remove('transition-none', 'opacity-0')

            grid.classList.add('transition-opacity')

            return

        }

        filter_frame = requestAnimationFrame(() => {

            filter_frame = requestAnimationFrame(() => {

                grid.classList.remove('transition-none', 'opacity-0')

                grid.classList.add('transition-opacity')

            })

        })

    }

    function apply_visibility(animate) {

        cancelAnimationFrame(filter_frame)

        if (animate) {

            grid.classList.remove('transition-opacity')

            grid.classList.add('transition-none', 'opacity-0')

        }

        get_cards().forEach((card) => {

            const matches_common = !intersection_active || card.dataset.common === '1'

            card.classList.toggle('hidden', !matches_common)

        })

        fade_grid_in(animate)

    }

    intersection_button?.addEventListener('click', () => {

        if (edit_mode) return

        intersection_active = !intersection_active

        intersection_button.classList.toggle('bg-slate-900', intersection_active)

        intersection_button.classList.toggle('border-slate-500', intersection_active)

        intersection_button.classList.toggle('border-slate-800', !intersection_active)

        apply_visibility(true)

    })

    const {
        poster_modal,
        duplicate_modal,
        close_poster_modal,
        close_duplicate_modal,
        open_duplicate_modal,
        build_poster_strip,
        open_poster_modal,
    } = init_modals()

    const { overlay, open_overlay, close_overlay, step_overlay } = init_overlay({
        get_nav_cards,
        on_after_close: try_sync_reload,
    })

    const { is_drag_active, finish_drag } = init_drag({
        grid,
        get_cards,
        is_edit_mode: () => edit_mode,
    })

    function card_to_item(card) {

        const image = card.querySelector('img')

        return {
            title: card.title,
            year: card.dataset.year || '',
            rate: card.dataset.rate || '',
            time: card.dataset.time || '',
            poster_url: image.getAttribute('src') || '',
            imdb_url: card.dataset.imdb,
            youtube_url: card.dataset.youtube || '',
        }

    }

    function toggle_card_edit_ui(card, active) {

        const box = card.querySelector('[data-poster-box]')

        const controls_list = card.querySelectorAll('[data-edit-controls]')

        const badge = card.querySelector('[data-edit-badge]')

        if (box) {

            box.classList.toggle('cursor-grab', active)

            box.classList.toggle('cursor-pointer', !active)

            box.style.webkitTouchCallout = active ? 'none' : ''

        }

        controls_list.forEach((controls) => {

            controls.classList.toggle('hidden', !active)

            controls.classList.toggle('flex', active)

        })

        if (badge) {

            badge.classList.toggle('hidden', !active)

            badge.classList.toggle('flex', active)

        }

    }

    async function refresh_card_metadata(card, btn) {

        if (btn.dataset.loading) return

        const session = edit_session_id

        btn.dataset.loading = '1'

        const icon = btn.querySelector('i')

        if (icon) icon.className = 'fa-solid fa-rotate-right fa-spin'

        try {

            const media_hint = /season|episode/i.test(card.dataset.time || '') ? 'tv' : ''

            const res = await fetch(`/api/v1/tmdb/details?media_type=${encodeURIComponent(media_hint)}&imdb_url=${encodeURIComponent(card.dataset.imdb)}&title=${encodeURIComponent(card.title)}&year=${encodeURIComponent(card.dataset.year || '')}&refresh=1`)

            const details = await res.json().catch(() => ({}))

            if (!edit_mode || session !== edit_session_id) return

            if (!res.ok) {

                alert(details.message || 'Failed to refresh data')

                return

            }

            card.title = details.title || card.title

            card.dataset.year = details.year || ''

            card.dataset.rate = details.rate || ''

            card.dataset.time = details.time || ''

            card.dataset.imdb = details.imdb_url || card.dataset.imdb

            card.dataset.youtube = details.youtube_url || ''

            const image = card.querySelector('img')

            if (image) {

                image.alt = card.title

                if (card.querySelector('[data-img-fallback]') && details.posters?.length) {

                    image.src = details.posters[0]

                }

            }

        } catch {

            if (edit_mode && session === edit_session_id) alert('Network error')

        } finally {

            delete btn.dataset.loading

            if (icon) icon.className = 'fa-solid fa-rotate-right'

        }

    }

    async function open_card_posters(card) {

        const session = edit_session_id

        const image = card.querySelector('img')

        const current_url = image.getAttribute('src') || ''

        const render_posters = open_poster_modal(
            [card.title, card.dataset.year || '?'].join('  -  '),
            current_url,
            (poster_url) => {
                image.src = poster_url
            }
        )

        try {

            const media_hint = /season|episode/i.test(card.dataset.time || '') ? 'tv' : ''

            const res = await fetch(`/api/v1/tmdb/details?media_type=${encodeURIComponent(media_hint)}&imdb_url=${encodeURIComponent(card.dataset.imdb)}&title=${encodeURIComponent(card.title)}&year=${encodeURIComponent(card.dataset.year || '')}`)

            const details = await res.json().catch(() => ({}))

            if (!edit_mode || session !== edit_session_id) return

            if (!res.ok) {

                close_poster_modal()

                alert(details.message || 'Failed to load posters')

                return

            }

            render_posters(details.posters || [])

        } catch {

            if (edit_mode && session === edit_session_id) {

                close_poster_modal()

                alert('Network error')

            }

        }

    }

    function create_grid_card(item) {

        const card = make_element('div')

        card.dataset.card = ''

        card.dataset.year = item.year || ''

        card.dataset.rate = item.rate || ''

        card.dataset.time = item.time || ''

        card.dataset.imdb = item.imdb_url

        card.dataset.youtube = item.youtube_url || ''

        card.title = item.title

        const poster_box = make_element('div', 'relative group aspect-2/3 rounded-md bg-slate-800 overflow-hidden cursor-pointer animate-pulse')

        poster_box.dataset.posterBox = ''

        const img = make_element('img', 'w-full h-full object-cover opacity-0 transition-[filter,opacity] duration-300 hover:brightness-120')

        img.src = item.poster_url

        img.alt = item.title

        img.loading = 'lazy'

        img.decoding = 'async'

        img.draggable = false

        const badge = make_element('div', 'hidden pointer-events-none absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 items-center justify-center')

        badge.dataset.editBadge = ''

        badge.appendChild(make_element('i', 'fa-solid fa-grip-vertical text-white text-xl'))

        const top_controls = make_element('div', 'hidden pointer-events-none absolute inset-x-2 top-2 z-10 justify-between items-center')

        top_controls.dataset.editControls = ''

        const poster_btn = make_element('div', 'pointer-events-auto size-8 border-2 border-slate-800 bg-slate-950/85 hover:bg-slate-900 rounded-md flex justify-center items-center text-white text-xs transition-colors duration-200 cursor-pointer')

        poster_btn.dataset.action = 'poster'

        poster_btn.title = 'Change poster'

        poster_btn.appendChild(make_element('i', 'fa-solid fa-images'))

        const remove_btn = make_element('div', 'pointer-events-auto size-8 border-2 border-slate-800 bg-slate-950/85 hover:bg-slate-900 rounded-md flex justify-center items-center text-white text-xs transition-colors duration-200 cursor-pointer')

        remove_btn.dataset.action = 'remove'

        remove_btn.title = 'Delete'

        remove_btn.appendChild(make_element('i', 'fa-solid fa-trash'))

        top_controls.append(poster_btn, remove_btn)

        const bottom_controls = make_element('div', 'hidden pointer-events-none absolute inset-x-2 bottom-2 z-10 justify-start items-center')

        bottom_controls.dataset.editControls = ''

        const refresh_btn = make_element('div', 'pointer-events-auto size-8 border-2 border-slate-800 bg-slate-950/85 hover:bg-slate-900 rounded-md flex justify-center items-center text-white text-xs transition-colors duration-200 cursor-pointer')

        refresh_btn.dataset.action = 'refresh'

        refresh_btn.title = 'Refresh data'

        refresh_btn.appendChild(make_element('i', 'fa-solid fa-rotate-right'))

        bottom_controls.append(refresh_btn)

        poster_box.append(img, badge, top_controls, bottom_controls)

        card.appendChild(poster_box)

        init_card_image(img)

        return card

    }

    const { clear_tmdb_search } = init_tmdb({
        tmdb_search,
        tmdb_search_spinner,
        tmdb_results,
        tmdb_results_body,
        grid,
        get_cards,
        get_edit_state: () => ({ edit_mode, edit_session_id }),
        create_grid_card,
        toggle_card_edit_ui,
        apply_visibility,
        build_poster_strip,
        open_duplicate_modal,
    })

    function set_edit_mode(active) {

        if (!edit_button || !edit_bar) return

        if (active && pending_tab_sync) {

            location.reload()

            return

        }

        edit_session_id++

        edit_mode = active

        edit_button.classList.toggle('bg-slate-900', active)

        normal_header?.classList.toggle('hidden', active)

        normal_header?.classList.toggle('flex', !active)

        edit_bar.classList.toggle('hidden', !active)

        edit_bar.classList.toggle('flex', active)

        try { sessionStorage.setItem(edit_storage_key, active ? '1' : '0') } catch {}

        if (active) {

            close_overlay()

            edit_snapshot = get_cards().map((card) => {

                const img = card.querySelector('img')

                return {
                    card,
                    title: card.title,
                    year: card.dataset.year || '',
                    rate: card.dataset.rate || '',
                    time: card.dataset.time || '',
                    imdb: card.dataset.imdb || '',
                    youtube_url: card.dataset.youtube || '',
                    src: img.getAttribute('src') || '',
                    alt: img.alt,
                }

            })

            get_cards().forEach((card) => toggle_card_edit_ui(card, true))

            if (tmdb_search && window.matchMedia('(pointer: fine)').matches) tmdb_search.focus()

        } else {

            finish_drag(false)

            close_duplicate_modal()

            close_poster_modal()

            clear_tmdb_search()

            if (edit_snapshot !== null) {

                const snap_cards = new Set(edit_snapshot.map((entry) => entry.card))

                get_cards().forEach((card) => {

                    if (!snap_cards.has(card)) card.remove()

                })

                edit_snapshot.forEach((snap) => {

                    const { card } = snap

                    const img = card.querySelector('img')

                    card.title = snap.title

                    card.dataset.year = snap.year

                    card.dataset.rate = snap.rate

                    card.dataset.time = snap.time

                    card.dataset.imdb = snap.imdb

                    card.dataset.youtube = snap.youtube_url

                    if (!snap.src) {
                        img.removeAttribute('src')
                        show_image_fallback(img)
                    } else if (img.getAttribute('src') !== snap.src) {
                        img.src = snap.src
                    }

                    img.alt = snap.alt

                    grid.appendChild(card)

                })

                edit_snapshot = null

            }

            get_cards().forEach((card) => toggle_card_edit_ui(card, false))

            apply_visibility(false)

        }

    }

    grid.addEventListener('click', (event) => {

        const card = event.target.closest('[data-card]')

        if (!card) return

        const action_btn = event.target.closest('[data-action]')

        if (action_btn) {

            if (!edit_mode) return

            if (action_btn.dataset.action === 'poster') {

                open_card_posters(card)

            } else if (action_btn.dataset.action === 'remove') {

                if (!confirm('Are you sure?')) return

                card.remove()

            } else if (action_btn.dataset.action === 'refresh') {

                refresh_card_metadata(card, action_btn)

            }

            return

        }

        if (event.target.closest('[data-poster-box]') && !edit_mode) open_overlay(card)

    })

    document.addEventListener('keydown', (event) => {

        if (auth_modal && !auth_modal.classList.contains('hidden')) return

        if (overlay && !overlay.classList.contains('hidden')) {

            if (event.key === 'Escape') close_overlay()
            else if (event.key === 'ArrowLeft') step_overlay(-1)
            else if (event.key === 'ArrowRight') step_overlay(1)

            return

        }

        if (event.key === 'Escape') {

            if (duplicate_modal && !duplicate_modal.classList.contains('hidden')) close_duplicate_modal()
            else if (poster_modal && !poster_modal.classList.contains('hidden')) close_poster_modal()
            else if (is_drag_active()) finish_drag(true)
            else if (edit_mode && (tmdb_search?.value.trim() || !tmdb_results.classList.contains('hidden'))) clear_tmdb_search()
            else if (edit_mode) set_edit_mode(false)

        }

    })

    if (edit_button) {

        edit_button.addEventListener('click', () => set_edit_mode(!edit_mode))

        window.addEventListener('beforeunload', (event) => {

            if (edit_mode) event.preventDefault()

        })

        try { if (sessionStorage.getItem(edit_storage_key) === '1') set_edit_mode(true) } catch {}

    }

    if (edit_cancel) edit_cancel.addEventListener('click', () => set_edit_mode(false))

    if (edit_save) edit_save.addEventListener('click', async () => {

        if (edit_save.dataset.saving) return

        const icon = edit_save.querySelector('i')

        const items = get_cards().map(card_to_item)

        edit_save.dataset.saving = '1'

        if (icon) icon.className = 'fa-solid fa-circle-notch fa-spin'

        try {

            const response = await fetch(`/api/v1/${encodeURIComponent(page_user)}/database`, {

                method: 'POST',

                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify({ items, version: db_version }),

            })

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {

                alert(data.message || 'Save failed')

                delete edit_save.dataset.saving

                if (icon) icon.className = 'fa-solid fa-check'

                return

            }

            if (data.version) db_version = data.version

            pending_tab_sync = false

            try { if (db_sync_key) localStorage.setItem(db_sync_key, `${db_version}:${Date.now()}`) } catch {}

            edit_mode = false

            edit_snapshot = null

            try { sessionStorage.removeItem(edit_storage_key) } catch {}

            location.reload()

        } catch {

            alert('Network error')

            delete edit_save.dataset.saving

            if (icon) icon.className = 'fa-solid fa-check'

        }

    })

    if (db_sync_key) {

        window.addEventListener('storage', (event) => {

            if (event.key !== db_sync_key || !event.newValue) return

            const remote_version = event.newValue.split(':')[0]

            if (!remote_version || remote_version === db_version) return

            pending_tab_sync = true

            if (!document.hidden) try_sync_reload()

        })

        document.addEventListener('visibilitychange', () => {

            if (!document.hidden) try_sync_reload()

        })

    }

    grid.querySelectorAll('img').forEach(init_card_image)

}

})();

// ---------------------------------------------------------------------------------------------- //

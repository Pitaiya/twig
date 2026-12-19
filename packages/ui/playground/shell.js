/* global lucide, BRANDS, brandSvg, openDialog, closeDialogs, toast */
// The app shell for the prototypes: sidebar, menus, drawer, dialogs and toasts.
// A page sets <body data-page="debts|integrations|organization|settings"> and
// keeps its content in <main class="content">.
;(function () {
  const page = document.body.dataset.page
  const nav = [
    ['debts', 'app.html', 'list-todo', 'Débitos técnicos', '18'],
    ['integrations', 'integrations.html', 'plug', 'Integrações'],
    ['organization', 'organization.html', 'building-2', 'Organização']
  ]
  const item = ([id, href, icon, name, count]) =>
    `<a class="nav-item" href="${href}" data-tip="${name}"${id === page ? ' aria-current="page"' : ''}><i data-lucide="${icon}"></i><span class="nav-text">${name}</span>${count ? `<span class="badge badge-count">${count}</span>` : ''}</a>`

  const shell = `
    <div class="topbar">
      <button class="btn btn-ghost btn-icon" id="open-drawer" aria-label="Abrir navegação" aria-controls="sidebar"><i data-lucide="menu"></i></button>
      <span class="t-title" data-org-name>Pitaiya</span>
    </div>
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar" aria-label="Navegação">
      <button class="switcher" id="org-button" aria-haspopup="menu" aria-expanded="false">
        <span class="org-mark"><img src="assets/pitaya.svg" alt="" /></span>
        <span class="switcher-text"><span class="switcher-title" data-org-name>Pitaiya</span><span class="switcher-sub" data-org-sub>Organização</span></span>
        <i data-lucide="chevrons-up-down" class="chev"></i>
      </button>
      <div class="popover popover-top menu" id="org-menu" role="menu">
        <div class="menu-label">Suas organizações</div>
        <button class="menu-item" role="menuitemradio" aria-checked="true" data-org="Pitaiya">Pitaiya<i data-lucide="check" class="menu-check"></i></button>
        <button class="menu-item" role="menuitemradio" aria-checked="false" data-org="Acme Labs" data-waiting>Acme Labs<span class="badge crit-medium"><span class="dot"></span>Aguardando</span></button>
        <div class="menu-sep" role="separator"></div>
        <a class="menu-item" role="menuitem" href="organization.html?dialog=create"><i data-lucide="plus"></i>Criar organização</a>
        <a class="menu-item" role="menuitem" href="organization.html?dialog=accept"><i data-lucide="ticket"></i>Entrar com convite</a>
      </div>
      <nav class="nav" aria-label="Principal">${nav.map(item).join('')}</nav>
      <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
        <div class="dev-chip" title="Ambiente de desenvolvimento"><i data-lucide="flask-conical"></i><span>Dados de demonstração: nenhuma API configurada.</span></div>
        <button class="switcher" id="me-button" aria-haspopup="menu" aria-expanded="false">
          <span class="avatar">AL</span>
          <span class="switcher-text"><span class="switcher-title">Ana Lima</span><span class="switcher-sub">ana@pitaiya.dev</span></span>
          <i data-lucide="chevrons-up-down" class="chev"></i>
        </button>
      </div>
      <div class="popover popover-bottom menu" id="me-menu" role="menu">
        <a class="menu-item" role="menuitem" href="settings.html"${page === 'settings' ? ' aria-current="page"' : ''}><i data-lucide="settings"></i>Configurações</a>
        <button class="menu-item" role="menuitem" data-open="help"><i data-lucide="life-buoy"></i>Ajuda e feedback</button>
        <div class="menu-sep" role="separator"></div>
        <div class="menu-label">Idioma</div>
        <button class="menu-item" role="menuitemradio" aria-checked="true"><i data-lucide="languages"></i>Português<i data-lucide="check" class="menu-check"></i></button>
        <button class="menu-item" role="menuitemradio" aria-checked="false"><i data-lucide="languages"></i>English</button>
        <div class="menu-sep" role="separator"></div>
        <button class="menu-item" role="menuitem"><i data-lucide="log-out"></i>Sair</button>
      </div>
    </aside>`

  const help = `
    <div class="overlay" id="help" hidden>
      <form class="dialog dialog-form" role="dialog" aria-modal="true" aria-labelledby="help-title" novalidate>
        <div class="dialog-head">
          <h2 class="t-title" id="help-title">Ajuda e feedback</h2>
          <button type="button" class="btn btn-ghost btn-compact btn-icon" data-close aria-label="Fechar"><i data-lucide="x"></i></button>
        </div>
        <a class="help-link" href="#" data-soon="A documentação ainda não está pronta.">
          <i data-lucide="book-open"></i><span><strong>Documentação</strong><span>Como conectar, importar e tratar débitos</span></span><i data-lucide="arrow-up-right"></i>
        </a>
        <div class="field">
          <label class="field-label" for="feedback">Conte o que achou</label>
          <textarea class="textarea" id="feedback" placeholder="O que funcionou, o que travou, o que faltou"></textarea>
        </div>
        <div class="dialog-actions">
          <button type="button" class="btn btn-secondary" data-close>Cancelar</button>
          <button type="submit" class="btn btn-primary" data-soon="O envio de feedback ainda não está pronto.">Enviar</button>
        </div>
      </form>
    </div>
    <div class="toast-region" id="toasts" aria-live="polite"></div>`

  const app = document.querySelector('.app')
  app.insertAdjacentHTML('afterbegin', shell)
  document.body.insertAdjacentHTML('beforeend', help)

  const icons = () => lucide.createIcons({ attrs: { 'stroke-width': 2.25 } })

  // brand marks: <span data-brand="github"></span>
  window.brandSvg = (id, cls = 'mark-icon') =>
    `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${BRANDS[id].path}"/></svg>`
  document
    .querySelectorAll('[data-brand]')
    .forEach((el) => (el.innerHTML = brandSvg(el.dataset.brand)))

  // toasts
  window.toast = (text, tone = 'success') => {
    const region = document.getElementById('toasts')
    const icon = tone === 'success' ? 'circle-check' : tone === 'danger' ? 'circle-alert' : 'clock'
    region.innerHTML = `<div class="toast toast-${tone}"><i data-lucide="${icon}"></i><span class="toast-body">${text}</span></div>`
    icons()
    clearTimeout(window.toast.timer)
    window.toast.timer = setTimeout(() => (region.innerHTML = ''), 4000)
  }

  // menus: one open at a time, Escape and outside click close
  const menus = [
    [document.getElementById('org-button'), document.getElementById('org-menu')],
    [document.getElementById('me-button'), document.getElementById('me-menu')]
  ]
  const closeMenus = () =>
    menus.forEach(([button, menu]) => {
      button.setAttribute('aria-expanded', 'false')
      menu.classList.remove('is-open')
    })
  window.closeMenus = closeMenus
  menus.forEach(([button, menu]) =>
    button.addEventListener('click', (e) => {
      e.stopPropagation()
      const open = !menu.classList.contains('is-open')
      closeMenus()
      if (!open) return
      button.setAttribute('aria-expanded', 'true')
      menu.classList.add('is-open')
      menu.querySelector('.menu-item')?.focus()
    })
  )
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover')) closeMenus()
  })
  document.querySelectorAll('[data-org]').forEach((it) =>
    it.addEventListener('click', () => {
      document.querySelectorAll('[data-org]').forEach((i) => {
        i.setAttribute('aria-checked', i === it)
        i.querySelector('.menu-check')?.remove()
      })
      it.insertAdjacentHTML('beforeend', '<i data-lucide="check" class="menu-check"></i>')
      icons()
      document.querySelectorAll('[data-org-name]').forEach((n) => (n.textContent = it.dataset.org))
      const sub = document.querySelector('[data-org-sub]')
      sub.textContent = 'waiting' in it.dataset ? 'Aguardando ativação' : 'Organização'
      sub.classList.toggle('waiting', 'waiting' in it.dataset)
      closeMenus()
    })
  )

  // drawer
  document.getElementById('open-drawer').addEventListener('click', () => {
    document.body.classList.add('drawer-open')
    document.querySelector('.nav-item')?.focus()
  })
  document
    .getElementById('scrim')
    .addEventListener('click', () => document.body.classList.remove('drawer-open'))

  // dialogs: [data-open="id"] opens, [data-close] or the backdrop closes
  let opener = null
  window.openDialog = (id) => {
    closeMenus()
    opener = document.activeElement
    const el = document.getElementById(id)
    el.hidden = false
    el.querySelector(
      'input:checked, input:not([type=hidden]), textarea, button.btn-primary'
    )?.focus()
  }
  window.closeDialogs = () => {
    const open = [...document.querySelectorAll('.overlay')].some((el) => !el.hidden)
    document.querySelectorAll('.overlay').forEach((el) => (el.hidden = true))
    if (open) opener?.focus?.()
  }
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]')
    if (open) {
      e.preventDefault()
      openDialog(open.dataset.open)
      return
    }
    if (e.target.classList?.contains('overlay') || e.target.closest('[data-close]')) closeDialogs()
  })
  // fake doors: [data-soon="message"]
  document.addEventListener('click', (e) => {
    const soon = e.target.closest('[data-soon]')
    if (!soon) return
    e.preventDefault()
    if (soon.closest('.overlay')) closeDialogs()
    toast(soon.dataset.soon, 'neutral')
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    closeMenus()
    closeDialogs()
    document.body.classList.remove('drawer-open')
  })

  // tabs: [data-tabs] with .tab[data-tab] and [data-panel]
  document.querySelectorAll('[data-tabs]').forEach((list) => {
    const select = (name) => {
      list
        .querySelectorAll('.tab')
        .forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === name))
      document
        .querySelectorAll('[data-panel]')
        .forEach((p) => (p.hidden = p.dataset.panel !== name))
      const url = new URL(location)
      url.searchParams.set('tab', name)
      history.replaceState(null, '', url)
    }
    list.addEventListener('click', (e) => {
      const tab = e.target.closest('.tab[data-tab]')
      if (tab) select(tab.dataset.tab)
    })
    const wanted = new URLSearchParams(location.search).get('tab')
    const first = list.querySelector('.tab[data-tab]')?.dataset.tab
    if (first) select(list.querySelector(`.tab[data-tab="${wanted}"]`) ? wanted : first)
  })

  window.refreshIcons = icons
  addEventListener('load', () => {
    icons()
    const dialog = new URLSearchParams(location.search).get('dialog')
    if (dialog && document.getElementById(dialog)) openDialog(dialog)
  })
})()

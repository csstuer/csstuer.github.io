(() => {
  const form = document.getElementById('connect-codex')
  const input = document.getElementById('tunnel')
  const field = document.getElementById('endpoint')
  const change = document.getElementById('change-url')
  const submit = form.querySelector('button')
  const status = form.parentElement.querySelector('[role=status]')
  const endpoint = 'https://raw.githubusercontent.com/csstuer/csstuer.github.io/terminal-endpoint/endpoint.json'
  change.onclick = () => {
    field.hidden = !field.hidden
    input.disabled = field.hidden
    change.textContent = field.hidden ? '手动填写地址' : '使用自动连接'
    if (!field.hidden) input.focus()
  }
  async function request(url) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
      const reply = await fetch(url, {
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal
      })
      if (!reply.ok) throw new Error('offline')
      return await reply.text()
    } finally {
      clearTimeout(timer)
    }
  }
  form.onsubmit = async event => {
    event.preventDefault()
    submit.disabled = change.disabled = true
    try {
      let url = input.value
      let until = Infinity
      if (field.hidden) {
        status.textContent = '正在获取 Mac 的最新地址…'
        const info = JSON.parse(await request(endpoint + '?t=' + Date.now()))
        url = info.url
        until = Number(info.until) * 1000
        if (!(until > Date.now())) {
          status.textContent = '本次远程访问已结束。'
          return
        }
      }
      if (field.hidden && !url) {
        status.textContent = 'Cloudflare 隧道尚未就绪，请稍后重试。'
        return
      }
      if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com\/?$/.test(url)) {
        status.textContent = '请使用 Mac 显示的完整 HTTPS 隧道地址。'
        return
      }
      status.textContent = '正在检查终端连接…'
      const origin = new URL(url).origin
      if (await request(origin + '/health') !== 'codex-ready' || Date.now() >= until) {
        throw new Error('offline')
      }
      location.assign(origin)
    } catch {
      status.textContent = '暂时无法连接到终端，请稍后重试。重试时会重新检查地址。'
    } finally {
      submit.disabled = change.disabled = false
    }
  }
})()

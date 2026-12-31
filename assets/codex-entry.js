(() => {
  const form = document.getElementById('connect-codex')
  const input = document.getElementById('tunnel')
  const field = document.getElementById('endpoint')
  const change = document.getElementById('change-url')
  const active = () => form.dataset.url && Date.now() < Number(form.dataset.until) * 1000
  if (active()) {
    input.value = form.dataset.url
    field.hidden = true
    change.hidden = false
  }
  change.onclick = () => {
    field.hidden = false
    change.hidden = true
    input.value = ''
    input.focus()
  }
  input.oninput = () => input.setCustomValidity('')
  form.onsubmit = event => {
    event.preventDefault()
    if (field.hidden && !active()) return change.click()
    if (!/^https:\/\/[a-z0-9-]+\.(?:trycloudflare\.com|(?:app\.)?lhr\.life|(?:[a-z0-9-]+\.)?pinggy(?:-free)?\.link)\/?$/.test(input.value)) {
      if (field.hidden) change.click()
      input.setCustomValidity('请使用终端显示的完整 HTTPS 隧道地址')
      return input.reportValidity()
    }
    location.assign(input.value)
  }
})()

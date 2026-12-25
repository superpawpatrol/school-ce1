export function focusTitle() {
  const title = document.querySelector('#title')
  title.tabIndex = -1
  title.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

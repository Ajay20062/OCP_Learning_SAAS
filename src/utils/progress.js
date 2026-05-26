export function getProgress(id) {
  const data = JSON.parse(localStorage.getItem('progress') || '{}')
  return data[id] || 0
}

export function setProgress(id, value) {
  const data = JSON.parse(localStorage.getItem('progress') || '{}')
  data[id] = value
  localStorage.setItem('progress', JSON.stringify(data))
}

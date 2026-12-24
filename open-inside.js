// Leave the live viewer and all of its controls intact.
document.getElementById('inside').onclick = () => {
  let room = document.getElementById('room').value
  if (document.getElementById('walkExtra').getAttribute('aria-pressed') === 'true') {
    room = room === 'living' ? 'dining' : 'yard'
  }
  location.href = 'inside.html?room=' + encodeURIComponent(room === 'home' ? 'living' : room)
}

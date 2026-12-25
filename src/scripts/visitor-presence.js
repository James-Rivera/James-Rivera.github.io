const storageKey = 'avera-visitor-id';
const refreshInterval = 25_000;
const widget = document.querySelector('[data-visitor-presence]');
const numberLabel = widget?.querySelector('[data-visitor-number]');
const countLabel = widget?.querySelector('[data-visitor-label]');
const ownAvatar = widget?.querySelector('[data-visitor-avatar]');
const peerAvatars = widget?.querySelector('[data-visitor-peers]');
const avatarApi = 'https://api.dicebear.com/9.x/notionists/svg';
let fallbackId;
let interval;
let pending = false;
let lastPeers;

function setAvatar(image, index) {
  const seed = `avera-${index}`;
  if (image.dataset.seed === seed) return;

  image.dataset.seed = seed;
  image.referrerPolicy = 'no-referrer';
  image.onerror = () => {
    image.onerror = null;
    image.src = `/images/visitor-avatars/${index}.png`;
  };
  image.src = `${avatarApi}?seed=${seed}&radius=50&backgroundColor=f1f1f1`;
}

function visitorId() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) return stored;
    const id = crypto.randomUUID();
    localStorage.setItem(storageKey, id);
    return id;
  } catch {
    return fallbackId ??= crypto.randomUUID();
  }
}

async function heartbeat() {
  if (pending || document.hidden) return;
  pending = true;
  try {
    const response = await fetch('/api/presence', {
      method: 'POST',
      headers: { 'X-Portfolio-Visitor': visitorId() },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error('Visitor presence unavailable');
    if (!widget || !numberLabel || !countLabel || !ownAvatar || !peerAvatars) return;

    const { count, avatar, peers } = await response.json();
    const label = count === 1 ? 'person viewing now' : 'people viewing now';
    if (numberLabel.textContent !== String(count)) numberLabel.textContent = String(count);
    if (countLabel.textContent !== label) countLabel.textContent = label;
    setAvatar(ownAvatar, avatar);
    const peerKey = peers.join(',');
    if (peerKey !== lastPeers) {
      peerAvatars.replaceChildren(...peers.map(index => {
        const image = new Image(22, 22);
        image.className = 'visitor-peer';
        image.alt = '';
        setAvatar(image, index);
        return image;
      }));
      lastPeers = peerKey;
    }
    widget.hidden = false;
  } catch {
    if (widget) widget.hidden = true;
  } finally {
    pending = false;
  }
}

function stopHeartbeat() {
  clearInterval(interval);
  interval = undefined;
}

function watchVisibility() {
  if (document.hidden) {
    stopHeartbeat();
    return;
  }
  if (interval !== undefined) return;
  void heartbeat();
  interval = setInterval(heartbeat, refreshInterval);
}

if (window.top === window && typeof crypto.randomUUID === 'function') {
  document.addEventListener('visibilitychange', watchVisibility);
  window.addEventListener('pageshow', watchVisibility);
  window.addEventListener('pagehide', stopHeartbeat);
  if (document.readyState === 'complete') watchVisibility();
}

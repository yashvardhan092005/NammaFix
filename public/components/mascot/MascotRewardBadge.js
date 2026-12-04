export function renderMascotRewardBadge(container, { rewardUnlocked, selectedOutfit, onToggleOutfit }) {
  if (!container) return;
  if (!rewardUnlocked) {
    container.innerHTML = '';
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <span class="eotm-pill" title="Employee of the Month — CivicCorp Survivor">
      &#9733; Employee of the Month
    </span>
    <button type="button" class="outfit-switch-btn" title="Switch Spotty's outfit">
      ${selectedOutfit === 'corporate' ? 'Outfit: CEO Suit' : 'Outfit: Detective'}
    </button>
  `;

  const btn = container.querySelector('.outfit-switch-btn');
  if (btn && onToggleOutfit) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onToggleOutfit();
    });
  }
}

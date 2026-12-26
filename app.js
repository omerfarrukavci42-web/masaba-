const GIFTS = [
  { id: 'lamp', name: 'Sıcak Masa Lambası', hours: 1, icon: 'light', desc: 'Masana sıcak kehribar ışığı ekler. Odadaki herkes lambanı görür.' },
  { id: 'matcha', name: 'Matcha Fincanı', hours: 3, icon: 'local_cafe', desc: '3 saatlik odaklanma sonrası masanın köşesine yerleşir.' },
  { id: 'keyboard', name: 'Mekanik Klavye', hours: 5, icon: 'keyboard', desc: '5 saat çalışmaya ulaştığında açılır. Masanı özelleştirir.' },
  { id: 'plant', name: 'Loft Sukulenti', hours: 8, icon: 'potted_plant', desc: '8 saat odaklanmanın simgesi canlı masa bitkisi.' },
  { id: 'vinyl', name: 'Gece Plakçaları', hours: 12, icon: 'album', desc: '12 saatlik maraton sonrası efsanevi masa ödülü!' }
];

const DEFAULT_STATE = {
  userName: 'Sen',
  totalSeconds: 0,
  isStudying: false,
  activeRoomId: 'room-1',
  activeTab: 'active-room',
  rooms: [
    {
      id: 'room-1',
      name: 'Kütüphane 304',
      topic: 'Vize / Final Hazırlık',
      members: [
        { id: 'emre', name: 'Emre', seconds: 4.3 * 3600, active: true, note: 'Akışkanlar Mekaniği' },
        { id: 'zeynep', name: 'Zeynep', seconds: 2.8 * 3600, active: true, note: 'Edebiyat Okuması' },
        { id: 'mert', name: 'Mert', seconds: 1.2 * 3600, active: true, note: 'MATLAB Ödevi' },
        { id: 'selin', name: 'Selin', seconds: 6.1 * 3600, active: true, note: 'Sunum Notları' }
      ]
    },
    {
      id: 'room-2',
      name: 'Gece Loftu',
      topic: 'Sessiz Odaklanma',
      members: [
        { id: 'can', name: 'Can', seconds: 3.1 * 3600, active: true, note: 'İngilizce B2' }
      ]
    }
  ],
  friendRewards: [
    { id: 'fr1', author: 'Emre', title: 'Haftalık 10 Saat: Kahve Benden', targetHours: 10, note: 'Pazar buluşmasında geçerli' },
    { id: 'fr2', author: 'Selin', title: 'Grup 25 Saat: Sinema Gecesi', targetHours: 25, note: 'Tüm odalar toplamı', isGroup: true }
  ]
};

let state = JSON.parse(localStorage.getItem('masabasi_v1')) || DEFAULT_STATE;

function saveState() {
  localStorage.setItem('masabasi_v1', JSON.stringify(state));
}

function formatHMS(sec) {
  const s = Math.floor(sec);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${r}`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('opacity-0');
  setTimeout(() => t.classList.add('opacity-0'), 2500);
}

function getUnlockedGifts(seconds) {
  return GIFTS.filter(g => seconds >= g.hours * 3600);
}

function getActiveRoom() {
  return state.rooms.find(r => r.id === state.activeRoomId) || state.rooms[0];
}

function switchTab(tab) {
  state.activeTab = tab;
  ['rooms', 'active-room', 'rewards'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tab);
    const dBtn = document.getElementById(`nav-${t}`);
    if (dBtn) {
      dBtn.className = t === tab
        ? 'nav-btn w-full px-4 py-2.5 rounded-xl bg-surface-container-high border border-outline-variant flex items-center justify-between text-sm font-semibold text-on-surface'
        : 'nav-btn w-full px-4 py-2.5 rounded-xl bg-transparent border border-transparent hover:bg-surface-container flex items-center justify-between text-sm font-semibold text-on-surface-variant transition-colors';
    }
    const mBtn = document.getElementById(`mnav-${t}`);
    if (mBtn) {
      mBtn.className = t === tab
        ? 'mnav-btn flex flex-col items-center py-1.5 rounded-xl bg-surface-container-high text-primary'
        : 'mnav-btn flex flex-col items-center py-1.5 rounded-xl text-on-surface-variant';
    }
  });
  saveState();
  render();
}

function toggleStudy() {
  const room = getActiveRoom();
  const mySeat = room.members.find(m => m.id === 'me');
  if (!state.isStudying) {
    if (!mySeat && room.members.length >= 5) {
      showToast('Bu oda dolu (maks. 5 kişi)! Başka oda seç.');
      return;
    }
    state.isStudying = true;
    if (!mySeat) {
      room.members.push({ id: 'me', name: state.userName, seconds: state.totalSeconds, active: true, note: 'Odaklanıyor' });
    } else {
      mySeat.active = true;
      mySeat.name = state.userName;
    }
    switchTab('active-room');
    showToast(`${room.name} odasında masana oturdun!`);
  } else {
    state.isStudying = false;
    if (mySeat) mySeat.active = false;
    showToast('Mola verildi. Süren kaydedildi.');
  }
  saveState();
  render();
}

function sitInRoom(roomId) {
  if (state.activeRoomId !== roomId) {
    state.rooms.forEach(r => { r.members = r.members.filter(m => m.id !== 'me'); });
    state.activeRoomId = roomId;
    state.isStudying = false;
  }
  switchTab('active-room');
}

function createNewRoom() {
  const name = prompt('Yeni oda adı:', 'Final Kampı');
  if (!name || !name.trim()) return;
  const newRoom = {
    id: 'room-' + Date.now(),
    name: name.trim(),
    topic: 'Özel Arkadaş Odası',
    members: []
  };
  state.rooms.push(newRoom);
  sitInRoom(newRoom.id);
  showToast(`"${newRoom.name}" odası oluşturuldu!`);
}

function changeUserName() {
  const n = prompt('Arkadaşlarının seni hangi isimle görmesini istersin?', state.userName);
  if (!n || !n.trim()) return;
  state.userName = n.trim();
  state.rooms.forEach(r => {
    const me = r.members.find(m => m.id === 'me');
    if (me) me.name = state.userName;
  });
  saveState();
  render();
}

function addCustomFriendReward() {
  const title = prompt('Arkadaş ödülü (örn: Haftalık 10 Saat: Tatlı Benden):');
  if (!title) return;
  const hrs = parseFloat(prompt('Hedef saat:', '10')) || 10;
  state.friendRewards.push({
    id: 'fr-' + Date.now(),
    author: state.userName,
    title: title.trim(),
    targetHours: hrs,
    note: 'Grup içi özel ödül'
  });
  saveState();
  render();
  showToast('Özel ödül eklendi!');
}

function fastForwardTime() {
  state.totalSeconds += 1800;
  const room = getActiveRoom();
  const me = room.members.find(m => m.id === 'me');
  if (me) me.seconds = state.totalSeconds;
  saveState();
  render();
  showToast('+30 dakika eklendi!');
}

function copyInviteLink() {
  const url = window.location.href;
  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
  document.querySelectorAll('.invite-label').forEach(el => el.textContent = 'Kopyalandı!');
  showToast('Özel davet linki kopyalandı!');
  setTimeout(() => {
    document.querySelectorAll('.invite-label').forEach(el => el.textContent = 'Daveti Kopyala');
  }, 2000);
}

function render() {
  document.getElementById('user-display-name').textContent = state.userName;
  document.getElementById('user-avatar-initial').textContent = state.userName.charAt(0).toUpperCase();
  document.getElementById('topbar-total-time').textContent = formatHMS(state.totalSeconds);

  const gBtn = document.getElementById('global-study-btn');
  const gIcon = document.getElementById('global-study-icon');
  const gLabel = document.getElementById('global-study-label');
  if (state.isStudying) {
    gIcon.textContent = 'pause';
    gLabel.textContent = 'Mola Ver';
    gBtn.className = 'px-5 py-2 rounded-full bg-tertiary-container text-on-tertiary-container border border-tertiary/40 text-sm font-semibold flex items-center gap-2 transition-colors';
  } else {
    gIcon.textContent = 'play_arrow';
    gLabel.textContent = 'Masaya Otur';
    gBtn.className = 'px-5 py-2 rounded-full bg-primary-container hover:bg-primary hover:text-on-primary text-on-primary-container text-sm font-semibold flex items-center gap-2 transition-colors';
  }

  const unlocked = getUnlockedGifts(state.totalSeconds);
  const nextGift = GIFTS.find(g => state.totalSeconds < g.hours * 3600);
  document.getElementById('sidebar-reward-count').textContent = `${unlocked.length}/${GIFTS.length}`;
  document.getElementById('mobile-reward-badge').textContent = `${unlocked.length}/${GIFTS.length} Ödül`;

  const room = getActiveRoom();
  document.getElementById('sidebar-room-name').textContent = room.name;
  document.getElementById('sidebar-room-count').textContent = `${room.members.length}/5`;

  document.getElementById('sidebar-online-list').innerHTML = room.members.map(m => `
    <li class="flex items-center justify-between px-2 py-1.5 rounded-lg bg-surface-container/50">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-2 h-2 rounded-full ${m.active ? 'bg-tertiary' : 'bg-outline'} shrink-0"></span>
        <span class="text-sm truncate">${m.name}</span>
      </div>
      <span class="font-mono text-xs ${m.active ? 'text-tertiary' : 'text-outline'} tabular-nums">${(m.seconds / 3600).toFixed(1)} sa</span>
    </li>
  `).join('');

  document.getElementById('rooms-grid').innerHTML = state.rooms.map(r => {
    const isFull = r.members.length >= 5 && !r.members.some(m => m.id === 'me');
    const isCurrent = r.id === state.activeRoomId;
    return `
      <article class="rounded-2xl bg-surface-container border ${isCurrent ? 'border-primary-container' : 'border-outline-variant'} p-5 flex flex-col justify-between gap-4">
        <div>
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-headline font-bold text-lg">${r.name}</h3>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold ${isFull ? 'bg-surface-container-highest text-outline' : 'bg-tertiary-container text-on-tertiary-container'}">${r.members.length}/5</span>
          </div>
          <p class="text-xs text-on-surface-variant">${r.topic}</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-outline-variant/50">
          <div class="flex -space-x-2">
            ${r.members.slice(0, 5).map(m => `<div class="w-7 h-7 rounded-full bg-surface-container-high border border-surface text-[11px] font-bold flex items-center justify-center text-secondary" title="${m.name}">${m.name.charAt(0).toUpperCase()}</div>`).join('')}
          </div>
          <button onclick="sitInRoom('${r.id}')" class="px-4 py-1.5 rounded-full text-xs font-semibold ${isCurrent ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface border border-outline-variant'}">
            ${isCurrent ? 'Odaya Gir' : 'Katıl'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  document.getElementById('room-title').textContent = room.name;
  document.getElementById('room-capacity-badge').textContent = `${room.members.length} / 5 Masa`;
  if (nextGift) {
    const pct = Math.min(100, (state.totalSeconds / (nextGift.hours * 3600)) * 100);
    document.getElementById('next-gift-label').textContent = `${nextGift.name} (${nextGift.hours} sa)`;
    document.getElementById('next-gift-bar').style.width = `${pct}%`;
  } else {
    document.getElementById('next-gift-label').textContent = 'Tüm masa hediyeleri açıldı!';
    document.getElementById('next-gift-bar').style.width = '100%';
  }

  let desksHtml = '';
  for (let i = 0; i < 5; i++) {
    const member = room.members[i];
    if (member) {
      const mGifts = getUnlockedGifts(member.seconds);
      const isMe = member.id === 'me';
      desksHtml += `
        <article class="rounded-2xl bg-surface-container border ${member.active ? 'border-tertiary/60 glow-active' : 'border-outline-variant'} p-5 flex flex-col justify-between gap-4 min-h-[180px]">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl ${isMe ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-high text-secondary'} flex items-center justify-center font-headline font-bold text-base">
                ${member.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 class="font-headline font-semibold text-base flex items-center gap-1.5">
                  ${member.name} ${isMe ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-primary-container/20 text-primary">Sen</span>' : ''}
                </h4>
                <span class="text-xs text-on-surface-variant">Masa #${i + 1} · ${member.note || 'Ders çalışıyor'}</span>
              </div>
            </div>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${member.active ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-outline'}">
              <span class="w-1.5 h-1.5 rounded-full ${member.active ? 'bg-tertiary' : 'bg-outline'}"></span>
              ${member.active ? 'Çalışıyor' : 'Mola'}
            </span>
          </div>

          <div class="flex items-end justify-between">
            <div>
              <span class="text-[11px] text-outline block mb-0.5">Çalışma Süresi</span>
              <span class="font-mono text-2xl font-bold ${member.active ? 'text-tertiary' : 'text-on-surface-variant'} tabular-nums">${formatHMS(member.seconds)}</span>
            </div>
            <div class="flex items-center gap-1" title="Açılan Masa Hediyeleri">
              ${mGifts.length > 0
                ? mGifts.map(g => `<span class="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center" title="${g.name}"><span class="material-symbols-outlined text-[15px]">${g.icon}</span></span>`).join('')
                : '<span class="text-[11px] text-outline">Henüz hediye yok</span>'
              }
            </div>
          </div>
        </article>
      `;
    } else {
      desksHtml += `
        <button onclick="toggleStudy()" class="rounded-2xl bg-surface-container-low/60 hover:bg-surface-container border border-dashed border-outline-variant hover:border-primary-container p-5 flex flex-col items-center justify-center gap-2 min-h-[180px] text-outline hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-3xl">chair_alt</span>
          <span class="font-semibold text-sm">Masa #${i + 1} Boş</span>
          <span class="text-xs">Oturmak için tıkla</span>
        </button>
      `;
    }
  }
  document.getElementById('desks-grid').innerHTML = desksHtml;

  document.getElementById('rewards-total-time').textContent = formatHMS(state.totalSeconds);
  document.getElementById('rewards-unlocked-ratio').textContent = `${unlocked.length} / ${GIFTS.length}`;
  document.getElementById('rewards-next-text').textContent = nextGift
    ? `${nextGift.name} (${Math.max(0, (nextGift.hours - state.totalSeconds / 3600)).toFixed(1)} sa kaldı)`
    : 'Hepsi açıldı!';

  document.getElementById('gifts-grid').innerHTML = GIFTS.map(g => {
    const isUnlocked = state.totalSeconds >= g.hours * 3600;
    return `
      <article class="rounded-2xl ${isUnlocked ? 'bg-surface-container border-secondary glow-gift' : 'bg-surface-container-low border-outline-variant'} border p-5 flex flex-col justify-between gap-4">
        <div class="flex items-center justify-between">
          <div class="w-11 h-11 rounded-full ${isUnlocked ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high text-outline'} flex items-center justify-center">
            <span class="material-symbols-outlined">${g.icon}</span>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${isUnlocked ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-outline'}">
            ${isUnlocked ? `Açıldı · ${g.hours} sa` : `Hedef · ${g.hours} sa`}
          </span>
        </div>
        <div>
          <h4 class="font-headline font-semibold text-base">${g.name}</h4>
          <p class="text-xs text-on-surface-variant mt-1">${g.desc}</p>
        </div>
        <span class="font-mono text-xs ${isUnlocked ? 'text-secondary' : 'text-outline'}">${isUnlocked ? 'Masanda Aktif' : `${g.hours} saatte açılır`}</span>
      </article>
    `;
  }).join('');

  const groupTotalHours = (state.rooms.reduce((sum, r) => sum + r.members.reduce((s, m) => s + m.seconds, 0), 0)) / 3600;
  document.getElementById('friend-rewards-grid').innerHTML = state.friendRewards.map(fr => {
    const current = fr.isGroup ? groupTotalHours : (state.totalSeconds / 3600);
    return `
      <article class="rounded-2xl bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-4">
        <div>
          <h4 class="font-headline font-semibold text-sm">${fr.title}</h4>
          <p class="text-xs text-on-surface-variant mt-0.5">${fr.author} ekledi · ${fr.note}</p>
        </div>
        <span class="font-mono text-xs ${current >= fr.targetHours ? 'text-tertiary' : 'text-secondary'} font-semibold shrink-0 tabular-nums">${current.toFixed(1)} / ${fr.targetHours} sa</span>
      </article>
    `;
  }).join('');
}

setInterval(() => {
  let changed = false;
  if (state.isStudying) {
    state.totalSeconds += 1;
    changed = true;
  }
  state.rooms.forEach(r => {
    r.members.forEach(m => {
      if (m.active) {
        m.seconds = m.id === 'me' ? state.totalSeconds : m.seconds + 1;
        changed = true;
      }
    });
  });
  if (changed) {
    saveState();
    render();
  }
}, 1000);

switchTab(state.activeTab || 'active-room');

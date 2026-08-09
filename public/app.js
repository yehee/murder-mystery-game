const socket = io();

// ---------- 번역 사전 ----------
const T = {
  ko: {
    appTitle: '🔪 살인마 게임',
    appSubtitle: '12인 추리 게임 · 머니 챌린지',
    namePlaceholder: '닉네임을 입력하세요',
    createBtn: '방 만들기 (진행자)',
    or: '또는',
    codePlaceholder: '참가 코드 입력',
    joinBtn: '참가하기',
    resetLink: '저장된 접속 정보 초기화',
    reconnecting: '이전 접속 정보를 확인하고 있어요...',
    lobbyTitle: '대기실',
    lobbyCodeLabel: '참가 코드',
    lobbyShareHint: '이 코드를 다른 11명에게 공유하세요',
    lobbyCount: n => `${n} / 12명 참가`,
    startBtn: '게임 시작 (12명 필요)',
    lobbyHintHost: '12명이 모이면 "게임 시작" 버튼을 누르세요.',
    lobbyHintGuest: '진행자가 게임을 시작할 때까지 기다려주세요.',
    roleConfirmBtn: '확인했습니다',
    youAre: label => `당신은 [${label}] 입니다`,
    teammatesPrefix: '함께하는 동료: ',
    dayTitle: '낮 단계',
    startNightBtn: '🌙 밤 단계로 전환',
    nightTitle: '🌙 밤 단계 — 이동할 방을 선택하세요',
    jailedNotice: '감옥에 수감되어 이번 밤은 대기합니다.',
    nightWaitDefault: '모든 인원이 선택하면 자동으로 결과가 공개됩니다.',
    roomChosen: label => `${label} 을(를) 선택했습니다. 다른 사람을 기다리는 중...`,
    forceResolveBtn: '⏱ 강제로 결과 공개 (미선택자 랜덤 처리)',
    excludedWarning: label => `⚠️ 지난 라운드에 ${label} 방에 있었기 때문에 이번엔 선택할 수 없습니다.`,
    voteTitle: '🗳 최종 투표',
    voteSub: '살인마로 의심되는 사람을 지목하세요.',
    resolveVoteBtn: '투표 집계 및 결과 발표',
    eliminatedTitle: '🚫 게임에서 제외됨',
    eliminatedArrest: '체포되어 게임에서 제외되었습니다.',
    eliminatedMurder: '살해당해 게임에서 제외되었습니다.',
    eliminatedHostSuffixArrest: '🚫 체포로 제외됨 — 진행자 권한으로 게임은 계속 진행할 수 있습니다.',
    eliminatedHostSuffixMurder: '☠️ 사망 — 진행자 권한으로 게임은 계속 진행할 수 있습니다.',
    eliminatedNote: '더 이상 행동할 수 없습니다. 게임이 끝날 때까지 지켜봐주세요.',
    endTitle: '🏁 게임 종료',
    restartBtn: '🔄 같은 인원으로 새 게임 시작',
    leaveGameLink: '이 게임 나가기 (처음 화면으로)',
    citizenWin: '🎉 시민 진영 승리!',
    murdererWin: '🔪 살인마 진영 승리!',
    statusAlive: '생존',
    statusJailed: '🔒 수감 중',
    statusArrested: '🚫 체포로 제외',
    statusMurdered: '☠️ 사망',
    resultAlive: '생존',
    resultArrested: '체포로 제외',
    resultDead: '사망',
    winTag: '🏆 승리',
    loseTag: '패배',
    roundLabel: r => `라운드 ${r} / 10`,
    phaseDay: '☀️ 낮', phaseNight: '🌙 밤', phaseVote: '🗳 투표', phaseEnd: '🏁 종료',
    rosterSummary: '전체 플레이어 상태 보기',
    deathAnnounce: (round, names) => names.length ? `☠️ ${round}라운드 밤, ${names.join(', ')}님이 사망했습니다.` : `🌤 ${round}라운드 밤, 아무도 사망하지 않았습니다.`,
    arrestAnnounce: (by, byRoleLabel, target) => `🚨 ${by}(${byRoleLabel})님이 ${target}님을 체포했습니다.`,
    jailAnnounce: name => `⛓ ${name}님이 감옥에 수감되었습니다. 이번 밤은 대기합니다.`,
    voteResult: name => name ? `투표 결과: ${name}님이 지목되었습니다.` : '투표 결과: 아무도 지목되지 않음 (동표 또는 투표 없음)',
    voteSubmitted: name => `✅ ${name}님에게 투표했습니다.`,
    publicLogTitle: '📢 전체 공지 기록',
    privateLogTitle: '🔒 나에게만 보이는 알림',
    roleGuideTitle: '직업 안내 (능력·승리 조건)',
    wardenBtn: '⛓ 한 명을 감옥에 수감',
    policeArrestBtn: '🚨 한 명을 체포 (살인마면 즉시 시민 승리)',
    corruptArrestBtn: '🚨 한 명을 체포 (같이 게임에서 제외)',
    forensicBtn: n => `🔬 단서 조사권 사용 (보유 ${n}개)`,
    gamblerMurderBtn: '🎲 살인마 진영 승리에 베팅',
    gamblerCitizenBtn: '🎲 시민 진영 승리에 베팅',
    pickTargetPrompt: '대상을 선택하세요 (번호 입력)',
    clairvoyResult: n => `지난 밤 당신이 있던 방에는 총 ${n}명이 있었습니다.`,
    witnessResult: roomLabel => `인접한 ${roomLabel} 방에서 살해가 발생했습니다.`,
    forensicResult: (name, roleLabel) => `[단서 조사 결과] ${name}님의 정체: ${roleLabel}`,
    pickpocketSuccess: n => `🖐 절도에 성공했습니다! (누적 ${n}회)`,
    pickpocketFail: '이번 밤은 절도에 실패했습니다.',
    jailedSelf: '당신은 교도관에 의해 감옥에 수감되었습니다. 이번 밤 단계는 생략됩니다.',
    gamblerBetConfirm: factionLabel => `${factionLabel} 진영 승리에 베팅했습니다.`,
    resetConfirm: '저장된 접속 정보를 지우고 처음부터 시작할까요?',
    leaveConfirm: '이 게임에서 나가시겠어요? 처음 화면으로 돌아갑니다.',
    nameError: '닉네임을 입력하세요.',
    nameCodeBothError: '닉네임과 코드를 모두 입력하세요.',
    errors: {
      client_error: '클라이언트 오류입니다. 페이지를 새로고침해주세요.',
      code_not_found: '존재하지 않는 방 코드입니다.',
      already_started: '이미 시작된 게임입니다.',
      room_full: '이미 12명이 모였습니다.',
      need_12: n => `정확히 12명이 모여야 시작할 수 있습니다. (현재 ${n}명)`,
      invalid_room: '선택할 수 없는 방입니다.',
      warden_repeat: '두 라운드 연속 같은 대상은 불가능합니다.'
    },
    roles: {
      MURDERER: '살인마', FOLLOWER: '추종자', CORRUPT: '부패경찰', POLICE: '경찰', WARDEN: '교도관',
      FORENSIC: '법의학자', CLAIRVOY: '초감각자', WITNESS: '목격자', CITIZEN: '시민',
      PSYCHO: '사이코패스', PICKPOCKET: '소매치기', GAMBLER: '도박꾼'
    },
    roleInfo: {
      MURDERER: '10라운드 내 3명을 살해하고 최종 투표에서 지목되지 않으면 승리합니다. 밤에는 어느 방이든 자유롭게 선택할 수 있고(2라운드 연속 같은 방 불가), 감옥에 수감된 사람이 있으면 감옥을 선택해 살해할 수도 있습니다.',
      FOLLOWER: '살인마가 승리하면 함께 승리합니다. 감옥 외 방에서는 살해당하지 않습니다.',
      CORRUPT: '살인마가 승리하면 함께 승리합니다. 감옥 외 방에서는 살해당하지 않습니다. 낮에 한 명을 체포할 수 있습니다(체포 시 둘 다 게임에서 제외 — 사망이 아닙니다).',
      POLICE: '살인마를 저지하면 승리합니다. 감옥 외 방에서는 살해당하지 않습니다. 낮에 한 명을 체포할 수 있습니다(살인마면 즉시 시민 승리, 아니면 둘 다 제외 — 사망이 아닙니다).',
      WARDEN: '살인마를 저지하면 승리합니다. 낮에 한 명을 감옥에 수감시킬 수 있습니다(연속 대상 불가). 수감은 딱 하루밤만 유지되고 다음날 자동으로 풀립니다.',
      FORENSIC: '살인마를 저지하면 승리합니다. 사망자가 발생하면 단서 조사권을 얻어 대상의 정체를 확인할 수 있습니다.',
      CLAIRVOY: '살인마를 저지하면 승리합니다. 지난 밤 자신이 있던 방의 인원 수를 확인할 수 있습니다.',
      WITNESS: '살인마를 저지하면 승리합니다. 인접한 방에서 살해가 발생하면 위치를 알 수 있습니다.',
      CITIZEN: '살인마를 저지하면 승리합니다.',
      PSYCHO: '3명이 살해당하면 승리합니다(투표 결과와 무관). 2명 미만이면 패배합니다.',
      PICKPOCKET: '절도를 3회 성공하면 승리합니다(투표 결과와 무관). 둘만 있는 방에 들어가면 절도 성공. 밤에는 어느 방이든 자유롭게 선택할 수 있습니다(2라운드 연속 같은 방 불가). 밤이 지나면 성공 여부를 알려드립니다.',
      GAMBLER: '5라운드 낮에 살인마/시민 중 승리 진영을 베팅해서 맞히면 승리합니다.'
    },
    factions: { MURDERER: '살인마 진영', CITIZEN: '시민 진영', NEUTRAL: '중립 진영' },
    betFaction: { MURDERER: '살인마', CITIZEN: '시민' },
    roomLabel: { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E', F: 'F', JAIL: '🔒감옥' }
  },
  en: {
    appTitle: '🔪 Murder Money Game',
    appSubtitle: '12-Player Deduction Game · Money Challenge',
    namePlaceholder: 'Enter your nickname',
    createBtn: 'Create Room (Host)',
    or: 'or',
    codePlaceholder: 'Enter join code',
    joinBtn: 'Join',
    resetLink: 'Clear saved session',
    reconnecting: 'Checking your previous session...',
    lobbyTitle: 'Lobby',
    lobbyCodeLabel: 'Join code',
    lobbyShareHint: 'Share this code with the other 11 players',
    lobbyCount: n => `${n} / 12 joined`,
    startBtn: 'Start Game (needs 12)',
    lobbyHintHost: 'Once 12 have joined, tap "Start Game".',
    lobbyHintGuest: 'Waiting for the host to start the game...',
    roleConfirmBtn: 'Got it',
    youAre: label => `You are: [${label}]`,
    teammatesPrefix: 'Teammates: ',
    dayTitle: 'Day Phase',
    startNightBtn: '🌙 Switch to Night',
    nightTitle: '🌙 Night Phase — Choose a room to enter',
    jailedNotice: 'You are jailed and will wait out this night.',
    nightWaitDefault: 'Results will be revealed once everyone has chosen.',
    roomChosen: label => `You chose room ${label}. Waiting for others...`,
    forceResolveBtn: '⏱ Force reveal now (random for anyone who hasn\'t chosen)',
    excludedWarning: label => `⚠️ You were in room ${label} last round, so you can't choose it this time.`,
    voteTitle: '🗳 Final Vote',
    voteSub: 'Accuse the player you believe is the murderer.',
    resolveVoteBtn: 'Tally votes & reveal result',
    eliminatedTitle: '🚫 Eliminated',
    eliminatedArrest: 'You were arrested and removed from the game.',
    eliminatedMurder: 'You were murdered and removed from the game.',
    eliminatedHostSuffixArrest: '🚫 Arrested — as host, you can still run the game.',
    eliminatedHostSuffixMurder: '☠️ Murdered — as host, you can still run the game.',
    eliminatedNote: 'You can no longer take actions. Please watch until the game ends.',
    endTitle: '🏁 Game Over',
    restartBtn: '🔄 Start a new game (same players)',
    leaveGameLink: 'Leave this game (back to start)',
    citizenWin: '🎉 Citizen faction wins!',
    murdererWin: '🔪 Murderer faction wins!',
    statusAlive: 'Alive',
    statusJailed: '🔒 Jailed',
    statusArrested: '🚫 Arrested',
    statusMurdered: '☠️ Dead',
    resultAlive: 'Alive',
    resultArrested: 'Arrested',
    resultDead: 'Dead',
    winTag: '🏆 Win',
    loseTag: 'Lose',
    roundLabel: r => `Round ${r} / 10`,
    phaseDay: '☀️ Day', phaseNight: '🌙 Night', phaseVote: '🗳 Vote', phaseEnd: '🏁 Over',
    rosterSummary: 'Show all player status',
    deathAnnounce: (round, names) => names.length ? `☠️ Night ${round}: ${names.join(', ')} died.` : `🌤 Night ${round}: No one died.`,
    arrestAnnounce: (by, byRoleLabel, target) => `🚨 ${by} (${byRoleLabel}) arrested ${target}.`,
    jailAnnounce: name => `⛓ ${name} has been jailed. They will wait out this night.`,
    voteResult: name => name ? `Vote result: ${name} was accused.` : 'Vote result: no one was accused (tie or no votes).',
    voteSubmitted: name => `✅ You voted for ${name}.`,
    publicLogTitle: '📢 Public announcements',
    privateLogTitle: '🔒 Notices only visible to you',
    roleGuideTitle: 'Role Guide (abilities & win conditions)',
    wardenBtn: '⛓ Jail a player',
    policeArrestBtn: '🚨 Arrest a player (if murderer, citizens win instantly)',
    corruptArrestBtn: '🚨 Arrest a player (both removed from the game)',
    forensicBtn: n => `🔬 Use clue investigation (have ${n})`,
    gamblerMurderBtn: '🎲 Bet on murderer faction winning',
    gamblerCitizenBtn: '🎲 Bet on citizen faction winning',
    pickTargetPrompt: 'Choose a target (enter number)',
    clairvoyResult: n => `There were ${n} people total in your room last night.`,
    witnessResult: roomLabel => `A murder happened in the adjacent room ${roomLabel}.`,
    forensicResult: (name, roleLabel) => `[Clue investigation] ${name}'s identity: ${roleLabel}`,
    pickpocketSuccess: n => `🖐 Pickpocketing succeeded! (${n} total)`,
    pickpocketFail: 'Pickpocketing failed this night.',
    jailedSelf: 'You were jailed by the Warden. You will skip this night.',
    gamblerBetConfirm: factionLabel => `You bet on the ${factionLabel} faction winning.`,
    resetConfirm: 'Clear saved session and start over?',
    leaveConfirm: 'Leave this game? You will return to the start screen.',
    nameError: 'Please enter a nickname.',
    nameCodeBothError: 'Please enter both a nickname and a code.',
    errors: {
      client_error: 'Client error. Please refresh the page.',
      code_not_found: 'That room code does not exist.',
      already_started: 'That game has already started.',
      room_full: 'That room already has 12 players.',
      need_12: n => `Exactly 12 players are needed to start. (currently ${n})`,
      invalid_room: 'You cannot choose that room.',
      warden_repeat: 'You cannot target the same player two rounds in a row.'
    },
    roles: {
      MURDERER: 'Murderer', FOLLOWER: 'Follower', CORRUPT: 'Corrupt Cop', POLICE: 'Police', WARDEN: 'Warden',
      FORENSIC: 'Forensic Examiner', CLAIRVOY: 'Clairvoyant', WITNESS: 'Witness', CITIZEN: 'Citizen',
      PSYCHO: 'Psychopath', PICKPOCKET: 'Pickpocket', GAMBLER: 'Gambler'
    },
    roleInfo: {
      MURDERER: 'Win by killing 3 players within 10 rounds and not being accused in the final vote. At night you may freely choose any room (not the same room two rounds in a row), and if someone is jailed you may target the jail to kill them.',
      FOLLOWER: 'Win when the murderer wins. You cannot be killed outside of jail.',
      CORRUPT: 'Win when the murderer wins. You cannot be killed outside of jail. During the day you may arrest a player (both are removed from the game — not counted as death).',
      POLICE: 'Win by stopping the murderer. You cannot be killed outside of jail. During the day you may arrest a player (if it\'s the murderer, citizens win instantly; otherwise both are removed — not counted as death).',
      WARDEN: 'Win by stopping the murderer. During the day you may jail a player (not the same target two rounds in a row). Jailing lasts one night and is released automatically.',
      FORENSIC: 'Win by stopping the murderer. Whenever someone dies you gain a clue investigation charge to reveal a player\'s identity.',
      CLAIRVOY: 'Win by stopping the murderer. You can check how many people were in your room last night.',
      WITNESS: 'Win by stopping the murderer. If a murder happens in an adjacent room, you learn its location.',
      CITIZEN: 'Win by stopping the murderer.',
      PSYCHO: 'Win if 3 players are killed (regardless of the vote outcome). Lose if fewer than 2 are killed.',
      PICKPOCKET: 'Win with 3 successful pickpockets (regardless of the vote outcome). Entering a room alone with exactly one other player succeeds. At night you may freely choose any room (not the same room two rounds in a row). You\'ll be told the result after each night.',
      GAMBLER: 'On day 5, bet on which faction (murderer or citizen) will win. Win if your bet is correct.'
    },
    factions: { MURDERER: 'Murderer faction', CITIZEN: 'Citizen faction', NEUTRAL: 'Neutral faction' },
    betFaction: { MURDERER: 'Murderer', CITIZEN: 'Citizen' },
    roomLabel: { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E', F: 'F', JAIL: '🔒Jail' }
  }
};

let lang = localStorage.getItem('mm_lang') || 'ko';
function t() { return T[lang]; }

function applyStaticText() {
  document.documentElement.lang = lang === 'ko' ? 'ko' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t()[key] !== undefined) el.textContent = t()[key];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    if (t()[key] !== undefined) el.placeholder = t()[key];
  });
  $('#btnLangKo').classList.toggle('active', lang === 'ko');
  $('#btnLangEn').classList.toggle('active', lang === 'en');
}

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem('mm_lang', lang);
  applyStaticText();
  if (lastState) { renderLobby(lastState); renderRoster(lastState); renderTopbar(lastState); renderPanelContent(lastState); }
  if (myRole) refreshRoleScreen();
  if (!$('#infoModalOverlay').classList.contains('hidden')) renderRoleGuide();
}

// ---------- 영구 식별자 (새로고침/재접속 대비) ----------
function genId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'p-' + Math.random().toString(36).slice(2) + Date.now();
}
let myId = localStorage.getItem('mm_playerId');
if (!myId) { myId = genId(); localStorage.setItem('mm_playerId', myId); }

let myRole = null, myFaction = null, myTeammates = [], isHost = false, gameCode = null;
let lastState = null;

const $ = sel => document.querySelector(sel);

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}
function showPanel(id) {
  document.querySelectorAll('.panel').forEach(s => s.classList.remove('active'));
  const p = $(id); if (p) p.classList.add('active');
}
function logPublic(text) {
  if (!text) return;
  const el = document.createElement('div');
  el.textContent = '📢 ' + text;
  $('#publicLog').prepend(el);
}
function logPrivate(text) {
  if (!text) return;
  const el = document.createElement('div');
  el.textContent = '🔒 ' + text;
  $('#privateLog').prepend(el);
}

$('#btnLangKo').onclick = () => setLang('ko');
$('#btnLangEn').onclick = () => setLang('en');
applyStaticText();

// ---------- 직업 안내 모달 ----------
const ROLE_ORDER = ['MURDERER', 'FOLLOWER', 'CORRUPT', 'POLICE', 'WARDEN', 'FORENSIC', 'CLAIRVOY', 'WITNESS', 'CITIZEN', 'PSYCHO', 'PICKPOCKET', 'GAMBLER'];
function renderRoleGuide() {
  $('#roleGuideList').innerHTML = ROLE_ORDER.map(r =>
    `<div class="role-guide-item"><b>${t().roles[r]}</b><p>${t().roleInfo[r]}</p></div>`
  ).join('');
}
function openInfoModal() { renderRoleGuide(); $('#infoModalOverlay').classList.remove('hidden'); }
function closeInfoModal() { $('#infoModalOverlay').classList.add('hidden'); }
document.querySelectorAll('.btn-info').forEach(b => b.onclick = openInfoModal);
$('#btnCloseInfo').onclick = closeInfoModal;
$('#infoModalOverlay').onclick = e => { if (e.target.id === 'infoModalOverlay') closeInfoModal(); };

// ---------- 자동 재접속 ----------
const savedCode = localStorage.getItem('mm_code');
if (savedCode) {
  showScreen('#screen-reconnecting');
  socket.emit('rejoin_game', { code: savedCode, playerId: myId });
} else {
  showScreen('#screen-start');
}
const savedName = localStorage.getItem('mm_name');
if (savedName) $('#nameInput').value = savedName;

socket.on('rejoin_failed', () => {
  localStorage.removeItem('mm_code');
  showScreen('#screen-start');
});

$('#btnReset').onclick = () => {
  if (!confirm(t().resetConfirm)) return;
  localStorage.removeItem('mm_code');
  location.reload();
};

// ---------- 시작 화면 ----------
$('#btnCreate').onclick = () => {
  const name = $('#nameInput').value.trim();
  if (!name) return $('#startError').textContent = t().nameError;
  localStorage.setItem('mm_name', name);
  socket.emit('create_game', { name, playerId: myId });
};
$('#btnJoin').onclick = () => {
  const name = $('#nameInput').value.trim();
  const code = $('#codeInput').value.trim().toUpperCase();
  if (!name || !code) return $('#startError').textContent = t().nameCodeBothError;
  localStorage.setItem('mm_name', name);
  socket.emit('join_game', { name, code, playerId: myId });
};

socket.on('error_msg', ({ code, count }) => {
  const msg = code === 'need_12' ? t().errors.need_12(count) : (t().errors[code] || code || '');
  $('#startError').textContent = msg;
  alert(msg);
});

socket.on('joined', ({ code, id, isHost: host }) => {
  myId = id; isHost = host; gameCode = code;
  localStorage.setItem('mm_playerId', myId);
  localStorage.setItem('mm_code', code);
  $('#lobbyCode').textContent = code;
  $('#btnStart').classList.toggle('hidden', !isHost);
  $('#lobbyHint').textContent = isHost ? t().lobbyHintHost : t().lobbyHintGuest;
  if (!lastState || lastState.phase === 'lobby') showScreen('#screen-lobby');
});

$('#btnStart').onclick = () => socket.emit('start_game');

// ---------- 상태 업데이트 ----------
socket.on('state_update', state => {
  lastState = state;
  renderLobby(state);
  renderRoster(state);
  renderTopbar(state);
  renderPanels(state);
});

function renderLobby(state) {
  if (state.phase !== 'lobby') return;
  showScreen('#screen-lobby');
  $('#lobbyList').innerHTML = state.players.map(p => `<li>${p.name}${p.isHost ? ' 👑' : ''}</li>`).join('');
  $('#lobbyCount').textContent = t().lobbyCount(state.players.length);
  if (isHost) $('#btnStart').disabled = state.players.length !== 12;
  $('#privateLog').innerHTML = '';
  $('#publicLog').innerHTML = '';
  $('#deathAnnounce').textContent = '';
  $('#arrestAnnounce').textContent = '';
  $('#jailAnnounce').textContent = '';
  myVoteTarget = null;
}

function statusText(p) {
  if (p.alive) return p.jailed ? t().statusJailed : t().statusAlive;
  if (p.outReason === 'arrest') return t().statusArrested;
  if (p.outReason === 'murder') return t().statusMurdered;
  return t().statusMurdered;
}
function renderRoster(state) {
  $('#roster').innerHTML = state.players.map(p =>
    `<li class="${p.alive ? '' : 'dead'}">${p.name} <span>${statusText(p)}</span></li>`
  ).join('');
}

function renderTopbar(state) {
  if (state.phase === 'lobby') return;
  $('#roundLabel').textContent = t().roundLabel(state.round);
  const phaseEl = $('#phaseLabel');
  if (state.phase === 'day') { phaseEl.textContent = t().phaseDay; phaseEl.className = 'phase-day'; }
  else if (state.phase === 'night') { phaseEl.textContent = t().phaseNight; phaseEl.className = 'phase-night'; }
  else if (state.phase === 'vote') { phaseEl.textContent = t().phaseVote; phaseEl.className = ''; }
  else if (state.phase === 'end') { phaseEl.textContent = t().phaseEnd; phaseEl.className = ''; }
}

function renderPanels(state) {
  if (state.phase === 'lobby') return;
  if (state.phase !== 'end' && $('#screen-role').classList.contains('active')) return;
  renderPanelContent(state);
}

function renderPanelContent(state) {
  if (state.phase === 'lobby') return;
  showScreen('#screen-game');

  const me = state.players.find(p => p.id === myId);
  const eliminated = me && !me.alive;

  if (eliminated && state.phase !== 'end' && !isHost) {
    showPanel('#panel-eliminated');
    $('#eliminatedReason').textContent = me.outReason === 'arrest' ? t().eliminatedArrest : t().eliminatedMurder;
    return;
  }

  if (eliminated && state.phase !== 'end') {
    $('#myBadge').textContent = me.outReason === 'arrest' ? t().eliminatedHostSuffixArrest : t().eliminatedHostSuffixMurder;
  } else if (myRole) {
    $('#myBadge').textContent = t().youAre(t().roles[myRole]);
  }

  if (state.phase === 'day') {
    showPanel('#panel-day');
    $('#hostControls').classList.toggle('hidden', !isHost);
    renderRoleActions(state, me);
  } else if (state.phase === 'night') {
    showPanel('#panel-night');
    $('#hostNightControls').classList.toggle('hidden', !isHost);
    const participating = !!(me && me.alive);
    $('#jailedNotice').classList.toggle('hidden', !(participating && me.jailed));
    $('#roomCards').classList.toggle('hidden', !participating);
    $('#roomWarning').classList.toggle('hidden', !participating || !$('#roomWarning').dataset.hasWarning);
    $('#nightWait').classList.toggle('hidden', !participating);
    if (!participating) { $('#roomCards').innerHTML = ''; }
  } else if (state.phase === 'vote') {
    showPanel('#panel-vote');
    renderVote(state);
    $('#hostVoteControls').classList.toggle('hidden', !isHost);
    $('#voteList').classList.toggle('hidden', eliminated);
  } else if (state.phase === 'end') {
    showPanel('#panel-end');
    $('#hostRestartControls').classList.toggle('hidden', !isHost);
  }
}

// ---------- 역할 확인 ----------
function refreshRoleScreen() {
  const factionColor = { MURDERER: '#ff3b3b', CITIZEN: '#4caf7d', NEUTRAL: '#ffb703' }[myFaction];
  $('#roleFaction').textContent = t().factions[myFaction];
  $('#roleFaction').style.background = factionColor + '33';
  $('#roleFaction').style.color = factionColor;
  $('#roleName').textContent = t().roles[myRole];
  $('#roleInfo').textContent = t().roleInfo[myRole];
  $('#roleTeammates').textContent = myTeammates.length
    ? t().teammatesPrefix + myTeammates.map(tm => `${tm.name}(${t().roles[tm.role]})`).join(', ')
    : '';
  $('#myBadge').textContent = t().youAre(t().roles[myRole]);
}
socket.on('your_role', data => {
  myRole = data.role;
  myFaction = data.faction;
  myTeammates = data.teammates || [];
  refreshRoleScreen();
  if (!data.resync) {
    showScreen('#screen-role');
  } else if (lastState) {
    renderPanelContent(lastState); // 재접속 시 역할 관련 버튼이 누락되지 않도록 강제 재렌더
  }
});
$('#btnRoleOk').onclick = () => {
  showScreen('#screen-game');
  if (lastState) renderPanelContent(lastState);
};

// ---------- 낮 단계 ----------
$('#btnStartNight').onclick = () => socket.emit('start_night');

function renderRoleActions(state, me) {
  const box = $('#roleActions');
  box.innerHTML = '';
  if (!me || !me.alive) return;

  if (myRole === 'WARDEN') {
    addBtn(box, t().wardenBtn, () => pickTarget(state, id => socket.emit('warden_jail', { targetId: id })));
  }
  if (myRole === 'POLICE' || myRole === 'CORRUPT') {
    const label = myRole === 'POLICE' ? t().policeArrestBtn : t().corruptArrestBtn;
    addBtn(box, label, () => pickTarget(state, id => socket.emit('police_arrest', { targetId: id })));
  }
  if (myRole === 'FORENSIC' && state.forensicCharge > 0) {
    addBtn(box, t().forensicBtn(state.forensicCharge), () => pickTarget(state, id => socket.emit('forensic_investigate', { targetId: id })));
  }
  if (myRole === 'GAMBLER' && state.round === 5) {
    addBtn(box, t().gamblerMurderBtn, () => socket.emit('gambler_bet', { faction: 'MURDERER' }));
    addBtn(box, t().gamblerCitizenBtn, () => socket.emit('gambler_bet', { faction: 'CITIZEN' }));
  }
}
function addBtn(box, text, fn) {
  const b = document.createElement('button');
  b.className = 'btn';
  b.textContent = text;
  b.onclick = fn;
  box.appendChild(b);
}
function pickTarget(state, cb) {
  const alive = state.players.filter(p => p.alive && p.id !== myId);
  const names = alive.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
  const idx = prompt(t().pickTargetPrompt + '\n' + names);
  const n = parseInt(idx, 10);
  if (!n || n < 1 || n > alive.length) return;
  cb(alive[n - 1].id);
}

socket.on('night_result', ({ round, deaths }) => {
  const text = t().deathAnnounce(round, deaths);
  $('#deathAnnounce').textContent = text;
  logPublic(text);
});
socket.on('arrest_result', ({ byName, byRole, targetName }) => {
  const text = t().arrestAnnounce(byName, t().roles[byRole], targetName);
  $('#arrestAnnounce').textContent = text;
  logPublic(text);
});
socket.on('jail_result', ({ targetName }) => {
  const text = t().jailAnnounce(targetName);
  $('#jailAnnounce').textContent = text;
  logPublic(text);
});

socket.on('private_reveal', data => {
  let text = '';
  switch (data.type) {
    case 'clairvoy_count': text = t().clairvoyResult(data.count); break;
    case 'witness_room': text = t().witnessResult(t().roomLabel[data.room] || data.room); break;
    case 'pickpocket_result': text = data.success ? t().pickpocketSuccess(data.total) : t().pickpocketFail; break;
    case 'jailed_self': text = t().jailedSelf; break;
    case 'forensic_result': text = t().forensicResult(data.targetName, t().roles[data.role]); break;
    case 'gambler_bet_confirm': text = t().gamblerBetConfirm(t().betFaction[data.faction]); break;
    default: text = data.text || '';
  }
  logPrivate(text);
});

// ---------- 밤 단계 ----------
socket.on('night_cards', ({ rooms, excluded }) => {
  $('#nightWait').textContent = t().nightWaitDefault;
  const warn = $('#roomWarning');
  if (excluded) {
    warn.textContent = t().excludedWarning(t().roomLabel[excluded] || excluded);
    warn.classList.remove('hidden');
    warn.dataset.hasWarning = '1';
  } else {
    warn.textContent = '';
    warn.classList.add('hidden');
    delete warn.dataset.hasWarning;
  }
  const box = $('#roomCards');
  box.innerHTML = '';
  rooms.forEach(r => {
    const div = document.createElement('div');
    div.className = 'room-card';
    div.textContent = t().roomLabel[r] || r;
    div.onclick = () => {
      document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
      div.classList.add('selected');
      socket.emit('choose_room', { room: r });
    };
    box.appendChild(div);
  });
});
socket.on('room_chosen', ({ room }) => { $('#nightWait').textContent = t().roomChosen(t().roomLabel[room] || room); });
$('#btnForceResolve').onclick = () => socket.emit('force_resolve_night');

// ---------- 투표 ----------
let myVoteTarget = null;
function renderVote(state) {
  const list = $('#voteList');
  list.innerHTML = '';
  state.players.filter(p => p.alive).forEach(p => {
    const li = document.createElement('li');
    li.textContent = p.name;
    if (p.id === myVoteTarget) li.classList.add('selected');
    li.onclick = () => {
      myVoteTarget = p.id;
      document.querySelectorAll('#voteList li').forEach(l => l.classList.remove('selected'));
      li.classList.add('selected');
      socket.emit('cast_vote', { targetId: p.id });
      $('#voteConfirm').textContent = t().voteSubmitted(p.name);
    };
    list.appendChild(li);
  });
}
socket.on('vote_started', () => { myVoteTarget = null; });
$('#btnResolveVote').onclick = () => socket.emit('resolve_vote');
socket.on('vote_result', ({ accusedName }) => logPublic(t().voteResult(accusedName)));

// ---------- 종료 ----------
socket.on('game_result', ({ citizenWins, results }) => {
  $('#resultBanner').textContent = citizenWins ? t().citizenWin : t().murdererWin;
  $('#resultBanner').style.color = citizenWins ? '#4caf7d' : '#ff3b3b';
  $('#resultList').innerHTML = results.map(r => {
    const status = r.alive ? t().resultAlive : (r.outReason === 'arrest' ? t().resultArrested : t().resultDead);
    return `<li>${r.name} <span>[${t().roles[r.role]}] ${status} ${r.win ? t().winTag : t().loseTag}</span></li>`;
  }).join('');
});

$('#btnRestart').onclick = () => socket.emit('restart_game');
$('#btnLeaveGame').onclick = () => {
  if (!confirm(t().leaveConfirm)) return;
  localStorage.removeItem('mm_code');
  location.reload();
};

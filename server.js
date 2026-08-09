const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { customAlphabet } = require('nanoid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const nanoCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 5);

app.use(express.static(path.join(__dirname, 'public')));

// ---------- 상수 ----------
const ROOMS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ADJ = { A: ['B', 'D'], B: ['A', 'C', 'E'], C: ['B', 'F'], D: ['A', 'E'], E: ['B', 'D', 'F'], F: ['C', 'E'] };

const ROLE_META = {
  MURDERER:   { label: '살인마', faction: 'MURDERER' },
  FOLLOWER:   { label: '추종자', faction: 'MURDERER' },
  CORRUPT:    { label: '부패경찰', faction: 'MURDERER' },
  POLICE:     { label: '경찰', faction: 'CITIZEN' },
  WARDEN:     { label: '교도관', faction: 'CITIZEN' },
  FORENSIC:   { label: '법의학자', faction: 'CITIZEN' },
  CLAIRVOY:   { label: '초감각자', faction: 'CITIZEN' },
  WITNESS:    { label: '목격자', faction: 'CITIZEN' },
  CITIZEN:    { label: '시민', faction: 'CITIZEN' },
  PSYCHO:     { label: '사이코패스', faction: 'NEUTRAL' },
  PICKPOCKET: { label: '소매치기', faction: 'NEUTRAL' },
  GAMBLER:    { label: '도박꾼', faction: 'NEUTRAL' }
};
const ROLE_POOL = ['MURDERER', 'FOLLOWER', 'CORRUPT', 'POLICE', 'WARDEN', 'FORENSIC',
  'CLAIRVOY', 'WITNESS', 'CITIZEN', 'PSYCHO', 'PICKPOCKET', 'GAMBLER'];

const IMMUNE_ROLES = ['FOLLOWER', 'CORRUPT', 'POLICE']; // 감옥 외 방에서 살해당하지 않음
const MAX_ROUND = 10;
const KILL_TARGET = 3;

const fs = require('fs');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'games.json');

const games = {};          // code -> game
const playerSockets = {};  // playerId -> current socket.id
const socketMeta = {};     // socket.id -> { code, playerId }

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function emitTo(playerId, event, data) {
  const sid = playerSockets[playerId];
  if (sid) io.to(sid).emit(event, data);
}

function registerSocket(socket, code, playerId) {
  socket.join(code);
  playerSockets[playerId] = socket.id;
  socketMeta[socket.id] = { code, playerId };
}

function ctx(socket) {
  const meta = socketMeta[socket.id];
  if (!meta) return {};
  return { game: games[meta.code], playerId: meta.playerId };
}

function newGame(hostPlayerId, hostName) {
  const code = nanoCode();
  const game = {
    code,
    hostId: hostPlayerId,
    round: 1,
    phase: 'lobby',
    players: {}, // playerId -> player
    order: [],
    deaths: [],       // 살인마에 의한 사망 기록
    arrests: [],       // 체포로 인한 제외 기록
    murderKills: 0,
    pickSteals: 0,
    jail: { occupant: null },
    wardenLastTarget: null,
    murdererLastRoom: null,
    pickpocketLastRoom: null,
    nightCards: {},      // playerId -> [room,...]
    nightChoice: {},     // playerId -> room
    nightExcluded: {},   // playerId -> forbidden room (murderer/pickpocket)
    forensicCharge: 0,
    clairvoyResult: {},  // playerId -> number
    witnessAlert: {},    // playerId -> room letter
    gamblerBet: null,    // { id, faction }
    votes: {},           // playerId -> targetPlayerId
    arrestLog: [],
    finalVoteOpen: false
  };
  addPlayer(game, hostPlayerId, hostName, true);
  games[code] = game;
  return game;
}

function addPlayer(game, id, name, isHost) {
  game.players[id] = {
    id, name, role: null, faction: null, alive: true, outReason: null,
    jailed: false, isHost: !!isHost
  };
  game.order.push(id);
}

function publicState(game) {
  return {
    code: game.code,
    round: game.round,
    phase: game.phase,
    murderKills: game.murderKills,
    pickSteals: game.pickSteals,
    forensicCharge: game.forensicCharge,
    jailOccupant: game.jail.occupant ? game.players[game.jail.occupant].name : null,
    players: game.order.map(id => {
      const p = game.players[id];
      return { id: p.id, name: p.name, alive: p.alive, outReason: p.outReason, jailed: p.jailed, isHost: p.id === game.hostId };
    }),
    deaths: game.deaths,
    arrests: game.arrests
  };
}

function broadcast(game) {
  io.to(game.code).emit('state_update', publicState(game));
  saveGames();
}

function saveGames() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
    fs.writeFileSync(DATA_FILE, JSON.stringify(games));
  } catch (e) { console.error('디스크 저장 실패:', e.message); }
}
function loadGames() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const loaded = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      Object.assign(games, loaded);
      console.log(`저장된 게임 ${Object.keys(games).length}개를 디스크에서 복원했습니다.`);
    }
  } catch (e) { console.error('디스크 불러오기 실패:', e.message); }
}
loadGames();

function alivePlayers(game) {
  return game.order.filter(id => game.players[id].alive);
}

function teammateData(game, id) {
  const p = game.players[id];
  if (p.role === 'MURDERER') {
    return game.order.filter(o => ['FOLLOWER', 'CORRUPT'].includes(game.players[o].role))
      .map(o => ({ name: game.players[o].name, role: game.players[o].role }));
  }
  if (p.role === 'FOLLOWER' || p.role === 'CORRUPT') {
    const m = game.order.find(o => game.players[o].role === 'MURDERER');
    return m ? [{ name: game.players[m].name, role: 'MURDERER' }] : [];
  }
  return [];
}

function sendRoles(game) {
  game.order.forEach(id => {
    const p = game.players[id];
    emitTo(id, 'your_role', {
      role: p.role,
      faction: p.faction,
      teammates: teammateData(game, id)
    });
  });
}

function startGame(game) {
  if (game.order.length !== 12) return { errorCode: 'need_12', count: game.order.length };
  const roles = shuffle(ROLE_POOL);
  game.order.forEach((id, i) => {
    game.players[id].role = roles[i];
    game.players[id].faction = ROLE_META[roles[i]].faction;
  });
  game.phase = 'day';
  game.round = 1;
  sendRoles(game);
  return {};
}

function nightOptionsFor(game, id) {
  const p = game.players[id];
  if (p.role === 'MURDERER') {
    const excluded = game.murdererLastRoom;
    let opts = ROOMS.filter(r => r !== excluded);
    if (game.jail.occupant && game.players[game.jail.occupant].alive && excluded !== 'JAIL') {
      opts = opts.concat(['JAIL']);
    }
    return { opts, excluded };
  }
  if (p.role === 'PICKPOCKET') {
    const excluded = game.pickpocketLastRoom;
    return { opts: ROOMS.filter(r => r !== excluded), excluded };
  }
  return { opts: shuffle(ROOMS).slice(0, 2), excluded: null };
}

function startNight(game) {
  game.phase = 'night';
  game.nightCards = {};
  game.nightChoice = {};
  game.nightExcluded = {};
  alivePlayers(game).forEach(id => {
    const p = game.players[id];
    if (p.jailed) return; // 수감자는 밤 단계 생략
    const { opts, excluded } = nightOptionsFor(game, id);
    game.nightCards[id] = opts;
    game.nightExcluded[id] = excluded;
    emitTo(id, 'night_cards', { rooms: opts, excluded });
  });
  broadcast(game);
}

function allNightChoicesIn(game) {
  const waiting = alivePlayers(game).filter(id => !game.players[id].jailed);
  return waiting.every(id => game.nightChoice[id]);
}

function resolveNight(game) {
  const roomOf = {};
  alivePlayers(game).forEach(id => {
    const p = game.players[id];
    if (p.jailed) { roomOf[id] = 'JAIL'; return; }
    roomOf[id] = game.nightChoice[id] || shuffle(game.nightCards[id] && game.nightCards[id].length ? game.nightCards[id] : ROOMS)[0];
  });

  const occupants = {};
  ROOMS.forEach(r => occupants[r] = []);
  Object.entries(roomOf).forEach(([id, r]) => { if (r !== 'JAIL') occupants[r].push(id); });

  const deadThisRound = [];
  let murderRoom = null;

  // 살인마
  const murdererId = game.order.find(id => game.players[id].role === 'MURDERER' && game.players[id].alive);
  if (murdererId && !game.players[murdererId].jailed) {
    const r = roomOf[murdererId];
    if (r === 'JAIL') {
      const occ = game.jail.occupant;
      if (occ && game.players[occ].alive && occ !== murdererId) {
        game.players[occ].alive = false;
        game.players[occ].outReason = 'murder';
        deadThisRound.push(occ);
        game.murderKills += 1;
      }
    } else {
      const others = occupants[r].filter(id => id !== murdererId);
      if (others.length === 1) {
        const targetId = others[0];
        const targetRole = game.players[targetId].role;
        if (!IMMUNE_ROLES.includes(targetRole)) {
          game.players[targetId].alive = false;
          game.players[targetId].outReason = 'murder';
          deadThisRound.push(targetId);
          game.murderKills += 1;
          murderRoom = r;
        }
      }
    }
    game.murdererLastRoom = r;
  }

  // 소매치기
  const pickId = game.order.find(id => game.players[id].role === 'PICKPOCKET' && game.players[id].alive);
  let pickSuccess = null;
  if (pickId && !game.players[pickId].jailed) {
    const r = roomOf[pickId];
    const others = (occupants[r] || []).filter(id => id !== pickId);
    pickSuccess = others.length === 1;
    if (pickSuccess) game.pickSteals += 1;
    game.pickpocketLastRoom = r;
  }

  // 초감각자: 자기 방 인원수 기록
  game.order.forEach(id => {
    if (game.players[id].role === 'CLAIRVOY' && game.players[id].alive) {
      const r = roomOf[id];
      if (r && r !== 'JAIL') game.clairvoyResult[id] = occupants[r].length;
    }
  });

  // 목격자: 인접방 살해 알림
  game.order.forEach(id => {
    if (game.players[id].role === 'WITNESS' && game.players[id].alive && murderRoom) {
      const r = roomOf[id];
      if (r && r !== 'JAIL' && ADJ[r] && ADJ[r].includes(murderRoom)) {
        game.witnessAlert[id] = murderRoom;
      }
    }
  });

  // 법의학자: 사망자 발생 시 단서 조사권 +1
  if (deadThisRound.length > 0) game.forensicCharge += deadThisRound.length;

  deadThisRound.forEach(id => {
    game.deaths.push({ round: game.round, name: game.players[id].name, role: game.players[id].role });
  });

  const deathNames = deadThisRound.map(id => game.players[id].name);
  io.to(game.code).emit('night_result', { round: game.round, deaths: deathNames });

  // 개인별 정보 전달
  game.order.forEach(id => {
    const p = game.players[id];
    if (!p.alive) return;
    if (p.role === 'CLAIRVOY' && game.clairvoyResult[id] !== undefined) {
      emitTo(id, 'private_reveal', { type: 'clairvoy_count', count: game.clairvoyResult[id] });
    }
    if (p.role === 'WITNESS' && game.witnessAlert[id]) {
      emitTo(id, 'private_reveal', { type: 'witness_room', room: game.witnessAlert[id] });
      delete game.witnessAlert[id];
    }
  });
  if (pickId && game.players[pickId].alive && pickSuccess !== null) {
    emitTo(pickId, 'private_reveal', { type: 'pickpocket_result', success: pickSuccess, total: game.pickSteals });
  }

  // 감옥 해제 (하루밤만 유지)
  if (game.jail.occupant) {
    game.players[game.jail.occupant].jailed = false;
    game.jail.occupant = null;
  }

  // 다음 단계 결정
  if (game.murderKills >= KILL_TARGET) {
    game.phase = 'vote';
    game.finalVoteOpen = true;
    game.votes = {};
    io.to(game.code).emit('vote_started', {});
  } else if (game.round >= MAX_ROUND) {
    finalizeGame(game, null);
  } else {
    game.round += 1;
    game.phase = 'day';
  }
  broadcast(game);
}

function finalizeGame(game, accusedId) {
  game.phase = 'end';
  const murdererId = game.order.find(id => game.players[id].role === 'MURDERER');
  let citizenWins;
  if (accusedId) {
    citizenWins = accusedId === murdererId;
  } else {
    citizenWins = game.murderKills < KILL_TARGET;
  }

  const results = game.order.map(id => {
    const p = game.players[id];
    const role = p.role;
    let win = false;
    if (role === 'MURDERER' || role === 'FOLLOWER' || role === 'CORRUPT') win = !citizenWins;
    if (['POLICE', 'WARDEN', 'FORENSIC', 'CLAIRVOY', 'WITNESS', 'CITIZEN'].includes(role)) win = citizenWins && p.alive;
    if (role === 'PSYCHO') win = game.murderKills >= KILL_TARGET && p.alive;
    if (role === 'PICKPOCKET') win = game.pickSteals >= KILL_TARGET && p.alive;
    if (role === 'GAMBLER') win = !!(game.gamblerBet && game.gamblerBet.id === id && ((game.gamblerBet.faction === 'MURDERER') === !citizenWins));
    return { name: p.name, role, faction: ROLE_META[role].faction, alive: p.alive, outReason: p.outReason, win };
  });

  io.to(game.code).emit('game_result', { citizenWins, results });
  broadcast(game);
}

function resolveVote(game) {
  const tally = {};
  Object.values(game.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
  let top = null, topCount = -1, tie = false;
  Object.entries(tally).forEach(([id, c]) => {
    if (c > topCount) { top = id; topCount = c; tie = false; }
    else if (c === topCount) tie = true;
  });
  const accusedId = (tie || topCount <= 0) ? null : top;
  io.to(game.code).emit('vote_result', {
    accusedName: accusedId ? game.players[accusedId].name : null
  });
  finalizeGame(game, accusedId);
}

// ---------- 소켓 ----------
io.on('connection', socket => {
  socket.on('create_game', ({ name, playerId }) => {
    if (!playerId) return socket.emit('error_msg', { code: 'client_error' });
    const game = newGame(playerId, (name || 'Host').trim());
    registerSocket(socket, game.code, playerId);
    socket.emit('joined', { code: game.code, id: playerId, isHost: true });
    broadcast(game);
  });

  socket.on('join_game', ({ code, name, playerId }) => {
    if (!playerId) return socket.emit('error_msg', { code: 'client_error' });
    const game = games[(code || '').toUpperCase()];
    if (!game) return socket.emit('error_msg', { code: 'code_not_found' });
    if (game.players[playerId]) { doRejoin(socket, game, playerId); return; }
    if (game.phase !== 'lobby') return socket.emit('error_msg', { code: 'already_started' });
    if (game.order.length >= 12) return socket.emit('error_msg', { code: 'room_full' });
    addPlayer(game, playerId, (name || 'Player').trim(), false);
    registerSocket(socket, game.code, playerId);
    socket.emit('joined', { code: game.code, id: playerId, isHost: false });
    broadcast(game);
  });

  socket.on('rejoin_game', ({ code, playerId }) => {
    const game = games[(code || '').toUpperCase()];
    if (!game || !playerId || !game.players[playerId]) return socket.emit('rejoin_failed', {});
    doRejoin(socket, game, playerId);
  });

  function doRejoin(socket, game, playerId) {
    registerSocket(socket, game.code, playerId);
    const p = game.players[playerId];
    socket.emit('joined', { code: game.code, id: playerId, isHost: playerId === game.hostId });
    if (game.phase !== 'lobby' && p.role) {
      socket.emit('your_role', {
        role: p.role, faction: p.faction,
        teammates: teammateData(game, playerId), resync: true
      });
    }
    if (game.phase === 'night' && p.alive && !p.jailed && game.nightCards[playerId] && !game.nightChoice[playerId]) {
      socket.emit('night_cards', { rooms: game.nightCards[playerId], excluded: game.nightExcluded ? game.nightExcluded[playerId] : null });
    }
    broadcast(game);
  }

  socket.on('start_game', () => {
    const { game, playerId } = ctx(socket);
    if (!game || game.hostId !== playerId) return;
    const res = startGame(game);
    if (res.errorCode) return socket.emit('error_msg', { code: res.errorCode, count: res.count });
    broadcast(game);
  });

  socket.on('start_night', () => {
    const { game, playerId } = ctx(socket);
    if (!game || game.hostId !== playerId || game.phase !== 'day') return;
    startNight(game);
  });

  socket.on('choose_room', ({ room }) => {
    const { game, playerId } = ctx(socket);
    if (!game || game.phase !== 'night') return;
    const p = game.players[playerId];
    if (!p || !p.alive || p.jailed) return;
    const allowed = game.nightCards[playerId] || [];
    if (!allowed.includes(room)) return socket.emit('error_msg', { code: 'invalid_room' });
    game.nightChoice[playerId] = room;
    socket.emit('room_chosen', { room });
    if (allNightChoicesIn(game)) resolveNight(game);
  });

  socket.on('force_resolve_night', () => {
    const { game, playerId } = ctx(socket);
    if (!game || game.hostId !== playerId || game.phase !== 'night') return;
    resolveNight(game);
  });

  socket.on('warden_jail', ({ targetId }) => {
    const { game, playerId } = ctx(socket);
    const p = game && game.players[playerId];
    if (!game || !p || p.role !== 'WARDEN' || !p.alive || game.phase !== 'day') return;
    if (!game.players[targetId] || !game.players[targetId].alive) return;
    if (game.wardenLastTarget === targetId) return socket.emit('error_msg', { code: 'warden_repeat' });
    Object.values(game.players).forEach(pl => { if (pl.jailed) pl.jailed = false; });
    game.players[targetId].jailed = true;
    game.jail.occupant = targetId;
    game.wardenLastTarget = targetId;
    emitTo(targetId, 'private_reveal', { type: 'jailed_self' });
    io.to(game.code).emit('jail_result', { targetName: game.players[targetId].name });
    broadcast(game);
  });

  socket.on('police_arrest', ({ targetId }) => {
    const { game, playerId } = ctx(socket);
    const p = game && game.players[playerId];
    if (!game || !p || !p.alive || game.phase !== 'day') return;
    if (!['POLICE', 'CORRUPT'].includes(p.role)) return;
    const target = game.players[targetId];
    if (!target || !target.alive) return;
    const isMurderer = target.role === 'MURDERER';
    game.arrests.push({ round: game.round, by: p.name, target: target.name });
    game.arrestLog.push({ round: game.round, by: p.name, target: target.name });

    // 체포된 플레이어의 직업은 공개하지 않는다 (정답 여부와 무관하게 동일한 공지)
    io.to(game.code).emit('arrest_result', { byName: p.name, byRole: p.role, targetName: target.name });

    if (isMurderer) {
      finalizeGame(game, targetId);
      return;
    }
    p.alive = false; p.outReason = 'arrest';
    target.alive = false; target.outReason = 'arrest';
    broadcast(game);
  });

  socket.on('forensic_investigate', ({ targetId }) => {
    const { game, playerId } = ctx(socket);
    const p = game && game.players[playerId];
    if (!game || !p || p.role !== 'FORENSIC' || game.forensicCharge <= 0) return;
    const target = game.players[targetId];
    if (!target) return;
    game.forensicCharge -= 1;
    socket.emit('private_reveal', { type: 'forensic_result', targetName: target.name, role: target.role });
    broadcast(game);
  });

  socket.on('gambler_bet', ({ faction }) => {
    const { game, playerId } = ctx(socket);
    const p = game && game.players[playerId];
    if (!game || !p || p.role !== 'GAMBLER' || game.round !== 5 || game.phase !== 'day') return;
    game.gamblerBet = { id: playerId, faction };
    socket.emit('private_reveal', { type: 'gambler_bet_confirm', faction });
  });

  socket.on('cast_vote', ({ targetId }) => {
    const { game, playerId } = ctx(socket);
    const p = game && game.players[playerId];
    if (!game || !p || !p.alive || game.phase !== 'vote') return;
    if (!game.players[targetId]) return;
    game.votes[playerId] = targetId;
    broadcast(game);
  });

  socket.on('resolve_vote', () => {
    const { game, playerId } = ctx(socket);
    if (!game || game.hostId !== playerId || game.phase !== 'vote') return;
    resolveVote(game);
  });

  socket.on('restart_game', () => {
    const { game, playerId } = ctx(socket);
    if (!game || game.hostId !== playerId || game.phase !== 'end') return;
    game.round = 1;
    game.phase = 'lobby';
    game.deaths = [];
    game.arrests = [];
    game.arrestLog = [];
    game.murderKills = 0;
    game.pickSteals = 0;
    game.jail = { occupant: null };
    game.wardenLastTarget = null;
    game.murdererLastRoom = null;
    game.pickpocketLastRoom = null;
    game.nightCards = {};
    game.nightChoice = {};
    game.nightExcluded = {};
    game.forensicCharge = 0;
    game.clairvoyResult = {};
    game.witnessAlert = {};
    game.gamblerBet = null;
    game.votes = {};
    game.finalVoteOpen = false;
    game.order.forEach(id => {
      const p = game.players[id];
      p.role = null; p.faction = null; p.alive = true; p.outReason = null; p.jailed = false;
    });
    broadcast(game);
  });

  socket.on('disconnect', () => {
    delete socketMeta[socket.id];
    // 게임 상태는 유지됨 - rejoin_game 으로 복원 가능
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`서버 실행 중: http://localhost:${PORT}`));

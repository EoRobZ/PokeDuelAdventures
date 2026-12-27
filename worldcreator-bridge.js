/* POKEMON_WORLD_CREATOR_BRIDGE_2926
 * Runtime adapter kept outside chapter20.js/geography24.js/interiors.js.
 * Map and room edits remain data-only in their dedicated sidecar files.
 */
(() => {
  'use strict';
  const VERSION = '2.9.26';
  if (globalThis.__LACOS_WORLDCREATOR_BRIDGE__ === VERSION) return;
  globalThis.__LACOS_WORLDCREATOR_BRIDGE__ = VERSION;

  const imageCache = new Map();
  let originalStoryService = null;
  const sidecar = () => globalThis.LACOS_INTERIORES_WORLD_CREATOR45 || {};
  const storyRoomKey = () => {
    if (typeof S === 'undefined' || !S.story || !S.story.room) return null;
    return `${Number(S.map) || 0}:${S.story.room}`;
  };
  const storyRoomData = () => {
    const key = storyRoomKey();
    return key ? sidecar()[key] || null : null;
  };
  const nativeStoryObjects = {
    bedroom: [],
    home: [{ x: 6, y: 1, type: 'tv' }, { x: 8, y: 4, type: 'mother', actor: 88 }],
    lab: [{ x: 6, y: 3, type: 'professor', actor: 71 }, { x: 5, y: 4, type: 'rival', actor: 72 }, { x: 9, y: 4, type: 'balls' }],
    rivalHome: [{ x: 10, y: 6, type: 'neighbor', actor: 25 }]
  };
  const nativeRoomNames = {
    bedroom: 'Casa Aurora — quarto', home: 'Casa Aurora — térreo',
    lab: 'Laboratório Carvalho', rivalHome: 'Casa do rival'
  };
  const chebyshev = (a, b) => Math.max(Math.abs(Number(a?.[0]) - Number(b?.[0])), Math.abs(Number(a?.[1]) - Number(b?.[1])));
  function actionPointsFor(data, includeService = false) {
    if (!data) return [];
    const points = Array.isArray(data.action_points) ? data.action_points.filter(p => p && p.interactable !== false && p.enabled !== false && Number.isInteger(p.x) && Number.isInteger(p.y)).map(p => ({ ...p, type: 'action_point' })) : [];
    (data.objects || []).forEach((object, index) => {
      if (!object || object.interactable === false || !Array.isArray(object.interaction_point) || !Number.isInteger(object.interaction_point[0]) || !Number.isInteger(object.interaction_point[1])) return;
      const x = object.interaction_point[0], y = object.interaction_point[1];
      if (points.some(p => p.x === x && p.y === y && (p.target_name || '') === (object.name || object.asset_name || ''))) return;
      points.push({ ...object, id: `legacy_${index}`, type: 'action_point', x, y,
        target_x: Number.isInteger(object.x) ? object.x : null, target_y: Number.isInteger(object.y) ? object.y : null,
        target_name: object.name || object.asset_name || object.type || 'Objeto', target_type: object.target_type || object.type || '', range: 1 });
    });
    // Older story interiors stored the independent A position as `service: [x,y]`.
    // Keep those rooms usable while new Creator versions write action_points explicitly.
    if (includeService && !points.length && Array.isArray(data.service) && Number.isInteger(data.service[0]) && Number.isInteger(data.service[1])) {
      const [x, y] = data.service;
      const objects = (data.objects || []).filter(o => o && Number.isInteger(o.x) && Number.isInteger(o.y));
      const usable = objects.filter(o => !['tile', 'floor', 'background', 'rug', 'carpet', 'decoration'].includes(String(o.type || '').toLowerCase())
        && !/^piso\s*[·-]/i.test(String(o.name || o.asset_name || '')));
      const target = (usable.length ? usable : objects).sort((a, b) => chebyshev([a.x, a.y], [x, y]) - chebyshev([b.x, b.y], [x, y]))[0] || {};
      points.push({ ...target, id: 'legacy_service_point', type: 'action_point', x, y,
        target_x: Number.isInteger(target.x) ? target.x : null, target_y: Number.isInteger(target.y) ? target.y : null,
        target_name: target.name || target.asset_name || target.type || 'Interação',
        target_type: target.target_type || target.type || '', name: target.name || target.asset_name || 'Interação',
        interaction_type: target.interaction_type || 'auto', range: Number.isInteger(data.service_range) ? data.service_range : 1 });
    }
    return points;
  }
  function pointRange(point) { return Math.max(0, Math.min(3, Number.isInteger(point?.range) ? point.range : 1)); }
  function pointDistance(point, position, target = false) {
    if (!point || !Array.isArray(position)) return Infinity;
    const x = target && Number.isInteger(point.target_x) ? point.target_x : point.x;
    const y = target && Number.isInteger(point.target_y) ? point.target_y : point.y;
    if (!Number.isInteger(x) || !Number.isInteger(y)) return Infinity;
    return Math.max(Math.abs((x + .5) - Number(position[0])), Math.abs((y + .5) - Number(position[1])));
  }
  function nearestActionPoint(data, position, includeService = false) {
    if (!data || !Array.isArray(position)) return null;
    return actionPointsFor(data, includeService).map(point => ({ point, distance: pointDistance(point, position) }))
      .filter(item => item.distance <= pointRange(item.point) + .06)
      .sort((a, b) => a.distance - b.distance || String(a.point.id || '').localeCompare(String(b.point.id || '')))[0]?.point || null;
  }
  function nearbyConfiguredPoint(data, position, includeService = false) {
    if (!data || !Array.isArray(position)) return null;
    const candidates = actionPointsFor(data, includeService).map(point => {
      const distance = pointDistance(point, position);
      const targetDistance = pointDistance(point, position, true);
      return { point, distance, targetDistance, range: pointRange(point) };
    }).filter(item => (item.distance > item.range + .06 && item.distance <= item.range + 3) || item.targetDistance <= 1.06)
      .sort((a, b) => Math.min(a.distance, a.targetDistance) - Math.min(b.distance, b.targetDistance) || a.distance - b.distance);
    if (candidates.length) return candidates[0].point;
    // Preserve a helpful warning for old dialogue-enabled objects that have not received an A marker yet.
    return (data.objects || []).map(object => ({ object, distance: object && Number.isInteger(object.x) && Number.isInteger(object.y)
      ? Math.max(Math.abs(object.x + .5 - Number(position[0])), Math.abs(object.y + .5 - Number(position[1]))) : Infinity }))
      .filter(item => item.object && item.object.interactable !== false && !Array.isArray(item.object.interaction_point)
        && (item.object.interaction_type || (Array.isArray(item.object.dialogue_lines) && item.object.dialogue_lines.length)) && item.distance <= 1.06)
      .sort((a, b) => a.distance - b.distance)[0]?.object ? { ...((data.objects || []).find(object => object && object.interactable !== false
        && !Array.isArray(object.interaction_point)
        && (object.interaction_type || (Array.isArray(object.dialogue_lines) && object.dialogue_lines.length)))) , needsPoint: true } : null;
  }
  function pointHint(point) {
    if (point?.needsPoint) return `Defina um ponto A independente no World Creator para ativar ${point.name || point.asset_name || 'este objeto'}.`;
    return `Ponto A (${point.x}, ${point.y}) · ${point.name || point.target_name || 'Interação'} · aproxime-se e pressione E (alcance ${pointRange(point)}).`;
  }
  const storyRoomActive = () => {
    try { return typeof Story20 !== 'undefined' && !!S?.story?.room && Story20.isRoom(S.story.room); }
    catch (_) { return false; }
  };
  const canvasElement = () => document.getElementById('interior-canvas');
  const interiorVisible = () => {
    const el = document.getElementById('interior');
    return !!el && !el.hidden;
  };

  function queueStoryRender() {
    Promise.resolve().then(() => {
      if (!storyRoomActive() || !interiorVisible() || typeof Story20 === 'undefined') return;
      try { Story20.render(); } catch (error) { console.warn('[World Creator] Falha ao redesenhar interior personalizado.', error); }
    });
  }

  function imageFor(ref) {
    if (!ref) return null;
    let image = imageCache.get(ref);
    if (image) return image;
    image = new Image();
    image.onload = queueStoryRender;
    image.onerror = () => console.warn('[World Creator] Asset de interior não encontrado:', ref);
    image.src = new URL(ref, document.baseURI).href;
    imageCache.set(ref, image);
    return image;
  }

  function drawAsset(ctx, object, ox, oy, scale) {
    if (!object || !object.sprite_ref) return false;
    const image = imageFor(object.sprite_ref);
    if (!image || !image.complete || !image.naturalWidth) return false;
    const width = Math.max(1, Math.min(512, Number(object.w_px) || 32));
    const height = Math.max(1, Math.min(512, Number(object.h_px) || 32));
    const x = ox + (Number(object.x) + 0.5) * scale - width * scale / 64;
    const y = oy + (Number(object.y) + 1) * scale - height * scale / 32 + (Number(object.offset_y) || 0) * scale / 32;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, x, y, width * scale / 32, height * scale / 32);
    return true;
  }

  function drawStoryRoomAssets() {
    if (!storyRoomActive() || !interiorVisible()) return;
    const data = storyRoomData();
    const element = canvasElement();
    if (!data || !element) return;
    const ctx = element.getContext('2d');
    if (!ctx) return;
    const width = Math.max(1, Number(data.w) || 12);
    const height = Math.max(1, Number(data.h) || 7);
    const scale = Math.min(ctx.canvas.width / width, ctx.canvas.height / height);
    const ox = (ctx.canvas.width - width * scale) / 2;
    const oy = (ctx.canvas.height - height * scale) / 2;
    const objects = Array.isArray(data.objects) ? data.objects : [];

    // Full-room artwork and floor tiles are drawn below furniture and characters.
    for (const object of objects) {
      if (!object || object.type !== 'background' || !object.sprite_ref) continue;
      const image = imageFor(object.sprite_ref);
      if (image && image.complete && image.naturalWidth) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, ox + (Number(object.x) || 0) * scale,
          oy + (Number(object.y) || 0) * scale, width * scale, height * scale);
      }
    }
    for (const object of objects) {
      if (!object || object.actor != null || object.type === 'background' || object.type !== 'tile') continue;
      drawAsset(ctx, object, ox, oy, scale);
    }

    // Draw furniture and actors in depth order so the player can walk behind tall props.
    const layers = [];
    for (const object of objects) {
      if (!object || object.actor != null || object.type === 'background' || object.type === 'tile' || !object.sprite_ref) continue;
      layers.push({ y: Number(object.y) || 0, order: 0, draw: () => drawAsset(ctx, object, ox, oy, scale) });
    }
    for (const object of objects) {
      if (!object || object.actor == null) continue;
      layers.push({ y: Number(object.y) || 0, order: 1, draw: () => {
        if (typeof RomArt14 !== 'undefined' && typeof RomArt14.actor === 'function') {
          RomArt14.actor(ctx, object.actor, ox + (Number(object.x) + 0.5) * scale,
            oy + (Number(object.y) + 1) * scale, object.dir || 'down', !!object.walking, scale / 16);
        }
      }});
    }
    if (data.npc && Array.isArray(data.npc)) {
      layers.push({ y: Number(data.npc[1]) || 0, order: 1, draw: () => {
        if (typeof RomArt14 !== 'undefined' && typeof RomArt14.actor === 'function') {
          RomArt14.actor(ctx, data.npc[2], ox + (Number(data.npc[0]) + 0.5) * scale,
            oy + (Number(data.npc[1]) + 1) * scale, data.npcDir || 'down', false, scale / 16);
        }
      }});
    }
    let player = null;
    try { if (typeof RoomMotion203 !== 'undefined') player = RoomMotion203.position(); } catch (_) {}
    if (!player && typeof S !== 'undefined' && Array.isArray(S.story?.pos)) {
      player = { x: S.story.pos[0], y: S.story.pos[1], dir: 'down', walking: false };
    }
    if (player && typeof RomArt14 !== 'undefined' && typeof RomArt14.actor === 'function') {
      layers.push({ y: Number(player.y) || 0, order: 2, draw: () => {
        RomArt14.actor(ctx, S.avatar === 7 ? 7 : 0,
          ox + (Number(player.x) + 0.5) * scale, oy + (Number(player.y) + 1) * scale,
          player.dir || 'down', !!player.walking, scale / 16);
      }});
    }
    layers.sort((a, b) => a.y - b.y || a.order - b.order).forEach(layer => layer.draw());

    const action = findStoryPointAction();
    const nearbyConfigured = action ? null : findNearbyConfiguredAction();
    const button = document.getElementById('interior-service');
    const hint = document.getElementById('interior-hint');
    if (action) {
      if (button) { button.disabled = false; button.textContent = 'Interagir · E'; }
      if (hint) hint.textContent = `Interagir · ${action.name || action.text || action.target_name || 'usar objeto'}`;
    } else if (nearbyConfigured) {
      if (button) { button.disabled = true; button.textContent = 'Interagir · E'; }
      if (hint) hint.textContent = pointHint(nearbyConfigured);
    }
  }

  function dialogueItems(object, fallbackName) {
    const lines = Array.isArray(object?.dialogue_lines) ? object.dialogue_lines : [];
    const normalized = lines.map(line => {
      if (!line || typeof line !== 'object' || !String(line.text || '').trim()) return null;
      return [String(line.speaker || fallbackName || object.name || 'Morador'), String(line.text), line.portrait || undefined];
    }).filter(Boolean);
    if (normalized.length) return normalized;
    return [[fallbackName || object?.name || 'Morador', object?.text || 'Olá! Seja bem-vindo.', object?.portrait || 'neighbor']];
  }

  function showDialogue(name, text, portrait) {
    if (typeof Story20 === 'undefined' || typeof Story20.dialogue !== 'function') return;
    Story20.dialogue([[name || 'Morador', text || 'Olá! Seja bem-vindo.', portrait || 'neighbor']]);
  }

  function showObjectDialogue(object, fallbackName) {
    if (typeof Story20 === 'undefined' || typeof Story20.dialogue !== 'function') return false;
    Story20.dialogue(dialogueItems(object, fallbackName));
    return true;
  }

  function persistStory() {
    try { if (typeof update === 'function') update(); } catch (_) {}
    try { if (typeof save === 'function') save(); } catch (_) {}
    queueStoryRender();
  }

  function beginRivalFromPoint() {
    if (typeof B !== 'undefined' && B || S.story?.stage !== 'rival' || !S.team?.length || typeof start !== 'function') return false;
    const interior = document.getElementById('interior');
    if (interior) interior.hidden = true;
    if (typeof room10 !== 'undefined') room10 = null;
    S.story.room = 'lab';
    S.story.pos = [6, 11];
    if (typeof restore08 === 'function') S.team.forEach(restore08);
    persistStory();
    start(S.story.rivalId || 'p001', 5, 'rival');
    return true;
  }

  function runStoryPointAction(object) {
    const label = String(object.target_name || object.name || object.asset_name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const inferredTv = object.target_type === 'tv' || object.type === 'tv' || /\b(tv|televisao|televisor|monitor)\b/.test(label);
    const inferredMother = object.target_type === 'mother' || object.type === 'mother' || /\b(mae|mother)\b/.test(label);
    const rawType = object.interaction_type;
    const type = (!rawType || rawType === 'auto' || (rawType === 'dialogue' && inferredTv && !(object.dialogue_lines || []).length))
      ? (inferredTv ? 'tv_news' : inferredMother ? 'mother' : 'dialogue') : rawType;
    const objectType = String(object.target_type || object.type || (inferredTv ? 'tv' : inferredMother ? 'mother' : '')).toLowerCase();
    const customLines = dialogueItems(object, object.name || object.target_name || object.asset_name || 'Morador');
    const hasCustomLines = Array.isArray(object.dialogue_lines) && customLines.length > 0;
    if (hasCustomLines) {
      let done = null;
      if (type === 'tv_news' || objectType === 'tv') done = () => { S.story.news = true; persistStory(); };
      else if (type === 'mother' || objectType === 'mother') done = () => {
        if (S.story.news && S.story.stage === 'home') { S.story.mother = true; S.story.stage = 'lab'; }
        else if (S.story.stage === 'depart') S.story.stage = 'journey';
        persistStory();
      };
      else if (objectType === 'professor' || objectType === 'balls') done = () => {
        if (S.story.stage === 'lab') {
          S.story.stage = 'choose';
          const starterSelect = document.getElementById('starter-select');
          const modeSelect = document.getElementById('mode-select');
          const starter = document.getElementById('starter');
          if (starterSelect) starterSelect.hidden = false;
          if (modeSelect) modeSelect.hidden = true;
          if (starter) starter.hidden = false;
          persistStory();
        } else if (S.story.stage === 'rival') beginRivalFromPoint();
      };
      else if (objectType === 'rival' && S.story.stage === 'rival') done = () => beginRivalFromPoint();
      Story20.dialogue(customLines, done);
      return true;
    }
    if (objectType === 'stairs' && storyRoomActive()) {
      Story20.room(S.story.room === 'bedroom' ? 'home' : 'bedroom');
      return true;
    }
    if (objectType === 'professor' || objectType === 'balls') {
      if (S.story.stage === 'lab') {
        Story20.dialogue([
          ['Professor Carvalho', 'Ah, finalmente você chegou! Estávamos esperando por você.'],
          ['Rival', 'Demorou! Quero ver qual Pokémon você vai escolher.'],
          ['Professor Carvalho', 'O mundo dos Pokémon guarda maravilhas e mistérios. Um Pokémon não é apenas um companheiro de batalha: é um ser que sente, aprende e confia em você.'],
          ['Professor Carvalho', 'Escolha aquele que caminhará ao seu lado.']
        ], () => {
          S.story.stage = 'choose';
          const starterSelect = document.getElementById('starter-select');
          const modeSelect = document.getElementById('mode-select');
          const starter = document.getElementById('starter');
          if (starterSelect) starterSelect.hidden = false;
          if (modeSelect) modeSelect.hidden = true;
          if (starter) starter.hidden = false;
          persistStory();
        });
      } else if (S.story.stage === 'rival') {
        beginRivalFromPoint();
      } else {
        showDialogue('Professor Carvalho', 'Investigue qualquer comportamento estranho e cuide do seu companheiro.', 'professor');
      }
      return true;
    }
    if (objectType === 'rival') {
      if (S.story.stage === 'rival') beginRivalFromPoint();
      else showDialogue('Rival', 'Vamos descobrir quem será o melhor treinador do Vale!', 'rival');
      return true;
    }
    if (type === 'tv_news') {
      Story20.dialogue([
        ['Jornal Regional dos Ecos · AO VIVO', 'Autoridades investigam relatos de Pokémon que abandonaram seus treinadores sem motivo aparente.'],
        ['Repórter', 'Testemunhas afirmam que alguns interromperam batalhas e fugiram. Pesquisadores ainda não encontraram uma explicação.'],
        ['Repórter', 'A investigação continua. Voltaremos com novas informações.']
      ], () => { S.story.news = true; persistStory(); });
      return true;
    }
    if (type === 'mother') {
      if (!S.story.news) {
        showDialogue('Mãe', 'Bom dia! Você viu o noticiário? A televisão está ligada ali.');
      } else if (S.story.stage === 'home') {
        Story20.dialogue([
          ['Mãe', 'Que notícias estranhas... Espero que descubram logo o que está acontecendo.'],
          ['Mãe', 'Ah, quase esqueci! O Professor Carvalho pediu para você passar no laboratório hoje.'],
          ['Mãe', 'Chegou o grande dia. Você vai receber seu primeiro Pokémon! O laboratório fica a leste da vila.']
        ], () => { S.story.mother = true; S.story.stage = 'lab'; persistStory(); });
      } else if (S.story.stage === 'depart') {
        Story20.dialogue([
          ['Mãe', 'Cuide bem do seu novo companheiro. Volte sempre que precisar!']
        ], () => { S.story.stage = 'journey'; persistStory(); });
      } else {
        showDialogue('Mãe', 'Boa sorte na jornada!');
      }
      return true;
    }
    if (type === 'custom_dialogue' || type === 'dialogue') {
      showObjectDialogue(object, object.name || object.asset_name || 'Morador');
      return true;
    }
    showObjectDialogue(object, object.name || object.asset_name || 'Morador');
    return true;
  }

  function findStoryPointAction() {
    if (!storyRoomActive()) return null;
    const data = storyRoomData();
    const p = typeof roomPlayer10 !== 'undefined' ? roomPlayer10 : null;
    const position = p ? [Number.isFinite(p.wx) ? p.wx : p.x + .5, Number.isFinite(p.wy) ? p.wy : p.y + .5] : null;
    return nearestActionPoint(data, position, true);
  }

  function findNearbyConfiguredAction() {
    if (!storyRoomActive()) return null;
    const data = storyRoomData();
    const p = typeof roomPlayer10 !== 'undefined' ? roomPlayer10 : null;
    const position = p ? [Number.isFinite(p.wx) ? p.wx : p.x + .5, Number.isFinite(p.wy) ? p.wy : p.y + .5] : null;
    return nearbyConfiguredPoint(data, position, true);
  }

  function storyDiagonalSideBlocked(dx, dy) {
    if (!dx || !dy || !Array.isArray(S.story?.pos)) return false;
    const id = S.story.room;
    const data = storyRoomData();
    const room = typeof RomArt14 !== 'undefined' ? RomArt14.rooms?.[nativeRoomNames[id]] : null;
    const w = Math.max(1, Number(data?.w) || Number(room?.w) || 12);
    const h = Math.max(1, Number(data?.h) || Number(room?.h) || 10);
    const collision = Array.isArray(data?.collision) ? data.collision : room?.collision;
    const manualWalks = Array.isArray(data?.manualWalks) ? data.manualWalks : [];
    const manualBlocks = Array.isArray(data?.manualBlocks) ? data.manualBlocks : [];
    const objects = Array.isArray(data?.objects) ? data.objects : (nativeStoryObjects[id] || []);
    const blocked = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return true;
      const index = y * w + x;
      let isBlocked = Array.isArray(collision) && collision.length === w * h && Number(collision[index]) !== 0;
      if (manualWalks.includes(index)) isBlocked = false;
      if (manualBlocks.includes(index)) isBlocked = true;
      if (isBlocked) return true;
      return objects.some(object => {
        if (!object || Number(object.x) !== x || Number(object.y) !== y) return false;
        if (object.actor != null) return true;
        const asset = object.type === 'asset' || !!object.asset_id || !!object.asset_category || !!object.sprite_ref;
        if (asset) return !['none', 'passable'].includes(object.collision_mode) && ['base', 'solid'].includes(object.collision_mode);
        if (['tile', 'floor', 'background', 'rug', 'carpet', 'decoration'].includes(object.type)) return false;
        return !(object.passable === true || object.blocks_movement === false || object.collision_mode === 'none');
      });
    };
    const position = S.story.pos;
    return blocked(position[0] + dx, position[1]) || blocked(position[0], position[1] + dy);
  }

  function wrapStoryMethods() {
    if (typeof Story20 === 'undefined' || Story20.__worldCreatorBridgeWrapped) return;
    const originalRender = Story20.render;
    if (typeof originalRender === 'function') {
      Story20.render = function (...args) {
        const result = originalRender.apply(this, args);
        drawStoryRoomAssets();
        return result;
      };
    }
    const originalStep = Story20.step;
    if (typeof originalStep === 'function') {
      Story20.step = function (dx, dy, ...args) {
        if (storyDiagonalSideBlocked(dx, dy)) return false;
        return originalStep.call(this, dx, dy, ...args);
      };
    }
    const afterRender = ['room', 'resume', 'step', 'exit', 'choose', 'finishRival', 'leaveTown'];
    for (const name of afterRender) {
      const original = Story20[name];
      if (typeof original !== 'function') continue;
      Story20[name] = function (...args) {
        const result = original.apply(this, args);
        queueStoryRender();
        return result;
      };
    }
    const originalDialogue = Story20.dialogue;
    if (typeof originalDialogue === 'function') {
      Story20.dialogue = function (items, done) {
        const wrappedDone = typeof done === 'function' ? function (...args) {
          const result = done.apply(this, args);
          queueStoryRender();
          return result;
        } : done;
        return originalDialogue.call(this, items, wrappedDone);
      };
    }
    const originalService = Story20.service;
    originalStoryService = typeof originalService === 'function' ? originalService : null;
    if (typeof originalService === 'function') {
      Story20.service = function (...args) {
        const action = findStoryPointAction();
        if (action) return runStoryPointAction(action);
        // An object with an explicit A marker must never fall through to the old
        // adjacency-based generic dialogue. That was the cause of the TV rack
        // saying its own name when the player stood beside, but not on, A.
        const pending = findNearbyConfiguredAction();
        if (pending) {
          const hint = document.getElementById('interior-hint');
          if (hint) hint.textContent = pointHint(pending);
          return true;
        }
        const result = originalService.apply(this, args);
        queueStoryRender();
        return result;
      };
    }
    const originalInit = Story20.init;
    if (typeof originalInit === 'function') {
      Story20.init = function (...args) {
        const result = originalInit.apply(this, args);
        try { if (typeof RomArt14 !== 'undefined' && RomArt14.ready) RomArt14.ready.then(queueStoryRender); } catch (_) {}
        queueStoryRender();
        return result;
      };
    }
    Story20.__worldCreatorBridgeWrapped = true;
  }

  function commonRoomContext() {
    if (typeof room10 === 'undefined' || !room10 || typeof Story20 === 'undefined' || Story20.isRoom(room10.id)) return null;
    const key = `${Number(room10.map ?? S.map) || 0}:${room10.id}`;
    const data = sidecar()[key] || null;
    const position = typeof roomPlayer10 !== 'undefined' ? [Number.isFinite(roomPlayer10.wx) ? roomPlayer10.wx : roomPlayer10.x + .5, Number.isFinite(roomPlayer10.wy) ? roomPlayer10.wy : roomPlayer10.y + .5] : null;
    return data && position ? { data, position } : null;
  }

  function updateCommonRoomActionUI() {
    const context = commonRoomContext();
    if (!context) return;
    const action = nearestActionPoint(context.data, context.position);
    const pending = action ? null : nearbyConfiguredPoint(context.data, context.position);
    const button = document.getElementById('interior-service');
    const hint = document.getElementById('interior-hint');
    if (action) {
      if (button) { button.disabled = false; button.textContent = 'Interagir · E'; }
      if (hint) hint.textContent = `Interagir · ${action.name || action.text || action.target_name || 'usar objeto'}`;
    } else if (pending) {
      if (button) { button.disabled = true; button.textContent = 'Interagir · E'; }
      if (hint) hint.textContent = pointHint(pending);
    }
  }

  function wrapCommonRoomInteractionPoints() {
    if (typeof window === 'undefined' || typeof window.serviceRoom10 !== 'function' || window.__wcCommonPointBridge2926) return;
    const original = window.serviceRoom10;
    window.serviceRoom10 = function (...args) {
      try {
        const context = commonRoomContext();
        if (context) {
          const action = nearestActionPoint(context.data, context.position);
          if (action) { runStoryPointAction(action); return true; }
          const pending = nearbyConfiguredPoint(context.data, context.position);
          if (pending) {
            const hint = document.getElementById('interior-hint');
            if (hint) hint.textContent = pointHint(pending);
            return true;
          }
        }
      } catch (error) { console.warn('[World Creator] Falha ao verificar ponto de interação.', error); }
      return original.apply(this, args);
    };
    const originalRender = window.renderRoom10;
    if (typeof originalRender === 'function') {
      window.renderRoom10 = function (...args) {
        const result = originalRender.apply(this, args);
        updateCommonRoomActionUI();
        return result;
      };
    }
    const button = document.getElementById('interior-service');
    if (button) button.onclick = (...args) => window.serviceRoom10(...args);
    updateCommonRoomActionUI();
    window.__wcCommonPointBridge2926 = true;
  }

  try {
    wrapStoryMethods();
    wrapCommonRoomInteractionPoints();
    console.info('[Pokémon World Creator] Pontos A independentes + movimento livre 2.9.26 carregados.');
  } catch (error) {
    console.error('[Pokémon World Creator] A integração desacoplada não pôde ser inicializada.', error);
  }
})();

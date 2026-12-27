/* POKEMON_WORLD_CREATOR_BRIDGE_2923
 * Runtime adapter kept outside chapter20.js/geography24.js/interiors.js.
 * Map and room edits remain data-only in their dedicated sidecar files.
 */
(() => {
  'use strict';
  const VERSION = '2.9.23';
  if (globalThis.__LACOS_WORLDCREATOR_BRIDGE__ === VERSION) return;
  globalThis.__LACOS_WORLDCREATOR_BRIDGE__ = VERSION;

  const imageCache = new Map();
  const sidecar = () => globalThis.LACOS_INTERIORES_WORLD_CREATOR45 || {};
  const storyRoomKey = () => {
    if (typeof S === 'undefined' || !S.story || !S.story.room) return null;
    return `${Number(S.map) || 0}:${S.story.room}`;
  };
  const storyRoomData = () => {
    const key = storyRoomKey();
    return key ? sidecar()[key] || null : null;
  };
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
    if (action) {
      const button = document.getElementById('interior-service');
      if (button) button.disabled = false;
      const hint = document.getElementById('interior-hint');
      if (hint) hint.textContent = `Interagir · ${action.name || action.text || 'usar objeto'}`;
    }
  }

  function showDialogue(name, text, portrait) {
    if (typeof Story20 === 'undefined' || typeof Story20.dialogue !== 'function') return;
    Story20.dialogue([[name || 'Morador', text || 'Olá! Seja bem-vindo.', portrait || 'neighbor']]);
  }

  function persistStory() {
    try { if (typeof update === 'function') update(); } catch (_) {}
    try { if (typeof save === 'function') save(); } catch (_) {}
    queueStoryRender();
  }

  function runStoryPointAction(object) {
    const type = object.interaction_type || (object.type === 'tv' ? 'tv_news' : object.type === 'mother' ? 'mother' : 'dialogue');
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
    showDialogue(object.name || 'Morador', object.text || 'Você encontrou algo interessante.', object.portrait || 'neighbor');
    return true;
  }

  function findStoryPointAction() {
    if (!storyRoomActive()) return null;
    const data = storyRoomData();
    const position = Array.isArray(S.story?.pos) ? S.story.pos : null;
    if (!data || !position) return null;
    return (data.objects || []).find(object => {
      if (!object || !Array.isArray(object.interaction_point) || object.interactable === false) return false;
      return object.interaction_point[0] === position[0] && object.interaction_point[1] === position[1];
    }) || null;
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
    if (typeof originalService === 'function') {
      Story20.service = function (...args) {
        const action = findStoryPointAction();
        if (action) return runStoryPointAction(action);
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

  function wrapCommonRoomInteractionPoints() {
    if (typeof window === 'undefined' || typeof window.serviceRoom10 !== 'function' || window.__wcCommonPointBridge2922) return;
    const original = window.serviceRoom10;
    window.serviceRoom10 = function (...args) {
      try {
        if (typeof room10 !== 'undefined' && room10 && !Story20.isRoom(room10.id)) {
          const key = `${Number(room10.map ?? S.map) || 0}:${room10.id}`;
          const data = sidecar()[key];
          const position = typeof roomPlayer10 !== 'undefined' ? roomPlayer10 : null;
          if (data && position) {
            const action = (data.objects || []).find(object => object && Array.isArray(object.interaction_point)
              && object.interactable !== false
              && object.interaction_point[0] === position.x
              && object.interaction_point[1] === position.y);
            if (action) { showDialogue(action.name || 'Interação', action.text || 'Você interagiu com este objeto.', action.portrait || 'neighbor'); return; }
          }
        }
      } catch (error) { console.warn('[World Creator] Falha ao verificar ponto de interação.', error); }
      return original.apply(this, args);
    };
    const button = document.getElementById('interior-service');
    if (button) button.onclick = (...args) => window.serviceRoom10(...args);
    window.__wcCommonPointBridge2922 = true;
  }

  try {
    wrapStoryMethods();
    wrapCommonRoomInteractionPoints();
    console.info('[Pokémon World Creator] Integração desacoplada 2.9.23 carregada.');
  } catch (error) {
    console.error('[Pokémon World Creator] A integração desacoplada não pôde ser inicializada.', error);
  }
})();

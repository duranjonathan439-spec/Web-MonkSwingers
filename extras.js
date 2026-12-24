(function () {
  function ready(cb) {
    var scene = document.querySelector('a-scene');
    var rig = document.querySelector('#rig, [gorilla-loco]');

    if (scene && rig && window.THREE) {
      cb(scene, rig);
    } else {
      setTimeout(function () { ready(cb); }, 100);
    }
  }

  function addEl(parent, tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    parent.appendChild(el);
    return el;
  }

  function makeRealisticSkinMaps() {
    var size = 1024;
    var col = document.createElement('canvas');
    var bmp = document.createElement('canvas');
    var rgh = document.createElement('canvas');
    col.width = bmp.width = rgh.width = size;
    col.height = bmp.height = rgh.height = size;
    var cc = col.getContext('2d');
    var bc = bmp.getContext('2d');
    var rc = rgh.getContext('2d');

    var grad = cc.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#141114');
    grad.addColorStop(0.5, '#1d1719');
    grad.addColorStop(1, '#120709');
    cc.fillStyle = grad;
    cc.fillRect(0, 0, size, size);
    bc.fillStyle = '#808080';
    bc.fillRect(0, 0, size, size);
    rc.fillStyle = '#b8b8b8';
    rc.fillRect(0, 0, size, size);

    for (var p = 0; p < 4500; p++) {
      var px = (p * 193) % size;
      var py = (p * 397) % size;
      var pr = 1 + (p % 4);
      cc.fillStyle = p % 2 ? 'rgba(42,32,34,0.22)' : 'rgba(5,4,6,0.28)';
      cc.fillRect(px, py, pr, pr);
      bc.fillStyle = p % 2 ? '#9c9c9c' : '#646464';
      bc.fillRect(px, py, pr, pr);
    }

    for (var v = 0; v < 46; v++) {
      var vx = (v * 89) % size;
      var vy = (v * 131) % size;
      cc.beginPath();
      bc.beginPath();
      cc.moveTo(vx, vy);
      bc.moveTo(vx, vy);
      for (var s = 0; s < 7; s++) {
        vx += ((v + s * 3) % 5 - 2) * 18;
        vy += 26 + ((v * s) % 18);
        cc.lineTo(vx, vy);
        bc.lineTo(vx, vy);
      }
      cc.strokeStyle = v % 3 === 0 ? 'rgba(95,18,24,0.5)' : 'rgba(10,8,12,0.65)';
      cc.lineWidth = 1.5 + (v % 3);
      cc.stroke();
      bc.strokeStyle = '#c8c8c8';
      bc.lineWidth = 2.5;
      bc.stroke();
    }

    for (var b = 0; b < 32; b++) {
      var bx = (b * 73) % size;
      var blen = 160 + ((b * 67) % 540);
      var bw = 6 + (b % 14);
      var bg = cc.createLinearGradient(bx, 0, bx, blen);
      bg.addColorStop(0, 'rgba(110,12,18,0.92)');
      bg.addColorStop(0.65, 'rgba(72,8,12,0.65)');
      bg.addColorStop(1, 'rgba(45,4,6,0)');
      cc.fillStyle = bg;
      cc.fillRect(bx, 0, bw, blen);
      rc.fillStyle = 'rgba(38,38,38,0.8)';
      rc.fillRect(bx, 0, bw, blen);
    }

    function toTex(canvas, isColor) {
      var t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (isColor && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
      return t;
    }

    return {
      map: toTex(col, true),
      bumpMap: toTex(bmp, false),
      roughnessMap: toTex(rgh, false)
    };
  }
  function buildGorillaArm(handEl, side) {
    var old = handEl.querySelector('.gorilla-arm-mesh');
    if (old) old.parentNode.removeChild(old);
    var sign = side === 'left' ? -1 : 1;
    handEl.setAttribute('oculus-touch-controls', 'hand: ' + side + '; model: false');
    var arm = addEl(handEl, 'a-entity', { class: 'gorilla-arm-mesh' });
    addEl(arm, 'a-cylinder', {
      position: '0 -0.02 0.24',
      rotation: '82 0 0',
      radius: 0.068,
      height: 0.46,
      'segments-radial': 20,
      color: '#4e301a',
      roughness: 0.88
    });
    addEl(arm, 'a-sphere', {
      position: '0 -0.01 0.01',
      scale: '0.076 0.048 0.084',
      'segments-width': 20,
      'segments-height': 16,
      color: '#cfa078',
      roughness: 0.78
    });
    addEl(arm, 'a-sphere', {
      position: (sign * 0.068) + ' -0.015 0.02',
      scale: '0.028 0.024 0.048',
      'segments-width': 14,
      'segments-height': 12,
      color: '#be8a60'
    });
    [-0.042, -0.014, 0.014, 0.042].forEach(function (fx) {
      addEl(arm, 'a-cylinder', {
        position: fx + ' -0.028 -0.055',
        rotation: '68 0 0',
        radius: 0.014,
        height: 0.065,
        'segments-radial': 12,
        color: '#4e301a'
      });
    });
  }

  function upgradeMonster(monster) {
    while (monster.firstChild) monster.removeChild(monster.firstChild);
    var maps = makeRealisticSkinMaps();
    var fleshMat = new THREE.MeshStandardMaterial({
      map: maps.map,
      bumpMap: maps.bumpMap,
      bumpScale: 0.045,
      roughnessMap: maps.roughnessMap,
      roughness: 0.55,
      metalness: 0.08
    });
    var boneMat = new THREE.MeshStandardMaterial({
      color: '#cbc2b4',
      bumpMap: maps.bumpMap,
      bumpScale: 0.02,
      roughness: 0.42,
      metalness: 0.05
    });
    var wetBloodMat = new THREE.MeshStandardMaterial({
      color: '#4c0509',
      roughness: 0.14,
      metalness: 0.12
    });

    function useMat(el, mat) {
      function apply() {
        var mesh = el.getObject3D('mesh');
        if (!mesh) return;
        mesh.traverse(function (n) {
          if (n.isMesh) {
            n.material = mat;
            n.castShadow = true;
            n.receiveShadow = true;
          }
        });
      }
      if (el.getObject3D('mesh')) apply();
      el.addEventListener('object3dset', apply);
    }

    var body = addEl(monster, 'a-entity', { id: 'monster-body' });
    useMat(addEl(body, 'a-sphere', { position: '0 1.95 0', scale: '0.72 0.96 0.44', 'segments-width': 40, 'segments-height': 32 }), fleshMat);
    useMat(addEl(body, 'a-sphere', { position: '0 2.52 0.08', scale: '0.88 0.42 0.46', 'segments-width': 36, 'segments-height': 24 }), fleshMat);
    for (var r = 0; r < 5; r++) {
      useMat(addEl(body, 'a-torus', {
        position: '0 ' + (1.58 + r * 0.19) + ' 0.18',
        rotation: '78 0 0',
        radius: 0.56 - r * 0.02,
        'radius-tubular': 0.032,
        arc: 180
      }), fleshMat);
    }
    for (var sp = 0; sp < 7; sp++) {
      useMat(addEl(body, 'a-cone', {
        position: '0 ' + (1.55 + sp * 0.23) + ' -0.34',
        rotation: '-78 0 0',
        'radius-bottom': 0.06,
        'radius-top': 0.008,
        height: 0.24
      }), boneMat);
    }
    useMat(addEl(body, 'a-cylinder', { position: '0 3.08 0.16', radius: 0.16, height: 1.15, rotation: '18 0 0', 'segments-radial': 28 }), fleshMat);
    useMat(addEl(body, 'a-sphere', { position: '0 3.74 0.3', scale: '0.43 0.54 0.4', 'segments-width': 40, 'segments-height': 32 }), fleshMat);
    useMat(addEl(body, 'a-sphere', { position: '0 3.68 0.54', scale: '0.35 0.42 0.15', 'segments-width': 36, 'segments-height': 28 }), boneMat);

    [-0.13, 0.13].forEach(function (ex, idx) {
      useMat(addEl(body, 'a-sphere', { position: ex + ' 3.8 0.65', scale: '0.115 0.095 0.06', 'segments-width': 24, 'segments-height': 20 }), wetBloodMat);
      addEl(body, 'a-sphere', {
        position: ex + ' 3.8 0.695',
        radius: idx === 0 ? 0.064 : 0.072,
        color: idx === 0 ? '#ebe7df' : '#09090b',
        roughness: 0.08,
        metalness: 0.15
      });
      addEl(body, 'a-sphere', {
        position: ex + ' 3.8 0.755',
        radius: 0.018,
        color: '#ff1e1e',
        emissive: '#b91c1c',
        'emissive-intensity': 1.4
      });
    });

    useMat(addEl(body, 'a-sphere', { position: '0 3.42 0.61', scale: '0.2 0.23 0.1', 'segments-width': 28, 'segments-height': 20 }), wetBloodMat);
    for (var t = -3; t <= 3; t++) {
      useMat(addEl(body, 'a-cone', {
        position: (t * 0.048) + ' 3.56 0.67',
        rotation: '175 0 0',
        'radius-bottom': 0.014,
        'radius-top': 0.002,
        height: 0.095
      }), boneMat);
      useMat(addEl(body, 'a-cone', {
        position: (t * 0.044) + ' 3.28 0.66',
        rotation: '6 0 0',
        'radius-bottom': 0.012,
        'radius-top': 0.002,
        height: 0.075
      }), boneMat);
    }

    ['left', 'right'].forEach(function (side) {
      var sign = side === 'left' ? -1 : 1;
      var pivot = addEl(monster, 'a-entity', {
        id: 'monster-arm-' + side,
        position: (sign * 0.92) + ' 2.48 0.1'
      });
      useMat(addEl(pivot, 'a-sphere', { position: '0 0 0', radius: 0.22, 'segments-width': 24, 'segments-height': 18 }), fleshMat);
      useMat(addEl(pivot, 'a-cylinder', { position: '0 -1.05 0.04', rotation: '-6 0 0', radius: 0.14, height: 2.15, 'segments-radial': 28 }), fleshMat);
      [-0.08, -0.028, 0.028, 0.08].forEach(function (cx) {
        useMat(addEl(pivot, 'a-cone', {
          position: cx + ' -2.18 0.18',
          'radius-bottom': 0.014,
          'radius-top': 0.042,
          height: 0.36,
          rotation: '26 0 0',
          'segments-radial': 18
        }), wetBloodMat);
      });
    });
  }
  ready(function (scene, rig) {
    var left = document.querySelector('#ape-arm-left');
    var right = document.querySelector('#ape-arm-right');
    if (left) buildGorillaArm(left, 'left');
    if (right) buildGorillaArm(right, 'right');

    var monster = document.querySelector('#city-monster');
    if (monster) upgradeMonster(monster);

    var ropes = {};
    var fallbackAnchor = { left: null, right: null };
    var fallbackVel = new THREE.Vector3();
    var upVec = new THREE.Vector3(0, 1, 0);

    ['left', 'right'].forEach(function (side) {
      ropes[side] = addEl(scene, 'a-cylinder', {
        id: 'web-rope-' + side,
        radius: 0.042,
        height: 1,
        'segments-radial': 12,
        color: '#f8fafc',
        visible: 'false'
      });
    });

    function aimWeb(side) {
      var cam = document.querySelector('a-camera') || rig.querySelector('a-camera');
      if (!cam) return;
      var origin = new THREE.Vector3();
      var dir = new THREE.Vector3(0, 0, -1);
      cam.object3D.getWorldPosition(origin);
      dir.applyQuaternion(cam.object3D.getWorldQuaternion(new THREE.Quaternion())).normalize();
      fallbackAnchor[side] = origin.addScaledVector(dir, 26);
    }

    window.addEventListener('mousedown', function (e) {
      if (e.button === 0) aimWeb('left');
      if (e.button === 2) aimWeb('right');
    });
    window.addEventListener('mouseup', function (e) {
      if (e.button === 0) fallbackAnchor.left = null;
      if (e.button === 2) fallbackAnchor.right = null;
    });
    window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      if (e.code === 'KeyQ') aimWeb('left');
      if (e.code === 'KeyE') aimWeb('right');
    });
    window.addEventListener('keyup', function (e) {
      if (e.code === 'KeyQ') fallbackAnchor.left = null;
      if (e.code === 'KeyE') fallbackAnchor.right = null;
    });

    var hud = document.querySelector('#hud');
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(125,8,12,0);color:#fff;font:900 44px/1 system-ui,sans-serif;letter-spacing:4px;opacity:0;pointer-events:none;transition:opacity 0.14s;z-index:80;';
    document.body.appendChild(overlay);

    var grabState = null;
    var lastTime = performance.now();
    var pWorld = new THREE.Vector3();
    var mWorld = new THREE.Vector3();
    var hWorld = new THREE.Vector3();

    function tickAll(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      var p = rig.object3D.position;
      var loco = rig.components['gorilla-loco'];
      var ws = rig.components['web-swing'];

      ['left', 'right'].forEach(function (side) {
        if (ws && ws.line && ws.line[side] && ws.line[side].object3D) {
          ws.line[side].object3D.visible = false;
        }
        var anc = (ws && ws.anchor && ws.anchor[side]) ? ws.anchor[side] : fallbackAnchor[side];
        var hand = side === 'left' ? left : right;
        var rope = ropes[side];
        if (!anc || !hand) {
          rope.object3D.visible = false;
          return;
        }
        hand.object3D.getWorldPosition(hWorld);
        var diff = anc.clone().sub(hWorld);
        var len = diff.length();
        if (len < 0.05) return;
        rope.object3D.visible = true;
        rope.object3D.position.copy(hWorld).addScaledVector(diff, 0.5);
        rope.object3D.scale.set(1, len, 1);
        rope.object3D.quaternion.setFromUnitVectors(upVec, diff.normalize());
        if (fallbackAnchor[side] && !grabState) {
          var pull = anc.clone().sub(p).normalize();
          fallbackVel.addScaledVector(pull, 24 * dt);
        }
      });

      if (!grabState && fallbackVel.lengthSq() > 0.0001) {
        p.addScaledVector(fallbackVel, dt);
        fallbackVel.multiplyScalar(0.95);
      }

      if (!grabState) {
        if (p.y < 0) {
          p.y = 0;
          if (loco && loco.vel && loco.vel.y < 0) loco.vel.y = 0;
          if (fallbackVel.y < 0) fallbackVel.y = 0;
        }
        [left, right].forEach(function (hand) {
          if (!hand) return;
          hand.object3D.getWorldPosition(hWorld);
          if (hWorld.y < 0.04) {
            hand.object3D.position.y += (0.04 - hWorld.y);
          }
        });
      }

      if (monster) {
        rig.object3D.getWorldPosition(pWorld);
        monster.object3D.getWorldPosition(mWorld);
        var armL = monster.querySelector('#monster-arm-left');
        var armR = monster.querySelector('#monster-arm-right');
        var body = monster.querySelector('#monster-body');
        var chase = monster.components['monster-chase'];

        if (body && !grabState) {
          body.object3D.position.y = Math.sin(now * 0.004) * 0.045;
        }

        if (!grabState) {
          var inLobby = pWorld.x >= -11 && pWorld.x <= 11 && pWorld.z >= 39.5 && pWorld.z <= 59.5;
          var dist = Math.hypot(pWorld.x - mWorld.x, pWorld.z - mWorld.z);
          if (!inLobby && dist < 2.8) {
            grabState = { t: 0, slashed: false, startPos: p.clone(), yaw: monster.object3D.rotation.y };
            fallbackAnchor.left = null;
            fallbackAnchor.right = null;
            fallbackVel.set(0, 0, 0);
            if (chase && chase.pause) chase.pause();
            if (loco && loco.pause) loco.pause();
            if (loco && loco.vel) loco.vel.set(0, 0, 0);
            if (ws && ws.release) {
              ws.release('left');
              ws.release('right');
            }
            if (hud) hud.textContent = 'CAUGHT!';
          }
        } else {
          grabState.t += dt;
          var t = grabState.t;
          var holdX = mWorld.x + Math.sin(grabState.yaw) * 1.45;
          var holdZ = mWorld.z + Math.cos(grabState.yaw) * 1.45;
          var eased = 1 - Math.pow(1 - Math.min(t / 0.55, 1), 3);
          var shake = t > 0.52 ? (Math.sin(now * 0.09) * 0.08) : 0;

          p.set(
            grabState.startPos.x + (holdX - grabState.startPos.x) * eased + shake,
            grabState.startPos.y + (2.05 - grabState.startPos.y) * eased + shake,
            grabState.startPos.z + (holdZ - grabState.startPos.z) * eased
          );
          rig.object3D.rotation.set(shake * 0.6, grabState.yaw + Math.PI, shake * 0.5);

          if (armL) armL.object3D.rotation.x = -1.42 * eased;
          if (armR) {
            if (t < 0.55) {
              armR.object3D.rotation.x = 1.05 * eased;
            } else if (t < 0.8) {
              var s = (t - 0.55) / 0.25;
              armR.object3D.rotation.x = 1.05 - 2.65 * s;
            } else {
              armR.object3D.rotation.x = -1.6;
              if (!grabState.slashed) {
                grabState.slashed = true;
                overlay.style.background = 'rgba(135,8,12,0.92)';
                overlay.textContent = 'YOU DIED';
                overlay.style.opacity = '1';
              }
            }
          }

          if (t >= 1.65) {
            grabState = null;
            overlay.style.opacity = '0';
            p.set(0, 0, 49.5);
            rig.object3D.rotation.set(0, 0, 0);
            if (armL) armL.object3D.rotation.x = 0;
            if (armR) armR.object3D.rotation.x = 0;
            if (loco && loco.play) loco.play();
            if (chase && chase.play) chase.play();
            if (hud) hud.textContent = 'Web-MonkSwingers ready';
          }
        }
      }

      requestAnimationFrame(tickAll);
    }

    requestAnimationFrame(tickAll);
  });
})();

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

  function makeSkinMaps() {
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

  function makeBuildingMaps(seed) {
    var w = 512;
    var h = 512;
    var col = document.createElement('canvas');
    var emi = document.createElement('canvas');
    var bmp = document.createElement('canvas');
    col.width = emi.width = bmp.width = w;
    col.height = emi.height = bmp.height = h;
    var cc = col.getContext('2d');
    var ec = emi.getContext('2d');
    var bc = bmp.getContext('2d');

    var walls = ['#222730', '#2a282c', '#1e262b', '#2e2b27'];
    cc.fillStyle = walls[seed % walls.length];
    cc.fillRect(0, 0, w, h);
    ec.fillStyle = '#000000';
    ec.fillRect(0, 0, w, h);
    bc.fillStyle = '#a0a0a0';
    bc.fillRect(0, 0, w, h);

    var cols = 8;
    var rows = 12;
    var cw = w / cols;
    var rh = h / rows;

    for (var r = 0; r < rows; r++) {
      cc.fillStyle = 'rgba(0,0,0,0.34)';
      cc.fillRect(0, r * rh, w, 4);
      bc.fillStyle = '#d0d0d0';
      bc.fillRect(0, r * rh, w, 5);
      for (var c = 0; c < cols; c++) {
        var wx = c * cw + 9;
        var wy = r * rh + 8;
        var ww = cw - 18;
        var wh = rh - 14;
        var hash = (r * 31 + c * 17 + seed * 13) % 100;
        bc.fillStyle = '#404040';
        bc.fillRect(wx, wy, ww, wh);
        if (hash < 34) {
          var warm = hash % 3 !== 0;
          var winCol = warm ? '#ffd899' : '#9ad8ff';
          cc.fillStyle = winCol;
          ec.fillStyle = warm ? '#7a5822' : '#265375';
          cc.fillRect(wx, wy, ww, wh);
          ec.fillRect(wx, wy, ww, wh);
        } else {
          cc.fillStyle = '#11161f';
          cc.fillRect(wx, wy, ww, wh);
        }
        cc.fillStyle = 'rgba(255,255,255,0.08)';
        cc.fillRect(wx, wy, ww, 3);
      }
    }

    function wrapTex(canvas, isColor) {
      var tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      return tex;
    }

    return {
      map: wrapTex(col, true),
      emissiveMap: wrapTex(emi, true),
      bumpMap: wrapTex(bmp, false)
    };
  }

  function upgradeBuildingsAndColliders(scene, rig, monster) {
    var boxes = new Array();
    var seen = new Array();
    var variants = [0, 1, 2, 3].map(function (i) {
      var m = makeBuildingMaps(i);
      return new THREE.MeshStandardMaterial({
        map: m.map,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: m.emissiveMap,
        emissiveIntensity: 0.9,
        bumpMap: m.bumpMap,
        bumpScale: 0.04,
        roughness: 0.62,
        metalness: 0.18
      });
    });
    var trimMat = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.75, metalness: 0.25 });

    scene.object3D.updateMatrixWorld(true);
    scene.object3D.traverse(function (obj) {
      if (!obj.isMesh || !obj.visible || obj.userData.isLedge) return;
      if (rig && (obj === rig.object3D || rig.object3D.contains(obj))) return;
      if (monster && (obj === monster.object3D || monster.object3D.contains(obj))) return;
      var box = new THREE.Box3().setFromObject(obj);
      var size = new THREE.Vector3();
      box.getSize(size);
      var isTallBuilding = size.y >= 4.0 && size.x >= 1.5 && size.z >= 1.5 && size.x <= 80 && size.z <= 80;
      if (!isTallBuilding) return;

      var key = Math.round(box.min.x) + ':' + Math.round(box.min.z) + ':' + Math.round(box.max.x) + ':' + Math.round(box.max.z);
      if (seen.indexOf(key) === -1) {
        seen.push(key);
        boxes.push(box.clone());
      }

      if (!obj.userData.upgradedBuilding) {
        obj.userData.upgradedBuilding = true;
        var idx = Math.abs(Math.round(box.min.x * 3 + box.min.z * 7)) % variants.length;
        obj.material = variants[idx];
        obj.castShadow = true;
        obj.receiveShadow = true;

        var center = new THREE.Vector3();
        box.getCenter(center);
        var ledge = new THREE.Mesh(
          new THREE.BoxGeometry(size.x + 0.35, 0.38, size.z + 0.35),
          trimMat
        );
        ledge.userData.isLedge = true;
        ledge.position.set(center.x, box.max.y + 0.18, center.z);
        scene.object3D.add(ledge);
      }
    });

    return boxes;
  }

  function buildGorillaArm(handEl, side) {
    var old = handEl.querySelector('.gorilla-arm-mesh');
    if (old) old.parentNode.removeChild(old);
    var sign = side === 'left' ? -1 : 1;
    handEl.setAttribute('oculus-touch-controls', 'hand: ' + side + '; model: false');
    var arm = addEl(handEl, 'a-entity', { class: 'gorilla-arm-mesh' });
    addEl(arm, 'a-cylinder', { position: '0 -0.02 0.24', rotation: '82 0 0', radius: 0.068, height: 0.46, 'segments-radial': 20, color: '#4e301a', roughness: 0.88 });
    addEl(arm, 'a-sphere', { position: '0 -0.01 0.01', scale: '0.076 0.048 0.084', 'segments-width': 20, 'segments-height': 16, color: '#cfa078', roughness: 0.78 });
    addEl(arm, 'a-sphere', { position: (sign * 0.068) + ' -0.015 0.02', scale: '0.028 0.024 0.048', 'segments-width': 14, 'segments-height': 12, color: '#be8a60' });
    [-0.042, -0.014, 0.014, 0.042].forEach(function (fx) {
      addEl(arm, 'a-cylinder', { position: fx + ' -0.028 -0.055', rotation: '68 0 0', radius: 0.014, height: 0.065, 'segments-radial': 12, color: '#4e301a' });
    });
  }

  function upgradeMonster(monster) {
    while (monster.firstChild) monster.removeChild(monster.firstChild);
    var maps = makeSkinMaps();
    var fleshMat = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 0.045, roughnessMap: maps.roughnessMap, roughness: 0.55, metalness: 0.08 });
    var boneMat = new THREE.MeshStandardMaterial({ color: '#cbc2b4', bumpMap: maps.bumpMap, bumpScale: 0.02, roughness: 0.42, metalness: 0.05 });
    var wetBloodMat = new THREE.MeshStandardMaterial({ color: '#4c0509', roughness: 0.14, metalness: 0.12 });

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
      useMat(addEl(body, 'a-torus', { position: '0 ' + (1.58 + r * 0.19) + ' 0.18', rotation: '78 0 0', radius: 0.56 - r * 0.02, 'radius-tubular': 0.032, arc: 180 }), fleshMat);
    }
    for (var sp = 0; sp < 7; sp++) {
           useMat(addEl(body, 'a-cone', { position: '0 ' + (1.55 + sp * 0.23) + ' -0.34', rotation: '-78 0 0', 'radius-bottom': 0.06, 'radius-top': 0.008, height: 0.24 }), boneMat);
    }
    useMat(addEl(body, 'a-cylinder', { position: '0 3.08 0.16', radius: 0.16, height: 1.15, rotation: '18 0 0', 'segments-radial': 28 }), fleshMat);
    useMat(addEl(body, 'a-sphere', { position: '0 3.74 0.3', scale: '0.43 0.54 0.4', 'segments-width': 40, 'segments-height': 32 }), fleshMat);
    useMat(addEl(body, 'a-sphere', { position: '0 3.68 0.54', scale: '0.35 0.42 0.15', 'segments-width': 36, 'segments-height': 28 }), boneMat);

    [-0.13, 0.13].forEach(function (ex, idx) {
      useMat(addEl(body, 'a-sphere', { position: ex + ' 3.8 0.65', scale: '0.115 0.095 0.06', 'segments-width': 24, 'segments-height': 20 }), wetBloodMat);
      addEl(body, 'a-sphere', { position: ex + ' 3.8 0.695', radius: idx === 0 ? 0.064 : 0.072, color: idx === 0 ? '#ebe7df' : '#09090b', roughness: 0.08, metalness: 0.15 });
      addEl(body, 'a-sphere', { position: ex + ' 3.8 0.755', radius: 0.018, color: '#ff1e1e', emissive: '#b91c1c', 'emissive-intensity': 1.4 });
    });

    useMat(addEl(body, 'a-sphere', { position: '0 3.42 0.61', scale: '0.2 0.23 0.1', 'segments-width': 28, 'segments-height': 20 }), wetBloodMat);
    for (var t = -3; t <= 3; t++) {
      useMat(addEl(body, 'a-cone', { position: (t * 0.048) + ' 3.56 0.67', rotation: '175 0 0', 'radius-bottom': 0.014, 'radius-top': 0.002, height: 0.095 }), boneMat);
      useMat(addEl(body, 'a-cone', { position: (t * 0.044) + ' 3.28 0.66', rotation: '6 0 0', 'radius-bottom': 0.012, 'radius-top': 0.002, height: 0.075 }), boneMat);
    }

    ['left', 'right'].forEach(function (side) {
      var sign = side === 'left' ? -1 : 1;
      var pivot = addEl(monster, 'a-entity', { id: 'monster-arm-' + side, position: (sign * 0.92) + ' 2.48 0.1' });
      useMat(addEl(pivot, 'a-sphere', { position: '0 0 0', radius: 0.22, 'segments-width': 24, 'segments-height': 18 }), fleshMat);
      useMat(addEl(pivot, 'a-cylinder', { position: '0 -1.05 0.04', rotation: '-6 0 0', radius: 0.14, height: 2.15, 'segments-radial': 28 }), fleshMat);
      [-0.08, -0.028, 0.028, 0.08].forEach(function (cx) {
        useMat(addEl(pivot, 'a-cone', { position: cx + ' -2.18 0.18', 'radius-bottom': 0.014, 'radius-top': 0.042, height: 0.36, rotation: '26 0 0', 'segments-radial': 18 }), wetBloodMat);
      });
    });
  }
  ready(function (scene, rig) {
    var left = document.querySelector('#ape-arm-left');
    var right = document.querySelector('#ape-arm-right');
    if (left) buildGorillaArm(left, 'left');
    if (right) buildGorillaArm(right, 'right');

    var monster = document.querySelector('#city-monster');
    var savedChase = '';
    if (monster) {
      savedChase = monster.getAttribute('monster-chase') || '';
      upgradeMonster(monster);
    }

    var buildingBoxes = new Array();
    function refreshBuildings() {
      buildingBoxes = upgradeBuildingsAndColliders(scene, rig, monster);
    }
    setTimeout(refreshBuildings, 350);
    setTimeout(refreshBuildings, 1500);

    var ropes = {};
    var anchor = { left: null, right: null };
    var webVel = new THREE.Vector3();
    var upVec = new THREE.Vector3(0, 1, 0);
    var ropeGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 10);
    var ropeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    ['left', 'right'].forEach(function (side) {
      var mesh = new THREE.Mesh(ropeGeo, ropeMat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      scene.object3D.add(mesh);
      ropes[side] = { object3D: mesh };
    });

    function aimWeb(side) {
      var camObj = scene.camera;
      if (!camObj) {
        var camEl = document.querySelector('a-camera, [camera]');
        camObj = camEl ? camEl.object3D : rig.object3D;
      }
      var origin = new THREE.Vector3();
      var dir = new THREE.Vector3();
      camObj.getWorldPosition(origin);
      camObj.getWorldDirection(dir);
      dir.normalize();
      if (dir.y < 0.25) {
        dir.y = 0.25;
        dir.normalize();
      }
      anchor[side] = origin.clone().addScaledVector(dir, 26);
      ropes[side].object3D.visible = true;
    }

    function releaseWeb(side) {
      anchor[side] = null;
      ropes[side].object3D.visible = false;
    }

    ['left', 'right'].forEach(function (side) {
      var hand = side === 'left' ? left : right;
      if (!hand) return;
      hand.addEventListener('triggerdown', function () { aimWeb(side); });
      hand.addEventListener('triggerup', function () { releaseWeb(side); });
      hand.addEventListener('gripdown', function () { aimWeb(side); });
      hand.addEventListener('gripup', function () { releaseWeb(side); });
    });

    window.addEventListener('keydown', function (e) {
      if (e.code === 'KeyQ') aimWeb('left');
      if (e.code === 'KeyE') aimWeb('right');
    });
    window.addEventListener('keyup', function (e) {
      if (e.code === 'KeyQ') releaseWeb('left');
      if (e.code === 'KeyE') releaseWeb('right');
    });

    function makeWebBtn(label, side, posCss) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText = 'position:fixed;bottom:24px;' + posCss + ';z-index:999;padding:16px 20px;border-radius:999px;border:2px solid #fff;background:rgba(15,23,42,0.88);color:#fff;font:800 15px system-ui,sans-serif;touch-action:none;user-select:none;';
      btn.addEventListener('touchstart', function (e) { e.preventDefault(); e.stopPropagation(); aimWeb(side); }, { passive: false });
      btn.addEventListener('touchend', function (e) { e.preventDefault(); e.stopPropagation(); releaseWeb(side); }, { passive: false });
      btn.addEventListener('touchcancel', function () { releaseWeb(side); });
      btn.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); aimWeb(side); });
      btn.addEventListener('mouseup', function () { releaseWeb(side); });
      document.body.appendChild(btn);
    }
    makeWebBtn('WEB L', 'left', 'left:18px');
    makeWebBtn('WEB R', 'right', 'right:18px');

    var hud = document.querySelector('#hud');
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(135,8,12,0.92);color:#fff;font:900 46px/1 system-ui,sans-serif;letter-spacing:4px;opacity:0;pointer-events:none;transition:opacity 0.12s;z-index:995;';
    overlay.textContent = 'YOU DIED';
    document.body.appendChild(overlay);

    var grabState = null;
    var cooldown = 0;
    var lastTime = performance.now();
    var pWorld = new THREE.Vector3();
    var mWorld = new THREE.Vector3();
    var hWorld = new THREE.Vector3();

    function keepOutOfBuildingsAndGround() {
      var p = rig.object3D.position;
      var loco = rig.components['gorilla-loco'];
      var pad = 0.55;

      if (p.y < 0.02) {
        p.y = 0.02;
        if (loco && loco.vel && loco.vel.y < 0) loco.vel.y = 0;
        if (webVel.y < 0) webVel.y = 0;
      }

      for (var i = 0; i < buildingBoxes.length; i++) {
        var b = buildingBoxes[i];
        if (p.y > b.max.y - 0.25) continue;
        var minX = b.min.x - pad;
        var maxX = b.max.x + pad;
        var minZ = b.min.z - pad;
        var maxZ = b.max.z + pad;
        if (p.x > minX && p.x < maxX && p.z > minZ && p.z < maxZ) {
          var dLeft = p.x - minX;
          var dRight = maxX - p.x;
          var dFront = p.z - minZ;
          var dBack = maxZ - p.z;
          var m = Math.min(dLeft, dRight, dFront, dBack);
          if (m === dLeft) {
            p.x = minX;
            if (webVel.x > 0) webVel.x = 0;
            if (loco && loco.vel && loco.vel.x > 0) loco.vel.x = 0;
          } else if (m === dRight) {
            p.x = maxX;
            if (webVel.x < 0) webVel.x = 0;
            if (loco && loco.vel && loco.vel.x < 0) loco.vel.x = 0;
          } else if (m === dFront) {
            p.z = minZ;
            if (webVel.z > 0) webVel.z = 0;
            if (loco && loco.vel && loco.vel.z > 0) loco.vel.z = 0;
          } else {
            p.z = maxZ;
            if (webVel.z < 0) webVel.z = 0;
            if (loco && loco.vel && loco.vel.z < 0) loco.vel.z = 0;
          }
        }
      }

      [left, right].forEach(function (hand) {
        if (!hand) return;
        hand.object3D.updateMatrixWorld(true);
        hand.object3D.getWorldPosition(hWorld);
        if (hWorld.y < 0.14) {
          hand.object3D.position.y += (0.14 - hWorld.y);
          hand.object3D.updateMatrixWorld(true);
        }
      });
    }

    scene.addEventListener('tock', function () {
      if (!grabState) keepOutOfBuildingsAndGround();
    });

    function tickAll(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (cooldown > 0) cooldown -= dt;
      var p = rig.object3D.position;
      var loco = rig.components['gorilla-loco'];
      var ws = rig.components['web-swing'];

      ['left', 'right'].forEach(function (side) {
        if (ws && ws.line && ws.line[side] && ws.line[side].object3D) {
          ws.line[side].object3D.visible = false;
        }
        var anc = anchor[side];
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
        if (!grabState) {
          webVel.addScaledVector(anc.clone().sub(p).normalize(), 30 * dt);
        }
      });

      if (!grabState && webVel.lengthSq() > 0.0001) {
        p.addScaledVector(webVel, dt);
        webVel.multiplyScalar(0.94);
      }

      if (!grabState) keepOutOfBuildingsAndGround();

      if (monster) {
        var target = monster.querySelector('#monster-body') || monster;
        rig.object3D.getWorldPosition(pWorld);
        target.object3D.getWorldPosition(mWorld);
        var armL = monster.querySelector('#monster-arm-left');
        var armR = monster.querySelector('#monster-arm-right');
        var chase = monster.components['monster-chase'];

        if (!grabState && cooldown <= 0) {
          target.object3D.position.y = Math.sin(now * 0.004) * 0.045;
          var dist = Math.hypot(pWorld.x - mWorld.x, pWorld.z - mWorld.z);
          if (dist < 4.0) {
            grabState = { t: 0, startPos: p.clone(), yaw: monster.object3D.rotation.y };
            releaseWeb('left');
            releaseWeb('right');
            webVel.set(0, 0, 0);
            if (chase) chase.el.removeAttribute('monster-chase');
            if (loco && loco.vel) loco.vel.set(0, 0, 0);
            overlay.style.opacity = '1';
            if (hud) hud.textContent = 'YOU DIED';
          }
        } else if (grabState) {
          grabState.t += Math.max(dt, 0.016);
          var t = grabState.t;
          var holdX = mWorld.x + Math.sin(grabState.yaw) * 1.45;
          var holdZ = mWorld.z + Math.cos(grabState.yaw) * 1.45;
          var eased = 1 - Math.pow(1 - Math.min(t / 0.45, 1), 3);

          p.set(
            grabState.startPos.x + (holdX - grabState.startPos.x) * eased,
            grabState.startPos.y + (2.05 - grabState.startPos.y) * eased,
            grabState.startPos.z + (holdZ - grabState.startPos.z) * eased
          );
          if (armL) armL.object3D.rotation.x = -1.45 * eased;
          if (armR) armR.object3D.rotation.x = t < 0.45 ? 1.15 * eased : -1.65;

          if (t >= 1.2) {
            grabState = null;
            cooldown = 5.0;
            overlay.style.opacity = '0';
            p.set(0, 0.05, 49.5);
            if (loco && loco.vel) loco.vel.set(0, 0, 0);
            rig.object3D.rotation.set(0, 0, 0);
            monster.object3D.position.set(0, 0, -25);
            if (armL) armL.object3D.rotation.x = 0;
            if (armR) armR.object3D.rotation.x = 0;
            monster.setAttribute('monster-chase', savedChase);
                       if (hud) hud.textContent = 'Web-MonkSwingers ready';
          }
        }
      }

      requestAnimationFrame(tickAll);
    }

    requestAnimationFrame(tickAll);
  });
})();
 
 

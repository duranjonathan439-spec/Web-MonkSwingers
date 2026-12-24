(function () {
  function waitForScene(cb) {
    var scene = document.querySelector('a-scene');
    if (scene && document.querySelector('#rig')) {
      cb(scene);
    } else {
      setTimeout(function () { waitForScene(cb); }, 100);
    }
  }

  function makeSmoothMonsterTex() {
    var c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, '#09090d');
    g.addColorStop(0.55, '#111118');
    g.addColorStop(1, '#1c070a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
    for (var i = 0; 28 > i; i++) {
      var x = (i * 97) % 1024;
      var len = 180 + ((i * 53) % 520);
      var w = 10 + (i % 14);
      var sg = ctx.createLinearGradient(x, 0, x, len);
      sg.addColorStop(0, 'rgba(127, 29, 29, 0.85)');
      sg.addColorStop(0.7, 'rgba(90, 14, 20, 0.55)');
      sg.addColorStop(1, 'rgba(60, 8, 12, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(x, 0, w, len);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function addEl(parent, tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    parent.appendChild(el);
    return el;
  }

  function buildGorillaArm(handEl, side) {
    var sign = side === 'left' ? -1 : 1;
    handEl.setAttribute('oculus-touch-controls', 'hand: ' + side + '; model: false');
    var arm = addEl(handEl, 'a-entity', { class: 'gorilla-arm-mesh' });
    addEl(arm, 'a-cylinder', {
      position: '0 -0.02 0.24',
      rotation: '82 0 0',
      radius: 0.068,
      height: 0.46,
      'segments-radial': 20,
      color: '#5c3a21',
      roughness: 0.85
    });
    addEl(arm, 'a-sphere', {
      position: '0 -0.01 0.01',
      scale: '0.075 0.048 0.082',
      'segments-width': 20,
      'segments-height': 16,
      color: '#d6a57c',
      roughness: 0.8
    });
    addEl(arm, 'a-sphere', {
      position: (sign * 0.068) + ' -0.015 0.02',
      scale: '0.028 0.024 0.048',
      'segments-width': 14,
      'segments-height': 12,
      color: '#c99368'
    });
    [-0.042, -0.014, 0.014, 0.042].forEach(function (fx) {
      addEl(arm, 'a-cylinder', {
        position: fx + ' -0.028 -0.055',
        rotation: '68 0 0',
        radius: 0.014,
        height: 0.065,
        'segments-radial': 12,
        color: '#5c3a21'
      });
    });
  }

  function upgradeMonster(monster) {
    while (monster.firstChild) {
      monster.removeChild(monster.firstChild);
    }
    var tex = makeSmoothMonsterTex();
    function smoothSkin(el) {
      function apply() {
        var mesh = el.getObject3D('mesh');
        if (!mesh) return;
        mesh.traverse(function (n) {
          if (n.isMesh) {
            n.material = new THREE.MeshStandardMaterial({
              map: tex,
              roughness: 0.35,
              metalness: 0.1
            });
            n.material.needsUpdate = true;
          }
        });
      }
      if (el.getObject3D('mesh')) apply();
      el.addEventListener('object3dset', apply);
    }

    smoothSkin(addEl(monster, 'a-sphere', {
      position: '0 2.0 0',
      scale: '0.78 0.92 0.42',
      'segments-width': 36,
      'segments-height': 28
    }));
    smoothSkin(addEl(monster, 'a-cylinder', {
      position: '0 3.05 0.12',
      radius: 0.15,
      height: 1.25,
      rotation: '14 0 0',
      'segments-radial': 28
    }));
    smoothSkin(addEl(monster, 'a-sphere', {
      position: '0 3.78 0.24',
      scale: '0.44 0.56 0.38',
      'segments-width': 36,
      'segments-height': 28
    }));
    addEl(monster, 'a-sphere', {
      position: '0 3.74 0.5',
      scale: '0.34 0.42 0.14',
      'segments-width': 32,
      'segments-height': 24,
      color: '#d8d4cf',
      roughness: 0.45
    });
    addEl(monster, 'a-sphere', {
      position: '-0.12 3.84 0.63',
      radius: 0.082,
      'segments-width': 24,
      'segments-height': 20,
      color: '#f8fafc'
    });
    addEl(monster, 'a-sphere', {
      position: '-0.12 3.84 0.7',
      radius: 0.032,
      'segments-width': 20,
      'segments-height': 16,
      color: '#dc2626'
    });
    addEl(monster, 'a-sphere', {
      position: '0.12 3.82 0.63',
      radius: 0.092,
      'segments-width': 24,
      'segments-height': 20,
      color: '#070709'
    });
    addEl(monster, 'a-sphere', {
      position: '0.12 3.82 0.71',
      radius: 0.022,
      'segments-width': 16,
      'segments-height': 14,
      color: '#ef4444'
    });
    addEl(monster, 'a-sphere', {
      position: '0.01 3.52 0.62',
      scale: '0.16 0.18 0.07',
      'segments-width': 24,
      'segments-height': 20,
      color: '#5c0a12'
    });

    ['left', 'right'].forEach(function (side) {
      var sign = side === 'left' ? -1 : 1;
      var pivot = addEl(monster, 'a-entity', {
        id: 'monster-arm-' + side,
        position: (sign * 0.86) + ' 2.25 0.08'
      });
      smoothSkin(addEl(pivot, 'a-cylinder', {
        position: '0 -1.05 0',
        radius: 0.15,
        height: 2.15,
        'segments-radial': 28
      }));
      [-0.075, 0, 0.075].forEach(function (cx) {
        addEl(pivot, 'a-cone', {
          position: cx + ' -2.18 0.08',
          'radius-bottom': 0.012,
          'radius-top': 0.042,
          height: 0.28,
          rotation: '20 0 0',
          'segments-radial': 18,
          color: '#7f1d1d'
        });
      });
    });
  }

  waitForScene(function (scene) {
    var left = document.querySelector('#ape-arm-left');
    var right = document.querySelector('#ape-arm-right');
    if (left) buildGorillaArm(left, 'left');
    if (right) buildGorillaArm(right, 'right');

    var monster = document.querySelector('#city-monster');
    if (monster) upgradeMonster(monster);

    var rig = document.querySelector('#rig');
    if (rig && rig.components['web-swing']) {
      var ws = rig.components['web-swing'];
      ['left', 'right'].forEach(function (side) {
        if (ws.line[side] && ws.line[side].parentNode) {
          ws.line[side].parentNode.removeChild(ws.line[side]);
        }
        var rope = addEl(scene, 'a-cylinder', {
          radius: 0.055,
          height: 1,
          'segments-radial': 12,
          color: '#f8fafc',
          visible: 'false'
        });
        ws.line[side] = rope;
      });
      var upVec = new THREE.Vector3(0, 1, 0);
      var origTick = ws.tick.bind(ws);
      ws.tick = function (t, dtMs) {
        origTick(t, dtMs);
        ['left', 'right'].forEach(function (side) {
          var rope = ws.line[side];
          var anc = ws.anchor[side];
          var hand = document.querySelector('#ape-arm-' + side);
          if (!rope) return;
          if (!anc || !hand) {
            rope.object3D.visible = false;
            return;
          }
          rope.removeAttribute('line');
          var hp = new THREE.Vector3();
          hand.object3D.getWorldPosition(hp);
          var diff = anc.clone().sub(hp);
          var len = diff.length();
          if (0.05 > len) return;
          rope.object3D.visible = true;
          rope.object3D.position.copy(hp).addScaledVector(diff, 0.5);
          rope.object3D.scale.set(1, len, 1);
          rope.object3D.quaternion.setFromUnitVectors(upVec, diff.normalize());
        });
      };
    }

    var hud = document.querySelector('#hud');
    var flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:rgba(153,27,27,0.85);opacity:0;pointer-events:none;transition:opacity 0.14s;z-index:60;';
    document.body.appendChild(flash);

    var grabState = null;
    var lastTime = performance.now();

    function stepGrab(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (monster && rig) {
        var p = rig.object3D.position;
        var mp = monster.object3D.position;
        var armL = monster.querySelector('#monster-arm-left');
        var armR = monster.querySelector('#monster-arm-right');
        var loco = rig.components['gorilla-loco'];
        var chase = monster.components['monster-chase'];

        if (!grabState) {
          var inLobby = p.x >= -11 && 11 >= p.x && p.z >= 39.5 && 59.5 >= p.z;
          if (!inLobby && 1.65 > Math.hypot(p.x - mp.x, p.z - mp.z)) {
            grabState = {
              t: 0,
              flashed: false,
              startPos: p.clone(),
              yaw: monster.object3D.rotation.y
            };
            if (chase) chase.pause();
            if (loco) {
              loco.pause();
              if (loco.vel) loco.vel.set(0, 0, 0);
            }
            if (rig.components['web-swing'] && rig.components['web-swing'].release) {
              rig.components['web-swing'].release('left');
              rig.components['web-swing'].release('right');
            }
            if (hud) hud.textContent = 'GRABBED!';
          }
        } else {
          grabState.t += dt;
          var t = grabState.t;
          var fwdX = Math.sin(grabState.yaw);
          var fwdZ = Math.cos(grabState.yaw);
          var holdX = mp.x + fwdX * 1.45;
          var holdZ = mp.z + fwdZ * 1.45;
          var lift = Math.min(t / 0.55, 1);
          var eased = 1 - Math.pow(1 - lift, 3);

          p.set(
            grabState.startPos.x + (holdX - grabState.startPos.x) * eased,
            grabState.startPos.y + (1.85 - grabState.startPos.y) * eased,
            grabState.startPos.z + (holdZ - grabState.startPos.z) * eased
          );
          rig.object3D.rotation.set(0, grabState.yaw + Math.PI, 0);

          if (armL) armL.object3D.rotation.x = -1.35 * eased;

          if (armR) {
            if (0.55 > t) {
              armR.object3D.rotation.x = 0.9 * eased;
            } else if (0.78 > t) {
              var strike = (t - 0.55) / 0.23;              var strike = (t - 0.55) / 0.23;
              armR.object3D.rotation.x = 0.9 - 2.35 * strike;
            } else {
              armR.object3D.rotation.x = -1.45;
              if (!grabState.flashed) {
                grabState.flashed = true;
                flash.style.opacity = '1';
                setTimeout(function () { flash.style.opacity = '0'; }, 180);
              }
            }
          }

          if (t >= 1.15) {
            grabState = null;
            p.set(0, 0, 49.5);
            rig.object3D.rotation.set(0, 0, 0);
            if (armL) armL.object3D.rotation.x = 0;
            if (armR) armR.object3D.rotation.x = 0;
            if (loco) loco.play();
            if (chase) chase.play();
            if (hud) hud.textContent = 'Web-MonkSwingers ready';
          }
        }
      }

      requestAnimationFrame(stepGrab);
    }

    requestAnimationFrame(stepGrab);
  });
})();


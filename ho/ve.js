// Vẽ trận bằng three.js. Chỉ ĐỌC trạng thái của luat.js, không đổi luật.
//
// Cái hố là lỗ thủng THẬT trên mặt đất: shader của mặt đất bỏ mọi điểm ảnh
// nằm trong miệng hố, bên dưới là ống tối. Nhờ vậy vật rơi xuống thì phần
// đã qua miệng biến vào lòng đất, phần còn ở ngoài vẫn bị mặt đất che — y như thật.
import * as THREE from 'three';
import { NUA } from './luat.js';
import { hinhVat, hinhCayRia } from './do-vat.js';

const TOI_DA_HO = 8;
const TROI = '#bfe6f5';

function veMatDat(rong) {
  const px = 2048, k = px / rong;
  const cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const c = cv.getContext('2d');
  const toaDo = (u) => (u + rong / 2) * k;

  c.fillStyle = '#86b866'; c.fillRect(0, 0, px, px);                 // ngoài rìa
  c.fillStyle = '#a4d47e'; c.fillRect(toaDo(-NUA), toaDo(-NUA), 2 * NUA * k, 2 * NUA * k);
  // vệt cỏ đậm nhạt cho đỡ phẳng
  for (let i = 0; i < 900; i++) {
    c.fillStyle = Math.random() < .5 ? 'rgba(120,180,90,.25)' : 'rgba(190,230,140,.25)';
    c.beginPath(); c.arc(Math.random() * px, Math.random() * px, 6 + Math.random() * 30, 0, 7); c.fill();
  }
  const DUONG = [-56, -28, 0, 28, 56];
  const ve = (x, z, w, d, m) => { c.fillStyle = m; c.fillRect(toaDo(x), toaDo(z), w * k, d * k); };
  for (const g of DUONG) {                                            // vỉa hè rồi mặt đường
    ve(g - 5.1, -NUA, 10.2, 2 * NUA, '#ddd5c4'); ve(-NUA, g - 5.1, 2 * NUA, 10.2, '#ddd5c4');
  }
  for (const g of DUONG) { ve(g - 3.5, -NUA, 7, 2 * NUA, '#5d6470'); ve(-NUA, g - 3.5, 2 * NUA, 7, '#5d6470'); }
  c.fillStyle = '#f5f1e6';
  for (const g of DUONG)
    for (let t = -NUA; t < NUA; t += 4) {
      if (DUONG.some((d) => Math.abs(d - t - 1) < 5)) continue;
      ve(g - .12, t, .24, 2, '#f5f1e6'); ve(t, g - .12, 2, .24, '#f5f1e6');
    }
  for (const a of DUONG) for (const b of DUONG)                       // vạch qua đường ở ngã tư
    for (let i = -3; i <= 3; i++) {
      ve(a + i - .25, b - 5, .5, 1.3, '#eeeae0'); ve(a + i - .25, b + 3.7, .5, 1.3, '#eeeae0');
      ve(a - 5, b + i - .25, 1.3, .5, '#eeeae0'); ve(a + 3.7, b + i - .25, 1.3, .5, '#eeeae0');
    }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function taoCanh(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TROI);
  scene.fog = new THREE.Fog(TROI, 90, 200);
  const cam = new THREE.PerspectiveCamera(45, 1, .5, 500);

  scene.add(new THREE.HemisphereLight('#fffaf0', '#7fa35c', 1.4));
  const nang = new THREE.DirectionalLight('#fff0d0', 2.2);
  nang.castShadow = true;
  nang.shadow.mapSize.set(2048, 2048);
  nang.shadow.bias = -.0004;
  nang.shadow.normalBias = .03;
  scene.add(nang, nang.target);

  // mặt đất có lỗ
  const hoU = Array.from({ length: TOI_DA_HO }, () => new THREE.Vector4());
  const rong = 2 * NUA + 70;
  const vatLieuDat = new THREE.MeshLambertMaterial({ map: veMatDat(rong) });
  vatLieuDat.onBeforeCompile = (sh) => {
    sh.uniforms.uHo = { value: hoU };
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `uniform vec4 uHo[${TOI_DA_HO}];\nvarying vec3 vWP;\n` + sh.fragmentShader
      .replace('void main() {', `void main() {
        float sat = 1.0;
        for (int i = 0; i < ${TOI_DA_HO}; i++) {
          vec4 h = uHo[i];
          if (h.w < .5) continue;
          float d = distance(vWP.xz, h.xy);
          if (d < h.z) discard;
          sat = min(sat, mix(.45, 1.0, smoothstep(h.z, h.z + .25 + h.z * .12, d)));   // mép đất sẫm lại
        }`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb *= sat;');
  };
  const dat = new THREE.Mesh(new THREE.PlaneGeometry(rong, rong).rotateX(-Math.PI / 2), vatLieuDat);
  dat.receiveShadow = true;
  scene.add(dat);

  // lòng hố: ống tối nhìn từ trong ra, đáy đen
  const ong = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true);
  {
    const p = ong.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const t = p.getY(i) + .5;                     // 1 ở miệng, 0 ở đáy
      c[i * 3] = .16 * t; c[i * 3 + 1] = .1 * t; c[i * 3 + 2] = .07 * t;
    }
    ong.setAttribute('color', new THREE.BufferAttribute(c, 3));
  }
  const vlOng = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  const vlDay = new THREE.MeshBasicMaterial({ color: '#000000' });
  const vong = new THREE.RingGeometry(1, 1.07, 64).rotateX(-Math.PI / 2);
  const hinhHo = new Map();
  function hinhCuaHo(h) {
    if (!hinhHo.has(h.id)) {
      const g = new THREE.Group();
      const o = new THREE.Mesh(ong, vlOng);
      const day = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), vlDay);
      const vien = new THREE.Mesh(vong, new THREE.MeshBasicMaterial({ color: h.mau, transparent: true, opacity: .95, depthWrite: false }));
      vien.position.y = .03;
      g.add(o, day, vien);
      g.userData = { o, day, vien, nay: 0 };
      scene.add(g);
      hinhHo.set(h.id, g);
    }
    return hinhHo.get(h.id);
  }

  // đồ vật: dùng chung một vật liệu, màu nằm trên đỉnh
  const vlVat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const luoiVat = new Map();
  for (let i = 0; i < 90; i++) {                    // cây rìa bản đồ, chỉ để trang trí
    const a = (i / 90) * Math.PI * 2, r = NUA + 6 + Math.random() * 12;
    const m = new THREE.Mesh(hinhCayRia(i), vlVat);
    const to = 1.3 + Math.random() * .9;
    m.scale.setScalar(to);
    m.position.set(Math.max(-NUA - 18, Math.min(NUA + 18, Math.cos(a) * r * 1.3)), 0, Math.max(-NUA - 18, Math.min(NUA + 18, Math.sin(a) * r * 1.3)));
    if (Math.abs(m.position.x) < NUA + 3 && Math.abs(m.position.z) < NUA + 3) continue;
    m.castShadow = true;
    scene.add(m);
  }

  const qXoay = new THREE.Quaternion(), qNghieng = new THREE.Quaternion();
  const TRUC_Y = new THREE.Vector3(0, 1, 0), truc = new THREE.Vector3();
  const nhinTu = new THREE.Vector3(), nhinVao = new THREE.Vector3();
  let rung = 0;

  function ve(tran, idNguoi, dt, nay) {
    // hố
    const songDs = tran.ho.filter((h) => h.song);
    hoU.forEach((u, i) => {
      const h = songDs[i];
      if (h) u.set(h.x, h.z, h.rv, 1); else u.set(0, 0, 0, 0);
    });
    for (const h of tran.ho) {
      const g = hinhCuaHo(h);
      g.visible = h.song;
      if (!h.song) continue;
      const sau = Math.max(10, h.rv * 4);
      g.position.set(h.x, 0, h.z);
      g.userData.o.scale.set(h.rv, sau, h.rv); g.userData.o.position.y = -sau / 2;
      g.userData.day.scale.setScalar(h.rv); g.userData.day.position.y = -sau + .01;
      g.userData.nay = Math.max(0, g.userData.nay - dt * 3);
      g.userData.vien.scale.setScalar(h.rv * (1 + g.userData.nay * .08));
    }

    // vật
    for (const v of tran.vat) {
      let m = luoiVat.get(v.id);
      if (v.trangThai === 'het') {
        if (m) { scene.remove(m); luoiVat.delete(v.id); }
        continue;
      }
      if (!m) {
        m = new THREE.Mesh(hinhVat(v.loai, v.kieu), vlVat);
        m.castShadow = true; m.receiveShadow = v.s > 1.5;
        scene.add(m); luoiVat.set(v.id, m);
      }
      m.position.set(v.x, v.y, v.z);
      qXoay.setFromAxisAngle(TRUC_Y, v.rot);
      let goc = v.nghieng, ux = 0, uz = 0;
      if (v.trangThai === 'roi') {
        const h = tran.ho[v.roi.ho];
        ux = h.x - v.x; uz = h.z - v.z;
        const d = Math.hypot(ux, uz) || 1;
        ux /= d; uz /= d;
        if (!v.roi.huong) v.roi.huong = { x: ux || 1, z: uz };
        if (d < .3) { ux = v.roi.huong.x; uz = v.roi.huong.z; }
      } else if (v.lac > 0 && v.huongLac) {
        ux = v.huongLac.x; uz = v.huongLac.z;
        if (v.lac < .2) goc = v.nghieng * (.6 + .4 * Math.sin(nay * .03 + v.id));   // quá to: chỉ rung
      }
      if (goc > .001 && (ux || uz)) {
        truc.set(uz, 0, -ux).normalize();
        qNghieng.setFromAxisAngle(truc, goc);
        m.quaternion.multiplyQuaternions(qNghieng, qXoay);
      } else m.quaternion.copy(qXoay);
    }

    // máy quay bám hố người chơi, lùi xa khi hố to ra
    const toi = tran.ho[idNguoi];
    const r = toi.rv;
    nhinVao.lerp(new THREE.Vector3(toi.x, 0, toi.z), Math.min(1, dt * 6));
    const muon = new THREE.Vector3(toi.x, 13 + r * 4.2, toi.z + 10 + r * 3.4);
    nhinTu.lerp(muon, Math.min(1, dt * 3));
    cam.position.copy(nhinTu);
    if (rung > 0) {
      rung = Math.max(0, rung - dt * 2.5);
      cam.position.x += Math.sin(nay * .09) * rung * .4;
      cam.position.y += Math.cos(nay * .11) * rung * .3;
    }
    cam.lookAt(nhinVao.x, 0, nhinVao.z - 1);

    const pham = 34 + r * 4;
    nang.position.set(nhinVao.x + 30, 60, nhinVao.z + 18);
    nang.target.position.copy(nhinVao);
    const sc = nang.shadow.camera;
    if (sc.right !== pham) { sc.left = -pham; sc.right = pham; sc.top = pham; sc.bottom = -pham; sc.far = 160; sc.updateProjectionMatrix(); }

    renderer.render(scene, cam);
  }

  function coLai() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }

  // vị trí trên màn hình của một điểm, để đặt nhãn tên
  const tam = new THREE.Vector3();
  function lenManHinh(x, y, z) {
    tam.set(x, y, z).project(cam);
    return { x: (tam.x + 1) / 2 * canvas.clientWidth, y: (1 - tam.y) / 2 * canvas.clientHeight, sau: tam.z < 1 };
  }

  function batDauLai(tran, idNguoi) {
    for (const m of luoiVat.values()) scene.remove(m);
    luoiVat.clear();
    const h = tran.ho[idNguoi];
    nhinVao.set(h.x, 0, h.z);
    nhinTu.set(h.x, 13 + h.rv * 4.2, h.z + 10 + h.rv * 3.4);
  }

  return {
    ve, coLai, lenManHinh, batDauLai,
    nay: (id) => { const g = hinhHo.get(id); if (g) g.userData.nay = 1; },
    rung: (m) => { rung = Math.max(rung, m); },
  };
}

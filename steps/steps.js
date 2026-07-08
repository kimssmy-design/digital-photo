// =============================================
// steps/steps.js — 각 단계 렌더링 및 로직
// =============================================

// ── 앱 전체 상태 ──────────────────────────────
const state = {
  currentStep: 1,
  totalSteps: 6,
  student: { grade: '', classNum: '', number: '', name: '' },
  checks: { student: [], parents: [], siblings: [], hasSiblings: false },
  rules: ['', ''],
  signatures: [],   // [{ name, role, dataUrl }]
};

// ── 유틸 ──────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}
function showLoading(show, msg = '저장 중...') {
  const el = document.getElementById('loadingOverlay');
  el.classList.toggle('show', show);
  el.querySelector('p').textContent = msg;
}

// ── 진행 바 / 단계 표시 ───────────────────────
function updateHeader() {
  const titles = ['', '학생 정보', '체크리스트', '가족 진단', '가족 규칙', '가족 서명', '사진 인증', '완료!'];
  document.getElementById('headerTitle').textContent = titles[state.currentStep] || '';
  document.getElementById('stepIndicator').textContent = `${state.currentStep} / ${state.totalSteps}`;
  document.getElementById('progressFill').style.width = `${(state.currentStep / state.totalSteps) * 100}%`;
}

function goToStep(n) {
  document.querySelectorAll('.step-page').forEach(p => p.classList.remove('active'));
  document.getElementById(`step${n}`).classList.add('active');
  state.currentStep = n;
  updateHeader();
  window.scrollTo(0, 0);

  // 뒤로 버튼 표시 여부
  document.getElementById('btnPrev').style.display = n === 1 ? 'none' : 'flex';

  // 단계별 렌더
  if (n === 3) renderAdvice();
  if (n === 5) reinitFirstCanvas(); // step5 진입 시 첫 번째 캔버스 크기 재초기화
  if (n === 6) renderDone();
}

// ── STEP 1: 학생 정보 ─────────────────────────
function initStep1() {
  ['grade', 'classNum', 'number', 'name'].forEach(id => {
    document.getElementById(id).addEventListener('input', e => {
      state.student[id] = e.target.value.trim();
    });
  });
}

function validateStep1() {
  const { grade, classNum, number, name } = state.student;
  if (!grade) { showToast('학년을 선택해주세요'); return false; }
  if (!classNum) { showToast('반을 입력해주세요'); return false; }
  if (!number) { showToast('번호를 입력해주세요'); return false; }
  if (!name) { showToast('이름을 입력해주세요'); return false; }
  return true;
}

// ── STEP 2: 체크리스트 ───────────────────────
function initStep2() {
  // 형제자매 토글
  document.getElementById('siblingsToggle').addEventListener('click', () => {
    state.checks.hasSiblings = !state.checks.hasSiblings;
    const sec = document.getElementById('siblingsSection');
    const btn = document.getElementById('siblingsToggleBtn');
    sec.classList.toggle('open', state.checks.hasSiblings);
    btn.textContent = state.checks.hasSiblings ? '접기 ▲' : '추가하기 ▼';
  });

  // 체크 토글
  document.querySelectorAll('.check-item').forEach(el => {
    el.addEventListener('click', () => {
      const group = el.dataset.group;
      const idx = parseInt(el.dataset.idx);
      const arr = state.checks[group];
      const pos = arr.indexOf(idx);
      if (pos === -1) arr.push(idx);
      else arr.splice(pos, 1);
      el.classList.toggle('checked', pos === -1);
      el.querySelector('.check-box').textContent = pos === -1 ? '✓' : '';
    });
  });
}

// ── STEP 3: 조언 페이지 렌더링 ───────────────
function renderAdvice() {
  const total = state.checks.student.length + state.checks.parents.length +
    (state.checks.hasSiblings ? state.checks.siblings.length : 0);
  const level = getLevel(total);

  // 레벨 배지
  const lb = document.getElementById('levelBadge');
  lb.style.background = level.bg;
  lb.innerHTML = `
    <div class="level-emoji">${level.emoji}</div>
    <div class="level-label" style="color:${level.color}">${level.label}</div>
    <div class="level-msg">${level.msg}</div>
  `;

  // 체크된 항목 → 조언 카드
  const container = document.getElementById('adviceCards');
  container.innerHTML = '';
  const groups = [
    { key: 'student', label: '학생', items: CHECKLIST.student },
    { key: 'parents', label: '부모님', items: CHECKLIST.parents },
    ...(state.checks.hasSiblings ? [{ key: 'siblings', label: '형제자매', items: CHECKLIST.siblings }] : []),
  ];

  let hasChecked = false;
  groups.forEach(g => {
    state.checks[g.key].forEach(idx => {
      const item = g.items[idx];
      if (!item) return;
      hasChecked = true;
      container.innerHTML += `
        <div class="advice-card">
          <div class="a-header">
            <span class="a-who">${g.label}</span>
            <span class="a-item-text">${item.text}</span>
          </div>
          <div class="advice-stat">📊 ${item.stat}</div>
          <div class="advice-warn">⚠️ ${item.warn}</div>
          <div class="advice-tip">💡 ${item.tip}</div>
        </div>`;
    });
  });

  if (!hasChecked) {
    container.innerHTML = `<div class="card" style="text-align:center;padding:24px;">
      <div style="font-size:36px;margin-bottom:8px;">🌟</div>
      <p style="font-weight:700;margin-bottom:4px;">체크된 항목이 없어요!</p>
      <p style="font-size:13px;color:var(--subtext);">우리 가족은 이미 건강한 스마트폰 습관을 가지고 있어요.</p>
    </div>`;
  }

  // 잘하고 있는 점 (체크 안 된 것 중 랜덤 2개)
  const goodContainer = document.getElementById('goodCards');
  goodContainer.innerHTML = '';
  const allGood = [];
  groups.forEach(g => {
    g.items.forEach((item, idx) => {
      if (!state.checks[g.key].includes(idx)) {
        allGood.push({ label: g.label, item });
      }
    });
  });
  // 랜덤 2개
  for (let i = allGood.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allGood[i], allGood[j]] = [allGood[j], allGood[i]];
  }
  allGood.slice(0, 2).forEach(({ label, item }) => {
    goodContainer.innerHTML += `
      <div class="good-card">✅ <strong>[${label}]</strong> ${item.good}</div>`;
  });
}

// ── STEP 4: 가족 규칙 ────────────────────────
function initStep4() {
  ['rule1', 'rule2'].forEach((id, i) => {
    document.getElementById(id).addEventListener('input', e => {
      state.rules[i] = e.target.value.trim();
    });
  });
}

function validateStep4() {
  if (!state.rules[0]) { showToast('규칙 1을 입력해주세요'); return false; }
  if (!state.rules[1]) { showToast('규칙 2를 입력해주세요'); return false; }
  return true;
}

// ── STEP 5: 첫 번째 캔버스 재초기화 (step5 진입 시 display:none 문제 해결) ──
function reinitFirstCanvas() {
  const firstCanvas = document.getElementById('sig_1_canvas');
  if (!firstCanvas) return;
  const wrap = firstCanvas.closest('.sig-canvas-wrap');
  if (!wrap) return;
  const w = wrap.offsetWidth;
  if (w > 0 && firstCanvas.width !== w) {
    firstCanvas.width = w;
    firstCanvas.height = 100;
    const ctx = firstCanvas.getContext('2d');
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
}

// ── STEP 5: 서명 ──────────────────────────────
let sigCount = 0;

function initStep5() {
  addSignature(); // 첫 번째 서명(학생) 자동 추가
  document.getElementById('addSigBtn').addEventListener('click', addSignature);
}

function addSignature() {
  sigCount++;
  const id = `sig_${sigCount}`;
  const wrap = document.createElement('div');
  wrap.className = 'sig-card';
  wrap.id = id;
  wrap.innerHTML = `
    <div class="sig-info-row">
      <input type="text" class="sig-name-input" placeholder="이름 (예: 홍길동)" id="${id}_name">
      <input type="text" class="sig-role-input" placeholder="관계 (예: 모)" id="${id}_role">
      ${sigCount > 1 ? `<button class="remove-sig-btn" onclick="removeSig('${id}')">✕</button>` : ''}
    </div>
    <div class="sig-canvas-wrap">
      <canvas class="sig-canvas" id="${id}_canvas"></canvas>
      <button class="sig-clear-btn" onclick="clearSig('${id}')">지우기</button>
    </div>`;
  document.getElementById('sigContainer').appendChild(wrap);
  initCanvas(`${id}_canvas`);
}

function removeSig(id) {
  document.getElementById(id).remove();
}

function clearSig(id) {
  const canvas = document.getElementById(`${id}_canvas`);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function initCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');

  // step5가 display:none일 때 getBoundingClientRect()는 0을 반환하므로
  // pointerdown 시점에 크기를 체크해서 필요하면 그때 초기화
  function ensureSize() {
    if (canvas.width === 0 || canvas.height === 0) {
      // 부모 wrap의 실제 너비로 설정
      const wrap = canvas.closest('.sig-canvas-wrap');
      const w = wrap ? wrap.offsetWidth : 300;
      canvas.width = w;
      canvas.height = 100;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }

  let drawing = false;

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return {
      x: src.clientX - rect.left,
      y: src.clientY - rect.top
    };
  }

  canvas.addEventListener('pointerdown', e => {
    ensureSize();
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    e.preventDefault();
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  canvas.addEventListener('pointerleave', () => { drawing = false; });
  canvas.addEventListener('pointercancel', () => { drawing = false; });
}

function collectSignatures() {
  const sigs = [];
  document.querySelectorAll('.sig-card').forEach(card => {
    const id = card.id;
    const name = document.getElementById(`${id}_name`)?.value.trim();
    const role = document.getElementById(`${id}_role`)?.value.trim();
    const canvas = document.getElementById(`${id}_canvas`);
    if (name && canvas) {
      sigs.push({ name, role: role || '', dataUrl: canvas.toDataURL('image/png') });
    }
  });
  return sigs;
}

function validateStep5() {
  const cards = document.querySelectorAll('.sig-card');
  if (cards.length === 0) { showToast('서명을 1명 이상 추가해주세요'); return false; }
  for (const card of cards) {
    const id = card.id;
    const name = document.getElementById(`${id}_name`)?.value.trim();
    if (!name) { showToast('이름을 모두 입력해주세요'); return false; }
  }
  return true;
}

// ── 제출 ──────────────────────────────────────
async function submitPledge() {
  showLoading(true, '저장 중...');

  state.signatures = collectSignatures();

  const payload = {
    student: state.student,
    checks: {
      student: state.checks.student,
      parents: state.checks.parents,
      siblings: state.checks.hasSiblings ? state.checks.siblings : [],
      hasSiblings: state.checks.hasSiblings,
    },
    rules: state.rules,
    signatures: state.signatures.map(s => ({ name: s.name, role: s.role, dataUrl: s.dataUrl })),
  };

  const result = await savePledge(payload);
  showLoading(false);

  if (result.success) {
    goToStep(6);
  } else {
    showToast('저장 중 오류가 발생했어요. 다시 시도해주세요.');
  }
}



// ── 다음 버튼 핸들러 ──────────────────────────
function handleNext() {
  const s = state.currentStep;
  if (s === 1 && !validateStep1()) return;
  if (s === 4 && !validateStep4()) return;
  if (s === 5 && !validateStep5()) return;
  if (s === 5) {
    submitPledge();
    return;
  }
  if (s < state.totalSteps - 1) goToStep(s + 1);
}

function handlePrev() {
  if (state.currentStep > 1) goToStep(state.currentStep - 1);
}

// ── 초기화 ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateHeader();
  initStep1();
  initStep2();
  initStep4();
  initStep5();
  document.getElementById('btnNext').addEventListener('click', handleNext);
  document.getElementById('btnPrev').addEventListener('click', handlePrev);
});

/**
 * ============================================================================
 * MAIN APPLICATION CONTROLLER & INTERACTIVE VISUALIZER (CLEAN LIGHT ZEN UI)
 * ============================================================================
 * Thiết kế tối ưu trải nghiệm người dùng (UX/UI):
 * - Màu sắc hài hòa trên nền sáng (Kem ngà / Trắng ngọc / Hổ phách / Ngọc bích)
 * - Phân tách 4 mục chính rõ ràng, chọn từng Trường Phái & từng Cung mượt mà, không gây rối mắt
 */

const App = (() => {
  let currentState = {
    bazi: null,
    tuvi: null,
    synthesis: null,
    selectedDaiVanIndex: 2,
    selectedLuuNienYear: 2026,
    selectedBaziDomainId: null,         // Mặc định hiển thị Bảng Tóm Tắt 8 Trụ Cột + Chi tiết Lĩnh vực 1 để gọn gàng, không ngợp chữ
    selectedBaziSchoolId: 'phu-uc',     // Mặc định hiển thị 1 trường phái để gọn gàng, không ngợp chữ
    selectedTuViSchoolId: 'tv-nam-phai',// Mặc định hiển thị Nam Phái trước
    selectedPalaceFilter: 'selected',   // Mặc định hiển thị Cung đang chọn trên bàn Tử Vi
    calendarMethod: 'bazi',             // 'bazi' (Phương pháp 1: Tứ Trụ Bát Tự) | 'tuvi' (Phương pháp 2: Tử Vi Đẩu Số) | 'both' (Xem cả 2 tách biệt)
    selectedBaziMonthOrder: 9,          // Tháng Tiết Khí Bát Tự đang chọn (1..12 hoặc 'all')
    selectedTuViMonthOrder: 9,          // Tháng Âm Lịch Nguyệt Hạn Tử Vi đang chọn (1..12 hoặc 'all')
    selectedPalaceChiIdx: null,
    svgOverlayMode: 'both',             // 'both' | 'tamhop' | 'phitinh'
    isDailyExpanded: false,             // Mặc định thu gọn 1 dòng thanh lịch để không rối mắt
    dailyCustomDate: null,
    fengShuiYear: 2026,
    ichingQuestion: 'Dự án / Công việc sắp tới của tôi có thuận lợi không?',
    ichingTopic: 'wealth',
    ichingMethod: 'maihoa',
    ichingSeedOffset: 0,
    luckyCardTheme: 'gold',             // 'gold' | 'jade' | 'cinnabar'
    rectifyAnswers: {},
    qimenPurpose: 'wealth',
    qimenTargetDate: null,
    qimenTargetHour: null,
    simPlateInput: '0988686868',
    auspiciousTargetYear: 2026,
    auspiciousTargetMonth: 5,
    auspiciousEvent: 'opening',
    aiChatHistory: [
      { role: 'assistant', text: 'Xin chào! Tôi là Trợ Lý Mệnh Lý Huyền Không. Bạn có thể hỏi tôi bất kỳ điều gì về thời vận năm 2026, cơ hội tài chính, hướng nghiệp, tình duyên hoặc phong thủy dựa trên chính xác lá số của bạn.' }
    ],
    geminiApiKey: '',
    physioFaceShape: 'oval',
    luckJournalRating: 8,
    floorplanDir: 'Nam',
    teamMembers: [
      { name: 'Nguyễn Văn An (Trưởng Nhóm)', gender: 'male', date: '1988-06-15', time: '08:30' },
      { name: 'Trần Thị Bình (Tài Chính)', gender: 'female', date: '1992-10-20', time: '14:15' },
      { name: 'Lê Hoàng Cường (Kinh Doanh)', gender: 'male', date: '1995-03-08', time: '10:00' },
      { name: 'Phạm Minh Đức (Kỹ Thuật)', gender: 'male', date: '1990-12-05', time: '20:30' }
    ]
  };

  const VAULT_STORAGE_KEY = 'hk_menh_ly_vault_v1';
  const ACTIVE_PROFILE_KEY = 'hk_active_profile_id_v1';
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('hk-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 2800);
  }

  function getActiveProfileId() {
    try {
      return localStorage.getItem(ACTIVE_PROFILE_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setActiveProfileId(id) {
    try {
      if (id) {
        localStorage.setItem(ACTIVE_PROFILE_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_PROFILE_KEY);
      }
    } catch (e) {}
  }

  function getVaultList() {
    try {
      return JSON.parse(localStorage.getItem(VAULT_STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveCurrentProfile(notify = true) {
    const nameInp = document.getElementById('inp-name');
    const name = nameInp ? nameInp.value.trim() : '';
    if (!name || name === 'Đương Số') {
      if (notify) showToast('⚠️ Vui lòng nhập họ tên đương số trước khi lưu!');
      return null;
    }

    const gender = document.getElementById('inp-gender')?.value || 'male';
    const calType = document.getElementById('inp-cal-type')?.value || 'solar';
    const date = document.getElementById('inp-date')?.value || '';
    const time = document.getElementById('inp-time')?.value || '09:30';
    const cityId = document.getElementById('inp-city')?.value || 'hanoi';
    const tst = document.getElementById('inp-tst') ? document.getElementById('inp-tst').checked : true;

    if (!date) {
      if (notify) showToast('⚠️ Vui lòng chọn ngày sinh!');
      return null;
    }

    let list = getVaultList();
    const curActiveId = getActiveProfileId();

    // Tìm xem hồ sơ này đã tồn tại theo id đang chọn hoặc trùng tên + ngày sinh
    let existingIdx = list.findIndex(x => (curActiveId && x.id === curActiveId) || (x.name.trim().toLowerCase() === name.toLowerCase() && x.date === date));

    let targetId = '';
    if (existingIdx >= 0) {
      targetId = list[existingIdx].id || ('p_' + Date.now());
      list[existingIdx] = {
        ...list[existingIdx],
        id: targetId,
        name,
        gender,
        calType,
        date,
        time,
        cityId,
        tst,
        updatedAt: Date.now()
      };
      // Đưa lên đầu danh sách
      const [updatedItem] = list.splice(existingIdx, 1);
      list.unshift(updatedItem);
    } else {
      targetId = 'p_' + Date.now();
      list.unshift({
        id: targetId,
        name,
        gender,
        calType,
        date,
        time,
        cityId,
        tst,
        createdAt: Date.now()
      });
    }

    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (e) {}

    setActiveProfileId(targetId);
    refreshVaultDropdown();
    renderSavedProfilesBar();
    renderFamilyHarmonyMatrixUI();

    if (notify) {
      showToast(`💾 Đã lưu thành công lá số "${name}" vào danh sách!`);
    }
    return targetId;
  }

  function deleteSavedProfile(id, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    let list = getVaultList();
    const item = list.find(x => x.id === id);
    const itemName = item ? item.name : 'hồ sơ';

    if (!confirm(`Bạn có chắc muốn xóa lá số "${itemName}" khỏi danh sách đã lưu?`)) {
      return;
    }

    list = list.filter(x => x.id !== id);
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}

    if (getActiveProfileId() === id) {
      setActiveProfileId(list[0]?.id || '');
    }

    refreshVaultDropdown();
    renderSavedProfilesBar();
    renderFamilyHarmonyMatrixUI();
    showToast(`🗑️ Đã xóa lá số "${itemName}" khỏi danh sách.`);
  }

  function loadSavedProfileById(id) {
    const list = getVaultList();
    const item = list.find(x => x.id === id);
    if (!item) return;
    loadSavedProfile(item);
  }

  function loadSavedProfile(item) {
    if (!item) return;
    setActiveProfileId(item.id);
    if (document.getElementById('inp-name')) document.getElementById('inp-name').value = item.name || '';
    if (document.getElementById('inp-gender') && item.gender) document.getElementById('inp-gender').value = item.gender;
    if (document.getElementById('inp-cal-type') && item.calType) document.getElementById('inp-cal-type').value = item.calType;
    if (document.getElementById('inp-date') && item.date) document.getElementById('inp-date').value = item.date;
    if (document.getElementById('inp-time') && item.time) document.getElementById('inp-time').value = item.time;
    if (document.getElementById('inp-city') && item.cityId) document.getElementById('inp-city').value = item.cityId;
    if (document.getElementById('inp-tst') && item.tst !== undefined) {
      document.getElementById('inp-tst').checked = !!item.tst;
    }

    const sel = document.getElementById('vault-select');
    if (sel) sel.value = item.id;

    renderSavedProfilesBar();
    runAnalysis();
    showToast(`✨ Đã mở lá số: ${item.name}`);
  }

  function renderSavedProfilesBar() {
    const container = document.getElementById('saved-profile-chips');
    const badge = document.getElementById('saved-count-badge');
    if (!container) return;

    const list = getVaultList();
    const activeId = getActiveProfileId();

    if (badge) {
      badge.textContent = `${list.length} lá số`;
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="saved-empty-tip">
          <span>💡</span>
          <span>Chưa có lá số nào được lưu. Hãy nhập thông tin của bạn ở trên và bấm <strong>"✨ Lập Lá Số & Luận Giải"</strong> (hệ thống sẽ tự động lưu lại), hoặc bấm <strong>"💾 Lưu Lá Số Đang Nhập"</strong> để xem lại bất cứ lúc nào mà không cần nhập lại!</span>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(item => {
      const isActive = item.id === activeId;
      const genderIcon = item.gender === 'female' ? '👩' : '👨';
      const formattedDate = item.date ? item.date.split('-').reverse().join('/') : '';
      return `
        <div class="profile-card-chip ${isActive ? 'active' : ''}" data-id="${item.id}" title="Bấm để tải ngay lá số của ${item.name} (${formattedDate})">
          <span>${genderIcon}</span>
          <span class="chip-name">${item.name}</span>
          <span class="chip-meta">${formattedDate} • ${item.time || ''}</span>
          <button type="button" class="chip-del-btn" data-del-id="${item.id}" title="Xóa lá số này khỏi danh sách">✕</button>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.profile-card-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        if (e.target.closest('.chip-del-btn')) {
          const delId = e.target.closest('.chip-del-btn').dataset.delId;
          deleteSavedProfile(delId, e);
          return;
        }
        const id = chip.dataset.id;
        loadSavedProfileById(id);
      });
    });
  }

  function refreshVaultDropdown() {
    const sel = document.getElementById('vault-select');
    const synPick = document.getElementById('syn-vault-pick');
    const list = getVaultList();
    const activeId = getActiveProfileId();

    const countBadge = document.getElementById('vault-count-badge');
    if (countBadge) countBadge.textContent = list.length;

    if (sel) {
      if (list.length === 0) {
        sel.innerHTML = `<option value="">🗂️ Tủ Hồ Sơ (Chưa có)</option>`;
      } else {
        sel.innerHTML = `<option value="">🗂️ Chọn hồ sơ đã lưu (${list.length})...</option>` +
          list.map(item => `<option value="${item.id}" ${item.id === activeId ? 'selected' : ''}>👤 ${item.name} (${item.date} ${item.time})</option>`).join('');
      }
    }

    if (synPick) {
      synPick.innerHTML = `<option value="">-- Nhập tay hoặc chọn từ Tủ Hồ Sơ (${list.length}) --</option>` +
        list.map(item => `<option value="${item.id}">👤 ${item.name} (${item.date} ${item.time})</option>`).join('');
    }

    const libModal = document.getElementById('modal-chart-library');
    if (libModal && libModal.style.display !== 'none') {
      renderChartLibraryModal();
    }
  }

  // =========================================================================
  // 1. CHẾ ĐỘ BAN ĐÊM (DARK MODE) & CỠ CHỮ (FONT SCALING)
  // =========================================================================
  function initTheme() {
    const isDark = localStorage.getItem('hk_dark_mode') === 'true';
    if (isDark) {
      document.body.classList.add('dark-mode');
    }
    updateThemeButtonText();
  }

  function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('hk_dark_mode', isDark ? 'true' : 'false');
    updateThemeButtonText();
    showToast(isDark ? '🌙 Đã kích hoạt Chế Độ Tối (Dark Mode)!' : '☀️ Đã chuyển sang Giao Diện Sáng!');
  }

  function updateThemeButtonText() {
    const btn = document.getElementById('btn-theme-toggle');
    if (!btn) return;
    const isDark = document.body.classList.contains('dark-mode');
    btn.innerHTML = isDark ? '☀️ Chế Độ Sáng' : '🌓 Chế Độ Tối';
  }

  const FONT_SCALES = ['sm', 'md', 'lg', 'xl'];
  let currentFontScaleIdx = 1;

  function initFontScale() {
    const saved = localStorage.getItem('hk_font_scale') || 'md';
    const idx = FONT_SCALES.indexOf(saved);
    if (idx >= 0) currentFontScaleIdx = idx;
    applyFontScale();
  }

  function changeFontSize(delta) {
    currentFontScaleIdx = Math.max(0, Math.min(FONT_SCALES.length - 1, currentFontScaleIdx + delta));
    applyFontScale();
    const scale = FONT_SCALES[currentFontScaleIdx];
    localStorage.setItem('hk_font_scale', scale);
    const label = scale === 'sm' ? 'Nhỏ (14px)' : (scale === 'md' ? 'Chuẩn (16px)' : (scale === 'lg' ? 'Lớn (18px)' : 'Rất Lớn (20px)'));
    showToast(`🔤 Cỡ chữ hiện tại: ${label}`);
  }

  function applyFontScale() {
    FONT_SCALES.forEach(s => document.documentElement.classList.remove(`font-scale-${s}`));
    document.documentElement.classList.add(`font-scale-${FONT_SCALES[currentFontScaleIdx]}`);
  }

  // =========================================================================
  // 2. SỔ TAY QUẢN LÝ LÁ SỐ (CHART LIBRARY - LOCALSTORAGE)
  // =========================================================================
  let currentLibTag = 'all';

  function openChartLibrary() {
    const modal = document.getElementById('modal-chart-library');
    if (!modal) return;
    modal.style.display = 'flex';
    const curName = document.getElementById('inp-name')?.value.trim();
    const libNameInp = document.getElementById('lib-inp-name');
    if (libNameInp && curName && curName !== 'Đương Số') {
      libNameInp.value = curName;
    }
    renderChartLibraryModal();
  }

  function closeChartLibrary() {
    const modal = document.getElementById('modal-chart-library');
    if (modal) modal.style.display = 'none';
  }

  function renderChartLibraryModal() {
    const listEl = document.getElementById('lib-profiles-list');
    const badgeEl = document.getElementById('vault-count-badge');
    const countAllEl = document.getElementById('lib-count-all');
    if (!listEl) return;

    const list = getVaultList();
    if (badgeEl) badgeEl.textContent = list.length;
    if (countAllEl) countAllEl.textContent = list.length;

    const activeId = getActiveProfileId();
    const filtered = currentLibTag === 'all' ? list : list.filter(x => (x.tag || 'Gia đình') === currentLibTag);

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:24px 16px;color:var(--text-muted);font-size:0.88rem;background:var(--bg-subtle);border-radius:8px">
          🗂️ ${currentLibTag === 'all' ? 'Chưa có lá số nào trong sổ tay. Hãy nhập tên ở trên và bấm "Lưu Ngay" để lưu trữ!' : `Chưa có lá số nào thuộc nhóm "${currentLibTag}".`}
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(item => {
      const isCur = item.id === activeId;
      const tag = item.tag || 'Gia đình';
      const tagColor = tag === 'Gia đình' ? '#15803d' : (tag === 'Khách hàng' ? '#b45309' : (tag === 'Đối tác' ? '#0f766e' : '#64748b'));
      const avatarIcon = item.gender === 'female' ? '👩' : '👨';

      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border:1px solid ${isCur ? 'var(--brand-primary)' : 'var(--border-light)'};background:${isCur ? 'rgba(180,83,9,0.06)' : 'var(--bg-surface)'};border-radius:8px;gap:8px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:1.4rem">${avatarIcon}</span>
            <div>
              <div style="display:flex;align-items:center;gap:6px">
                <strong style="font-size:0.92rem;color:var(--text-heading)">${item.name}</strong>
                <span class="chip" style="font-size:0.7rem;padding:1px 6px;color:${tagColor};border-color:${tagColor};background:transparent">${tag}</span>
                ${isCur ? '<span style="font-size:0.7rem;background:#15803d;color:#fff;padding:1px 5px;border-radius:4px;font-weight:700">Đang xem</span>' : ''}
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">
                📅 Sinh: ${item.date} (${item.time}) • ${item.gender === 'female' ? 'Nữ Mệnh' : 'Nam Mệnh'}
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <button type="button" class="btn ${isCur ? 'btn-primary' : ''}" style="font-size:0.78rem;padding:5px 10px" onclick="App.loadProfileAndCloseLibrary('${item.id}')">
              ${isCur ? '✨ Đang xem' : '👁️ Mở Lá Số'}
            </button>
            <button type="button" class="chip" style="color:#dc2626;border-color:#fca5a5" onclick="App.deleteFromLibrary('${item.id}', event)">
              🗑️ Xóa
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function saveCurrentProfileWithTag(customName = '', customTag = '') {
    const nameInp = document.getElementById('inp-name');
    const finalName = customName.trim() || (nameInp ? nameInp.value.trim() : '');
    if (!finalName || finalName === 'Đương Số') {
      showToast('⚠️ Vui lòng nhập họ tên đương số trước khi lưu!');
      return;
    }
    if (nameInp) nameInp.value = finalName;

    const targetId = saveCurrentProfile(false);
    if (!targetId) return;

    if (customTag) {
      let list = getVaultList();
      const idx = list.findIndex(x => x.id === targetId);
      if (idx >= 0) {
        list[idx].tag = customTag;
        try {
          localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {}
      }
    }

    refreshVaultDropdown();
    renderChartLibraryModal();
    showToast(`💾 Đã lưu lá số "${finalName}" vào Sổ Tay!`);
  }

  function loadProfileAndCloseLibrary(id) {
    loadSavedProfileById(id);
    closeChartLibrary();
  }

  function deleteFromLibrary(id, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    deleteSavedProfile(id);
    renderChartLibraryModal();
  }

  // =========================================================================
  // 3. TÌM KIẾM NHANH MODAL & PHÍM TẮT CTRL + K
  // =========================================================================
  function openSearchModal() {
    const modal = document.getElementById('modal-global-search');
    if (!modal) return;
    modal.style.display = 'flex';
    const inp = document.getElementById('inp-modal-search');
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    renderModalSearchResults('');
  }

  function closeSearchModal() {
    const modal = document.getElementById('modal-global-search');
    if (modal) modal.style.display = 'none';
  }

  function renderModalSearchResults(query) {
    const box = document.getElementById('modal-search-results');
    if (!box) return;

    const q = query.trim().toLowerCase();
    const matches = q
      ? SEARCH_INDEX_ITEMS.filter(it => it.title.toLowerCase().includes(q) || it.keywords.toLowerCase().includes(q))
      : SEARCH_INDEX_ITEMS.slice(0, 10);

    if (matches.length === 0) {
      box.innerHTML = `
        <div style="padding:16px;text-align:center;font-size:0.86rem;color:var(--text-muted)">
          Không tìm thấy nội dung phù hợp với "<strong>${query}</strong>". Thử tìm: <em>Két sắt, Mua đất, Khởi nghiệp, Sát tinh, Nô bộc, Dụng thần...</em>
        </div>
      `;
      return;
    }

    box.innerHTML = matches.map(m => `
      <div class="search-modal-item" style="padding:10px 12px;border:1px solid var(--border-light);background:var(--bg-surface);border-radius:8px;cursor:pointer;transition:all 0.15s ease" onclick="App.selectSearchResult('${m.title.replace(/'/g, "\\'")}')">
        <strong style="font-size:0.88rem;color:var(--brand-primary);display:block;margin-bottom:2px">${m.title}</strong>
        <div style="font-size:0.75rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.keywords}</div>
      </div>
    `).join('');
  }

  function selectSearchResult(title) {
    const item = SEARCH_INDEX_ITEMS.find(it => it.title === title);
    if (item && item.action) {
      closeSearchModal();
      item.action();
    }
  }

  function jumpToTuViModule(modId) {
    currentState.selectedTuViAdv8Id = modId;
    if (currentState.tuvi && currentState.bazi) {
      renderTuViAdvanced8ModulesUI();
    }
    activateTabAndScroll('tab-tuvi', 'tuvi-step-3');
  }

  // =========================================================================
  // 4. CHẾ ĐỘ IN ẤN & XUẤT FILE BÁO CÁO A4 (PRINT HEADER)
  // =========================================================================
  function preparePrintBanner() {
    const { bazi, tuvi } = currentState;
    const nameInp = document.getElementById('inp-name');
    const name = nameInp ? nameInp.value.trim() : 'Đương Số';
    const gender = document.getElementById('inp-gender')?.value === 'female' ? 'Nữ Mệnh (Khôn Tạo)' : 'Nam Mệnh (Càn Tạo)';
    const dateVal = document.getElementById('inp-date')?.value || '';
    const timeVal = document.getElementById('inp-time')?.value || '';

    const dateStamp = document.getElementById('print-current-date');
    if (dateStamp) dateStamp.textContent = new Date().toLocaleDateString('vi-VN');

    const infoEl = document.getElementById('print-profile-info');
    if (!infoEl) return;

    let baziText = 'Chưa tính';
    let dungText = 'Chưa tính';
    let tuviText = 'Chưa tính';

    if (bazi) {
      baziText = `Năm ${bazi.pillars.year.can} ${bazi.pillars.year.chi} • Tháng ${bazi.pillars.month.can} ${bazi.pillars.month.chi} • Ngày ${bazi.pillars.day.can} ${bazi.pillars.day.chi} • Giờ ${bazi.pillars.hour.can} ${bazi.pillars.hour.chi}`;
      const dung1 = bazi.schools?.phuUc?.dungSingle || bazi.schools?.phuUc?.dungThan?.[0] || 'Kim';
      const hy1 = bazi.schools?.phuUc?.hySingle || bazi.schools?.phuUc?.hyThan?.[0] || 'Thổ';
      dungText = `Dụng Thần: ${dung1} • Hỷ Thần: ${hy1}`;
    }

    if (tuvi) {
      tuviText = `Mệnh: ${tuvi.palaces[tuvi.menhChiIdx]?.name || 'Mệnh'} (${tuvi.palaces[tuvi.menhChiIdx]?.chi}) • Thân: ${tuvi.palaces[tuvi.thanChiIdx]?.name || 'Thân'} • Cục: ${tuvi.cucInfo?.cucName || ''} • Nạp âm: ${tuvi.napAmYear?.name || ''}`;
    }

    infoEl.innerHTML = `
      <div><strong>Họ và Tên:</strong> ${name}</div>
      <div><strong>Giới Tính:</strong> ${gender}</div>
      <div><strong>Ngày Sinh Dương Lịch:</strong> ${dateVal} (${timeVal})</div>
      <div style="grid-column:span 3"><strong>Bát Tự Tứ Trụ:</strong> ${baziText}</div>
      <div style="grid-column:span 3"><strong>Cơ Cấu Dụng Thần:</strong> ${dungText}</div>
      <div style="grid-column:span 3"><strong>Tử Vi Đẩu Số:</strong> ${tuviText}</div>
    `;
  }

  function init() {
    initTheme();
    initFontScale();

    try {
      const savedTeam = localStorage.getItem('hk_team_synergy_v1');
      if (savedTeam) {
        const parsed = JSON.parse(savedTeam);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          currentState.teamMembers = parsed;
        }
      }
    } catch (e) {}

    populateCityOptions();
    refreshVaultDropdown();
    renderSavedProfilesBar();
    bindEvents();

    // 1. Kiểm tra nếu URL có chứa thông số chia sẻ lá số (?name=...&date=...)
    if (loadFromUrlParamsIfPresent()) {
      return;
    }

    // 2. Tự động tải lá số đã lưu của người dùng nếu có trong Tủ Hồ Sơ
    const list = getVaultList();
    if (list.length > 0) {
      const lastActiveId = getActiveProfileId();
      const target = list.find(x => x.id === lastActiveId) || list[0];
      loadSavedProfile(target);
      return;
    }

    // 3. Nếu chưa có lá số nào đã lưu, tính toán theo dữ liệu ban đầu
    runAnalysis();
  }

  function loadFromUrlParamsIfPresent() {
    try {
      const params = new URLSearchParams(window.location.search);
      const pDate = params.get('date');
      const pName = params.get('name');
      if (!pDate && !pName) return false;

      if (pName) document.getElementById('inp-name').value = pName;
      if (params.get('gender')) document.getElementById('inp-gender').value = params.get('gender');
      if (params.get('cal')) document.getElementById('inp-cal-type').value = params.get('cal');
      if (pDate) document.getElementById('inp-date').value = pDate;
      if (params.get('time')) document.getElementById('inp-time').value = params.get('time');
      if (params.get('city')) document.getElementById('inp-city').value = params.get('city');
      if (params.get('tst') !== null) {
        document.getElementById('inp-tst').checked = params.get('tst') !== '0';
      }
      runAnalysis();
      showToast('✨ Đã mở lá số từ đường link chia sẻ!');
      return true;
    } catch (e) {
      return false;
    }
  }

  function shiftBirthHour(deltaHours) {
    const timeInp = document.getElementById('inp-time');
    if (!timeInp) return;
    const [h, m] = (timeInp.value || '09:30').split(':').map(Number);
    const newH = (h + deltaHours + 24) % 24;
    timeInp.value = `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    runAnalysis();
  }

  function populateCityOptions() {
    const sel = document.getElementById('inp-city');
    if (!sel) return;
    sel.innerHTML = LunarEngine.CITIES.map(c =>
      `<option value="${c.id}" data-lon="${c.lon}">${c.name}</option>`
    ).join('');
  }

  function bindEvents() {
    document.getElementById('btn-analyze').addEventListener('click', runAnalysis);

    // Chuyển nhanh Giờ Trước (-2h) / Giờ Sau (+2h)
    document.getElementById('btn-prev-hour')?.addEventListener('click', () => shiftBirthHour(-2));
    document.getElementById('btn-next-hour')?.addEventListener('click', () => shiftBirthHour(2));

    // Lưu vào Tủ Hồ Sơ
    document.getElementById('btn-save-vault')?.addEventListener('click', () => saveCurrentProfile(true));
    document.getElementById('btn-save-current-profile')?.addEventListener('click', () => saveCurrentProfile(true));

    // Nhập Người Mới (làm trắng biểu mẫu)
    document.getElementById('btn-new-profile')?.addEventListener('click', () => {
      setActiveProfileId('');
      document.getElementById('inp-name').value = '';
      document.getElementById('inp-gender').value = 'male';
      document.getElementById('inp-cal-type').value = 'solar';
      document.getElementById('inp-date').value = '1995-01-01';
      document.getElementById('inp-time').value = '12:00';
      const panel = document.getElementById('control-panel');
      const toggleBtn = document.getElementById('btn-toggle-form');
      if (panel && panel.classList.contains('collapsed')) {
        panel.classList.remove('collapsed');
        if (toggleBtn) toggleBtn.textContent = '🔼 Thu gọn khung nhập';
      }
      document.getElementById('inp-name').focus();
      refreshVaultDropdown();
      renderSavedProfilesBar();
      showToast('✨ Đã làm trắng biểu mẫu! Nhập thông tin người mới và bấm "✨ Lập Lá Số & Luận Giải"');
    });

    // Chia sẻ Link Lá Số 1-Click
    document.getElementById('btn-share-link')?.addEventListener('click', () => {
      const params = new URLSearchParams({
        name: document.getElementById('inp-name').value.trim() || 'Đương Số',
        gender: document.getElementById('inp-gender').value,
        cal: document.getElementById('inp-cal-type').value,
        date: document.getElementById('inp-date').value,
        time: document.getElementById('inp-time').value,
        city: document.getElementById('inp-city').value,
        tst: document.getElementById('inp-tst').checked ? '1' : '0'
      });
      const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast('🔗 Đã sao chép đường link chia sẻ lá số vào bộ nhớ tạm!');
        }).catch(() => {
          prompt('Sao chép đường link chia sẻ lá số bên dưới:', shareUrl);
        });
      } else {
        prompt('Sao chép đường link chia sẻ lá số bên dưới:', shareUrl);
      }
    });

    // Sao lưu Tủ Hồ Sơ ra file .json
    document.getElementById('btn-export-vault')?.addEventListener('click', () => {
      let list = getVaultList();
      if (list.length === 0) {
        list = [{
          id: 'p_' + Date.now(),
          name: document.getElementById('inp-name').value.trim() || 'Đương Số',
          gender: document.getElementById('inp-gender').value,
          date: document.getElementById('inp-date').value,
          time: document.getElementById('inp-time').value,
          cityId: document.getElementById('inp-city').value
        }];
      }
      const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tu-ho-so-menh-ly-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('📥 Đã tải xuống file sao lưu Tủ Hồ Sơ (.json)!');
    });

    // Khôi phục Tủ Hồ Sơ từ file .json
    document.getElementById('btn-import-vault')?.addEventListener('click', () => {
      document.getElementById('inp-import-vault')?.click();
    });
    document.getElementById('inp-import-vault')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (Array.isArray(imported)) {
            const existing = getVaultList();
            const merged = [...imported, ...existing].slice(0, 40);
            localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(merged));
            refreshVaultDropdown();
            renderFamilyHarmonyMatrixUI();
            showToast(`📤 Đã khôi phục thành công ${imported.length} hồ sơ vào Tủ Gia Đình!`);
          }
        } catch (err) {
          showToast('⚠️ File không đúng định dạng JSON Tủ Hồ Sơ!');
        }
      };
      reader.readAsText(file);
    });

    // Chọn từ Tủ Hồ Sơ
    document.getElementById('vault-select')?.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id) return;
      loadSavedProfileById(id);
    });

    // Xóa khỏi Tủ Hồ Sơ
    document.getElementById('btn-delete-vault')?.addEventListener('click', () => {
      const sel = document.getElementById('vault-select');
      const id = sel?.value || getActiveProfileId();
      if (!id) {
        showToast('⚠️ Vui lòng chọn hồ sơ cần xóa!');
        return;
      }
      deleteSavedProfile(id);
    });

    // Chọn nhanh Người Thứ 2 từ Tủ Hồ Sơ trong Tab Hợp Hôn & Hợp Tác
    document.getElementById('syn-vault-pick')?.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id) return;
      const item = getVaultList().find(x => x.id === id);
      if (item) {
        document.getElementById('syn-name').value = item.name;
        document.getElementById('syn-gender').value = item.gender;
        document.getElementById('syn-date').value = item.date;
        document.getElementById('syn-time').value = item.time;
        renderSynastryTab();
        showToast(`💞 Đã nạp thông tin của "${item.name}" để đối chiếu!`);
      }
    });

    // Chuyển đổi 5 chế độ trong Tab 4 (Hợp Hôn / Đối Tác Kinh Doanh / Năm Sinh Con / Ma Trận Gia Đình / Nhóm Đội Ngũ)
    document.querySelectorAll('#synastry-subtab-bar [data-synmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#synastry-subtab-bar [data-synmode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.dataset.synmode;
        const formWrap = document.getElementById('synastry-dual-form-wrap');
        const synRes = document.getElementById('synastry-result');
        const childRes = document.getElementById('child-birth-year-result');
        const famRes = document.getElementById('family-matrix-result');
        const teamRes = document.getElementById('team-synergy-result');
        if (mode === 'family') {
          if (formWrap) formWrap.style.display = 'none';
          if (synRes) synRes.style.display = 'none';
          if (childRes) childRes.style.display = 'none';
          if (teamRes) teamRes.style.display = 'none';
          if (famRes) famRes.style.display = 'block';
          renderFamilyHarmonyMatrixUI();
        } else if (mode === 'team') {
          if (formWrap) formWrap.style.display = 'none';
          if (synRes) synRes.style.display = 'none';
          if (childRes) childRes.style.display = 'none';
          if (famRes) famRes.style.display = 'none';
          if (teamRes) teamRes.style.display = 'block';
          renderTeamSynergyUI();
        } else if (mode === 'childyear') {
          if (formWrap) formWrap.style.display = 'block';
          if (synRes) synRes.style.display = 'none';
          if (famRes) famRes.style.display = 'none';
          if (teamRes) teamRes.style.display = 'none';
          if (childRes) childRes.style.display = 'block';
          renderChildBirthYearCompatibilityUI();
        } else {
          if (formWrap) formWrap.style.display = 'block';
          if (synRes) synRes.style.display = 'block';
          if (childRes) childRes.style.display = 'none';
          if (famRes) famRes.style.display = 'none';
          if (teamRes) teamRes.style.display = 'none';
          const modeSel = document.getElementById('syn-mode');
          if (modeSel) modeSel.value = mode;
          renderSynastryTab();
        }
      });
    });

    // Nút phân tích Hợp Hôn & Hợp Tác
    document.getElementById('btn-run-synastry')?.addEventListener('click', () => {
      const activeModeBtn = document.querySelector('#synastry-subtab-bar .school-tab-btn.active');
      if (activeModeBtn && activeModeBtn.dataset.synmode === 'childyear') {
        renderChildBirthYearCompatibilityUI();
      } else {
        renderSynastryTab();
      }
    });

    // Chọn năm Lưu Nguyệt & Mục đích Trạch Nhật
    document.getElementById('cal-target-year')?.addEventListener('change', () => {
      renderCalendarTab();
    });
    document.getElementById('cal-purpose')?.addEventListener('change', () => {
      renderCalendarTab();
    });

    // Chuyển các Sub-tab trong Mục 6 (17 Chuyên Đề & Công Cụ Hệ Sinh Thái Cải Vận)
    document.querySelectorAll('#tools-subtab-bar [data-subtool]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tools-subtab-bar [data-subtool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        const target = btn.dataset.subtool;
        const allKeys = ['fengshui', 'qimen', 'iching', 'simplate', 'numerology', 'clock', 'luckycard', 'naming', 'rectify', 'kline', 'auspiciousdate', 'astrogeo', 'aiadvisor', 'physiognomy', 'luckjournal', 'floorplan', 'tarot'];
        allKeys.forEach(k => {
          const el = document.getElementById(`subtool-${k}`);
          if (el) el.style.display = (k === target) ? 'block' : 'none';
        });

        const subtoolDispatch = {
          fengshui: () => renderFengShuiSubTool(),
          qimen: () => renderQiMenSubTool(),
          iching: () => renderIChingSubTool(),
          simplate: () => renderSimPlateSubTool(),
          numerology: () => renderNumerologySubTool(),
          clock: () => renderCircadianClockSubTool(),
          luckycard: () => {
            renderLuckyCardSubTool();
            setTimeout(() => drawPersonalLuckyCardCanvas(), 50);
          },
          naming: () => renderNamingSubTool(),
          rectify: () => renderRectifySubTool(),
          kline: () => {
            if (currentState.bazi && currentState.tuvi && currentState.synthesis) {
              renderSynthesisTab(currentState.bazi, currentState.tuvi, currentState.synthesis);
            }
          },
          auspiciousdate: () => renderAuspiciousDateSubTool(),
          astrogeo: () => renderAstroGeoSubTool(),
          aiadvisor: () => renderAIChatAdvisorSubTool(),
          physiognomy: () => renderPhysiognomySubTool(),
          luckjournal: () => renderLuckJournalSubTool(),
          floorplan: () => renderFloorplanSubTool(),
          tarot: () => renderTarotSubTool()
        };

        if (subtoolDispatch[target]) {
          try {
            subtoolDispatch[target]();
          } catch (err) {
            console.error(`Lỗi render subtool [${target}]:`, err);
          }
        }
      });
    });

    // Mở / Đóng Toàn Thư Mệnh Lý (Executive Dossier Modal)
    document.getElementById('btn-open-dossier')?.addEventListener('click', () => {
      openDossierModal();
    });
    document.getElementById('btn-close-dossier')?.addEventListener('click', () => {
      closeDossierModal();
    });

    // Nút mở Đồ Hình Vòng Tròn Thần Sát Bát Tự (25+ Sao Cát Hung)
    document.getElementById('btn-toggle-star-radar')?.addEventListener('click', () => {
      const wrap = document.getElementById('bazi-star-radar-wrap');
      const btn = document.getElementById('btn-toggle-star-radar');
      if (!wrap) return;
      const isOpen = wrap.style.display === 'block';
      wrap.style.display = isOpen ? 'none' : 'block';
      if (btn) btn.textContent = isOpen ? '🌌 Mở Đồ Hình Vòng Tròn Thần Sát Bát Tự (25+ Sao)' : '🔼 Thu gọn Đồ Hình Thần Sát';
      if (!isOpen) {
        renderStarConstellationRadarUI();
      }
    });

    // Gắn sự kiện Tìm Kiếm Nhanh Toàn Trang (#inp-global-search)
    bindGlobalSearchEvents();

    // Thu gọn / Mở rộng khung nhập liệu
    const toggleBtn = document.getElementById('btn-toggle-form');
    const panel = document.getElementById('control-panel');
    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', () => {
        panel.classList.toggle('collapsed');
        const isCollapsed = panel.classList.contains('collapsed');
        toggleBtn.textContent = isCollapsed ? '🔽 Mở khung nhập thông tin' : '🔼 Thu gọn khung nhập';
      });
    }

    // Cuộn mượt khi bấm vào các nút Lộ trình đọc Bát Tự / Tử Vi (.step-pill)
    document.querySelectorAll('.step-pill').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const targetEl = document.querySelector(href);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Chế độ Ban Đêm & Cỡ Chữ
    document.getElementById('btn-theme-toggle')?.addEventListener('click', toggleTheme);
    document.getElementById('btn-font-dec')?.addEventListener('click', () => changeFontSize(-1));
    document.getElementById('btn-font-inc')?.addEventListener('click', () => changeFontSize(1));

    // Tìm kiếm nhanh Modal (Ctrl + K)
    document.getElementById('btn-trigger-search')?.addEventListener('click', openSearchModal);
    document.getElementById('inp-modal-search')?.addEventListener('input', (e) => renderModalSearchResults(e.target.value));

    // Sổ Tay Lá Số (Chart Library)
    document.getElementById('btn-open-chart-library')?.addEventListener('click', openChartLibrary);
    document.getElementById('btn-save-to-library')?.addEventListener('click', () => {
      saveCurrentProfileWithTag(
        document.getElementById('lib-inp-name')?.value,
        document.getElementById('lib-inp-tag')?.value
      );
    });
    document.getElementById('lib-inp-name')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        saveCurrentProfileWithTag(
          document.getElementById('lib-inp-name')?.value,
          document.getElementById('lib-inp-tag')?.value
        );
      }
    });

    document.querySelectorAll('.lib-tags-filter button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.lib-tags-filter button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentLibTag = btn.dataset.libtag;
        renderChartLibraryModal();
      });
    });

    document.getElementById('btn-lib-export')?.addEventListener('click', () => {
      document.getElementById('btn-export-vault')?.click();
    });
    document.getElementById('btn-lib-import')?.addEventListener('click', () => {
      document.getElementById('btn-import-vault')?.click();
    });

    // Phím tắt bàn phím toàn cục (Ctrl + K / Cmd + K mở tìm kiếm, Esc đóng modal)
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      }
      if (e.key === 'Escape') {
        closeSearchModal();
        closeChartLibrary();
      }
    });

    // In / Xuất PDF (Tự động mở rộng đầy đủ 8 lĩnh vực Bát Tự, 7 chuyên đề Bát Tự & 17 chuyên đề Tử Vi khi in)
    document.getElementById('btn-print')?.addEventListener('click', () => {
      preparePrintBanner();
      const prevDomain = currentState.selectedBaziDomainId;
      const prevAdv7 = currentState.selectedBaziAdv7Id;
      const prevTuViAdv8 = currentState.selectedTuViAdv8Id;
      currentState.selectedBaziDomainId = 'all';
      currentState.selectedBaziAdv7Id = 'all';
      currentState.selectedTuViAdv8Id = 'all';
      if (currentState.bazi) {
        renderBaziMasterGuideUI(currentState.bazi);
      }
      if (currentState.tuvi && currentState.bazi) {
        renderTuViAdvanced8ModulesUI();
      }
      setTimeout(() => {
        window.print();
        currentState.selectedBaziDomainId = prevDomain;
        currentState.selectedBaziAdv7Id = prevAdv7;
        currentState.selectedTuViAdv8Id = prevTuViAdv8;
        if (currentState.bazi) {
          renderBaziMasterGuideUI(currentState.bazi);
        }
        if (currentState.tuvi && currentState.bazi) {
          renderTuViAdvanced8ModulesUI();
        }
      }, 100);
    });

    // Chuyển các Tab chính
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        const target = document.getElementById(btn.dataset.tab);
        if (target) target.classList.add('active');
        if (btn.dataset.tab === 'tab-tuvi') {
          setTimeout(() => drawTuViSvgOverlay(), 50);
        }
      });
    });

    // Đóng Modal Từ Điển
    const modal = document.getElementById('dict-modal');
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    window.addEventListener('resize', () => {
      if (document.getElementById('tab-tuvi')?.classList.contains('active')) {
        drawTuViSvgOverlay();
      }
    });
  }

  function openDictModal(term) {
    const info = KnowledgeBase.lookupTerm(term);
    document.getElementById('modal-category').textContent = info.category;
    document.getElementById('modal-title').textContent = info.title;
    document.getElementById('modal-body').innerHTML = info.body;
    document.getElementById('dict-modal').classList.add('open');
  }

  /**
   * Thực thi tính toán Bát Tự + Tử Vi + Hợp Tham
   */
  function runAnalysis() {
    const name = document.getElementById('inp-name').value.trim() || 'Đương Số';
    const gender = document.getElementById('inp-gender').value;
    const dateVal = document.getElementById('inp-date').value || '1990-10-24';
    const timeVal = document.getElementById('inp-time').value || '10:30';
    const calType = document.getElementById('inp-cal-type').value;
    const citySel = document.getElementById('inp-city');
    const lon = parseFloat(citySel.selectedOptions[0]?.dataset.lon || '105.85');
    const useTST = document.getElementById('inp-tst').checked;

    let [year, month, day] = dateVal.split('-').map(Number);
    if (!year || !month || !day || isNaN(year) || isNaN(month) || isNaN(day)) {
      year = 1990; month = 10; day = 24;
    }
    let [hour, minute] = timeVal.split(':').map(Number);
    if (isNaN(hour)) hour = 10;
    if (isNaN(minute)) minute = 30;

    if (calType === 'lunar') {
      const [sDay, sMonth, sYear] = LunarEngine.lunarToSolar(day, month, year, false, 7);
      if (sYear > 0) {
        day = sDay; month = sMonth; year = sYear;
      }
    }

    const inputObj = {
      name,
      gender,
      year,
      month,
      day,
      hour,
      minute,
      longitude: lon,
      useTrueSolarTime: useTST,
      viewYear: 2026
    };

    const bazi = BaziEngine.calculateBazi(inputObj);
    const tuvi = TuViEngine.calculateTuVi(inputObj);
    const synthesis = KnowledgeBase.synthesizeBaziAndTuVi(bazi, tuvi);
    const western = typeof WesternAstrologyEngine !== 'undefined'
      ? WesternAstrologyEngine.calculateNatalChart(inputObj, bazi, tuvi)
      : null;

    currentState.bazi = bazi;
    currentState.tuvi = tuvi;
    currentState.synthesis = synthesis;
    currentState.western = western;
    currentState.selectedPalaceChiIdx = tuvi.menhChiIdx;

    const curAge = Math.max(1, 2026 - year);
    const foundDV = bazi.luckPillars.daiVanList.find(d => curAge >= d.ageFrom && curAge <= d.ageTo);
    currentState.selectedDaiVanIndex = foundDV ? foundDV.index : 2;
    currentState.selectedLuuNienYear = 2026;

    // Cập nhật dòng tóm tắt trên thanh nhập liệu
    const profileBar = document.getElementById('active-profile-bar');
    if (profileBar) {
      profileBar.innerHTML = `
        <strong>👤 Đang xem lá số:</strong>
        <span class="el-badge el-${bazi.pillars.day.canElement}">${name} (${gender === 'male' ? 'Nam Mệnh' : 'Nữ Mệnh'})</span>
        <span>• Sinh ngày <strong>${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}</strong> lúc <strong>${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}</strong></span>
        <span>• Âm lịch: <strong>${tuvi.lunar.day}/${tuvi.lunar.month} năm ${tuvi.yearCan} ${tuvi.yearChi}</strong></span>
      `;
    }

    const renderSteps = [
      ['SummaryRibbon', () => renderSummaryRibbon(bazi, tuvi)],
      ['DailyPersonalBanner', () => renderDailyPersonalBanner()],
      ['BaziTab', () => renderBaziTab(bazi)],
      ['SixBaziSchools', () => renderSixBaziSchools()],
      ['TuViTab', () => renderTuViTab(tuvi, synthesis)],
      ['SynastryTab', () => renderSynastryTab()],
      ['FamilyHarmonyMatrixUI', () => renderFamilyHarmonyMatrixUI()],
      ['TeamSynergyUI', () => renderTeamSynergyUI()],
      ['CalendarTab', () => renderCalendarTab()],
      ['AdvancedSubTools', () => renderAdvancedSubTools()],
      ['SynthesisTab', () => renderSynthesisTab(bazi, tuvi, synthesis)],
      ['WesternAstrologyTab', () => renderWesternAstrologyTab()],
      ['PalmistryMasterTab', () => renderPalmistryMasterTab()]
    ];
    renderSteps.forEach(([stepName, fn]) => {
      try {
        fn();
      } catch (err) {
        console.error(`Lỗi render [${stepName}]:`, err);
      }
    });

    // Tự động lưu hồ sơ vào danh sách nếu bật tùy chọn tự động lưu
    if (document.getElementById('inp-auto-save')?.checked && name && name !== 'Đương Số') {
      saveCurrentProfile(false);
    } else {
      renderSavedProfilesBar();
    }

    // Tối ưu UX trên điện thoại: Tự động thu gọn khung nhập để nhường không gian hiển thị kết quả
    if (window.innerWidth <= 768) {
      const panel = document.getElementById('control-panel');
      const toggleBtn = document.getElementById('btn-toggle-form');
      if (panel && !panel.classList.contains('collapsed')) {
        panel.classList.add('collapsed');
        if (toggleBtn) toggleBtn.textContent = '🔽 Mở khung nhập thông tin';
      }
      setTimeout(() => {
        document.getElementById('summary-ribbon')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }

  /**
   * 1. Render Thanh Tổng Quan 4 Thẻ Sáng Rõ
   */
  function renderSummaryRibbon(bazi, tuvi) {
    const el = document.getElementById('summary-ribbon');
    const { input, tst, solarTermInfo, pillars, strengthAnalysis, schools } = bazi;
    const { lunar, cucInfo, napAmYear } = tuvi;

    el.innerHTML = `
      <div class="ribbon-card">
        <div class="r-label">1. Bản Mệnh &amp; Cục</div>
        <div class="r-value">${input.name} (${input.gender === 'male' ? 'Nam • Càn Tạo' : 'Nữ • Khôn Tạo'})</div>
        <div class="r-sub">Nạp âm: <strong class="text-${napAmYear.element}">${napAmYear.name}</strong> (${napAmYear.meaning}) • <strong>${cucInfo.cucName}</strong></div>
      </div>
      <div class="ribbon-card">
        <div class="r-label">2. Giờ Sinh &amp; Chân Thái Dương Thời</div>
        <div class="r-value">${String(input.day).padStart(2, '0')}/${String(input.month).padStart(2, '0')}/${input.year} • ${String(input.hour).padStart(2, '0')}:${String(input.minute).padStart(2, '0')}</div>
        <div class="r-sub">Giờ Mặt Trời thực: <strong>${tst.formatted}</strong> (Hiệu chỉnh ${tst.totalOffsetMin >= 0 ? '+' : ''}${tst.totalOffsetMin} phút)</div>
      </div>
      <div class="ribbon-card">
        <div class="r-label">3. Âm Lịch &amp; Tiết Khí</div>
        <div class="r-value">Ngày ${lunar.day}/${lunar.month}${lunar.isLeap ? ' (Nhuận)' : ''} năm ${tuvi.yearCan} ${tuvi.yearChi}</div>
        <div class="r-sub">Tiết khí: <strong>${solarTermInfo.currentTerm.name}</strong> (Kinh độ MT ${solarTermInfo.sunDeg}°)</div>
      </div>
      <div class="ribbon-card">
        <div class="r-label">4. Tâm Điểm Bát Tự &amp; Tử Vi</div>
        <div class="r-value">Nhật Chủ: <span class="text-${pillars.day.canElement}">${pillars.day.can} ${pillars.day.canElement}</span> (${strengthAnalysis.state.split(' (')[0]})</div>
        <div class="r-sub">Dụng Thần: <strong class="text-${schools.phuUc.dungSingle}">${schools.phuUc.dungSingle}</strong> • Hỷ Thần: <strong class="text-${schools.phuUc.hySingle}">${schools.phuUc.hySingle}</strong> • Mệnh Tử Vi: <strong>${tuvi.palaces[tuvi.menhChiIdx].chi}</strong></div>
      </div>
    `;
  }

  /**
   * 2. Render Mục 1: Bàn Tứ Trụ, Ngũ Hành, 5 Thần Định Mệnh, 8 Trụ Cột Chuyên Sâu & Chu Kỳ Đại Vận
   */
  function renderBaziTab(bazi) {
    const { pillars, extraPillars, interactions, strengthAnalysis, schools, luckPillars } = bazi;
    const cols = [pillars.year, pillars.month, pillars.day, pillars.hour];

    const getTruongSinhLevel = (ts) => {
      if (['Trường Sinh', 'Quan Đới', 'Lâm Quan', 'Đế Vượng'].includes(ts)) {
        return { badge: '🔥 Năng lượng Mạnh', color: '#15803d' };
      }
      if (['Mộc Dục', 'Suy', 'Thai', 'Dưỡng'].includes(ts)) {
        return { badge: '⚖️ Năng lượng Vừa / Tích Lũy', color: '#0f766e' };
      }
      return { badge: '🌙 Năng lượng Tĩnh / Nội Tâm', color: '#64748b' };
    };

    const tableBody = document.getElementById('bazi-matrix-body');
    tableBody.innerHTML = `
      <tr>
        <td class="bazi-row-label">
          <div>Thập Thần (Chủ Tinh)</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Tính cách &amp; vai trò xã hội bề nổi (Bấm để xem)</div>
        </td>
        ${cols.map(p => `
          <td>
            ${p.key === 'day' ? `
              <span class="el-badge el-${p.canElement}" onclick="App.showNote('Nhật Chủ (Bản Thân Bạn)', 'Chữ Thiên Can của Trụ Ngày (${p.can} ${p.canElement}) chính là đại diện cho BẢN THÂN BẠN. Mọi phân tích mạnh/yếu, Dụng thần, Tiền tài hay Sự nghiệp đều lấy chữ này làm tâm điểm!')" style="cursor:pointer;font-weight:800;border:2px solid var(--brand-primary)">
                👤 NHẬT CHỦ (BẢN THÂN)
              </span>
              <div style="font-size:0.72rem;color:var(--brand-primary);font-weight:700;margin-top:3px">${p.thapThanCan.name} • Tâm điểm lá số</div>
            ` : `
              <span class="el-badge el-${p.canElement}" onclick="App.lookup('${p.thapThanCan.name}')" style="cursor:pointer">
                ${p.thapThanCan.name}
              </span>
            `}
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Thiên Can (Chữ Trên)</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Biểu hiện ra bên ngoài mà mọi người nhìn thấy</div>
        </td>
        ${cols.map(p => `
          <td>
            <div class="pillar-char el-${p.canElement}" onclick="App.lookup('${p.thapThanCan.name}')">
              ${p.can}<span class="pillar-han">${p.canHan}</span>
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px">${p.canPolarity} ${p.canElement}${p.key === 'day' ? ' • <strong style="color:var(--brand-primary)">Bản Mệnh</strong>' : ''}</div>
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Địa Chi (Chữ Dưới)</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Nền tảng nội tâm, gia đình &amp; gốc rễ tài sản</div>
        </td>
        ${cols.map(p => `
          <td>
            <div class="pillar-char el-${p.chiElement}">
              ${p.chi}<span class="pillar-han">${p.chiHan}</span>
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px">${p.chiPolarity} ${p.chiElement}</div>
            ${p.key === 'day' ? '<div style="font-size:0.72rem;color:#be185d;font-weight:700;margin-top:2px">💍 Cung Hôn Nhân (Bạn Đời)</div>' : ''}
            ${p.key === 'month' ? '<div style="font-size:0.72rem;color:#0f766e;font-weight:700;margin-top:2px">🧭 Đề Cương Mùa Sinh (40% Lực)</div>' : ''}
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Tàng Can &amp; Phó Tinh</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Tài năng &amp; tính cách ẩn giấu bên trong mỗi trụ</div>
        </td>
        ${cols.map(p => `
          <td>
            <div class="tang-can-list">
              ${p.tangCan.map(tc => `
                <div class="tang-item" onclick="App.lookup('${tc.thapThan.name}')" title="Bấm để xem giải nghĩa sao ${tc.thapThan.name}">
                  <strong class="text-${tc.element}">${tc.can} (${tc.element})</strong> • ${tc.thapThan.name} <span style="color:var(--text-muted)">[${tc.weight}%]</span>
                </div>
              `).join('')}
            </div>
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Vòng Trường Sinh</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Độ mạnh/yếu của năng lượng tại từng giai đoạn</div>
        </td>
        ${cols.map(p => {
          const tsLvl = getTruongSinhLevel(p.truongSinhDay);
          return `
            <td>
              <strong>${p.truongSinhDay}</strong>
              <div style="font-size:0.72rem;font-weight:700;color:${tsLvl.color};margin-top:2px">${tsLvl.badge}</div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Tự tọa: ${p.truongSinhSelf}</div>
            </td>
          `;
        }).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Nạp Âm Ngũ Hành</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Hình tượng ngũ hành cổ truyền (Cổ pháp)</div>
        </td>
        ${cols.map(p => `
          <td>
            <span class="el-badge el-${p.napAm.element}">${p.napAm.name}</span>
            <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px">${p.napAm.meaning}</div>
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Tuần Không Vong</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Khoảng lặng năng lượng (Hợp tâm linh/sáng tạo)</div>
        </td>
        ${cols.map(p => `
          <td>
            <strong>${p.khongVong.join(' - ')}</strong>
            <div style="font-size:0.71rem;color:var(--text-muted);margin-top:2px">2 chi vắng mặt trong tuần</div>
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="bazi-row-label">
          <div>Thần Sát Cổ Truyền</div>
          <div style="font-size:0.72rem;font-weight:500;color:var(--text-muted);margin-top:2px">Sao may mắn (Xanh) &amp; Sao thử thách (Đỏ)</div>
        </td>
        ${cols.map(p => `
          <td>
            <div class="than-sat-list">
              ${p.thanSat.map(ts => `
                <span class="ts-badge ts-${ts.type}" title="${ts.desc}" onclick="App.showNote('${ts.name}', '${ts.desc}')">${ts.name}</span>
              `).join('') || '<span style="font-size:0.75rem;color:var(--text-muted)">Bình hòa ổn định</span>'}
            </div>
          </td>
        `).join('')}
      </tr>
    `;

    renderBaziDynamicAndExtraInfoUI(bazi);
    renderBaziExecutiveSummaryUI(bazi);
    renderFiveElementRadar(strengthAnalysis);
    renderStrengthBars(strengthAnalysis, schools.phuUc);
    renderBaziMasterGuideUI(bazi);
    renderLuckPillars(luckPillars);
    if (document.getElementById('bazi-star-radar-wrap')?.style.display === 'block') {
      renderStarConstellationRadarUI();
    }
    applyBaziStepView();
  }

  function applyBaziStepView() {
    const stepKey = currentState.baziStepView || 'all';
    const baziMap = {
      'bazi-tab1-summary-card': ['all', 'summary'],
      'bazi-step-1': ['all', 'step1'],
      'bazi-step-2': ['all', 'step2'],
      'bazi-step-3': ['all', 'step3'],
      'bazi-step-4': ['all', 'step4'],
      'bazi-step-5': ['all', 'step5']
    };
    Object.keys(baziMap).forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        el.style.display = baziMap[secId].includes(stepKey) ? '' : 'none';
      }
    });
    document.querySelectorAll('#bazi-master-view-bar [data-bzstep]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-bzstep') === stepKey);
    });
  }

  /**
   * 1.9. Render Bàn Hợp Tham 6 Trụ Động (4 Trụ Gốc + Đại Vận + Lưu Niên),
   *      Tương Tác Hợp Hóa / Hợp Bán, 12 Vòng Trường Sinh Tự Tọa, Tuần Không Vong & Tam Cung Phụ
   */
  function renderBaziDynamicAndExtraInfoUI(bazi) {
    const extraContainer = document.getElementById('bazi-extra-info');
    if (!extraContainer || !bazi) return;
    const { extraPillars, luckPillars } = bazi;
    const deep6 = DeepAnalysisEngine.generateBaziDynamic6PillarsAndDeepInsights(
      bazi,
      currentState.selectedDaiVanIndex,
      currentState.selectedLuuNienYear
    );
    if (!deep6) return;

    const ep = [
      { ...extraPillars.thaiNguyen, easyNote: 'Năng lượng bẩm sinh từ trong bụng mẹ (tháng thụ thai), phản ánh thể chất và phúc ấm tiên thiên.' },
      { ...extraPillars.menhCung, easyNote: 'Ví như "ngôi nhà tinh thần" bảo vệ bản mệnh, định hướng tính cách ngầm và nơi an thân lập nghiệp.' },
      { ...extraPillars.thanCung, easyNote: 'Nơi bạn dồn nhiều tâm sức hành động nhất ở giai đoạn trung và hậu vận (từ sau 35–40 tuổi).' }
    ];

    const dvList = luckPillars?.daiVanList || [];
    const activeDV = deep6.activeDV || dvList[0];
    const activeLN = deep6.activeLN || activeDV?.luuNien?.[0];

    extraContainer.innerHTML = `
      <!-- 1. BÀN HỢP THAM 6 TRỤ ĐỘNG (4 TRỤ GỐC + TRỤ ĐẠI VẬN + TRỤ NĂM LƯU NIÊN) & QUÉT XUNG ĐỘT THỜI VẬN -->
      <div style="margin-top:16px;padding:16px 18px;background:linear-gradient(135deg,#fffdf9,#fef3c725);border-radius:14px;border:2px solid var(--border-gold);box-shadow:0 3px 10px rgba(180,83,9,0.06)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px dashed var(--border-gold)">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong style="font-size:1.02rem;color:#92400e">🔄 Bàn Hợp Tham 6 Trụ Động (4 Trụ Gốc + Trụ Đại Vận + Trụ Năm Lưu Niên Đặt Cạnh Nhau)</strong>
              <span class="chip" style="background:#fef3c7;color:#92400e;border-color:#fde68a;font-size:0.75rem;font-weight:700">Đồng bộ trực tiếp với Bước 5</span>
            </div>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> 4 cột bên trái là "Chiếc Xe Gốc" lúc sinh ra; 2 cột bên phải là "Cung Đường 10 Năm (Đại Vận)" và "Thời Tiết Năm Đang Đi (Lưu Niên)". Đặt 6 cột cạnh nhau giúp bạn nhìn thấy ngay năm nay hợp hay xung với cột nào trong đời mình!
            </div>
          </div>

          <!-- Thanh Chuyển Nhanh Đại Vận & Năm Lưu Niên Ngay Tại Bước 1 -->
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#ffffff;padding:6px 10px;border-radius:10px;border:1px solid var(--border-gold)">
            <label style="font-size:0.76rem;font-weight:700;color:#92400e">🌊 Chọn Đại Vận:</label>
            <select onchange="App.setDynamicBaziDaiVan(Number(this.value))" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;font-size:0.78rem;font-weight:700;color:var(--text-primary);background:#fffbeb;cursor:pointer">
              ${dvList.map(dv => `
                <option value="${dv.index}" ${dv.index === activeDV?.index ? 'selected' : ''}>
                  ĐV ${dv.can} ${dv.chi} (${dv.ageFrom}–${dv.ageTo}t | ${dv.yearFrom}–${dv.yearTo})
                </option>
              `).join('')}
            </select>

            <label style="font-size:0.76rem;font-weight:700;color:#0f766e;margin-left:4px">📅 Chọn Năm:</label>
            <select onchange="App.setDynamicBaziYear(Number(this.value))" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;font-size:0.78rem;font-weight:700;color:#0f766e;background:#f0fdfa;cursor:pointer">
              ${(activeDV?.luuNien || []).map(ln => `
                <option value="${ln.year}" ${ln.year === activeLN?.year ? 'selected' : ''}>
                  Năm ${ln.year} (${ln.can} ${ln.chi} • ${ln.age}t • ${ln.score}đ)
                </option>
              `).join('')}
            </select>
          </div>
        </div>

        <!-- Lưới 6 Trụ Đặt Cạnh Nhau -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px">
          ${deep6.sixPillars.map(p => {
            const isNatal = p.kind === 'natal';
            const isDV = p.kind === 'dynamic_dv';
            const isLN = p.kind === 'dynamic_ln';
            const borderStyle = isDV ? '2px solid #d97706' : (isLN ? '2px solid #0f766e' : '1px solid var(--border-light)');
            const bgStyle = isDV ? 'linear-gradient(180deg,#fffbeb,#ffffff)' : (isLN ? 'linear-gradient(180deg,#f0fdfa,#ffffff)' : '#ffffff');
            const headerBg = isDV ? '#fef3c7' : (isLN ? '#ccfbf1' : 'var(--bg-subtle)');
            const headerColor = isDV ? '#92400e' : (isLN ? '#0f766e' : 'var(--brand-primary)');
            return `
              <div style="border:${borderStyle};background:${bgStyle};border-radius:10px;overflow:hidden;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.03)">
                <div style="background:${headerBg};padding:6px 8px;border-bottom:1px solid var(--border-light)">
                  <div style="font-size:0.78rem;font-weight:800;color:${headerColor}">${p.title}</div>
                  <div style="font-size:0.69rem;color:var(--text-muted)">${p.sub}</div>
                </div>
                <div style="padding:8px 6px">
                  <div style="font-size:0.73rem;font-weight:700;color:${p.key === 'day' ? 'var(--brand-primary)' : 'var(--text-body)'};margin-bottom:4px">
                    ${p.ttCan}
                  </div>
                  <div style="font-size:1.15rem;font-weight:900;letter-spacing:1px;margin:4px 0">
                    <span class="text-${p.canElem}">${p.can}</span> <span class="text-${p.chiElem}">${p.chi}</span>
                  </div>
                  <div style="font-size:0.72rem;color:var(--text-muted)">${p.canElem} / ${p.chiElem} • ${p.ttChi}</div>
                  <div style="font-size:0.71rem;color:var(--text-muted);margin-top:3px">${p.napAm} • <strong>${p.truongSinh}</strong></div>
                  ${p.godRole ? `
                    <div style="margin-top:5px">
                      <span style="display:inline-block;padding:2px 7px;border-radius:99px;font-size:0.69rem;font-weight:800;background:${p.godRole.bg};color:${p.godRole.color}">
                        ${p.godRole.label} • ${p.score}đ
                      </span>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Kết quả Quét Xung Đột & Giao Hòa Thời Vận (Tuế Vận Tịnh Lâm, Thiên Khắc Địa Xung, Thiên Hợp Địa Hợp, Phục Ngâm...) -->
        <div style="background:#ffffff;border-radius:10px;padding:12px 14px;border:1px solid var(--border-light)">
          <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            ⚡ Máy Quét Tương Tác Giữa Đại Vận (${activeDV?.can} ${activeDV?.chi}) &amp; Năm ${activeLN?.year} (${activeLN?.can} ${activeLN?.chi}) Với 4 Trụ Gốc:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px">
            ${deep6.dynamicAlerts.map(al => `
              <div style="padding:9px 12px;border-radius:8px;background:${al.bg};border-left:4px solid ${al.color};font-size:0.81rem;line-height:1.5">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px">
                  <strong style="color:${al.color}">${al.title}</strong>
                  <span style="font-size:0.7rem;font-weight:800;padding:2px 6px;border-radius:6px;background:#ffffff;color:${al.color};border:1px solid ${al.color}40;white-space:nowrap">${al.badge}</span>
                </div>
                <div style="color:var(--text-body)">${formatBold(al.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 2. GIẢI MÃ TƯƠNG TÁC 4 TRỤ GỐC: HỢP HÓA THÀNH CÔNG HAY HỢP BÁN (HỢP TÌNH) -->
      <div style="margin-top:14px;padding:14px 16px;background:var(--bg-subtle);border-radius:12px;border:1px solid var(--border-light)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
          <strong style="color:var(--brand-primary);font-size:0.95rem">☯️ Giải Mã Tương Tác Giữa 4 Cột Gốc &amp; Thẩm Định "Hợp Hóa Thành Công Hay Hợp Tình (Hợp Nhi Bất Hóa)":</strong>
          <span style="font-size:0.75rem;color:var(--text-muted)">Xét theo lệnh tháng sinh (${bazi.pillars.month.chi} - Hành ${bazi.pillars.month.chiElement})</span>
        </div>
        <div style="font-size:0.79rem;color:var(--text-muted);margin-bottom:10px;line-height:1.5">
          💡 <strong>Hiểu đơn giản:</strong> Không phải cứ thấy 2 chữ "Hợp nhau" là biến thành ngũ hành mới! Muốn <strong>Hợp Hóa Thành Công</strong> thì phải được <strong>Tháng Sinh (Nguyệt Lệnh)</strong> ủng hộ. Nếu tháng sinh không ủng hộ thì gọi là <strong>"Hợp Nhi Bất Hóa" (Hợp Tình)</strong> — tức là 2 cung gắn bó tình cảm khăng khít với nhau nhưng vẫn giữ nguyên bản chất ngũ hành ban đầu.
        </div>
        ${deep6.natalInteractionsUpgraded.length > 0 ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">
            ${deep6.natalInteractionsUpgraded.map(r => `
              <div style="padding:10px 14px;background:var(--bg-surface);border-radius:10px;border:1px solid var(--border-light);font-size:0.82rem;line-height:1.55">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:4px">
                  <strong style="color:var(--brand-primary);font-size:0.86rem">• ${r.title}</strong>
                  <span style="font-size:0.72rem;font-weight:800;padding:2px 8px;border-radius:99px;background:${r.hoaVerdictBg};color:${r.hoaVerdictColor}">
                    ${r.hoaVerdictBadge}
                  </span>
                </div>
                ${r.plainDesc ? `<div style="color:var(--text-body);margin-top:3px">${r.plainDesc}</div>` : ''}
                <div style="margin-top:5px;padding-top:5px;border-top:1px dashed var(--border-light);font-size:0.78rem;color:var(--text-body)">
                  🔍 <strong>Luận giải Hóa Khí:</strong> ${formatBold(r.hoaExplanation)}
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<div style="color:var(--text-body);font-size:0.86rem;padding:6px 0">✨ <strong>4 Trụ nguyên cục thanh thuần, bình hòa:</strong> Giữa các cột Năm - Tháng - Ngày - Giờ không có sự xung đột hay trói buộc phức tạp, giúp tâm tính bạn ổn định, cuộc sống và các mối quan hệ gia đình êm đềm, ít biến cố bất ngờ.</div>'}
      </div>

      <!-- 3. GIẢI MÃ 12 VÒNG TRƯỜNG SINH & BÍ MẬT "NHẬT CHỦ TỰ TỌA" + 4. TUẦN KHÔNG VONG CHUYÊN SÂU + 5. TAM CUNG PHỤ (THU GỌN / MỞ RỘNG THÔNG MINH) -->
      <details style="margin-top:14px;padding:12px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
        <summary style="cursor:pointer;font-weight:800;font-size:0.9rem;color:var(--brand-primary);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <span>📖 Xem Phân Tích Học Thuật Bổ Trợ: 12 Vòng Trường Sinh Tự Tọa • Tuần Không Vong &amp; Tam Cung Phụ (Thai • Mệnh • Thân) ▼</span>
          <span class="chip" style="font-size:0.73rem;background:#ffffff;border-color:var(--border-gold);color:var(--brand-primary)">Nhật chủ tự tọa: ${deep6.truongSinhDeep.daySelfSeatEnergy} • Không vong: ${deep6.khongVongDeep.dayKV.join(' – ')}</span>
        </summary>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;margin-top:14px">
          <!-- Khối Trái: 12 Vòng Trường Sinh & Nhật Chủ Tự Tọa -->
          <div style="padding:14px 16px;background:#ffffff;border-radius:12px;border:1.5px solid #bae6fd">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong style="color:#0369a1;font-size:0.93rem">🌟 Giải Mã Vòng Trường Sinh &amp; "Nhật Chủ Tự Tọa"</strong>
              <span class="chip" style="background:#e0f2fe;color:#0369a1;border-color:#bae6fd;font-size:0.73rem;font-weight:700">${deep6.truongSinhDeep.daySelfSeatEnergy}</span>
            </div>
            <div style="padding:10px 12px;background:#f0f9ff;border-left:4px solid #0284c7;border-radius:8px;font-size:0.82rem;color:var(--text-body);line-height:1.55;margin-bottom:10px">
              <div style="font-weight:800;color:#0369a1;margin-bottom:3px">${deep6.truongSinhDeep.daySelfSeatTitle}</div>
              <div>${formatBold(deep6.truongSinhDeep.daySelfSeatDesc)}</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
              ${deep6.truongSinhDeep.pillarsTS.map(pts => `
                <div style="padding:8px 10px;background:var(--bg-subtle);border-radius:8px;border:1px solid var(--border-light);font-size:0.78rem;line-height:1.45">
                  <div style="font-weight:800;color:var(--brand-primary)">${pts.icon} ${pts.pillarTitle.split(' (')[0]} (${pts.canChi}): <span style="color:#0369a1">${pts.tsName}</span></div>
                  <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px">${pts.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Khối Phải: Giải Mã Chuyên Sâu Tuần Không Vong & Năm Xuất Không -->
          <div style="padding:14px 16px;background:#ffffff;border-radius:12px;border:1.5px solid #e9d5ff">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong style="color:#7e22ce;font-size:0.93rem">🕳️ Giải Mã "Tuần Không Vong" &amp; Năm Xuất Không</strong>
              <span class="chip" style="background:#f3e8ff;color:#7e22ce;border-color:#e9d5ff;font-size:0.73rem;font-weight:700">Không Vong Trụ Ngày: ${deep6.khongVongDeep.dayKV.join(' – ')}</span>
            </div>
            <div style="font-size:0.79rem;color:var(--text-body);line-height:1.5;margin-bottom:8px">
              💡 <strong>Hiểu đơn giản:</strong> 10 Thiên Can ghép với 12 Địa Chi luôn dư ra 2 Địa Chi "vắng mặt" gọi là <strong>Tuần Không Vong</strong>. Cung nào rơi vào Không Vong thì năng lượng vật chất giảm bớt nhưng <strong>trực giác tâm linh, sáng tạo và học thuật lại tăng vọt</strong>. Đặc biệt: <em>"Kỵ thần lâm Không thì hóa Cát (Bớt họa); Cát thần lâm Không thì chờ năm Xung/Điền Thực để bùng nổ!"</em>
            </div>

            ${deep6.khongVongDeep.hitPillars.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:8px">
                ${deep6.khongVongDeep.hitPillars.map(hp => `
                  <div style="padding:8px 11px;background:#faf5ff;border-left:3.5px solid #9333ea;border-radius:8px;font-size:0.79rem;line-height:1.5">
                    <div style="font-weight:800;color:#6b21a8">• ${hp.pillarTitle} có chữ "${hp.chi}" (${hp.chiElem}) rơi vào ${hp.sourceKV}</div>
                    <div style="color:var(--text-body);margin-top:2px">${formatBold(hp.palaceMeaning)}</div>
                    <div style="color:var(--text-body);margin-top:2px">${formatBold(hp.godImpact)}</div>
                    <div style="color:#581c87;margin-top:2px;font-size:0.76rem">${formatBold(hp.aphorism)}</div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="padding:8px 11px;background:#f0fdf4;border-left:3.5px solid #16a34a;border-radius:8px;font-size:0.8rem;line-height:1.5;margin-bottom:8px">
                ✨ <strong>Cả 4 Trụ Gốc Đều Không Bị Phạm Chân Không Vong:</strong> Nền tảng gia đình, sự nghiệp, hôn nhân và con cái của bạn đều "Thực Tọa" vững chắc! Hai chữ Không Vong của Trụ Ngày là <strong>${deep6.khongVongDeep.dayKVElems.map(x => `${x.chi} (${x.elem})`).join(' & ')}</strong> chỉ tác động nhẹ khi gặp các năm Lưu Niên mang chi này.
              </div>
            `}

            <div style="padding:7px 10px;background:var(--bg-subtle);border-radius:8px;border:1px dashed #d8b4fe;font-size:0.76rem;line-height:1.45">
              <strong style="color:#6b21a8">🔓 Các Năm "Xuất Không / Đánh Thức Không Vong" (${deep6.khongVongDeep.dayKV.join(' – ')}):</strong>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px">
                ${deep6.khongVongDeep.xuatKhongYears.map(xk => `
                  <span style="padding:2px 7px;background:#ffffff;border:1px solid #d8b4fe;border-radius:6px;color:#581c87;font-weight:600">
                    Năm ${xk.year} (${xk.canChi}): ${xk.mode}
                  </span>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- 5. TAM CUNG PHỤ (THAI NGUYÊN • MỆNH CUNG • THÂN CUNG) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px">
          ${ep.map(p => `
            <div class="ribbon-card" style="background:var(--bg-surface)">
              <div class="r-label">${p.label} (${p.subLabel})</div>
              <div class="r-value"><span class="text-${p.canElement}">${p.can}</span> <span class="text-${p.chiElement}">${p.chi}</span> • ${p.napAm.name} (${p.napAm.meaning})</div>
              <div class="r-sub">Trường Sinh: <strong>${p.truongSinhDay}</strong> • Không Vong: ${p.khongVong.join('-')}</div>
              <div style="font-size:0.76rem;color:var(--text-body);margin-top:6px;padding-top:6px;border-top:1px dashed var(--border-light);line-height:1.45">
                💡 ${p.easyNote}
              </div>
            </div>
          `).join('')}
        </div>
      </details>
    `;
  }

  /**
   * 2.0. Render Đồ Hình Vòng Tròn Thần Sát Bát Tự (25+ Sao Cát Hung)
   */
  function renderStarConstellationRadarUI() {
    const { bazi } = currentState;
    const wrap = document.getElementById('bazi-star-radar-wrap');
    if (!wrap || !bazi) return;

    const starMap = AdvancedToolsEngine.calculateStarConstellationMap(bazi);
    const activeChi = currentState.selectedStarRadarChi || bazi.pillars.day.chi;
    const activeChiObj = starMap.find(m => m.chi === activeChi) || starMap[0];

    const totalCatAll = starMap.reduce((sum, item) => sum + item.stars.filter(s => s.type === 'cat').length, 0);
    const totalHungAll = starMap.reduce((sum, item) => sum + item.stars.filter(s => s.type === 'hung').length, 0);

    const cx = 190, cy = 190, R = 125;

    const svgNodes = starMap.map((item, idx) => {
      const angle = (idx * 30 - 90) * (Math.PI / 180);
      const x = cx + R * Math.cos(angle);
      const y = cy + R * Math.sin(angle);
      const catCount = item.stars.filter(s => s.type === 'cat').length;
      const hungCount = item.stars.filter(s => s.type === 'hung').length;
      const isSelected = item.chi === activeChiObj.chi;

      const circleFill = isSelected ? '#fef3c7' : (item.hasPillar ? '#fdfaf3' : '#ffffff');
      const circleStroke = isSelected ? '#d97706' : (item.hasPillar ? '#b45309' : '#cbd5e1');
      const strokeW = isSelected ? '3.2' : (item.hasPillar ? '2.5' : '1.5');
      const rad = item.hasPillar ? 23 : 19;

      return `
        <g style="cursor:pointer" onclick="App.showChiStarsModal('${item.chi}')">
          ${isSelected ? `<circle cx="${x}" cy="${y}" r="${rad + 5}" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3,2"/>` : ''}
          <circle cx="${x}" cy="${y}" r="${rad}" fill="${circleFill}" stroke="${circleStroke}" stroke-width="${strokeW}"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${item.hasPillar ? 13 : 11.5}" font-weight="800" fill="${item.hasPillar ? '#78350f' : '#334155'}">${item.chi}</text>
          ${item.hasPillar ? `
            <text x="${x}" y="${y + 34}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#b45309">Trụ ${item.pillarLabels}</text>
          ` : ''}
          <text x="${x}" y="${y - (item.hasPillar ? 27 : 22)}" text-anchor="middle" font-size="8.5" font-weight="800">
            <tspan fill="#15803d">✦${catCount}</tspan>
            <tspan fill="#dc2626"> ✖${hungCount}</tspan>
          </text>
        </g>
      `;
    }).join('');

    const centerContent = `
      <circle cx="${cx}" cy="${cy}" r="50" fill="#ffffff" stroke="#b45309" stroke-width="2" />
      <text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748b" letter-spacing="0.8">NHẬT CHỦ BẢN MỆNH</text>
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14.5" font-weight="900" fill="#b45309">${bazi.pillars.day.can} ${bazi.pillars.day.chi}</text>
      <text x="${cx}" y="${cy + 21}" text-anchor="middle" font-size="9" font-weight="700" fill="#0f766e">Dụng ${bazi.schools.phuUc.dungSingle} • Hỷ ${bazi.schools.phuUc.hySingle}</text>
    `;

    // Lọc các Thần Sát có mặt trong 4 Trụ
    const pNames = ['Năm (1–16t)', 'Tháng (17–32t)', 'Ngày (33–48t)', 'Giờ (49+ tuổi)'];
    const pKeys = ['year', 'month', 'day', 'hour'];
    const pillarCardsHtml = pKeys.map((k, i) => {
      const p = bazi.pillars[k];
      const match = starMap.find(m => m.chi === p.chi);
      const stars = match ? match.stars : [];
      const cats = stars.filter(s => s.type === 'cat');
      const hungs = stars.filter(s => s.type === 'hung');

      return `
        <div class="domain-box" style="border-left:3.5px solid var(--brand-primary);padding:11px 14px;cursor:pointer" onclick="App.showChiStarsModal('${p.chi}')">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;flex-wrap:wrap;gap:6px">
            <span style="font-weight:800;font-size:0.88rem;color:var(--brand-primary)">Trụ ${pNames[i]}: <strong>${p.can} ${p.chi}</strong></span>
            <span class="chip" style="font-size:0.74rem;font-weight:700">✦ ${cats.length} Cát • ✖ ${hungs.length} Hung</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px">
            ${cats.map(s => `
              <span class="chip" style="background:#ecfdf5;color:#065f46;border-color:#a7f3d0;font-size:0.75rem;cursor:pointer" title="${s.desc}" onclick="event.stopPropagation();App.showNote('${s.name} (Cát Thần tại Địa Chi ${p.chi})','${s.desc.replace(/'/g, "\\'")}')">
                ✦ ${s.name}
              </span>
            `).join('')}
            ${hungs.map(s => `
              <span class="chip" style="background:#fef2f2;color:#991b1b;border-color:#fecaca;font-size:0.75rem;cursor:pointer" title="${s.desc}" onclick="event.stopPropagation();App.showNote('${s.name} (Sao Lưu Ý tại Địa Chi ${p.chi})','${s.desc.replace(/'/g, "\\'")}')">
                ✖ ${s.name}
              </span>
            `).join('')}
            ${stars.length === 0 ? '<span style="font-size:0.78rem;color:var(--text-muted)">Cung bình hòa, không có thần sát đặc biệt</span>' : ''}
          </div>
        </div>
      `;
    }).join('');

    const activeCats = activeChiObj.stars.filter(s => s.type === 'cat');
    const activeHungs = activeChiObj.stars.filter(s => s.type === 'hung');

    wrap.innerHTML = `
      <div class="star-radar-wrap" style="background:var(--bg-subtle);border:1.5px solid var(--border-gold);border-radius:14px;padding:16px 18px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
          <div>
            <h3 style="margin:0;font-size:1.05rem;color:var(--brand-primary)">
              🌌 Bản Đồ Vòng Tròn Thần Sát Bát Tự (26+ Cát Thần &amp; Hung Sát Trên 12 Địa Chi)
            </h3>
            <div style="font-size:0.81rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> Vòng tròn chia 12 Địa Chi như mặt đồng hồ. Những cung có chữ <strong>Trụ Năm / Tháng / Ngày / Giờ</strong> là sao đã có sẵn trong người bạn; những cung còn lại sẽ được kích hoạt khi bạn bước vào <strong>Đại Vận hoặc Năm Lưu Niên</strong> mang con giáp đó!
            </div>
          </div>
          <span class="chip active">Tổng 12 Cung: ✦ ${totalCatAll} Cát • ✖ ${totalHungAll} Hung</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px;align-items:start">
          <div style="display:flex;flex-direction:column;align-items:center;background:var(--bg-surface);border-radius:12px;padding:12px;border:1px solid var(--border-light);box-shadow:var(--shadow-sm)">
            <svg viewBox="0 0 380 380" style="width:100%;max-width:360px;height:auto">
              <circle cx="${cx}" cy="${cy}" r="175" fill="#fdfcf9" stroke="#ece8dd" stroke-width="1"/>
              <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,4"/>
              ${svgNodes}
              ${centerContent}
            </svg>
            <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:8px">
              ${starMap.map(m => `
                <button type="button" class="chip ${m.chi === activeChiObj.chi ? 'active' : ''}" style="cursor:pointer;font-size:0.75rem" onclick="App.showChiStarsModal('${m.chi}')">
                  ${m.chi} ${m.hasPillar ? '★' : ''} (${m.stars.length})
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
              📜 Thần Sát Đóng Trực Tiếp Tại 4 Trụ Của Bạn (Bấm vào từng sao để đọc giải nghĩa):
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${pillarCardsHtml}
            </div>
          </div>
        </div>

        <!-- Khung giải nghĩa chi tiết cung Địa Chi đang chọn -->
        <div id="star-radar-chi-detail" style="margin-top:16px;padding:14px 16px;border-radius:12px;background:var(--bg-surface);border:1.5px solid var(--brand-primary)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div style="font-size:0.95rem;font-weight:800;color:var(--brand-primary)">
              🔍 Chi Tiết Thần Sát Tại Cung Địa Chi <span style="text-decoration:underline">${activeChiObj.chi}</span>
              ${activeChiObj.hasPillar
                ? `<span class="chip active" style="margin-left:6px">Đang đóng tại Trụ ${activeChiObj.pillarLabels} (Có sẵn trong Mệnh)</span>`
                : `<span class="chip" style="margin-left:6px">Cung Lưu Động (Kích hoạt khi gặp năm/tháng/đại vận ${activeChiObj.chi})</span>`}
            </div>
            <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">✦ ${activeCats.length} Cát Thần • ✖ ${activeHungs.length} Hung Sát</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
            <div style="padding:10px 12px;border-radius:10px;background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.25)">
              <div style="font-weight:800;font-size:0.84rem;color:#15803d;margin-bottom:6px">✦ Sao Tốt / Quý Nhân (${activeCats.length} sao):</div>
              ${activeCats.length > 0 ? activeCats.map(s => `
                <div style="font-size:0.82rem;margin-bottom:6px;line-height:1.5">
                  <strong>${s.badge || '✦'} ${s.name}:</strong> ${s.desc}
                </div>
              `).join('') : '<div style="font-size:0.81rem;color:var(--text-muted)">Không có Cát Thần đóng tại cung này.</div>'}
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.25)">
              <div style="font-weight:800;font-size:0.84rem;color:#dc2626;margin-bottom:6px">✖ Sao Cần Lưu Ý / Quyền Sát (${activeHungs.length} sao):</div>
              ${activeHungs.length > 0 ? activeHungs.map(s => `
                <div style="font-size:0.82rem;margin-bottom:6px;line-height:1.5">
                  <strong>${s.badge || '✖'} ${s.name}:</strong> ${s.desc}
                </div>
              `).join('') : '<div style="font-size:0.81rem;color:var(--text-muted)">Không có Hung Sát đáng ngại tại cung này.</div>'}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Render Bản Đồ Giải Mã Tứ Trụ Bát Tự Trực Quan & 8 Trụ Cột Chuyên Sâu
   */
  function renderBaziMasterGuideUI(bazi) {
    const guide = DeepAnalysisEngine.generateBaziMasterGuide(bazi);

    // 1. Render Chân Dung Hình Tượng Nhật Chủ & Giải Mã 4 Trụ Cuộc Đời (Bước 1)
    const storyEl = document.getElementById('bazi-four-pillars-story');
    if (storyEl) {
      storyEl.innerHTML = `
        <div class="deep-school-block" style="margin-bottom:0;background:linear-gradient(135deg,#fffdf9,#f8f5ec)">
          <div class="deep-school-header">
            <div>
              <h3>🌟 Chân Dung Hình Tượng Nhật Chủ: ${guide.archetype.image}</h3>
              <div class="school-classic">${guide.archetype.nature}</div>
            </div>
            <span class="chip active">Cách Cục: ${bazi.schools.cachCuc.name}</span>
          </div>

          <div style="font-size:0.88rem;color:var(--text-body);margin-bottom:14px;padding:10px 14px;background:#ffffff;border-radius:10px;border-left:4px solid var(--brand-primary)">
            <strong>💡 Bí quyết cốt tủy của Nhật Chủ ${bazi.pillars.day.can}:</strong> ${guide.archetype.secret}
          </div>

          <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
            🗺️ Giải Mã Ý Nghĩa 4 Trụ Qua 4 Giai Đoạn Cuộc Đời &amp; Cung Vị Lục Thân (Dễ Hiểu Từ Gốc Đến Ngọn):
          </h4>
          <div class="deep-domains-grid">
            ${guide.fourPillarsStory.map(fp => `
              <div class="domain-box" style="background:#ffffff">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                  <h4 style="margin-bottom:0">${fp.stage}</h4>
                  <span class="chip" style="font-size:0.75rem;background:var(--bg-subtle)">Trụ: ${fp.canChi} • ${fp.napAm}</span>
                </div>
                <div style="font-size:0.78rem;font-weight:700;color:#0f766e;margin-bottom:6px">
                  📍 ${fp.palaceRole} (${fp.thapThan})
                </div>
                <p>${formatBold(fp.meaning)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // 2. Render 5 Thẻ Ngũ Thần Định Mệnh (Mỗi Thần Đúng 1 Hành Duy Nhất - Bước 2)
    const fiveGodsEl = document.getElementById('bazi-five-gods-cards');
    if (fiveGodsEl && guide.fiveGodsList.length > 0) {
      const selGodKey = currentState.selectedGodEncycKey || 'dung';
      const borderMap = {
        dung: '2px solid #15803d',
        hy: '2px solid #0f766e',
        nhan: '1.5px solid #94a3b8',
        ky: '2px solid #dc2626',
        cuu: '1.5px solid #f59e0b'
      };
      const bgMap = {
        dung: '#f0fdf4',
        hy: '#f0fdfa',
        nhan: '#ffffff',
        ky: '#fef2f2',
        cuu: '#fffbeb'
      };
      fiveGodsEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="font-size:0.98rem;font-weight:800;color:var(--brand-primary);margin:0">
            🎯 Phân Định Chính Xác 5 Hành Ứng Với 5 Thần (1 Dụng Thần Duy Nhất &amp; 1 Hỷ Thần Duy Nhất):
          </h4>
          <span style="font-size:0.8rem;color:#0f766e;font-weight:700">
            👇 Nhấn vào từng thẻ Thần bên dưới để tra cứu chi tiết 18 lĩnh vực đời sống của Hành đó!
          </span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:12px">
          ${guide.fiveGodsList.map(g => `
            <div data-godcard="${g.key}" style="cursor:pointer;transition:all 0.16s ease;padding:14px;border-radius:12px;border:${borderMap[g.key]};background:${bgMap[g.key]};box-shadow:${selGodKey === g.key ? '0 0 0 3px rgba(180,83,9,0.28)' : 'none'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <strong style="font-size:0.86rem;color:var(--text-main)">${g.label}</strong>
                <span class="el-badge el-${g.element}" style="font-size:0.82rem">${g.element} (${g.pct}%)</span>
              </div>
              <div style="font-size:0.77rem;font-weight:700;color:var(--brand-primary);margin-bottom:6px">
                ${g.role} • ${g.badge}
              </div>
              <p style="font-size:0.82rem;color:var(--text-body);line-height:1.55;margin:0">${formatBold(g.desc)}</p>
              <div style="margin-top:8px;font-size:0.76rem;font-weight:800;color:var(--brand-primary);text-align:right">
                ${selGodKey === g.key ? '📖 Đang hiển thị 18 lĩnh vực bên dưới ▼' : '🔍 Xem 18 lĩnh vực hành ' + g.element + ' ➔'}
              </div>
            </div>
          `).join('')}
        </div>
      `;

      fiveGodsEl.querySelectorAll('[data-godcard]').forEach(card => {
        card.addEventListener('click', () => {
          currentState.selectedGodEncycKey = card.dataset.godcard;
          renderBaziMasterGuideUI(currentState.bazi);
          document.getElementById('bazi-five-gods-encyclopedia')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }

    // 2b. Render Bách Khoa Toàn Thư 18 Lĩnh Vực Vạn Vật Loại Tượng Của 5 Thần
    renderFiveGodsEncyclopediaUI(bazi);

    // 3. Render 8 Chuyên Đề Luận Giải Tứ Trụ Bát Tự Chuyên Sâu & Dễ Hiểu (Bước 3)
    const filterEl = document.getElementById('bazi-domain-filter');
    const domainsContainer = document.getElementById('bazi-master-domains');
    if (filterEl && domainsContainer) {
      const selId = currentState.selectedBaziDomainId || guide.eightDeepDomains[0]?.id || 'all';
      filterEl.innerHTML = [
        ...guide.eightDeepDomains.map(d => ({ id: d.id, label: d.tabLabel })),
        { id: 'all', label: '📑 Xem Đầy Đủ Cả 8 Lĩnh Vực Cùng Lúc' }
      ].map(item => `
        <button type="button" class="school-tab-btn ${selId === item.id ? 'active' : ''}" data-bdomain="${item.id}">
          ${item.label}
        </button>
      `).join('');

      filterEl.querySelectorAll('[data-bdomain]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentState.selectedBaziDomainId = btn.dataset.bdomain;
          renderBaziMasterGuideUI(currentState.bazi);
        });
      });

      const visibleDomains = selId === 'all'
        ? guide.eightDeepDomains
        : guide.eightDeepDomains.filter(d => d.id === selId);

      const quickOverview8GridHtml = `
        <div style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="font-size:0.84rem;color:var(--brand-primary)">⚡ Bảng Tóm Tắt Nhanh 8 Trụ Cột Đời Người (Bấm vào thẻ bất kỳ để đọc luận giải chuyên sâu):</strong>
            <span style="font-size:0.74rem;color:var(--text-muted)">💡 Đang mở: ${selId === 'all' ? 'Tất cả 8 lĩnh vực' : (visibleDomains[0]?.tabLabel || '')}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:8px">
            ${guide.eightDeepDomains.map(d => {
              const isAct = selId === d.id;
              return `
                <div data-qdomain="${d.id}" style="cursor:pointer;padding:8px 10px;border-radius:9px;background:${isAct ? '#fffbeb' : 'var(--bg-surface)'};border:${isAct ? '2px solid var(--brand-primary)' : '1px solid var(--border-light)'};transition:all 0.15s">
                  <div style="font-size:0.79rem;font-weight:800;color:${isAct ? 'var(--brand-primary)' : 'var(--text-main)'}">${d.tabLabel}</div>
                  <div style="font-size:0.73rem;color:#0f766e;font-weight:700;margin-top:2px">✦ ${d.summaryBadge}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      domainsContainer.innerHTML = `
        ${quickOverview8GridHtml}
        <div class="deep-domains-grid">
          ${visibleDomains.map(d => `
            <div class="domain-box" style="${visibleDomains.length === 1 ? 'grid-column: 1 / -1;border:2px solid var(--border-gold);' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <h4 style="margin-bottom:0">${d.title}</h4>
                <span class="chip" style="font-size:0.74rem;background:#ffffff;border-color:var(--border-gold);color:var(--brand-primary)">${d.summaryBadge}</span>
              </div>
              <p>${formatBold(d.content)}</p>
            </div>
          `).join('')}
        </div>
      `;

      domainsContainer.querySelectorAll('[data-qdomain]').forEach(card => {
        card.addEventListener('click', () => {
          currentState.selectedBaziDomainId = card.dataset.qdomain;
          renderBaziMasterGuideUI(currentState.bazi);
        });
      });
    }

    // 4. Render Bước 4: Hệ Thống 7 Chuyên Đề Giải Mã Bát Tự Đỉnh Cao & Thực Chiến
    renderBaziAdvanced7ModulesUI(bazi);
  }

  /**
   * Render Bách Khoa Toàn Thư Vạn Vật Loại Tượng 18 Lĩnh Vực Cho 5 Thần Định Mệnh
   * (Màu sắc, Đồ ăn, Con vật, Cây cối, Công việc, Tính cách, Phương hướng, Con số, Thời gian, Đá quý, Kiến trúc, Cơ thể, Thể thao, Chữ viết...)
   */
  function renderFiveGodsEncyclopediaUI(bazi) {
    const container = document.getElementById('bazi-five-gods-encyclopedia');
    if (!container) return;

    const encycList = DeepAnalysisEngine.generateFiveGodsEncyclopedia(bazi);
    if (!encycList || encycList.length === 0) return;

    const selGodKey = currentState.selectedGodEncycKey || 'dung';
    const selGroup = currentState.selectedGodEncycGroup || 'all';

    const godTabs = [
      ...encycList.map(g => ({
        key: g.key,
        label: `${g.label.split(' (')[0]}: Hành ${g.element} ${g.encyc.symbol}`
      })),
      { key: 'all', label: '📑 Xem Đầy Đủ Cả 5 Thần (5 Hành)' }
    ];

    const groupTabs = [
      { id: 'all', label: '🌟 Tất Cả 18 Lĩnh Vực (Đầy Đủ Nhất)' },
      { id: 'lifestyle', label: '🎨 Màu Sắc • Đồ Ăn • Con Vật • Cây Cối • Đá Quý • Vật Dụng' },
      { id: 'career', label: '💼 Công Việc • Tính Cách • Quý Nhân Kết Giao' },
      { id: 'fengshui', label: '🧭 Phương Hướng • Con Số • Mùa/Giờ • Nhà Ở • Thời Tiết' },
      { id: 'health', label: '🫀 Cơ Thể Đông Y • Thể Thao • Chữ Viết Đặt Tên' }
    ];

    const visibleGods = selGodKey === 'all'
      ? encycList
      : encycList.filter(g => g.key === selGodKey);

    container.innerHTML = `
      <div class="deep-school-block" style="margin-bottom:0;background:linear-gradient(135deg,#fffdf9,#f7f4eb);border:1.5px solid var(--border-gold)">
        <div class="deep-school-header">
          <div>
            <h3>📚 Từ Điển Vạn Vật Loại Tượng Ngũ Hành Ứng Với 5 Thần (18 Lĩnh Vực: Màu Sắc • Đồ Ăn • Con Vật • Công Việc • Tính Cách • Phong Thủy...)</h3>
            <div class="school-classic">Tra cứu chi tiết từng Hành của Dụng Thần, Hỷ Thần, Nhàn Thần, Kỵ Thần, Cừu Thần để biết chính xác thứ gì nên nạp vào đời sống và thứ gì nên tiết chế</div>
          </div>
        </div>

        <!-- Thanh chọn Thần (Dụng / Hỷ / Nhàn / Kỵ / Cừu) -->
        <div style="margin-bottom:10px">
          <div style="font-size:0.8rem;font-weight:800;color:var(--brand-primary);margin-bottom:6px">
            1️⃣ Chọn Thần &amp; Ngũ Hành muốn tra cứu chi tiết:
          </div>
          <div class="school-selector-bar" style="margin-bottom:8px" id="god-encyc-tabs">
            ${godTabs.map(t => `
              <button type="button" class="school-tab-btn ${selGodKey === t.key ? 'active' : ''}" data-godkey="${t.key}">
                ${t.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Thanh lọc nhanh Nhóm Lĩnh Vực -->
        <div style="margin-bottom:14px">
          <div style="font-size:0.8rem;font-weight:800;color:#0f766e;margin-bottom:6px">
            2️⃣ Lọc nhanh theo nhóm lĩnh vực đời sống:
          </div>
          <div class="school-selector-bar" style="margin-bottom:0" id="god-group-tabs">
            ${groupTabs.map(gt => `
              <button type="button" class="chip ${selGroup === gt.id ? 'active' : ''}" data-godgroup="${gt.id}" style="font-size:0.78rem">
                ${gt.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Nội dung chi tiết 18 lĩnh vực của Thần đang chọn (Kèm Tóm Tắt Nhanh 6 Yếu Tố & Nút Thu Gọn / Mở Rộng Thông Minh) -->
        ${visibleGods.map(g => {
          const filteredDomains = selGroup === 'all'
            ? g.encyc.domains
            : g.encyc.domains.filter(d => d.group === selGroup);

          const quickIds = ['colors', 'career', 'food', 'directions', 'numbers', 'materials'];
          const quickDomains = g.encyc.domains.filter(d => quickIds.includes(d.id));
          const isExpanded = Boolean(currentState.isFiveGodsEncycExpanded);

          return `
            <div style="margin-top:14px;padding:16px;border-radius:12px;background:#ffffff;border:2px solid ${g.policy.actionBorder}">
              <div style="padding:12px 16px;border-radius:10px;background:${g.policy.actionBg};border-left:5px solid ${g.policy.actionColor};margin-bottom:14px">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
                  <strong style="font-size:0.98rem;color:${g.policy.actionColor}">
                    ${g.policy.actionTitle}
                  </strong>
                  <span class="el-badge el-${g.element}" style="font-size:0.9rem">
                    ${g.encyc.symbol} Hành ${g.element} (${g.encyc.han}) — ${g.role}
                  </span>
                </div>
                <div style="font-size:0.86rem;color:var(--text-body);line-height:1.6">
                  <div>• <strong>Bản chất Hành ${g.element} (${g.encyc.classicName}):</strong> ${formatBold(g.encyc.essenceSummary)}</div>
                  <div style="margin-top:4px">• <strong>Nguyên tắc ứng dụng cho bạn:</strong> ${formatBold(g.policy.actionAdvice)}</div>
                </div>
              </div>

              <!-- Bảng Tóm Tắt Nhanh 6 Yếu Tố Cốt Lõi (Đọc Trong 15 Giây) -->
              <div style="margin-bottom:12px;padding:12px 14px;background:#f8fafc;border-radius:10px;border:1px solid var(--border-light)">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
                  <strong style="font-size:0.86rem;color:var(--brand-primary)">⚡ Tóm Tắt Nhanh 6 Yếu Tố Ứng Dụng Hàng Ngày Của Hành ${g.element}:</strong>
                  <button type="button" class="btn btn-secondary" style="font-size:0.78rem;padding:5px 12px;border-radius:8px;cursor:pointer;font-weight:700" onclick="App.toggleFiveGodsEncycCollapse()">
                    ${isExpanded ? '🔼 Thu Gọn Bớt Chi Tiết 18 Lĩnh Vực' : `📖 Mở Rộng Đầy Đủ ${filteredDomains.length} Lĩnh Vực Chi Tiết ▼`}
                  </button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">
                  ${quickDomains.map(qd => `
                    <div style="padding:8px 10px;background:#ffffff;border-radius:8px;border:1px solid var(--border-light);font-size:0.79rem;line-height:1.45">
                      <div style="font-weight:800;color:var(--brand-primary);margin-bottom:2px">${qd.icon} ${qd.title.replace(/^\d+\.\s*/, '')}</div>
                      <div style="color:var(--text-body)">${formatBold(qd.items[0] || '')}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Khối 18 Lĩnh Vực Chi Tiết (Mở Rộng / Thu Gọn) -->
              <div style="display:${isExpanded ? 'block' : 'none'}">
                <div class="deep-domains-grid">
                  ${filteredDomains.map(dom => `
                    <div class="domain-box" style="background:#fcfbf7;border:1px solid var(--border-light)">
                      <h4 style="font-size:0.92rem;color:var(--brand-primary);margin-bottom:8px">
                        ${dom.icon} ${dom.title} (Hành ${g.element})
                      </h4>
                      <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                        ${dom.items.map(line => `<div style="margin-bottom:5px">• ${formatBold(line)}</div>`).join('')}
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-godkey]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.selectedGodEncycKey = btn.dataset.godkey;
        renderBaziMasterGuideUI(currentState.bazi);
      });
    });

    container.querySelectorAll('[data-godgroup]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.selectedGodEncycGroup = btn.dataset.godgroup;
        renderFiveGodsEncyclopediaUI(currentState.bazi);
      });
    });
  }

  function renderBaziAdvanced7ModulesUI(bazi) {
    const filterEl = document.getElementById('bazi-adv7-filter');
    const contentEl = document.getElementById('bazi-adv7-content');
    if (!filterEl || !contentEl) return;

    const modules = DeepAnalysisEngine.generateBaziAdvanced7Modules(bazi);
    const selModId = currentState.selectedBaziAdv7Id || modules[0].id;

    filterEl.innerHTML = [
      ...modules.map(m => ({ id: m.id, label: m.tabLabel })),
      { id: 'all', label: '📑 Xem Tất Cả 7 Chuyên Đề Cùng Lúc' }
    ].map(item => `
      <button type="button" class="school-tab-btn ${selModId === item.id ? 'active' : ''}" data-adv7="${item.id}">
        ${item.label}
      </button>
    `).join('');

    filterEl.querySelectorAll('[data-adv7]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.selectedBaziAdv7Id = btn.dataset.adv7;
        renderBaziAdvanced7ModulesUI(currentState.bazi);
      });
    });

    const visibleMods = selModId === 'all'
      ? modules
      : modules.filter(m => m.id === selModId);

    contentEl.innerHTML = visibleMods.map(mod => renderSingleAdv7Module(mod, bazi)).join('');
  }

  function renderSingleAdv7Module(mod, bazi) {
    let bodyHtml = '';

    // 1. Ma Trận 10 Thập Thần
    if (mod.id === 'mod-tengods') {
      bodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:14px">
          <div style="padding:12px 15px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac">
            <div style="font-size:0.78rem;font-weight:800;color:#15803d">🌟 SAO CHỦ ĐẠO MẠNH NHẤT TRONG MỆNH</div>
            <div style="font-size:1.02rem;font-weight:800;color:var(--text-main);margin:4px 0">
              ${mod.dominantGod.name} (${mod.dominantGod.pct}%) • Hành ${mod.dominantGod.elem}
            </div>
            <div style="font-size:0.83rem;color:var(--text-body)">${mod.dominantGod.psyche}</div>
          </div>
          <div style="padding:12px 15px;border-radius:10px;background:#f0fdfa;border:1px solid #99f6e4">
            <div style="font-size:0.78rem;font-weight:800;color:#0f766e">✨ SAO PHỤ TRỢ THỨ HAI</div>
            <div style="font-size:1.02rem;font-weight:800;color:var(--text-main);margin:4px 0">
              ${mod.secondGod.name} (${mod.secondGod.pct}%) • Hành ${mod.secondGod.elem}
            </div>
            <div style="font-size:0.83rem;color:var(--text-body)">${mod.secondGod.psyche}</div>
          </div>
          <div style="padding:12px 15px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a">
            <div style="font-size:0.78rem;font-weight:800;color:#b45309">🔍 SAO KHUYẾT / ÍT XUẤT HIỆN NHẤT</div>
            <div style="font-size:1.02rem;font-weight:800;color:var(--text-main);margin:4px 0">
              ${mod.weakestGod.name} (${mod.weakestGod.pct}%) • Hành ${mod.weakestGod.elem}
            </div>
            <div style="font-size:0.83rem;color:var(--text-body)">${mod.weakestGod.blindSpot}</div>
          </div>
        </div>

        <div class="deep-domains-grid">
          ${mod.items.map(it => `
            <div class="domain-box" style="background:#ffffff;border:${it.isFav ? '1.5px solid #0f766e' : '1px solid var(--border-light)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                <div>
                  <strong style="font-size:0.95rem;color:var(--text-main);cursor:pointer" onclick="App.lookup('${it.name}')">
                    ${it.name} (${it.group})
                  </strong>
                  <span class="el-badge el-${it.elem}" style="margin-left:6px">${it.elem}</span>
                </div>
                <span class="chip" style="font-size:0.74rem;padding:3px 9px">${it.godRoleBadge}</span>
              </div>

              <div class="el-bar-row" style="margin:8px 0">
                <div class="el-bar-header" style="font-size:0.8rem">
                  <span>Năng lượng định lượng: <strong>${it.pct}%</strong></span>
                  <span>Hiện diện: <strong>${it.count} vị trí</strong> ${it.locations.length ? `(${it.locations.join(', ')})` : '(Ẩn khí)'}</span>
                </div>
                <div class="el-bar-track">
                  <div class="el-bar-fill" style="width:${Math.min(100, Math.max(4, it.pct * 2.5))}%;background:${bazi.strengthAnalysis.ELEMENT_COLORS[it.elem]}"></div>
                </div>
              </div>

              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div>• <strong>Khí chất tâm lý:</strong> ${it.psyche}</div>
                <div style="color:var(--text-muted);margin-top:3px">• <strong>Lưu ý cân bằng:</strong> ${it.blindSpot}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 2. Trình Khám Nghiệm Tứ Đại Mộ Khố
    else if (mod.id === 'mod-tombs') {
      bodyHtml = `
        <div class="deep-domains-grid">
          ${mod.tombCards.map(tb => `
            <div class="domain-box" style="background:${tb.isPresent ? '#fffdf7' : '#ffffff'};border:${tb.isPresent ? '2px solid #b45309' : '1px solid var(--border-light)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <h4 style="margin:0;font-size:1rem">
                  🏛️ Địa Chi ${tb.chi} — ${tb.nickname}
                </h4>
                <span class="chip ${tb.isPresent ? 'active' : ''}" style="font-size:0.75rem">
                  ${tb.isPresent ? `✓ Có trong mệnh (${tb.presentPillars.join(', ')})` : 'Chờ Đại Vận / Lưu Niên tới'}
                </span>
              </div>

              <div style="margin-bottom:8px;padding:7px 11px;border-radius:8px;background:${tb.roleInfo.code === 'TAI_KHO' ? '#fef3c7' : 'var(--bg-subtle)'};font-size:0.84rem;font-weight:700;color:var(--brand-primary)">
                ${tb.roleInfo.badge} ${tb.isFavTomb ? ' • 🌟 Kho chứa Dụng/Hỷ Thần!' : ''}
              </div>

              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                <div>• <strong>Ý nghĩa với mệnh bạn:</strong> ${formatBold(tb.roleInfo.desc)}</div>
                <div>• <strong>Tàng Can ẩn trong kho ${tb.chi}:</strong> ${tb.hiddenStems}</div>
                <div>• <strong>Chìa khóa mở kho (Lục xung):</strong> Chữ <strong>${tb.clashKey}</strong> (${tb.clashRelation}). ${tb.isAlreadyOpenedInNatal ? '<strong style="color:#15803d">✨ Kho này đã được xung mở sẵn ngay trong 4 trụ nguyên cục!</strong>' : ''}</div>
                <div>• <strong>Đại Vận 10 năm kích hoạt kho:</strong> <strong style="color:var(--brand-primary)">${(tb.openDaiVans && tb.openDaiVans.length) ? tb.openDaiVans.join(' • ') : 'Theo Lưu Niên mở khóa'}</strong></div>
                <div style="margin-top:6px">• <strong>Các năm Lưu Niên tra chìa khóa mở kho (Nhấn để xem luận giải năm):</strong></div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">
                  ${(tb.openYearObjs || []).map(yo => `
                    <button type="button" class="chip" style="font-size:0.75rem;padding:3px 9px;color:#0f766e;border-color:#0f766e;background:#f0fdfa" onclick="App.jumpToMilestoneYear(${yo.year})">
                      🗝️ ${yo.label}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 3. Sơ Đồ Dòng Chảy Sinh - Khắc & Thông Quan Dụng Thần
    else if (mod.id === 'mod-flow') {
      bodyHtml = `
        <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
          🔄 Sơ Đồ Vòng Tuần Hoàn Tương Sinh 5 Hành Trong Lá Số Của Bạn:
        </div>
        <div class="flow-cycle-bar">
          ${mod.cycleOrder.map((node, idx) => `
            <div class="flow-node" style="border-color:${node.elem === bazi.schools.phuUc.dungSingle ? '#15803d' : 'var(--border-light)'};background:${node.elem === bazi.schools.phuUc.dungSingle ? '#f0fdf4' : 'var(--bg-subtle)'}">
              <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">${node.role}</div>
              <div style="font-size:1.05rem;font-weight:800;margin:3px 0" class="text-${node.elem}">
                Hành ${node.elem} (${node.pct}%)
              </div>
              <div style="font-size:0.72rem;font-weight:700;color:${node.elem === bazi.schools.phuUc.dungSingle ? '#15803d' : (node.elem === bazi.schools.phuUc.hySingle ? '#0f766e' : 'var(--text-muted)')}">
                ${node.elem === bazi.schools.phuUc.dungSingle ? '🎯 Dụng Thần' : (node.elem === bazi.schools.phuUc.hySingle ? '✨ Hỷ Thần' : 'Mắt xích luân chuyển')}
              </div>
            </div>
            ${idx < mod.cycleOrder.length - 1 ? '<div class="flow-arrow">➔ Sinh ➔</div>' : ''}
          `).join('')}
        </div>

        <div class="deep-domains-grid">
          ${mod.conflicts.map(cf => `
            <div class="domain-box" style="grid-column: 1 / -1;background:#ffffff">
              <h4>${cf.name}</h4>
              <p>${formatBold(`• **Chẩn đoán nút thắt năng lượng:** ${cf.problem}\n• **Pháp Thông Quan (Hành Cầu Nối = ${cf.bridgeElem}):** ${cf.solution}`)}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 4. Bảng Giải Mã Chi Tiết Lục Thân Bát Tự
    else if (mod.id === 'mod-relatives') {
      bodyHtml = `
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th style="min-width:140px">Lục Thân</th>
                <th style="min-width:155px">Cung Vị &amp; Sao Đại Diện</th>
                <th style="min-width:130px">Tương Tác Dụng/Hỷ</th>
                <th>Luận Giải Chi Tiết Mối Quan Hệ &amp; Nhân Duyên</th>
              </tr>
            </thead>
            <tbody>
              ${mod.relatives.map(r => `
                <tr>
                  <td><strong style="color:var(--brand-primary);font-size:0.9rem">${r.kin}</strong></td>
                  <td>
                    <div><strong>${r.palace}</strong></div>
                    <div style="font-size:0.78rem;color:var(--text-muted)">${r.starName}</div>
                  </td>
                  <td>
                    <span class="el-badge el-${r.elem}">${r.elem}</span>
                    <div style="font-size:0.76rem;font-weight:700;margin-top:4px;color:${r.isHelpful ? '#15803d' : '#64748b'}">
                      ${r.isHelpful ? '🌟 Quý Nhân Trợ Mệnh' : '⚖️ Bình Hòa / Tự Lập'}
                    </div>
                  </td>
                  <td>${formatBold(r.analysis)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 5. Ma Trận Chấm Điểm 6 Mô Hình Kiếm Tiền & Lập Nghiệp
    else if (mod.id === 'mod-wealthmodels') {
      bodyHtml = `
        <div class="deep-domains-grid">
          ${mod.models.map((m, idx) => `
            <div class="domain-box" style="background:${idx === 0 ? '#fffdf5' : '#ffffff'};border:${idx === 0 ? '2px solid #b45309' : '1px solid var(--border-light)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
                <h4 style="margin:0">${m.icon} ${m.name}</h4>
                <span class="chip ${idx === 0 ? 'active' : ''}" style="font-weight:800">${m.score}/100 điểm ${idx === 0 ? '🏆 Số 1' : `#${idx + 1}`}</span>
              </div>
              <div style="font-size:0.77rem;color:#0f766e;font-weight:700;margin-bottom:6px">
                Tổ hợp sao kích hoạt: ${m.formula}
              </div>
              <div class="el-bar-track" style="margin-bottom:10px">
                <div class="el-bar-fill" style="width:${m.score}%;background:${idx === 0 ? '#b45309' : (idx === 1 ? '#0f766e' : '#64748b')}"></div>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div>• <strong>Đặc trưng mô hình:</strong> ${m.desc}</div>
                <div style="margin-top:4px">• <strong>Chiến lược thực thi:</strong> ${formatBold(m.actionTip)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 6. Chẩn Đoán Đông Y Mệnh Lý — Cân Bằng Hàn Nhiệt Táo Thấp & Ngũ Tạng
    else if (mod.id === 'mod-dongy') {
      bodyHtml = `
        <div class="two-col-grid" style="margin-bottom:14px">
          <div class="domain-box" style="background:#ffffff">
            <h4>🌡️ Trục Cân Bằng Hàn (Lạnh) ↔ Nhiệt (Nóng): ${mod.tempScore}/100</h4>
            <div style="font-size:0.84rem;font-weight:700;color:var(--brand-primary);margin-bottom:6px">${mod.tempState}</div>
            <div class="climate-meter-track">
              <div class="climate-meter-thumb" style="left:${mod.tempScore}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted)">
              <span>❄️ 0% Hàn Lạnh (Thủy thịnh)</span>
              <span>⚖️ 50% Quân Bình</span>
              <span>🔥 100% Nóng Nhiệt (Hỏa thịnh)</span>
            </div>
          </div>

          <div class="domain-box" style="background:#ffffff">
            <h4>💧 Trục Cân Bằng Thấp (Ẩm) ↔ Táo (Khô): ${mod.moistureScore}/100</h4>
            <div style="font-size:0.84rem;font-weight:700;color:#0f766e;margin-bottom:6px">${mod.moistureState}</div>
            <div class="climate-meter-track" style="background:linear-gradient(90deg, #0ea5e9 0%, #10b981 50%, #d97706 100%)">
              <div class="climate-meter-thumb" style="left:${mod.moistureScore}%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted)">
              <span>🌧️ 0% Hàn Thấp (Ẩm ướt)</span>
              <span>⚖️ 50% Quân Bình</span>
              <span>☀️ 100% Khô Táo (Hỏa/Táo Thổ)</span>
            </div>
          </div>
        </div>

        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Ngũ Hành</th>
                <th>Hệ Thống Tạng Phủ Đông Y</th>
                <th>Bộ Phận Biểu Hiện</th>
                <th>Trạng Thái Khí</th>
                <th>Pháp Dưỡng Sinh &amp; Thực Dưỡng Cá Nhân Hóa</th>
              </tr>
            </thead>
            <tbody>
              ${mod.fiveOrgansTable.map(row => `
                <tr>
                  <td><span class="el-badge el-${row.element}">${row.element} (${row.pct}%)</span></td>
                  <td><strong>${row.organ}</strong></td>
                  <td>${row.bodyParts}</td>
                  <td><strong>${row.status}</strong></td>
                  <td>${row.advice}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 7. Dòng Thời Gian Các Năm Bước Ngoặt Lớn Trong Đời
    else if (mod.id === 'mod-timeline') {
      const renderMilestoneCard = (ms) => `
        <div class="domain-box" style="background:${ms.category === 'golden' ? '#f0fdf4' : (ms.category === 'wealth' ? '#fffdf5' : '#ffffff')};border-left:4px solid ${ms.category === 'golden' ? '#15803d' : (ms.category === 'wealth' ? '#b45309' : '#0284c7')}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
            <div>
              <strong style="font-size:0.96rem;color:var(--text-main)">
                Năm ${ms.year} (${ms.canChi}) • ${ms.age} tuổi
              </strong>
              <span class="el-badge el-${ms.canElement}" style="margin-left:4px">${ms.canElement}</span>
              <span class="el-badge el-${ms.chiElement}">${ms.chiElement}</span>
            </div>
            <button type="button" class="chip" style="font-size:0.74rem;padding:3px 9px;color:var(--brand-primary);border-color:var(--border-gold)" onclick="App.jumpToMilestoneYear(${ms.year})">
              🔍 Xem luận giải sâu năm ${ms.year}
            </button>
          </div>
          <div style="font-size:0.77rem;color:var(--text-muted);margin-bottom:6px">
            Thuộc ${ms.daiVanLabel} • Chủ tinh Lưu Niên: <strong>${ms.thapThan}</strong>
          </div>
          <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
            ${ms.reasons.map(r => `<div>${formatBold(r)}</div>`).join('')}
          </div>
        </div>
      `;

      bodyHtml = `
        <div class="two-col-grid">
          <div>
            <h4 style="font-size:0.95rem;font-weight:800;color:#475569;margin-bottom:10px">
              🕰️ Nghiệm Lý Các Mốc Bước Ngoặt Đã Qua (Trước 2026):
            </h4>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${mod.pastMilestones.length > 0
                ? mod.pastMilestones.map(renderMilestoneCard).join('')
                : '<div class="domain-box">Giai đoạn thiếu thời vận trình êm đềm, ít biến động xung kích lớn.</div>'}
            </div>
          </div>

          <div>
            <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
              🚀 Dự Báo Các Năm Đỉnh Cao &amp; Bước Ngoặt Sắp Tới (Từ 2026 Trở Đi):
            </h4>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${mod.futureMilestones.length > 0
                ? mod.futureMilestones.map(renderMilestoneCard).join('')
                : '<div class="domain-box">Các chu kỳ tới vận khí ổn định theo dòng chảy Đại Vận.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="deep-school-block" style="margin-bottom:16px">
        <div class="deep-school-header">
          <div>
            <h3>${mod.title}</h3>
          </div>
          <span class="chip active">${mod.badge}</span>
        </div>

        <div class="easy-tip-box" style="margin-bottom:14px">
          💡 <strong>Hiểu đơn giản:</strong> ${formatBold(mod.easySummary)}
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  function renderFiveElementRadar(sa) {
    const svg = document.getElementById('bazi-radar-svg');
    if (!svg) return;
    const cx = 155, cy = 145, maxR = 92;
    const els = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
    const angles = els.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / 5);

    let gridHtml = '';
    [0.25, 0.5, 0.75, 1].forEach(level => {
      const pts = angles.map(a => `${cx + Math.cos(a) * maxR * level},${cy + Math.sin(a) * maxR * level}`).join(' ');
      gridHtml += `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
    });

    angles.forEach((a, i) => {
      const x = cx + Math.cos(a) * maxR;
      const y = cy + Math.sin(a) * maxR;
      const lx = cx + Math.cos(a) * (maxR + 30);
      const ly = cy + Math.sin(a) * (maxR + 24);
      const elName = els[i];
      gridHtml += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#cbd5e1" stroke-dasharray="3,3"/>`;
      gridHtml += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="${sa.ELEMENT_COLORS[elName]}" font-size="12" font-weight="bold">${elName} (${sa.percentages[elName]}%)</text>`;
    });

    const dataPts = angles.map((a, i) => {
      const pct = Math.min(100, Math.max(10, sa.percentages[els[i]] * 1.9));
      const r = (pct / 100) * maxR;
      return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
    }).join(' ');

    gridHtml += `<polygon points="${dataPts}" fill="rgba(180, 83, 9, 0.22)" stroke="#b45309" stroke-width="2.5"/>`;
    svg.innerHTML = gridHtml;
  }

  function renderStrengthBars(sa, phuUc) {
    const container = document.getElementById('bazi-strength-details');
    const els = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
    const roleMap = {
      [sa.dmElem]: 'Tỷ Kiếp (Đồng đội • Tự lực cánh sinh)',
      [sa.anElem]: 'Ấn Tinh (Học vấn • Quý nhân • Mẹ)',
      [sa.thucElem]: 'Thực Thương (Trí tuệ • Tài năng • Con cái)',
      [sa.taiElem]: 'Tài Tinh (Tiền bạc • Tài sản • Vợ/Cha)',
      [sa.quanElem]: 'Quan Sát (Sự nghiệp • Chức vụ • Chồng)'
    };

    const isStrong = sa.selfPartyPct >= 50;

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div>
          <span style="font-size:0.86rem;color:var(--text-muted)">Trạng Thái Năng Lượng Bản Thân (Nhật Chủ):</span>
          <strong style="font-size:1.05rem;color:var(--brand-primary);margin-left:6px">${sa.state}</strong>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <span class="chip" title="Sinh vào tháng mùa giúp bản mệnh mạnh hay yếu">${sa.dacLenh ? '✓ Đắc Lệnh (Sinh đúng mùa vượng)' : '✗ Thất Lệnh (Sinh trái mùa)'}</span>
          <span class="chip" title="Số lượng gốc rễ hỗ trợ dưới Địa Chi">${sa.dacDia ? `✓ Đắc Địa (Có ${sa.rootCount} gốc rễ vững)` : `✗ Ít Gốc Rễ (${sa.rootCount} căn)`}</span>
          <span class="chip" title="Số lượng chữ đồng minh trên Thiên Can">${sa.dacThe ? '✓ Đắc Thế (Nhiều đồng minh)' : '✗ Tự Lực (Ít trợ lực bề nổi)'}</span>
        </div>
      </div>

      <div style="margin-bottom:14px;padding:10px 14px;border-radius:8px;background:var(--bg-subtle);border-left:3.5px solid var(--brand-primary);font-size:0.82rem;color:var(--text-body);line-height:1.55">
        💡 <strong>Giải thích dễ hiểu cho người mới:</strong> Chữ <strong>"${sa.state.split(' (')[0]}"</strong> KHÔNG phải là sức khỏe yếu hay mạnh, càng không phải số tốt hay xấu!
        ${isStrong
          ? `Nó có nghĩa là <strong>năng lượng cá nhân của bạn rất dồi dào (${sa.selfPartyPct}%)</strong> — bạn hợp tự làm chủ, gánh vác việc lớn và cần hành <strong>Dụng Thần (${phuUc.dungSingle})</strong> để chuyển hóa sức mạnh đó thành tiền tài, danh tiếng.`
          : `Nó có nghĩa là <strong>năng lượng của bạn thiên về sự tinh tế, khéo léo (${sa.selfPartyPct}%)</strong> — thay vì ôm đồm làm một mình, bạn sẽ giàu có và thành công nhất khi hợp tác cùng đồng đội, làm chuyên gia sâu và nạp thêm hành <strong>Dụng Thần (${phuUc.dungSingle})</strong> để tiếp sức!`}
      </div>

      ${els.map(el => `
        <div class="el-bar-row">
          <div class="el-bar-header">
            <span class="text-${el}">${el} — ${roleMap[el]} ${el === phuUc.dungSingle ? '<strong style="color:#15803d">[🎯 DỤNG THẦN]</strong>' : (el === phuUc.hySingle ? '<strong style="color:#0f766e">[✨ HỶ THẦN]</strong>' : '')}</span>
            <span>${sa.percentages[el]}% (${sa.counts[el]} chữ hiện)</span>
          </div>
          <div class="el-bar-track">
            <div class="el-bar-fill" style="width:${Math.min(100, sa.percentages[el])}%;background:${sa.ELEMENT_COLORS[el]}"></div>
          </div>
        </div>
      `).join('')}

      <div style="margin-top:14px;padding:12px 15px;border-radius:10px;background:var(--bg-accent-soft);border:1px solid var(--border-gold);font-size:0.86rem;line-height:1.6">
        <div>
          <strong>✦ Phe Giúp Bản Thân Mạnh Lên (Đồng Đảng = Tỷ Kiếp + Ấn):</strong> <strong style="color:var(--brand-primary)">${sa.selfPartyPct}%</strong>
          &nbsp;|&nbsp;
          <strong>Phe Tiêu Hao Năng Lượng (Dị Đảng = Thực Thương + Tài + Quan):</strong> <strong>${sa.otherPartyPct}%</strong>
        </div>
        <div style="margin-top:8px;display:flex;align-items:center;flex-wrap:wrap;gap:6px">
          <strong title="Vị thuốc bổ quan trọng số 1 của lá số">🎯 Dụng Thần (Thuốc bổ số 1):</strong>
          <span class="el-badge el-${phuUc.dungSingle}">${phuUc.dungSingle}</span>
          <span title="Hành tiếp sức cho Dụng Thần">• <strong>✨ Hỷ Thần (Trợ lực số 2):</strong></span>
          <span class="el-badge el-${phuUc.hySingle}">${phuUc.hySingle}</span>
          <span title="Hành trung lập">• <strong>⚖️ Nhàn Thần (Trung tính):</strong></span>
          <span class="el-badge el-${phuUc.nhanSingle}">${phuUc.nhanSingle}</span>
          <span title="Hành gây mất cân bằng, cần tránh lạm dụng">• <strong>⚠️ Kỵ Thần (Cần tránh):</strong></span>
          <span class="el-badge el-${phuUc.kySingle}">${phuUc.kySingle}</span>
          <span title="Hành tiếp sức cho Kỵ Thần">• <strong>🚫 Cừu Thần (Hạn chế):</strong></span>
          <span class="el-badge el-${phuUc.cuuSingle}">${phuUc.cuuSingle}</span>
        </div>
      </div>

      ${currentState.bazi?.schools?.dieuHau ? (() => {
        const dh = currentState.bazi.schools.dieuHau;
        const hasDH = dh.foundInChart && dh.foundInChart.length > 0;
        return `
          <!-- THẺ SO SÁNH SONG HÀNH: PHÙ ỨC DỤNG THẦN (MẠNH/YẾU) & ĐIỀU HẦU DỤNG THẦN (NÓNG/LẠNH THEO THÁNG SINH) -->
          <div style="margin-top:12px;padding:12px 15px;border-radius:10px;background:linear-gradient(135deg,#f0f9ff,#fff7ed);border:1.5px solid #bae6fd;font-size:0.82rem;line-height:1.55">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <strong style="color:#0369a1;font-size:0.88rem">🌡️ Điều Hầu Dụng Thần Cấp Thiết Theo Mùa Sinh (${dh.seasonLabel}):</strong>
              <span style="padding:2px 8px;border-radius:99px;font-size:0.73rem;font-weight:800;background:${hasDH ? '#dcfce7' : '#fef3c7'};color:${hasDH ? '#15803d' : '#b45309'}">
                ${dh.status}
              </span>
            </div>
            <div style="color:var(--text-body);margin-bottom:6px">
              💡 <strong>Hiểu đơn giản sự khác nhau giữa "Phù Ức" và "Điều Hầu":</strong> Nếu <strong>Phù Ức Dụng Thần (${phuUc.dungSingle})</strong> là thuốc cân bằng <em>"Độ Mạnh / Yếu"</em> của cơ thể, thì <strong>Điều Hầu Dụng Thần (${dh.primaryStems.join(', ')})</strong> chính là <em>"Chiếc máy điều hòa nhiệt độ"</em> chữa bệnh Quá Lạnh (mùa Đông) hoặc Quá Nóng (mùa Hạ) của tháng sinh!
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;background:#ffffff;padding:8px 11px;border-radius:8px;border:1px solid #e2e8f0">
              <div>
                <span style="color:var(--text-muted);font-weight:600">• Khí hậu tháng sinh:</span> <strong>${dh.climate}</strong><br>
                <span style="color:var(--text-muted);font-weight:600">• Chữ Điều Hầu cần nhất:</span> <strong style="color:#c2410c">${dh.primaryStems.join(' • ')}</strong>
              </div>
              <div style="color:var(--text-body)">
                <strong>📖 Lời khuyên Cùng Thông Bảo Giám:</strong> ${dh.desc}
              </div>
            </div>
          </div>
        `;
      })() : ''}
    `;
  }

  /**
   * 3. Render Mục 2: 6 Trường Phái Bát Tự & Bản Tóm Tắt 1 Phút Cho Người Mới (Hiển thị ở cả Tab 1 & Tab 2)
   */
  function renderBaziExecutiveSummaryUI(bazi) {
    if (!bazi) return;
    const el1 = document.getElementById('bazi-tab1-executive-summary-content');
    const el2 = document.getElementById('bazi-executive-summary-content');
    if (!el1 && !el2) return;
    const summary = DeepAnalysisEngine.generateBaziExecutiveSummary(bazi, currentState.tuvi, currentState.selectedLuuNienYear || 2026);

    const html = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-top:6px">
        <!-- Trụ cột 1: Bản Thân & Nội Lực -->
        <div class="bazi-summary-pillar-card" style="background:var(--bg-surface);border:1.5px solid #fed7aa;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">👤</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#c2410c">1. Bản Thân &amp; Tính Cách Cốt Lõi</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Nhật Chủ ${summary.dm} (${summary.dmElem}) • ${summary.cachCucName}</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.corePersonality)}
          </p>
          <div style="padding:6px 10px;background:var(--bg-subtle);border-left:3px solid #ea580c;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            <strong style="color:#c2410c">🌟 Lợi thế trời phú:</strong> ${formatBold(summary.coreAdvantage)}
          </div>
        </div>

        <!-- Trụ cột 2: Sự Nghiệp & Dụng Thần -->
        <div class="bazi-summary-pillar-card" style="background:var(--bg-surface);border:1.5px solid #bfdbfe;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💼</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#1d4ed8">2. Công Việc &amp; Ngành Nghề Hợp Mệnh</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Dụng Thần: Hành ${summary.dung1} • Hỷ Thần: Hành ${summary.hy1}</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.careerBest)}
          </p>
          <div style="padding:6px 10px;background:var(--bg-subtle);border-left:3px solid #2563eb;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            <strong style="color:#1d4ed8">🚀 Bí quyết thăng tiến:</strong> ${formatBold(summary.careerTip)}
          </div>
        </div>

        <!-- Trụ cột 3: Tiền Tài & Cách Giữ Tiền -->
        <div class="bazi-summary-pillar-card" style="background:var(--bg-surface);border:1.5px solid #bbf7d0;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💰</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#15803d">3. Tiền Bạc &amp; Cách Giữ Của</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Nguồn thu nhập &amp; Kho tài sản</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.wealthSource)}
          </p>
          <div style="padding:6px 10px;background:var(--bg-subtle);border-left:3px solid #16a34a;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            ${formatBold(summary.wealthWarning)}
          </div>
        </div>

        <!-- Trụ cột 4: Hôn Nhân & Bạn Đời -->
        <div class="bazi-summary-pillar-card" style="background:var(--bg-surface);border:1.5px solid #fbcfe8;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💞</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#be185d">4. Tình Cảm &amp; Người Bạn Đời</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Giải mã Cung Hôn Nhân (Trụ Ngày)</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.marriageTrait)}
          </p>
          <div style="padding:6px 10px;background:var(--bg-subtle);border-left:3px solid #db2777;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            <strong style="color:#be185d">🕊️ Bí quyết giữ hạnh phúc:</strong> ${formatBold(summary.marriageAdvice)}
          </div>
        </div>

        <!-- Trụ cột 5: Thời Vận Hiện Tại & Năm 2026 -->
        <div class="bazi-summary-pillar-card" style="background:var(--bg-surface);border:1.5px solid #e9d5ff;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">🌊</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#7e22ce">5. Thời Vận 10 Năm &amp; Năm 2026</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Đại Vận ${summary.curDVTrophy}</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.currentDecade)}
          </p>
          <div style="padding:6px 10px;background:var(--bg-subtle);border-left:3px solid #9333ea;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            <strong style="color:#7e22ce">🔥 Lời khuyên năm 2026:</strong> ${formatBold(summary.year2026Advice)}
          </div>
        </div>
      </div>
    `;

    if (el1) el1.innerHTML = html;

    // Tại Tab 2 (#bazi-executive-summary-content): Hiển thị Bảng Hợp Tham & Đồng Thuận 7 Trường Phái Bát Tự (Không lặp lại với Tab 1)
    if (el2) {
      const cons = DeepAnalysisEngine.generateBaziSchoolsConsensus(bazi);
      if (cons) {
        el2.innerHTML = `
          <!-- 1. HỘP GIẢI ĐÁP THẮC MẮC & NGŨ HÀNH GIAO THOA VÀNG CỦA CẢ 7 PHÁI -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:16px">
            <div style="padding:14px 16px;background:linear-gradient(135deg,#f0fdf4,#dcfce740);border-radius:12px;border:1.5px solid #86efac">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                <strong style="font-size:0.95rem;color:#15803d">🎯 Ngũ Hành Giao Thoa Vàng (Đồng Thuận Cao Nhất):</strong>
                <span class="el-badge el-${cons.goldConsensus.element}" style="font-size:0.9rem;font-weight:800">
                  Hành ${cons.goldConsensus.element} (${cons.goldConsensus.score}đ đồng thuận)
                </span>
              </div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                • <strong>Hành Ưu Tiên Số 1 (Điểm chung lớn nhất):</strong> <strong>Hành ${cons.goldConsensus.element}</strong> — được ủng hộ bởi: <em>${cons.goldConsensus.reasons.join(' • ')}</em>.<br>
                • <strong>Hành Trợ Lực Số 2:</strong> <strong>Hành ${cons.silverConsensus.element}</strong> (${cons.silverConsensus.score}đ) — được ủng hộ bởi: <em>${cons.silverConsensus.reasons.join(' • ') || 'Tương sinh hỗ trợ'}</em>.<br>
                <span style="display:inline-block;margin-top:4px;color:#166534;font-weight:700">👉 Khi phân vân, cứ chọn Màu sắc, Phương hướng, Công việc và Thói quen thuộc 2 hành <u>${cons.goldConsensus.element}</u> &amp; <u>${cons.silverConsensus.element}</u> là trúng đích cả 7 phái!</span>
              </div>
            </div>

            <div style="padding:14px 16px;background:#fffbeb;border-radius:12px;border:1.5px solid #fde68a">
              <div style="font-weight:800;font-size:0.93rem;color:#92400e;margin-bottom:6px">
                💡 Tại Sao Mỗi Trường Phái Lại Nhắc Đến Một Chữ Khác Nhau?
              </div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                ${formatBold(cons.whyDifferentExplanation)}
              </div>
              <div style="margin-top:8px;padding-top:6px;border-top:1px dashed #fcd34d;font-size:0.79rem;color:#92400e;font-weight:700">
                📌 Bí quyết sử dụng: Xem bảng 7 dòng dưới đây và bấm vào trường phái bạn muốn đào sâu!
              </div>
            </div>
          </div>

          <!-- 2. MA TRẬN SO SÁNH 7 TRƯỜNG PHÁI TRONG 1 NHÁT NHÌN -->
          <div style="overflow-x:auto;border:1px solid var(--border-light);border-radius:12px;background:#ffffff">
            <table style="width:100%;border-collapse:collapse;font-size:0.82rem;min-width:680px">
              <thead>
                <tr style="background:var(--bg-subtle);border-bottom:2px solid var(--border-gold);text-align:left">
                  <th style="padding:10px 12px;color:var(--brand-primary)">Trường Phái Bát Tự</th>
                  <th style="padding:10px 12px;color:var(--brand-primary)">Góc Nhìn Cốt Lõi (Dễ Hiểu)</th>
                  <th style="padding:10px 12px;color:var(--brand-primary)">Chẩn Đoán Lá Số Bạn</th>
                  <th style="padding:10px 12px;color:#15803d">Chữ / Hành Ưu Tiên</th>
                  <th style="padding:10px 12px;color:#0f766e">Khi Nào Dùng Phái Này?</th>
                </tr>
              </thead>
              <tbody>
                ${cons.schoolMatrixRows.map(row => `
                  <tr style="border-bottom:1px solid var(--border-light);cursor:pointer;transition:background 0.15s" onmouseover="this.style.background='#fffdf5'" onmouseout="this.style.background='transparent'" onclick="App.selectBaziSchoolFromMatrix('${row.id}')" title="Bấm để xem chi tiết ${row.name}">
                    <td style="padding:9px 12px;font-weight:800;color:var(--brand-primary);white-space:nowrap">
                      ${row.icon} ${row.name}
                      <div style="font-size:0.71rem;font-weight:500;color:var(--text-muted)">${row.classic}</div>
                    </td>
                    <td style="padding:9px 12px;color:var(--text-body)">${row.coreLens}</td>
                    <td style="padding:9px 12px;font-weight:700;color:var(--text-primary)">${row.myDiagnosis}</td>
                    <td style="padding:9px 12px;font-weight:800;color:#15803d">${row.keyRemedy}</td>
                    <td style="padding:9px 12px;color:var(--text-body);line-height:1.45">${formatBold(row.whenToUse)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    }
  }

  /**
   * Helper: Render Bảng Chẩn Đoán Kỹ Thuật Trực Quan (Visual Dashboard) riêng cho từng Trường Phái Bát Tự
   */
  function renderBaziSchoolVisualDashboard(db) {
    if (!db) return '';

    if (db.type === 'phu-uc') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #fed7aa">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#c2410c;font-size:0.88rem">🩺 Bảng Bắt Mạch Đông Y Mệnh Lý: "Bệnh &amp; Dược Nguyên Cục"</strong>
            <span class="chip" style="background:#ffedd5;color:#c2410c;border-color:#fed7aa;font-size:0.74rem;font-weight:800">Chỉ số cân bằng tiềm năng: ${db.balanceScore}/100đ</span>
          </div>
          <!-- Thanh cán cân Đồng Đảng vs Dị Đảng -->
          <div style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;font-size:0.77rem;font-weight:700;margin-bottom:4px">
              <span style="color:#15803d">⚡ Phe Đồng Đảng (Tỷ Kiếp + Ấn): ${db.selfPartyPct}% (${db.stateLabel})</span>
              <span style="color:#0369a1">🌊 Phe Dị Đảng (Thực Thương + Tài + Quan): ${db.otherPartyPct}%</span>
            </div>
            <div style="height:10px;border-radius:99px;background:#e0f2fe;overflow:hidden;display:flex">
              <div style="width:${db.selfPartyPct}%;background:linear-gradient(90deg,#16a34a,#22c55e)"></div>
              <div style="width:${db.otherPartyPct}%;background:linear-gradient(90deg,#0284c7,#38bdf8)"></div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;font-size:0.8rem">
            <div style="padding:8px 10px;background:#fef2f2;border-radius:8px;border-left:3.5px solid #dc2626">
              <strong style="color:#dc2626">🦠 Căn Bệnh Của Mệnh (Kỵ Thần):</strong>
              <div style="margin-top:2px;color:var(--text-body)">${db.benhRole}</div>
            </div>
            <div style="padding:8px 10px;background:#f0fdf4;border-radius:8px;border-left:3.5px solid #16a34a">
              <strong style="color:#15803d">💊 Quân Dược (Thuốc Chính):</strong>
              <div style="margin-top:2px;color:var(--text-body)">${db.duocChinhRole}</div>
            </div>
            <div style="padding:8px 10px;background:#f0fdfa;border-radius:8px;border-left:3.5px solid #0f766e">
              <strong style="color:#0f766e">🌿 Thần Dược (Thuốc Dẫn):</strong>
              <div style="margin-top:2px;color:var(--text-body)">${db.duocDanRole}</div>
            </div>
          </div>
        </div>
      `;
    }

    if (db.type === 'cach-cuc') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #bfdbfe">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#1d4ed8;font-size:0.88rem">🏛️ Máy Chấm Điểm "Thành Cách Hay Phá Cách" (Tử Bình Chân Thuyên)</strong>
            <span class="chip" style="background:#dbeafe;color:#1e40af;border-color:#93c5fd;font-size:0.75rem;font-weight:800">
              ${db.cachGradeBadge} • ${db.cachScore}/100đ
            </span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;font-size:0.8rem;margin-bottom:8px">
            <div style="padding:8px 10px;background:#f8fafc;border-radius:8px;border:1px solid var(--border-light)">
              <strong>🎯 Hạt Nhân Nguyệt Lệnh:</strong> Sao <strong>${db.coreStar}</strong> (${db.isTranspired ? '✓ Đã thấu xuất lên Thiên Can' : 'Ẩn tàng vững chắc dưới Nguyệt Lệnh'})
            </div>
            <div style="padding:8px 10px;background:#f0fdf4;border-radius:8px;border:1px solid #bbf7d0">
              <strong style="color:#15803d">🛡️ Tướng Thần Bảo Vệ Cách:</strong> ${db.tuongThan}
            </div>
          </div>
          <div style="padding:9px 12px;background:#eff6ff;border-radius:8px;border-left:4px solid #2563eb;font-size:0.8rem;line-height:1.5">
            <div><strong>🔍 Kiểm tra Phá Cách:</strong> ${formatBold(db.phaCachIssue)}</div>
            <div style="margin-top:4px"><strong>💡 Phương pháp Cứu Ứng &amp; Thành Cách:</strong> ${formatBold(db.cuuUngStar)}</div>
          </div>
        </div>
      `;
    }

    if (db.type === 'dieu-hau') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #bae6fd">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#0369a1;font-size:0.88rem">🌡️ Đồng Hồ Đo Nhiệt Độ (Hàn ↔ Nhiệt) &amp; Độ Ẩm (Táo ↔ Thấp) Của 8 Chữ</strong>
            <span class="chip" style="background:#e0f2fe;color:#0369a1;border-color:#7dd3fc;font-size:0.75rem;font-weight:800">${db.status}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:8px">
            <!-- Thước đo Nhiệt Độ -->
            <div style="padding:8px 12px;background:#f8fafc;border-radius:8px;border:1px solid var(--border-light)">
              <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;margin-bottom:4px">
                <span style="color:#0284c7">❄️ Hàn Lạnh</span>
                <span style="color:#15803d">🌤️ Ôn Hòa</span>
                <span style="color:#dc2626">🔥 Nóng Nhiệt</span>
              </div>
              <div style="height:10px;border-radius:99px;background:linear-gradient(90deg,#38bdf8 0%,#4ade80 50%,#f87171 100%);position:relative">
                <div style="position:absolute;top:-3px;left:calc(${db.tempScore}% - 7px);width:14px;height:16px;border-radius:4px;background:#1e293b;border:2px solid #ffffff" title="${db.tempScore}%"></div>
              </div>
              <div style="font-size:0.78rem;font-weight:700;color:var(--text-primary);margin-top:6px">${db.tempLabel} (Chỉ số: ${db.tempScore}/100)</div>
            </div>

            <!-- Thước đo Độ Ẩm -->
            <div style="padding:8px 12px;background:#f8fafc;border-radius:8px;border:1px solid var(--border-light)">
              <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;margin-bottom:4px">
                <span style="color:#d97706">🏜️ Khô Táo</span>
                <span style="color:#0f766e">💧 Nhuận Hòa</span>
                <span style="color:#1d4ed8">🌧️ Ẩm Thấp</span>
              </div>
              <div style="height:10px;border-radius:99px;background:linear-gradient(90deg,#fbbf24 0%,#2dd4bf 50%,#60a5fa 100%);position:relative">
                <div style="position:absolute;top:-3px;left:calc(${db.moistureScore}% - 7px);width:14px;height:16px;border-radius:4px;background:#1e293b;border:2px solid #ffffff" title="${db.moistureScore}%"></div>
              </div>
              <div style="font-size:0.78rem;font-weight:700;color:var(--text-primary);margin-top:6px">${db.moistureLabel} (Chỉ số: ${db.moistureScore}/100)</div>
            </div>
          </div>
          <div style="font-size:0.8rem;color:var(--text-body);padding:6px 10px;background:#fff7ed;border-radius:8px;border:1px solid #fed7aa">
            🌟 <strong>Thứ tự chữ Điều Hầu Cùng Thông Bảo Giám:</strong>
            Ưu tiên số 1 (Thượng Dụng): <strong style="color:#c2410c">${db.primaryStems[0] || ''}</strong>
            ${db.primaryStems[1] ? `• Ưu tiên số 2 (Thứ Dụng): <strong style="color:#0369a1">${db.primaryStems.slice(1).join(', ')}</strong>` : ''}
          </div>
        </div>
      `;
    }

    if (db.type === 'manh-phai') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #e9d5ff">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#6b21a8;font-size:0.88rem">⚡ Sơ Đồ Cỗ Máy Kiếm Tiền Manh Phái: "Chủ Vị (Ngày/Giờ) Thu Phục Khách Vị (Năm/Tháng)"</strong>
            <span class="chip" style="background:#f3e8ff;color:#6b21a8;border-color:#d8b4fe;font-size:0.75rem;font-weight:800">
              ${db.tacCongGrade} (${db.tacCongScore}/100đ)
            </span>
          </div>
          <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin-bottom:8px">
            <div style="padding:9px 12px;background:#faf5ff;border-radius:8px;border:1px solid #d8b4fe">
              <div style="font-size:0.75rem;font-weight:800;color:#7e22ce;margin-bottom:4px">🏠 PHE CHỦ VỊ (Ta &amp; Công Cụ Sở Trường)</div>
              ${db.chuViPillars.map(p => `<div style="font-size:0.78rem;color:var(--text-body)">• <strong>${p.label.split(' (')[0]} (${p.canChi}):</strong> ${p.stars}</div>`).join('')}
            </div>
            <div style="font-size:1.25rem;font-weight:900;color:#9333ea;text-align:center">
              ➔<div style="font-size:0.68rem;font-weight:800">TÁC CÔNG<br>THU PHỤC</div>
            </div>
            <div style="padding:9px 12px;background:#f0fdf4;border-radius:8px;border:1px solid #86efac">
              <div style="font-size:0.75rem;font-weight:800;color:#15803d;margin-bottom:4px">🌍 PHE KHÁCH VỊ (Kho Tiền &amp; Quyền Lực Xã Hội)</div>
              ${db.khachViPillars.map(p => `<div style="font-size:0.78rem;color:var(--text-body)">• <strong>${p.label.split(' (')[0]} (${p.canChi}):</strong> ${p.stars}</div>`).join('')}
            </div>
          </div>
          <div style="font-size:0.79rem;color:var(--text-body);padding:7px 10px;background:var(--bg-subtle);border-radius:8px">
            <strong>🔧 Các cơ chế Làm Công (Tác Công) đang kích hoạt:</strong>
            ${db.tacCongList.map(tc => `<span style="display:inline-block;margin:2px 4px;padding:2px 8px;background:#ffffff;border:1px solid #d8b4fe;border-radius:6px;font-weight:700;color:#6b21a8">${tc.type}</span>`).join('')}
          </div>
        </div>
      `;
    }

    if (db.type === 'tan-phai') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #99f6e4">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <strong style="color:#0f766e;font-size:0.88rem">🧭 Bản Đồ Bách Thần Luận: "Không Gian Nội Nhân (Trái) vs. Ngoại Nhân (Phải)"</strong>
            <span class="chip" style="background:#ccfbf1;color:#0f766e;border-color:#5eead4;font-size:0.74rem;font-weight:800">Không Vong Trụ Ngày: ${db.dayKV.join(' – ')}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:8px">
            <div style="padding:10px 12px;background:${db.innerEnv.isFav ? '#f0fdf4' : '#f8fafc'};border-radius:8px;border:1.5px solid ${db.innerEnv.isFav ? '#86efac' : 'var(--border-light)'}">
              <div style="font-weight:800;font-size:0.81rem;color:#0f766e">${db.innerEnv.title}</div>
              <div style="font-size:0.8rem;font-weight:700;margin:3px 0">Trụ ${db.innerEnv.canChi} (${db.innerEnv.elems}) • Sao: ${db.innerEnv.stars}</div>
              <div style="font-size:0.77rem;color:var(--text-body);line-height:1.45">${db.innerEnv.roleDesc}</div>
            </div>
            <div style="padding:10px 12px;background:${db.outerEnv.isFav ? '#f0fdf4' : '#f8fafc'};border-radius:8px;border:1.5px solid ${db.outerEnv.isFav ? '#86efac' : 'var(--border-light)'}">
              <div style="font-weight:800;font-size:0.81rem;color:#0369a1">${db.outerEnv.title}</div>
              <div style="font-size:0.8rem;font-weight:700;margin:3px 0">Trụ ${db.outerEnv.canChi} (${db.outerEnv.elems}) • Sao: ${db.outerEnv.stars}</div>
              <div style="font-size:0.77rem;color:var(--text-body);line-height:1.45">${db.outerEnv.roleDesc}</div>
            </div>
          </div>
          <div style="padding:7px 11px;background:#f0fdfa;border-left:4px solid #0f766e;border-radius:6px;font-size:0.8rem;color:var(--text-body)">
            <strong>🎯 Định vị đấu trường tối ưu:</strong> ${db.arenaVerdict}
          </div>
        </div>
      `;
    }

    if (db.type === 'nap-am') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #fde68a">
          <strong style="color:#92400e;font-size:0.88rem;display:block;margin-bottom:8px">🐉 Sơ Đồ Sinh Khắc 4 Tầng Nạp Âm Cổ Pháp (Gốc Tổ Tiên ➔ Thân Sự Nghiệp ➔ Hoa Bản Mệnh ➔ Quả Hậu Vận)</strong>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:8px">
            ${db.stages.map(st => `
              <div style="padding:8px 10px;background:#fffbeb;border-radius:8px;border:1px solid #fde68a;text-align:center">
                <div style="font-size:0.74rem;font-weight:800;color:#92400e">${st.stage}</div>
                <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary);margin:3px 0">${st.canChi} • ${st.napAm}</div>
                <div style="font-size:0.73rem;color:var(--text-muted)">${st.meaning} (Hành ${st.elem})</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--text-body);background:var(--bg-subtle);padding:8px 11px;border-radius:8px">
            ${db.links.map(lk => `<div>• ${lk}</div>`).join('')}
          </div>
        </div>
      `;
    }

    if (db.type === 'tuong-phap') {
      return `
        <div style="margin-bottom:14px;padding:12px 15px;background:linear-gradient(180deg,#f0fdf4,#fffbeb);border-radius:12px;border:1.5px solid #86efac">
          <div style="font-weight:800;font-size:0.92rem;color:#15803d;margin-bottom:6px">${db.landscapeTitle}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:10px">
            ${db.tiles.map(t => `
              <div style="background:#ffffff;border-radius:10px;border:${t.isDay ? '2px solid #16a34a' : '1px solid var(--border-light)'};overflow:hidden;text-align:center">
                <div style="background:${t.isDay ? '#dcfce7' : 'var(--bg-subtle)'};padding:4px 6px;font-size:0.73rem;font-weight:800;color:${t.isDay ? '#15803d' : 'var(--brand-primary)'}">
                  ${t.pillarLabel} ${t.isDay ? '★ (BẠN)' : ''}
                </div>
                <div style="padding:7px 6px;border-bottom:1px dashed var(--border-light)">
                  <div style="font-size:1.1rem">${t.stemIcon} <strong>${t.can} (${t.canElem})</strong></div>
                  <div style="font-size:0.72rem;color:var(--text-body)">${t.stemName}</div>
                </div>
                <div style="padding:7px 6px;background:#fcfbf7">
                  <div style="font-size:1.1rem">${t.branchIcon} <strong>${t.chi} (${t.chiElem})</strong></div>
                  <div style="font-size:0.72rem;color:var(--text-muted)">${t.branchName}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div style="padding:8px 12px;background:#ffffff;border-radius:8px;border-left:4px solid #16a34a;font-size:0.8rem;color:var(--text-body);line-height:1.5">
            <div>• <strong>${db.centerHero}</strong></div>
            <div>• <strong>${db.seasonBackdrop}</strong></div>
            <div style="color:#15803d;font-weight:700;margin-top:2px">• ${db.finishingBrush}</div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderSixBaziSchools() {
    const bazi = currentState.bazi;
    if (!bazi) return;
    const deepSchools = DeepAnalysisEngine.generateBaziSchoolsDeep(bazi);

    renderBaziExecutiveSummaryUI(bazi);

    const filterEl = document.getElementById('bazi-school-filter');
    if (filterEl) {
      filterEl.innerHTML = [
        ...deepSchools.map(s => ({ id: s.id, label: s.title.split(' (')[0] })),
        { id: 'all', label: `📑 Xem Tất Cả ${deepSchools.length} Trường Phái Cùng Lúc` }
      ].map(item => `
        <button type="button" class="school-tab-btn ${currentState.selectedBaziSchoolId === item.id ? 'active' : ''}" data-bschool="${item.id}">
          ${item.label}
        </button>
      `).join('');

      filterEl.querySelectorAll('[data-bschool]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentState.selectedBaziSchoolId = btn.dataset.bschool;
          renderSixBaziSchools();
        });
      });
    }

    const toggleAllBtn = document.getElementById('btn-toggle-all-bazi-schools');
    if (toggleAllBtn) {
      toggleAllBtn.innerHTML = currentState.allBaziSchoolSectionsExpanded
        ? '🔼 Thu Gọn Tất Cả Mục Chi Tiết'
        : '📖 Mở Rộng Tất Cả Mục Chi Tiết ▼';
    }

    const visibleSchools = currentState.selectedBaziSchoolId === 'all'
      ? deepSchools
      : deepSchools.filter(s => s.id === currentState.selectedBaziSchoolId);

    const isExpandedDefault = Boolean(currentState.allBaziSchoolSectionsExpanded);

    const container = document.getElementById('bazi-schools-grid');
    container.innerHTML = visibleSchools.map(sc => `
      <div class="deep-school-block" style="margin-bottom:20px">
        <div class="deep-school-header">
          <div>
            <h3>${sc.title}</h3>
            <div class="school-classic">${sc.classic}</div>
          </div>
          <span class="chip" style="background:#ffffff;border-color:var(--border-gold);color:var(--brand-primary)">${sc.badge}</span>
        </div>

        ${sc.easyTakeaway ? `
          <div style="margin-bottom:14px;padding:12px 16px;background:#fefce8;border-radius:10px;border-left:4px solid #f59e0b;font-size:0.89rem;color:var(--text-body);line-height:1.6">
            ${formatBold(sc.easyTakeaway)}
          </div>
        ` : ''}

        <!-- Bảng Chẩn Đoán Kỹ Thuật Trực Quan Đặc Trưng Của Từng Trường Phái -->
        ${renderBaziSchoolVisualDashboard(sc.dashboard)}

        ${sc.easyActionCard ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-bottom:14px">
            <div style="padding:10px 12px;background:#f8fafc;border-radius:10px;border:1px solid var(--border-light)">
              <div style="font-weight:700;color:var(--brand-primary);font-size:0.83rem;margin-bottom:3px">💼 Bản Chất &amp; Sự Nghiệp:</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${formatBold(sc.easyActionCard.careerWealth)}</div>
            </div>
            <div style="padding:10px 12px;background:#f0fdf4;border-radius:10px;border:1px solid #bbf7d0">
              <div style="font-weight:700;color:#15803d;font-size:0.83rem;margin-bottom:3px">✨ Lợi Thế Cốt Lõi:</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${formatBold(sc.easyActionCard.advantage)}</div>
            </div>
            <div style="padding:10px 12px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe">
              <div style="font-weight:700;color:#1d4ed8;font-size:0.83rem;margin-bottom:3px">💡 Việc Nên Làm (Đón Cát):</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${formatBold(sc.easyActionCard.adviceDo)}</div>
            </div>
            <div style="padding:10px 12px;background:#fff7ed;border-radius:10px;border:1px solid #fed7aa">
              <div style="font-weight:700;color:#c2410c;font-size:0.83rem;margin-bottom:3px">⚠️ Điều Cần Tránh (Phòng Hung):</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${formatBold(sc.easyActionCard.adviceAvoid)}</div>
            </div>
          </div>
        ` : ''}

        <div style="margin-top:8px">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;padding:6px 14px;border-radius:8px;cursor:pointer" onclick="App.toggleBaziSchoolSections('${sc.id}')" id="btn-toggle-bazi-school-${sc.id}">
            <span>📜</span> ${isExpandedDefault ? 'Thu Gọn 6 Mục Học Thuật Chuyên Sâu ▲' : 'Xem Chi Tiết 6 Mục Học Thuật Chuyên Sâu ▼'}
          </button>
          <div id="bazi-school-sections-${sc.id}" style="display:${isExpandedDefault ? 'block' : 'none'};margin-top:14px">
            <div class="deep-domains-grid">
              ${sc.sections.map(sec => `
                <div class="domain-box">
                  <h4><span>${sec.icon}</span> ${sec.heading}</h4>
                  <p>${formatBold(sec.content)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `).join('');

    applyBaziSchoolsStepView();
  }

  function applyBaziSchoolsStepView() {
    const viewKey = currentState.baziSchoolsStepView || 'all';
    const bzsMap = {
      'bazi-summary-card': ['all', 'consensus'],
      'bazi-schools-filter-anchor': ['all', 'schools'],
      'bazi-dict-card': ['all', 'dict']
    };
    Object.keys(bzsMap).forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        el.style.display = bzsMap[secId].includes(viewKey) ? '' : 'none';
      }
    });
    document.querySelectorAll('#bazi-schools-master-view-bar [data-bzsview]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-bzsview') === viewKey);
    });
  }

  function renderLuckPillars(lp) {
    document.getElementById('daivan-meta').textContent = `${lp.directionLabel} • ${lp.exactStartDesc}`;
    const dvGrid = document.getElementById('daivan-grid');
    const phuUc = currentState.bazi?.schools?.phuUc;
    const deep6 = DeepAnalysisEngine.generateBaziDynamic6PillarsAndDeepInsights(
      currentState.bazi,
      currentState.selectedDaiVanIndex,
      currentState.selectedLuuNienYear
    );

    // Render Biểu Đồ Sóng Đại Vận 90 Năm (9-Decade Life Wave SVG) & Cảnh Báo Tuổi Giao Vận ngay trên #daivan-grid
    let waveBox = document.getElementById('daivan-wave-and-giaovan-box');
    if (!waveBox && dvGrid && dvGrid.parentNode) {
      waveBox = document.createElement('div');
      waveBox.id = 'daivan-wave-and-giaovan-box';
      dvGrid.parentNode.insertBefore(waveBox, dvGrid);
    }

    if (waveBox && lp.daiVanList && lp.daiVanList.length > 0) {
      const dvArr = lp.daiVanList;
      const svgW = 860, svgH = 210, padL = 48, padR = 38, padT = 34, padB = 46;
      const plotW = svgW - padL - padR;
      const plotH = svgH - padT - padB;
      const stepX = dvArr.length > 1 ? plotW / (dvArr.length - 1) : plotW;

      const pts = dvArr.map((dv, idx) => {
        const x = Math.round(padL + idx * stepX);
        const norm = Math.max(0, Math.min(1, (dv.score - 45) / 50));
        const y = Math.round(padT + plotH * (1 - norm));
        const isFav = phuUc && (dv.chiElem === phuUc.dungSingle || dv.canElem === phuUc.dungSingle || dv.chiElem === phuUc.hySingle || dv.canElem === phuUc.hySingle);
        const isKy = phuUc && dv.chiElem === phuUc.kySingle;
        const nodeColor = isFav ? '#16a34a' : (isKy ? '#dc2626' : '#d97706');
        return { x, y, dv, nodeColor, isActive: dv.index === currentState.selectedDaiVanIndex };
      });

      const polyPoints = pts.map(p => `${p.x},${p.y}`).join(' ');
      const areaPoints = `${pts[0].x},${padT + plotH} ${polyPoints} ${pts[pts.length - 1].x},${padT + plotH}`;

      waveBox.innerHTML = `
        <div style="margin-bottom:14px;padding:14px 16px;background:linear-gradient(180deg,#ffffff,#fffdf9);border-radius:12px;border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <strong style="font-size:0.95rem;color:#92400e">📈 Biểu Đồ Sóng Đại Vận 90 Năm (9-Decade Life Wave) • Bấm Vào Đỉnh Sóng Để Chọn Đại Vận</strong>
              <div style="font-size:0.77rem;color:var(--text-muted)">Đường sóng thể hiện độ Thuận/Nghịch của 9 Đại Vận 10 năm so với Dụng Thần (${phuUc?.dungSingle || ''}) &amp; Hỷ Thần (${phuUc?.hySingle || ''})</div>
            </div>
            <div style="display:flex;gap:10px;font-size:0.74rem;font-weight:700;flex-wrap:wrap">
              <span style="color:#16a34a">● Đỉnh Thuận Vận (Đắc Dụng/Hỷ)</span>
              <span style="color:#d97706">● Vận Bình Hòa</span>
              <span style="color:#dc2626">● Vận Rèn Nội Lực</span>
            </div>
          </div>

          <div style="width:100%;overflow-x:auto">
            <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;min-width:620px;height:auto;display:block">
              <defs>
                <linearGradient id="baziWaveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.28"/>
                  <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.02"/>
                </linearGradient>
              </defs>
              <!-- Đường lưới ngang -->
              <line x1="${padL}" y1="${padT}" x2="${svgW - padR}" y2="${padT}" stroke="#e2e8f0" stroke-dasharray="4,4"/>
              <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="10" fill="#64748b">90đ</text>
              <line x1="${padL}" y1="${Math.round(padT + plotH * 0.5)}" x2="${svgW - padR}" y2="${Math.round(padT + plotH * 0.5)}" stroke="#cbd5e1" stroke-dasharray="4,4"/>
              <text x="${padL - 8}" y="${Math.round(padT + plotH * 0.5) + 4}" text-anchor="end" font-size="10" fill="#64748b">70đ</text>
              <line x1="${padL}" y1="${padT + plotH}" x2="${svgW - padR}" y2="${padT + plotH}" stroke="#e2e8f0"/>
              <text x="${padL - 8}" y="${padT + plotH + 4}" text-anchor="end" font-size="10" fill="#64748b">50đ</text>

              <!-- Vùng tô màu & Đường sóng -->
              <polygon points="${areaPoints}" fill="url(#baziWaveGrad)"/>
              <polyline points="${polyPoints}" fill="none" stroke="#d97706" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Các nút Đại Vận -->
              ${pts.map(p => `
                <g style="cursor:pointer" onclick="App.setDynamicBaziDaiVan(${p.dv.index})">
                  ${p.isActive ? `<circle cx="${p.x}" cy="${p.y}" r="13" fill="${p.nodeColor}" fill-opacity="0.22" stroke="${p.nodeColor}" stroke-width="1.5"/>` : ''}
                  <circle cx="${p.x}" cy="${p.y}" r="${p.isActive ? 7.5 : 5.5}" fill="${p.nodeColor}" stroke="#ffffff" stroke-width="2"/>
                  <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" font-size="11" font-weight="800" fill="${p.isActive ? '#92400e' : '#334155'}">${p.dv.can} ${p.dv.chi} (${p.dv.score}đ)</text>
                  <text x="${p.x}" y="${padT + plotH + 18}" text-anchor="middle" font-size="10.5" font-weight="${p.isActive ? '800' : '600'}" fill="${p.isActive ? '#b45309' : '#475569'}">${p.dv.ageFrom}–${p.dv.ageTo}t</text>
                  <text x="${p.x}" y="${padT + plotH + 32}" text-anchor="middle" font-size="9.5" fill="#64748b">${p.dv.yearFrom}–${p.dv.yearTo}</text>
                </g>
              `).join('')}
            </svg>
          </div>

          <!-- BẢN ĐỒ CẢNH BÁO "TUỔI GIAO VẬN" (ĐIỂM CHUYỂN GIAO GIỮA 2 ĐẠI VẬN 10 NĂM) -->
          ${deep6?.giaoVanTransitions ? `
            <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-gold)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <strong style="font-size:0.83rem;color:#b45309">⚠️ Cẩm Nang Các Cột Mốc "Tuổi Giao Vận" (Điểm Giao Thời Giữa 2 Đại Vận 10 Năm):</strong>
                <button type="button" class="chip" style="font-size:0.74rem;cursor:pointer" onclick="App.toggleGiaoVanBox()">
                  ${currentState.isGiaoVanExpanded ? '🔼 Thu Gọn Bảng Tuổi Giao Vận' : '🔍 Xem Chi Tiết 8 Cột Mốc Tuổi Giao Vận ▼'}
                </button>
              </div>
              <div style="font-size:0.78rem;color:var(--text-body);line-height:1.5">
                💡 <strong>Hiểu đơn giản:</strong> <em>"Giao vận năm cuối - năm đầu"</em> giống như lúc đoàn tàu chuyển ray sang đường mới. Các tuổi chuyển giao (<strong>${deep6.giaoVanTransitions.slice(0, 6).map(g => `${g.transitionAge} [${g.transitionYears}]`).join(' • ')}</strong>) là lúc khí trường thay đổi mạnh nhất — nên ưu tiên giữ sức khỏe, hạn chế thay đổi bốc đồng và chuẩn bị tâm thế đón chu kỳ 10 năm mới!
              </div>
              <div style="display:${currentState.isGiaoVanExpanded ? 'grid' : 'none'};grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-top:8px">
                ${deep6.giaoVanTransitions.slice(0, 6).map(gv => `
                  <div style="padding:8px 11px;background:#ffffff;border-radius:8px;border:1px solid var(--border-light);border-left:3.5px solid ${gv.badgeColor};font-size:0.77rem;line-height:1.45;cursor:pointer" onclick="App.setDynamicBaziDaiVan(${gv.nextDvIndex})" title="Bấm để nhảy tới năm Giao Vận ${gv.targetYear}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                      <strong style="color:var(--brand-primary)">Mốc ${gv.transitionAge} (${gv.transitionYears})</strong>
                      <span style="font-size:0.68rem;font-weight:800;color:${gv.badgeColor}">${gv.badge}</span>
                    </div>
                    <div style="color:var(--text-muted);font-size:0.72rem;margin:2px 0">${gv.fromDV} ➔ ${gv.toDV}</div>
                    <div style="color:var(--text-body)">${formatBold(gv.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    dvGrid.innerHTML = lp.daiVanList.map(dv => {
      let godBadge = '⚖️ Vận Bình Hòa';
      let godColor = 'var(--text-muted)';
      if (phuUc) {
        if (dv.chiElem === phuUc.dungSingle || dv.canElem === phuUc.dungSingle) {
          godBadge = `🎯 Thuận Vận Dụng (${phuUc.dungSingle})`;
          godColor = '#15803d';
        } else if (dv.chiElem === phuUc.hySingle || dv.canElem === phuUc.hySingle) {
          godBadge = `✨ Thuận Vận Hỷ (${phuUc.hySingle})`;
          godColor = '#0f766e';
        } else if (dv.chiElem === phuUc.kySingle) {
          godBadge = `🛡️ Rèn Nội Lực (${phuUc.kySingle})`;
          godColor = '#dc2626';
        }
      }
      return `
        <div class="daivan-card ${dv.index === currentState.selectedDaiVanIndex ? 'active' : ''}" data-dv="${dv.index}" title="Bấm để xem giải mã 10 năm Đại Vận ${dv.can} ${dv.chi} (${dv.ageFrom}-${dv.ageTo} tuổi)">
          <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">${dv.ageFrom} – ${dv.ageTo} tuổi</div>
          <div style="font-size:0.71rem;color:var(--text-muted)">(${dv.yearFrom}–${dv.yearTo})</div>
          <div style="font-size:1.22rem;font-weight:800;margin:5px 0">
            <span class="text-${dv.canElem}">${dv.can}</span> <span class="text-${dv.chiElem}">${dv.chi}</span>
          </div>
          <div style="font-size:0.72rem;font-weight:600;line-height:1.3">${dv.thapThanCan.name}<br><span style="color:var(--text-muted)">${dv.thapThanChi.name}</span></div>
          <div style="font-size:0.71rem;font-weight:700;color:${godColor};margin-top:4px">${godBadge}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px">${dv.truongSinh} • <strong>${dv.score}đ</strong></div>
        </div>
      `;
    }).join('');

    dvGrid.querySelectorAll('.daivan-card').forEach(card => {
      card.addEventListener('click', () => {
        currentState.selectedDaiVanIndex = parseInt(card.dataset.dv, 10);
        const targetDV = lp.daiVanList.find(d => d.index === currentState.selectedDaiVanIndex);
        if (targetDV) {
          currentState.selectedLuuNienYear = targetDV.luuNien.some(l => l.year === 2026) ? 2026 : targetDV.luuNien[0].year;
        }
        renderLuckPillars(lp);
        renderBaziDynamicAndExtraInfoUI(currentState.bazi);
      });
    });

    const activeDV = lp.daiVanList.find(d => d.index === currentState.selectedDaiVanIndex) || lp.daiVanList[0];
    if (!activeDV.luuNien.some(l => l.year === currentState.selectedLuuNienYear)) {
      currentState.selectedLuuNienYear = activeDV.luuNien[0].year;
    }

    const lnGrid = document.getElementById('luunien-grid');
    const shortToFullTT = {
      'Quan': 'Chính Quan', 'Sát': 'Thất Sát', 'Ấn': 'Chính Ấn', 'Kiêu': 'Thiên Ấn',
      'Thực': 'Thực Thần', 'Thương': 'Thương Quan', 'Tài': 'Chính Tài', 'T.Tài': 'Thiên Tài',
      'Tỷ': 'Tỷ Kiên', 'Kiếp': 'Kiếp Tài'
    };
    lnGrid.innerHTML = activeDV.luuNien.map(ln => `
      <div class="luunien-item ${ln.year === currentState.selectedLuuNienYear ? 'active' : ''}" data-lnyear="${ln.year}" title="Bấm để xem luận giải chi tiết năm ${ln.year} (${ln.can} ${ln.chi})">
        <div style="font-weight:700;color:var(--brand-primary)">Năm ${ln.year} (${ln.age}t)</div>
        <div style="font-size:1.02rem;font-weight:800;margin:3px 0">
          <span class="text-${ln.canElem}">${ln.can}</span> <span class="text-${ln.chiElem}">${ln.chi}</span>
        </div>
        <div style="font-size:0.72rem;color:var(--text-body);line-height:1.3">${shortToFullTT[ln.thapThanCan] || ln.thapThanCan} / ${shortToFullTT[ln.thapThanChi] || ln.thapThanChi}</div>
        <div style="font-size:0.73rem;font-weight:800;color:${ln.score >= 75 ? '#15803d' : (ln.score >= 65 ? '#0f766e' : '#b45309')};margin-top:2px">${ln.score >= 78 ? '🌟 ' : (ln.score >= 68 ? '✨ ' : '⚖️ ')}${ln.score}/100đ</div>
      </div>
    `).join('');

    lnGrid.querySelectorAll('.luunien-item').forEach(item => {
      item.addEventListener('click', () => {
        currentState.selectedLuuNienYear = parseInt(item.dataset.lnyear, 10);
        renderLuckPillars(lp);
        renderBaziDynamicAndExtraInfoUI(currentState.bazi);
      });
    });

    const deepDV = DeepAnalysisEngine.analyzeSelectedDaiVanAndLuuNien(
      currentState.bazi,
      currentState.tuvi,
      currentState.selectedDaiVanIndex,
      currentState.selectedLuuNienYear
    );

    const dvAnalysisEl = document.getElementById('daivan-deep-analysis');
    if (dvAnalysisEl && deepDV) {
      dvAnalysisEl.innerHTML = `
        <!-- KHỐI A: GIẢI MÃ ĐẠI VẬN 10 NĂM ĐANG CHỌN -->
        <div class="deep-school-block" style="margin-bottom:20px;border:2px solid var(--border-gold)">
          <div class="deep-school-header" style="background:linear-gradient(135deg,#fffbeb,#fef3c7)">
            <div>
              <h3 style="color:#92400e">${deepDV.daiVan.title}</h3>
              <div class="school-classic">Nạp âm Đại Vận: <strong>${deepDV.daiVan.napAm}</strong> • Đánh giá: <strong>${deepDV.daiVan.rating} (${deepDV.daiVan.score}/100 điểm)</strong></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="chip active" id="btn-jump-2026" style="cursor:pointer">
                📍 Nhảy Tới Năm Hiện Tại (2026 Bính Ngọ)
              </button>
            </div>
          </div>

          <div class="deep-domains-grid">
            <div class="domain-box" style="grid-column: 1 / -1; background:#ffffff">
              <h4>📜 1. Giải Mã Tổng Quan 10 Năm Đại Vận (Chia Rõ 5 Năm Đầu &amp; 5 Năm Sau)</h4>
              <p>${formatBold(deepDV.daiVan.overview)}</p>
            </div>
            <div class="domain-box" style="background:#ffffff">
              <h4>🏛️ 2. Công Danh, Sự Nghiệp &amp; Công Việc Trong 10 Năm</h4>
              <p>${formatBold(deepDV.daiVan.career)}</p>
            </div>
            <div class="domain-box" style="background:#ffffff">
              <h4>💰 3. Tiền Tài, Đầu Tư &amp; Tích Lũy Trong 10 Năm</h4>
              <p>${formatBold(deepDV.daiVan.wealth)}</p>
            </div>
            <div class="domain-box" style="grid-column: 1 / -1; background:#ffffff">
              <h4>💞 4. Tình Cảm, Hôn Nhân &amp; Gia Đạo Trong 10 Năm</h4>
              <p>${formatBold(deepDV.daiVan.marriageAndFamily)}</p>
            </div>
          </div>
        </div>

        <!-- KHỐI B: LUẬN GIẢI CHUYÊN SÂU & DỄ HIỂU NĂM LƯU NIÊN / TIỂU VẬN ĐANG CHỌN (6 KHÍA CẠNH + NHỊP ĐIỆU 4 QUÝ) -->
        <div class="deep-school-block" style="margin-bottom:0;border:2px solid #0f766e">
          <div class="deep-school-header" style="background:linear-gradient(135deg,#f0fdfa,#ccfbf1)">
            <div>
              <h3 style="color:#0f766e;font-size:1.12rem">${deepDV.luuNien.title}</h3>
              <div class="school-classic">
                👉 Bạn có thể bấm vào bất kỳ năm nào trên thanh 10 năm bên trên để đổi năm xem hạn
              </div>
            </div>
            <span class="chip" style="background:#0f766e;color:#ffffff;border-color:#0f766e;font-size:0.86rem">
              Điểm Năm ${deepDV.luuNien.year}: ${deepDV.luuNien.score}/100 (${deepDV.luuNien.badge})
            </span>
          </div>

          ${deepDV.luuNien.isGiaoVanYear && deepDV.luuNien.giaoVanNote ? `
            <div style="margin-bottom:12px;padding:11px 15px;background:#fffbeb;border-radius:10px;border-left:4px solid #d97706;font-size:0.85rem;color:#92400e;line-height:1.55">
              ${formatBold(deepDV.luuNien.giaoVanNote)}
            </div>
          ` : ''}

          <div style="margin-bottom:14px;padding:12px 16px;background:#ffffff;border-radius:10px;border-left:4px solid #0f766e;font-size:0.9rem;color:var(--text-body);line-height:1.65">
            ${formatBold(deepDV.luuNien.quickSummary)}
          </div>

          <!-- BẢN ĐỒ NHỊP ĐIỆU 4 QUÝ (XUÂN • HẠ • THU • ĐÔNG) TRONG NĂM ĐANG CHỌN -->
          ${deepDV.luuNien.fourQuarters ? `
            <div style="margin-bottom:16px;padding:12px 15px;background:#ffffff;border-radius:10px;border:1.5px solid #99f6e4">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <strong style="color:#0f766e;font-size:0.9rem">📅 Bản Đồ Nhịp Điệu 4 Quý (Xuân • Hạ • Thu • Đông) Trong Năm ${deepDV.luuNien.year} (Khi Nào Tấn Công • Khi Nào Phòng Thủ):</strong>
                <span style="font-size:0.75rem;color:var(--text-muted)">So khớp tiết khí 4 mùa với Dụng Thần (${phuUc?.dungSingle || ''}) &amp; Hỷ Thần (${phuUc?.hySingle || ''})</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
                ${deepDV.luuNien.fourQuarters.map(q => `
                  <div style="padding:10px 12px;border-radius:10px;background:${q.bg};border:1px solid ${q.border};border-top:3.5px solid ${q.color};font-size:0.8rem;line-height:1.5">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:3px">
                      <strong style="color:${q.color};font-size:0.85rem">${q.qIcon} ${q.qName} (Vượng ${q.qElem})</strong>
                      <span style="font-weight:800;font-size:0.74rem;color:${q.color}">${q.score}đ</span>
                    </div>
                    <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px">${q.qMonths} (${q.qChis})</div>
                    <div style="display:inline-block;padding:1px 7px;border-radius:6px;background:#ffffff;color:${q.color};font-size:0.71rem;font-weight:800;margin-bottom:5px;border:1px solid ${q.border}">
                      ${q.badge}
                    </div>
                    <div style="color:var(--text-body)">${formatBold(q.action)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="deep-domains-grid">
            ${deepDV.luuNien.sections.map(sec => `
              <div class="domain-box" style="background:#ffffff;border-left-color:#0f766e">
                <h4 style="color:#0f766e"><span>${sec.icon}</span> ${sec.heading}</h4>
                <p>${formatBold(sec.content)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      document.getElementById('btn-jump-2026')?.addEventListener('click', () => {
        const dv2026 = lp.daiVanList.find(d => d.luuNien.some(l => l.year === 2026));
        if (dv2026) {
          currentState.selectedDaiVanIndex = dv2026.index;
          currentState.selectedLuuNienYear = 2026;
          renderLuckPillars(lp);
          renderBaziDynamicAndExtraInfoUI(currentState.bazi);
        }
      });
    }
  }

  /**
   * 4. Render Mục 3: Lá Số Tử Vi 12 Cung + Chi Tiết 6 Tầng Từng Cung + 4 Trường Phái
   */
  function renderTuViTab(tuvi, synthesis) {
    const board = document.getElementById('tuvi-board');
    const selectedChi = currentState.selectedPalaceChiIdx ?? tuvi.menhChiIdx;
    const tamHopChis = [
      selectedChi,
      (selectedChi + 4) % 12,
      (selectedChi + 8) % 12,
      (selectedChi + 6) % 12
    ];

    // Xác định Đại Hạn 10 năm & Năm Lưu Niên đang kích hoạt trên bàn Tử Vi (Feature 1)
    const curAge2026 = Math.max(1, 2026 - tuvi.input.year + 1);
    const sortedDaiHans = [...tuvi.palaces].sort((a, b) => a.daiHan - b.daiHan);
    const defaultDHPalace = sortedDaiHans.find(p => curAge2026 >= p.daiHan && curAge2026 <= p.daiHan + 9) || sortedDaiHans[2] || tuvi.palaces[tuvi.menhChiIdx];
    const activeDaiHanChi = currentState.tuviActiveDaiHanChi ?? defaultDHPalace.chiIdx;
    const activeYear = currentState.tuviActiveYear ?? (currentState.selectedLuuNienYear || 2026);

    const CAN_LIST = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const CHI_LIST = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const TU_HOA_MAP = {
      'Giáp': ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
      'Ất':   ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
      'Bính': ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
      'Đinh': ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
      'Mậu':  ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
      'Kỷ':   ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
      'Canh': ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
      'Tân':  ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
      'Nhâm': ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
      'Quý':  ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
    };

    const activeYearCan = CAN_LIST[(activeYear + 6) % 10];
    const activeYearChiIdx = (activeYear + 8) % 12;
    const activeYearChi = CHI_LIST[activeYearChiIdx];
    const [luuLocStar, luuQuyenStar, luuKhoaStar, luuKyStar] = TU_HOA_MAP[activeYearCan];

    const getLuuTuHoaBadge = (starName) => {
      if (starName === luuLocStar) return `<span style="font-size:0.64rem;padding:1px 4px;border-radius:4px;background:#15803d;color:#fff;font-weight:800;margin-left:3px" title="Lưu Hóa Lộc năm ${activeYear} (${activeYearCan})">L.Lộc</span>`;
      if (starName === luuQuyenStar) return `<span style="font-size:0.64rem;padding:1px 4px;border-radius:4px;background:#b45309;color:#fff;font-weight:800;margin-left:3px" title="Lưu Hóa Quyền năm ${activeYear} (${activeYearCan})">L.Quyền</span>`;
      if (starName === luuKhoaStar) return `<span style="font-size:0.64rem;padding:1px 4px;border-radius:4px;background:#0284c7;color:#fff;font-weight:800;margin-left:3px" title="Lưu Hóa Khoa năm ${activeYear} (${activeYearCan})">L.Khoa</span>`;
      if (starName === luuKyStar) return `<span style="font-size:0.64rem;padding:1px 4px;border-radius:4px;background:#dc2626;color:#fff;font-weight:800;margin-left:3px" title="Lưu Hóa Kỵ năm ${activeYear} (${activeYearCan})">L.Kỵ</span>`;
      return '';
    };

    const activeDHPalace = tuvi.palaces[activeDaiHanChi] || defaultDHPalace;
    const activeLuuThaiTueP = tuvi.palaces[activeYearChiIdx];
    const activeTieuHanP = tuvi.palaces.find(p => p.tieuHan === activeYearChi) || activeLuuThaiTueP;

    // Render Bộ điều khiển thời gian động ngay trên bàn 12 cung (#tuvi-dynamic-time-bar)
    const timeBarEl = document.getElementById('tuvi-dynamic-time-bar');
    if (timeBarEl) {
      const yearsRange = [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
      timeBarEl.innerHTML = `
        <div style="background:linear-gradient(135deg,#fffbeb 0%,#f0fdfa 100%);border:1.5px solid var(--border-gold);border-radius:12px;padding:12px 15px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary)">
              🎛️ Bộ Điều Khiển Thời Gian Động Trên Bàn Tử Vi (Chọn Đại Hạn 10 Năm &amp; Năm Lưu Niên Để Tô Sáng Cung Vận Hạn):
            </div>
            <span style="font-size:0.75rem;color:var(--text-muted)">Bấm chọn Đại Hạn hoặc Năm để định vị ngay trên 12 ô cung bên dưới</span>
          </div>

          <!-- Dải chọn 9 Đại Hạn 10 năm -->
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:8px">
            <span style="font-size:0.76rem;font-weight:800;color:#0f766e;min-width:115px">🌊 Đại Hạn 10 Năm:</span>
            ${sortedDaiHans.slice(0, 9).map(dh => {
              const isAct = dh.chiIdx === activeDaiHanChi;
              return `
                <button type="button" onclick="App.setTuViActiveDaiHan(${dh.chiIdx})"
                  style="padding:4px 9px;border-radius:7px;font-size:0.74rem;font-weight:${isAct ? '800' : '600'};cursor:pointer;border:1.5px solid ${isAct ? '#0f766e' : '#cbd5e1'};background:${isAct ? '#0f766e' : '#ffffff'};color:${isAct ? '#ffffff' : 'var(--text-body)'};transition:all 0.15s">
                  ${dh.daiHan}–${dh.daiHan + 9}t (${dh.name} • ${dh.chi})
                </button>
              `;
            }).join('')}
          </div>

          <!-- Dải chọn Năm Lưu Niên -->
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:10px">
            <span style="font-size:0.76rem;font-weight:800;color:#b45309;min-width:115px">🎯 Năm Lưu Niên:</span>
            ${yearsRange.map(yr => {
              const yCan = CAN_LIST[(yr + 6) % 10];
              const yChi = CHI_LIST[(yr + 8) % 12];
              const isAct = yr === activeYear;
              return `
                <button type="button" onclick="App.setTuViActiveYear(${yr})"
                  style="padding:3px 8px;border-radius:7px;font-size:0.74rem;font-weight:${isAct ? '800' : '600'};cursor:pointer;border:1.5px solid ${isAct ? '#b45309' : '#cbd5e1'};background:${isAct ? '#b45309' : '#ffffff'};color:${isAct ? '#ffffff' : 'var(--text-body)'};transition:all 0.15s">
                  ${yr} (${yCan} ${yChi})
                </button>
              `;
            }).join('')}
          </div>

          <!-- Hộp Tóm Tắt Bàn Cờ Thời Gian Đang Chọn -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:8px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:0.78rem">
            <div style="padding:6px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid #0f766e;cursor:pointer" onclick="App.selectAndScrollToPalace(${activeDHPalace.chiIdx})" title="Bấm để xem phân tích cung Đại Hạn này">
              <strong style="color:#0f766e">🌊 Đại Hạn (${activeDHPalace.daiHan}–${activeDHPalace.daiHan + 9}t):</strong>
              <div>Đóng tại <strong>Cung ${activeDHPalace.name} (${activeDHPalace.can} ${activeDHPalace.chi})</strong> 🔍</div>
            </div>
            <div style="padding:6px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid #b45309;cursor:pointer" onclick="App.selectAndScrollToPalace(${activeLuuThaiTueP.chiIdx})" title="Bấm để xem phân tích cung Lưu Thái Tuế">
              <strong style="color:#b45309">🎯 Lưu Thái Tuế ${activeYear} (${activeYearCan} ${activeYearChi}):</strong>
              <div>Nhập <strong>Cung ${activeLuuThaiTueP.name} (${activeLuuThaiTueP.chi})</strong> 🔍</div>
            </div>
            <div style="padding:6px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid #7c3aed;cursor:pointer" onclick="App.selectAndScrollToPalace(${activeTieuHanP.chiIdx})" title="Bấm để xem phân tích cung Tiểu Hạn">
              <strong style="color:#7c3aed">⚡ Tiểu Hạn Năm ${activeYear}:</strong>
              <div>Nhập <strong>Cung ${activeTieuHanP.name} (${activeTieuHanP.chi})</strong> 🔍</div>
            </div>
            <div style="padding:6px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid #15803d">
              <strong style="color:#15803d">💫 Lưu Tứ Hóa Năm ${activeYearCan} (${activeYear}):</strong>
              <div>Lộc: <strong>${luuLocStar}</strong> • Quyền: <strong>${luuQuyenStar}</strong> • Khoa: <strong>${luuKhoaStar}</strong> • Kỵ: <strong style="color:#dc2626">${luuKyStar}</strong></div>
            </div>
          </div>
        </div>
      `;
    }

    const palacesHtml = tuvi.palaces.map(p => {
      const isSelected = p.chiIdx === selectedChi;
      const isTamHop = tamHopChis.includes(p.chiIdx) && !isSelected;
      const isDaiHanMenh = p.chiIdx === activeDaiHanChi;
      const isLuuThaiTue = p.chiIdx === activeYearChiIdx;
      const isTieuHanActive = p.tieuHan === activeYearChi;

      return `
        <div class="tuvi-palace palace-chi-${p.chiIdx} ${isSelected ? 'selected-palace' : ''} ${isTamHop ? 'tam-hop-palace' : ''}" data-chi="${p.chiIdx}">
          <div>
            <div class="palace-top">
              <span class="palace-can-chi">${p.can}.${p.chi}</span>
              <span class="palace-title">${p.name}</span>
              <div class="palace-badges">
                ${p.isThan ? '<span class="badge-than">THÂN</span>' : ''}
                ${p.isLaiNhan ? '<span class="badge-lainhan" title="Lai Nhân Cung (Bắc Phái)">LAI NHÂN</span>' : ''}
                <span style="font-size:0.74rem;font-weight:800;color:var(--text-body)">${p.daiHan}</span>
              </div>
            </div>

            ${(isDaiHanMenh || isLuuThaiTue || isTieuHanActive) ? `
              <div style="display:flex;flex-wrap:wrap;gap:3px;margin:2px 0 4px 0">
                ${isDaiHanMenh ? `<span style="font-size:0.63rem;padding:1px 5px;border-radius:4px;background:#0f766e;color:#ffffff;font-weight:800">🌊 ĐH.MỆNH (${p.daiHan}–${p.daiHan + 9}t)</span>` : ''}
                ${isLuuThaiTue ? `<span style="font-size:0.63rem;padding:1px 5px;border-radius:4px;background:#b45309;color:#ffffff;font-weight:800">🎯 L.THÁI TUẾ ${activeYear}</span>` : ''}
                ${isTieuHanActive ? `<span style="font-size:0.63rem;padding:1px 5px;border-radius:4px;background:#7c3aed;color:#ffffff;font-weight:800">⚡ T.HẠN ${activeYear}</span>` : ''}
              </div>
            ` : ''}

            <div class="palace-chinh-tinh">
              ${p.chinhTinh.length > 0 ? p.chinhTinh.map(s => `
                <div class="chinh-tinh-item text-${s.element}" onclick="event.stopPropagation();App.lookup('${s.name}')">
                  ${s.name} (${s.brightness}) ${s.tuHoa ? `<span class="badge-lainhan" style="margin-left:3px">${s.tuHoa}</span>` : ''}${getLuuTuHoaBadge(s.name)}
                </div>
              `).join('') : '<div style="font-size:0.78rem;color:var(--text-muted);font-style:italic">Vô Chính Diệu</div>'}
            </div>

            <div class="palace-phu-tinh">
              <div class="phu-tot-col">
                ${p.phuTinhTot.map(s => `
                  <div class="star-item text-${s.element} ${['Lục Cát', 'Tứ Hóa', 'Lộc Mã'].includes(s.group) ? 'star-bold' : ''}" onclick="event.stopPropagation();App.lookup('${s.name}')">
                    ${s.name}${getLuuTuHoaBadge(s.name)}
                  </div>
                `).join('')}
              </div>
              <div class="phu-xau-col">
                ${p.phuTinhXau.map(s => `
                  <div class="star-item text-${s.element} ${['Lục Sát', 'Tứ Hóa', 'Không Vong'].includes(s.group) ? 'star-bold' : ''}" onclick="event.stopPropagation();App.lookup('${s.name}')">
                    ${s.name}${getLuuTuHoaBadge(s.name)}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="palace-bottom">
            <span>T.Hạn: ${p.tieuHan}</span>
            <div>
              ${p.tuanTriet.map(tt => `<span class="tuan-triet-badge">${tt}</span>`).join(' ')}
            </div>
            <span>${p.vongTruongSinh}</span>
          </div>
        </div>
      `;
    }).join('');

    const selPalace = tuvi.palaces[selectedChi];
    const selPhi = tuvi.phiTinhMatrix[selectedChi];

    const thienBanHtml = `
      <div class="tuvi-thien-ban" id="tuvi-thien-ban">
        <div>
          <div style="text-align:center;border-bottom:1px solid #dfd5be;padding-bottom:10px;margin-bottom:12px">
            <div style="font-size:0.75rem;letter-spacing:0.1em;color:var(--brand-primary);font-weight:800">THIÊN BÀN TỬ VI ĐẨU SỐ ĐA TRƯỜNG PHÁI</div>
            <h3 style="font-size:1.25rem;color:var(--text-main);margin-top:2px">${tuvi.input.name} (${tuvi.yearCan} ${tuvi.yearChi})</h3>
            <div style="font-size:0.83rem;color:var(--text-body)">
              Âm lịch: Ngày ${tuvi.lunar.day} tháng ${tuvi.lunar.month} năm ${tuvi.yearCan} ${tuvi.yearChi} • Giờ ${tuvi.hourChi}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.83rem;margin-bottom:12px;color:var(--text-body)">
            <div><strong>Bản Mệnh:</strong> <span class="text-${tuvi.napAmYear.element}">${tuvi.napAmYear.name}</span></div>
            <div><strong>Cục:</strong> <span class="text-${tuvi.cucInfo.element}">${tuvi.cucInfo.cucName}</span></div>
            <div><strong>Mệnh đóng tại:</strong> Cung ${tuvi.palaces[tuvi.menhChiIdx].chi}</div>
            <div><strong>Thân cư:</strong> ${tuvi.palaces[tuvi.thanChiIdx].name} (${tuvi.palaces[tuvi.thanChiIdx].chi})</div>
            <div><strong>Lai Nhân Cung:</strong> ${tuvi.palaces.find(x => x.isLaiNhan)?.name}</div>
            <div><strong>Chiều vận:</strong> ${tuvi.isThuan ? 'Thuận Hành' : 'Nghịch Hành'}</div>
          </div>

          <div style="padding:10px 12px;background:#ffffff;border:1px solid #dfd5be;border-radius:8px;font-size:0.81rem">
            <div style="font-weight:800;color:var(--brand-primary);margin-bottom:5px">
              🎯 Cung Đang Chọn: ${selPalace.name} (${selPalace.can} ${selPalace.chi}) — Đường Bắn Phi Tinh:
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
              ${selPhi.flows.map(f => `
                <div>
                  <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${f.color}"></span>
                  <strong>Phi ${f.type}</strong> (${f.star}) → <strong>${f.toPalaceName}</strong> ${f.isSelf ? '[Tự Hóa]' : ''}
                </div>
              `).join('')}
            </div>
            <button type="button" onclick="App.selectAndScrollToPalace(${selectedChi})"
              style="width:100%;margin-top:8px;padding:6px 10px;border-radius:7px;border:1.5px solid var(--border-gold);background:linear-gradient(135deg,#fffbeb,#fef3c7);color:#92400e;font-size:0.77rem;font-weight:800;cursor:pointer">
              🔍 Nhảy Xuống Xem Phân Tích 6 Tầng Cung ${selPalace.name} (${selPalace.can} ${selPalace.chi}) ▼
            </button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid #dfd5be;font-size:0.75rem">
          <span style="color:var(--text-muted)">💡 Click vào từng Cung để xem đường Phi Tinh &amp; Luận giải 6 tầng bên dưới</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button type="button" class="chip ${currentState.svgOverlayMode === 'both' ? 'active' : ''}" onclick="App.setOverlayMode('both')">Tam Hợp + Phi Tinh</button>
            <button type="button" class="chip ${currentState.svgOverlayMode === 'phitinh' ? 'active' : ''}" onclick="App.setOverlayMode('phitinh')">Chỉ Phi Tinh</button>
            <button type="button" class="chip ${currentState.svgOverlayMode === 'tamhop' ? 'active' : ''}" onclick="App.setOverlayMode('tamhop')">Chỉ Tam Hợp</button>
            <button type="button" class="chip ${currentState.svgOverlayMode === 'none' ? 'active' : ''}" onclick="App.setOverlayMode('none')">Ẩn Đường Vẽ</button>
          </div>
        </div>
      </div>
    `;

    board.innerHTML = `<svg id="tuvi-svg-overlay"></svg>` + palacesHtml + thienBanHtml;

    board.querySelectorAll('.tuvi-palace').forEach(cell => {
      cell.addEventListener('click', () => {
        currentState.selectedPalaceChiIdx = parseInt(cell.dataset.chi, 10);
        if (currentState.selectedPalaceFilter !== 'all') {
          currentState.selectedPalaceFilter = 'selected';
        }
        renderTuViTab(tuvi, synthesis);
        setTimeout(() => drawTuViSvgOverlay(), 20);
      });
    });

    setTimeout(() => drawTuViSvgOverlay(), 40);

    renderTuViExecutiveSummaryUI(tuvi, currentState.bazi);
    renderTuViTuanTrietBoxUI(tuvi, currentState.bazi);
    renderDeep12Palaces();
    renderTuViAdvanced8ModulesUI();
    renderDeepTuViSchools();
    applyTuViStepView();
  }

  function applyTuViStepView() {
    const stepKey = currentState.tuviStepView || 'all';
    const tuviMap = {
      'tuvi-summary-card': ['all', 'summary'],
      'tuvi-step-1': ['all', 'step1'],
      'palace-detail-section': ['all', 'step2'],
      'tuvi-step-3': ['all', 'step3'],
      'tuvi-step-4': ['all', 'step4']
    };
    Object.keys(tuviMap).forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        el.style.display = tuviMap[secId].includes(stepKey) ? '' : 'none';
      }
    });
    document.querySelectorAll('#tuvi-master-view-bar [data-tvstep]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tvstep') === stepKey);
    });
  }

  function renderTuViTuanTrietBoxUI(tuvi, bazi) {
    const el = document.getElementById('tuvi-tuan-triet-box');
    if (!el || !tuvi || !bazi) return;
    const ttData = DeepAnalysisEngine.generateTuViTuanTrietDeep(tuvi, bazi);

    const renderCardList = (items) => items.map(item => `
      <div style="padding:12px 14px;border-radius:10px;background:${item.effectBg};border:1.5px solid ${item.effectColor};display:flex;flex-direction:column;justify-content:space-between;gap:8px">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:5px">
            <strong style="font-size:0.9rem;color:var(--text-main)">🏛️ Cung ${item.palaceName} (${item.canChi}) — Hành ${item.chiElement}</strong>
            <button type="button" onclick="App.selectAndScrollToPalace(${item.chiIdx})" class="chip" style="font-size:0.72rem;cursor:pointer;background:#ffffff;border-color:${item.effectColor};color:${item.effectColor};font-weight:800">
              🔍 Mở Cung ${item.palaceName}
            </button>
          </div>
          <div style="font-size:0.77rem;color:var(--text-muted);margin-bottom:6px">
            Chính tinh: <strong>${item.starsStr}</strong> • Lĩnh vực: ${item.palaceSub}
          </div>
          <div style="font-size:0.81rem;font-weight:800;color:${item.effectColor};margin-bottom:5px">
            ${item.effectTitle}
          </div>
          <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
            ${formatBold(item.effectDesc)}
          </div>
        </div>
        <div style="padding:7px 10px;border-radius:8px;background:#ffffff;border-left:3px solid ${item.effectColor};font-size:0.79rem;color:var(--text-body)">
          💡 <strong>Bí quyết chuyển hóa:</strong> ${item.remedyTip}
        </div>
      </div>
    `).join('');

    el.innerHTML = `
      <div style="background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);border:2px solid var(--border-gold);border-radius:12px;padding:15px 18px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0;font-size:1.02rem;color:var(--brand-primary)">
              🔄 Chẩn Đoán Chuyên Sâu "Triệt Lộ Không Vong (${ttData.trietChis})" &amp; "Tuần Trung Không Vong (${ttData.tuanChis})"
            </h3>
            <span style="font-size:0.79rem;color:var(--text-muted)">
              Hai "Chiếc Van Đảo Chiều Cục Diện" quan trọng bậc nhất trong Tử Vi Nam Phái (Tiền Triệt 1–30 tuổi • Hậu Tuần sau 30 tuổi)
            </span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="chip" style="background:#fef2f2;color:#dc2626;border-color:#fca5a5;font-weight:800">⚡ Triệt tại: ${ttData.trietChis}</span>
            <span class="chip" style="background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;font-weight:800">🛡️ Tuần tại: ${ttData.tuanChis}</span>
          </div>
        </div>

        <div style="margin-bottom:14px;padding:10px 14px;background:#fffbeb;border-radius:9px;border-left:4px solid #d97706;font-size:0.84rem;color:var(--text-body);line-height:1.55">
          ${formatBold(ttData.classicalRuleNote)}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:14px">
          <div>
            <div style="font-size:0.86rem;font-weight:800;color:#dc2626;margin-bottom:8px;display:flex;align-items:center;gap:6px">
              <span>⚡</span> 1. Hai Cung Đóng TRIỆT LỘ KHÔNG VONG (${ttData.trietChis}) — Ảnh Hưởng Mạnh 1–30 Tuổi (Sau 30t Tháo Gỡ):
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${renderCardList(ttData.trietAnalysis)}
            </div>
          </div>

          <div>
            <div style="font-size:0.86rem;font-weight:800;color:#1d4ed8;margin-bottom:8px;display:flex;align-items:center;gap:6px">
              <span>🛡️</span> 2. Hai Cung Đóng TUẦN TRUNG KHÔNG VONG (${ttData.tuanChis}) — Ảnh Hưởng Trọng Tâm Sau 30 Tuổi:
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${renderCardList(ttData.tuanAnalysis)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTuViExecutiveSummaryUI(tuvi, bazi) {
    const el = document.getElementById('tuvi-executive-summary-content');
    if (!el || !tuvi || !bazi) return;
    const summary = DeepAnalysisEngine.generateTuViExecutiveSummary(tuvi, bazi, currentState.selectedLuuNienYear || 2026);

    el.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-top:6px">
        <!-- Trụ cột 1: Bản Thân -->
        <div style="background:#ffffff;border:1.5px solid #fed7aa;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">👤</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#c2410c">1. Bản Thân &amp; Khí Chất Cốt Lõi</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Mệnh tại ${summary.menhCanChi} • Thân cư ${summary.thanPalaceName}</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${summary.corePersonality}
          </p>
          <div style="padding:6px 10px;background:#fff7ed;border-radius:8px;font-size:0.8rem;color:#9a3412">
            <strong>🌟 Lợi thế trời ban:</strong> ${summary.coreAdvantage}
          </div>
        </div>

        <!-- Trụ cột 2: Sự Nghiệp -->
        <div style="background:#ffffff;border:1.5px solid #bfdbfe;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💼</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#1d4ed8">2. Sự Nghiệp &amp; Nghề Hợp Nhất</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Lĩnh vực và vị trí dễ thăng hoa</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.careerBest)}
          </p>
          <div style="padding:6px 10px;background:#eff6ff;border-radius:8px;font-size:0.8rem;color:#1e40af">
            <strong>🚀 Cách làm thông minh:</strong> ${summary.careerTip}
          </div>
        </div>

        <!-- Trụ cột 3: Tiền Tài -->
        <div style="background:#ffffff;border:1.5px solid #bbf7d0;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💰</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#15803d">3. Tiền Tài &amp; Cách Giữ Của</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Dòng tiền &amp; Quản trị tài sản</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.wealthSource)}
          </p>
          <div style="padding:6px 10px;background:#f0fdf4;border-radius:8px;font-size:0.8rem;color:#166534">
            ${formatBold(summary.wealthWarning)}
          </div>
        </div>

        <!-- Trụ cột 4: Hôn Nhân -->
        <div style="background:#ffffff;border:1.5px solid #fbcfe8;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">💞</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#be185d">4. Hôn Nhân &amp; Bạn Đời</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Tình cảm &amp; Gắn kết gia đình</span>
            </div>
          </div>
          <p style="font-size:0.86rem;color:var(--text-body);line-height:1.6;margin:0 0 8px 0">
            ${formatBold(summary.marriageTrait)}
          </p>
          <div style="padding:6px 10px;background:#fdf2f8;border-radius:8px;font-size:0.8rem;color:#9d174d">
            <strong>🔑 Chìa khóa gia đạo:</strong> ${summary.marriageAdvice}
          </div>
        </div>

        <!-- Trụ cột 5: Vận Mệnh Hiện Tại -->
        <div style="background:#ffffff;border:1.5px solid #ddd6fe;border-radius:12px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03);grid-column:1/-1">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:1.3rem">🧭</span>
            <div>
              <h4 style="margin:0;font-size:0.95rem;color:#6d28d9">5. Vận Mệnh Hiện Tại: Đại Hạn 10 Năm &amp; Năm 2026</h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Thời cơ tiến thoái &amp; Lời khuyên hành động</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px">
            <div style="padding:10px 14px;background:#f5f3ff;border-radius:8px;font-size:0.85rem;color:#5b21b6;line-height:1.55">
              <strong>🌊 10 Năm Đại Hạn Hiện Tại:</strong> ${formatBold(summary.currentDecade)}
            </div>
            <div style="padding:10px 14px;background:#f5f3ff;border-radius:8px;font-size:0.85rem;color:#5b21b6;line-height:1.55">
              <strong>🎯 Lưu Niên 2026 (Bính Ngọ):</strong> ${formatBold(summary.year2026Advice)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTuViAdvanced8ModulesUI() {
    const { tuvi, bazi } = currentState;
    if (!tuvi || !bazi) return;
    const catBarEl = document.getElementById('tuvi-adv8-category-bar');
    const filterEl = document.getElementById('tuvi-adv8-filter');
    const contentEl = document.getElementById('tuvi-adv8-content');
    if (!filterEl || !contentEl) return;

    const activeYr = currentState.tuviActiveYear || currentState.selectedLuuNienYear || 2026;
    const modules = DeepAnalysisEngine.generateTuViAdvanced8Modules(tuvi, bazi, activeYr);

    const CATEGORIES = [
      { key: 'all_cat',       label: '🌟 Tất Cả 17 Chuyên Đề', ids: modules.map(m => m.id) },
      { key: 'core_phitinh',  label: '🏹 1. Cách Cục • Tứ Hóa • Điểm Nóng (5)', ids: ['tuvi-mod-patterns', 'tuvi-mod-phitinh', 'tuvi-mod-menhthan', 'tuvi-mod-hotspots', 'tuvi-mod-hoasat'] },
      { key: 'wealth_land',   label: '💰 2. Kho Tiền • Điền Sản • Đầu Tư (3)', ids: ['tuvi-mod-wealthtombs', 'tuvi-mod-realestate', 'tuvi-mod-assetalloc'] },
      { key: 'time_sim',      label: '📅 3. Đại Hạn • 12 Tháng • Kịch Bản 5 Năm (4)', ids: ['tuvi-mod-daivan', 'tuvi-mod-luunguyet', 'tuvi-mod-whatif', 'tuvi-mod-career5y'] },
      { key: 'people_health', label: '🤝 4. Lục Thân • Nhân Sự • Đông Y (5)', ids: ['tuvi-mod-karmakin', 'tuvi-mod-lifeguard', 'tuvi-mod-noboc', 'tuvi-mod-synastry', 'tuvi-mod-medical'] }
    ];

    const selCatKey = currentState.selectedTuViAdv8Cat || 'all_cat';
    const activeCatObj = CATEGORIES.find(c => c.key === selCatKey) || CATEGORIES[0];
    const filteredModulesByCat = modules.filter(m => activeCatObj.ids.includes(m.id));

    if (!currentState.selectedTuViAdv8Id || (currentState.selectedTuViAdv8Id !== 'all' && !activeCatObj.ids.includes(currentState.selectedTuViAdv8Id))) {
      currentState.selectedTuViAdv8Id = filteredModulesByCat[0]?.id || modules[0].id;
    }
    const selModId = currentState.selectedTuViAdv8Id;

    if (catBarEl) {
      catBarEl.innerHTML = `
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:8px 12px;background:#f8fafc;border:1px solid var(--border-light);border-radius:10px">
          <span style="font-size:0.78rem;font-weight:800;color:var(--brand-primary)">🗂️ Lọc Nhanh Theo Nhóm Chủ Đề:</span>
          ${CATEGORIES.map(cat => {
            const isAct = cat.key === selCatKey;
            return `
              <button type="button" data-tvadvcat="${cat.key}"
                style="padding:4px 10px;border-radius:7px;font-size:0.76rem;font-weight:${isAct ? '800' : '600'};cursor:pointer;border:1.5px solid ${isAct ? 'var(--brand-primary)' : '#cbd5e1'};background:${isAct ? 'var(--brand-primary)' : '#ffffff'};color:${isAct ? '#ffffff' : 'var(--text-body)'};transition:all 0.15s">
                ${cat.label}
              </button>
            `;
          }).join('')}
        </div>
      `;

      catBarEl.querySelectorAll('[data-tvadvcat]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentState.selectedTuViAdv8Cat = btn.dataset.tvadvcat;
          const nextCat = CATEGORIES.find(c => c.key === currentState.selectedTuViAdv8Cat) || CATEGORIES[0];
          currentState.selectedTuViAdv8Id = nextCat.ids[0];
          renderTuViAdvanced8ModulesUI();
        });
      });
    }

    filterEl.innerHTML = [
      ...filteredModulesByCat.map(m => ({ id: m.id, label: m.tabLabel })),
      { id: 'all', label: selCatKey === 'all_cat' ? '📑 Xem Toàn Bộ 17 Chuyên Đề Cùng Lúc' : `📑 Xem Cả ${filteredModulesByCat.length} Chuyên Đề Trong Nhóm Này` }
    ].map(item => `
      <button type="button" class="school-tab-btn ${selModId === item.id ? 'active' : ''}" data-tvadv8="${item.id}">
        ${item.label}
      </button>
    `).join('');

    filterEl.querySelectorAll('[data-tvadv8]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.selectedTuViAdv8Id = btn.dataset.tvadv8;
        renderTuViAdvanced8ModulesUI();
      });
    });

    const visibleMods = selModId === 'all'
      ? filteredModulesByCat
      : filteredModulesByCat.filter(m => m.id === selModId);

    contentEl.innerHTML = visibleMods.map(mod => renderSingleTuViAdv8Module(mod)).join('');
  }

  function renderSingleTuViAdv8Module(mod) {
    let bodyHtml = '';

    // 1. Đại Cách Cục & Phá Cách Tử Vi
    if (mod.id === 'tuvi-mod-patterns') {
      bodyHtml = `
        <h4 style="font-size:0.95rem;font-weight:800;color:#15803d;margin-bottom:10px">
          👑 I. Các Thượng Cách &amp; Phú Quý Cách Hội Tụ Trong Lá Số (${mod.auspiciousPatterns.length} Cách Cục):
        </h4>
        <div class="deep-domains-grid" style="margin-bottom:16px">
          ${mod.auspiciousPatterns.map(ap => `
            <div class="domain-box" style="background:#f0fdf4;border:1.5px solid #86efac">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0;color:#14532d">${ap.name}</h4>
                <span class="chip" style="background:#ffffff;color:#15803d;border-color:#86efac;font-size:0.75rem">${ap.rank}</span>
              </div>
              <div style="font-size:0.78rem;font-style:italic;color:#0f766e;margin-bottom:6px">${ap.classicQuote}</div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div>• <strong>Giải nghĩa hiện đại:</strong> ${formatBold(ap.easyMeaning)}</div>
                <div style="margin-top:4px">• <strong>Bí quyết kích hoạt:</strong> ${formatBold(ap.actionTip)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:#b45309;margin-bottom:10px">
          🛡️ II. Các Thế Sao Đặc Biệt &amp; Pháp Hóa Giải Thực Chiến (${mod.cautionPatterns.length} Điểm Lưu Ý):
        </h4>
        <div class="deep-domains-grid">
          ${mod.cautionPatterns.map(cp => `
            <div class="domain-box" style="background:#fffdf5;border:1.5px solid #fde68a">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0;color:#92400e">${cp.name}</h4>
                <span class="chip" style="background:#ffffff;color:#b45309;font-size:0.75rem">${cp.severity}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div>• <strong>Bản chất thực tế:</strong> ${formatBold(cp.easyMeaning)}</div>
                <div style="margin-top:4px">• <strong>Pháp hóa giải &amp; chuyển hóa:</strong> ${formatBold(cp.remedy)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 2. Bản Đồ Đường Bay Tứ Hóa 12 Cung
    else if (mod.id === 'tuvi-mod-phitinh') {
      bodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:16px">
          ${mod.menhFlows.map(f => `
            <div style="padding:12px 14px;border-radius:10px;background:#ffffff;border:1.5px solid ${f.color}">
              <div style="font-size:0.76rem;font-weight:800;color:${f.color}">
                🏹 CUNG MỆNH PHI HÓA ${f.type.toUpperCase()}
              </div>
              <div style="font-size:0.98rem;font-weight:800;color:var(--text-main);margin:4px 0">
                Sao ${f.star} ➔ Nhập ${f.toPalaceName} (${f.toChi})
              </div>
              <div style="font-size:0.81rem;color:var(--text-body)">
                ${f.meaning}. ${f.isSelf ? '<strong>[Tự Hóa tại Mệnh]</strong>' : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.93rem;font-weight:800;color:#15803d;margin-bottom:8px">
          💰 Các Cung "Phi Hóa Lộc" Bay Vào Mệnh • Tài • Quan • Điền Của Bạn (Nguồn Tiền &amp; Quý Nhân Tự Tìm Đến):
        </h4>
        <div class="deep-domains-grid" style="margin-bottom:16px">
          ${mod.incomingLocs.map(inc => `
            <div class="domain-box" style="background:#f0fdf4;border:1px solid #86efac">
              <h4>🌟 ${inc.fromPalace} (${inc.fromCanChi}) ➔ Phi Hóa Lộc (${inc.star}) ➔ Nhập ${inc.toPalace}</h4>
              <p>${formatBold(inc.interpretation)}</p>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.93rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
          🗺️ Bảng Toàn Cảnh Đường Bay Phi Tinh Tứ Hóa Của Cả 12 Cung:
        </h4>
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Cung Phát Phóng</th>
                <th style="color:#15803d">Phi Hóa Lộc (Duyên/Tài)</th>
                <th style="color:#dc2626">Phi Hóa Quyền (Chủ Động)</th>
                <th style="color:#0284c7">Phi Hóa Khoa (Quý Nhân)</th>
                <th style="color:#7e22ce">Phi Hóa Kỵ (Nặng Lòng)</th>
                <th>Trạng Thái Tự Hóa</th>
              </tr>
            </thead>
            <tbody>
              ${mod.all12PhiRows.map(r => `
                <tr style="${r.isMenh ? 'background:#fffdf5' : ''}">
                  <td>
                    <strong>${r.palaceName} (${r.canChi})</strong>
                    ${r.isMenh ? '<span class="badge-than" style="margin-left:4px">MỆNH</span>' : ''}
                    ${r.isThan ? '<span class="badge-than" style="margin-left:4px;background:#0f766e">THÂN</span>' : ''}
                    ${r.isLaiNhan ? '<span class="badge-lainhan" style="margin-left:4px">LAI NHÂN</span>' : ''}
                  </td>
                  <td><strong>${r.locTo}</strong></td>
                  <td>${r.quyenTo}</td>
                  <td>${r.khoaTo}</td>
                  <td><strong>${r.kyTo}</strong></td>
                  <td><span style="font-size:0.78rem;color:${r.tuHoaStr !== 'Không Tự Hóa' ? '#b45309;font-weight:700' : 'var(--text-muted)'}">${r.tuHoaStr}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 3. Giải Mã Chuyên Sâu Trục Mệnh – Thân
    else if (mod.id === 'tuvi-mod-menhthan') {
      bodyHtml = `
        <div class="domain-box" style="background:#fffdf5;border:2px solid var(--border-gold);margin-bottom:14px">
          <h4 style="font-size:1.02rem;color:var(--brand-primary)">🧭 Định Hình Mẫu Người Hậu Vận: ${mod.thanInfo.type}</h4>
          <p>${formatBold(`• **Tâm thức chủ đạo sau tuổi 30:** ${mod.thanInfo.mindset}\n• **Chìa khóa chuyển mình từ trung niên:** ${mod.thanInfo.turningPoint}`)}</p>
        </div>

        <div class="two-col-grid">
          <div class="domain-box" style="background:#ffffff">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0">🌱 Tiền Vận (1 – 30 Tuổi): Cung Mệnh (${mod.menhP.can} ${mod.menhP.chi})</h4>
              <span class="chip active">${mod.menhQuality}/100 điểm</span>
            </div>
            <div class="el-bar-track" style="margin-bottom:10px">
              <div class="el-bar-fill" style="width:${mod.menhQuality}%;background:#0284c7"></div>
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
              <div>• <strong>Chính tinh tọa thủ:</strong> ${mod.menhP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}</div>
              <div>• <strong>Cát tinh hội tụ:</strong> ${mod.menhP.phuTinhTot.map(s => s.name).join(', ') || 'Bình hòa'}</div>
              <div>• <strong>Sát/Hung tinh rèn luyện:</strong> ${mod.menhP.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh'}</div>
              <div>• <strong>Vòng Trường Sinh &amp; Thái Tuế:</strong> ${mod.menhP.vongTruongSinh} • ${mod.menhP.vongThaiTue}</div>
            </div>
          </div>

          <div class="domain-box" style="background:#ffffff;border:1.5px solid #0f766e">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0;color:#0f766e">🌳 Hậu Vận (Sau 30 Tuổi): Thân Cư ${mod.thanP.name} (${mod.thanP.can} ${mod.thanP.chi})</h4>
              <span class="chip active" style="background:#0f766e;border-color:#0f766e">${mod.thanQuality}/100 điểm</span>
            </div>
            <div class="el-bar-track" style="margin-bottom:10px">
              <div class="el-bar-fill" style="width:${mod.thanQuality}%;background:#0f766e"></div>
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
              <div>• <strong>Chính tinh tọa thủ:</strong> ${mod.thanP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}</div>
              <div>• <strong>Cát tinh hội tụ:</strong> ${mod.thanP.phuTinhTot.map(s => s.name).join(', ') || 'Bình hòa'}</div>
              <div>• <strong>Sát/Hung tinh cần kiểm soát:</strong> ${mod.thanP.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh'}</div>
              <div>• <strong>Vòng Trường Sinh &amp; Thái Tuế:</strong> ${mod.thanP.vongTruongSinh} • ${mod.thanP.vongThaiTue}</div>
            </div>
          </div>
        </div>
      `;
    }

    // 4. Bảng Phân Tích 9 Đại Hạn 10 Năm & Lưu Niên Thuần Tử Vi
    else if (mod.id === 'tuvi-mod-daivan') {
      const ln = mod.luuNienTuVi;
      bodyHtml = `
        <div class="domain-box" style="background:#fffdf5;border:2px solid var(--border-gold);margin-bottom:16px;box-shadow:0 2px 8px rgba(180,83,9,0.06)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <h4 style="margin:0;font-size:1.05rem;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
              <span>🎯</span> Tiêu Điểm Lưu Niên Thuần Tử Vi Năm ${ln.year} (${ln.canChi} • ${ln.age} tuổi âm)
            </h4>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <span class="chip active">Lưu Thái Tuế: Cung ${ln.luuThaiTuePalace.name} (${ln.luuThaiTuePalace.chi})</span>
              <span class="chip" style="background:#ffffff;border-color:var(--border-gold);color:#92400e">Tiểu Hạn: Cung ${ln.tieuHanPalace.name} (${ln.tieuHanPalace.chi})</span>
            </div>
          </div>

          ${ln.deepInsights ? `
            <div style="padding:10px 14px;background:#fefce8;border-radius:8px;border-left:4px solid #f59e0b;font-size:0.86rem;color:var(--text-body);line-height:1.6;margin-bottom:12px">
              ${formatBold(ln.deepInsights)}
            </div>
          ` : ''}

          <div style="font-weight:700;font-size:0.85rem;color:var(--brand-primary);margin-bottom:6px">
            🏹 1. Bốn Luồng Lưu Tứ Hóa Năm ${ln.canChi} (Thiên Đồng • Thiên Cơ • Văn Xương • Liêm Trinh):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:12px">
            ${ln.tuHoaStars.map(th => `
              <div style="padding:8px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);font-size:0.83rem">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
                  <strong style="color:${th.type.includes('Lộc') ? '#15803d' : th.type.includes('Quyền') ? '#b45309' : th.type.includes('Khoa') ? '#0284c7' : '#b91c1c'}">${th.type}</strong>
                  <span class="chip" style="font-size:0.7rem;padding:2px 6px">Sao ${th.star}</span>
                </div>
                <div style="color:var(--text-body);font-size:0.8rem">Nhập cung <strong>${th.targetPalace}</strong></div>
                ${th.meaning ? `<div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${th.meaning}</div>` : ''}
              </div>
            `).join('')}
          </div>

          ${ln.luuTinhList ? `
            <div style="font-weight:700;font-size:0.85rem;color:var(--brand-primary);margin-bottom:6px">
              🐎 2. Bốn Ngôi Lưu Tinh Động Năm ${ln.canChi} (Trung Châu Phái & Cổ Truyền):
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">
              ${ln.luuTinhList.map(lt => `
                <div style="padding:8px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);font-size:0.83rem">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
                    <strong style="color:#0f766e">${lt.name}</strong>
                    <span class="chip" style="font-size:0.7rem;padding:2px 6px">Tại ${lt.chi}</span>
                  </div>
                  <div style="color:var(--text-body);font-size:0.8rem">Đóng tại cung <strong>${lt.palaceName}</strong></div>
                  <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${lt.desc}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <h4 style="font-size:0.98rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px;display:flex;align-items:center;gap:6px">
          <span>🌊</span> Lộ Trình 9 Đại Hạn 10 Năm Thuần Tử Vi Đẩu Số (Khởi Từ Số Cục):
        </h4>
        <div style="display:flex;flex-direction:column;gap:14px">
          ${mod.tuviDaiVanList.map(dv => `
            <div class="domain-box" style="background:${dv.isCurrentDV ? '#f0fdf4' : '#ffffff'};border:${dv.isCurrentDV ? '2px solid #15803d' : '1px solid var(--border-light)'};box-shadow:${dv.isCurrentDV ? '0 4px 12px rgba(22,163,74,0.12)' : 'none'}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <h4 style="margin:0;font-size:1rem;color:${dv.isCurrentDV ? '#15803d' : 'var(--brand-primary)'}">
                  ${dv.isCurrentDV ? '🌟 ' : ''}Đại Hạn ${dv.step}: ${dv.ageRange} (${dv.yearRange}) — Cung ${dv.palaceName} (${dv.canChi})
                </h4>
                <div style="display:flex;gap:6px;align-items:center">
                  ${dv.isCurrentDV ? '<span class="badge-than" style="background:#15803d;padding:4px 8px;font-size:0.75rem">ĐẠI HẠN HIỆN TẠI</span>' : ''}
                  <span class="chip" style="font-size:0.75rem">Độ vượng: ${dv.score}/100</span>
                </div>
              </div>

              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55;margin-bottom:10px">
                <div>• <strong>Chính tinh dẫn vận:</strong> <strong>${dv.mainStarsStr}</strong></div>
                <div>• <strong>Cát tinh trợ hạn:</strong> ${dv.goodStars} &nbsp;|&nbsp; <strong>Hung tinh:</strong> ${dv.badStars}</div>
                ${dv.tamPhuongTuChinh ? `<div>• <strong>Tam Phương Tứ Chính Đại Vận:</strong> ${dv.tamPhuongTuChinh}</div>` : ''}
                <div style="color:#0f766e;font-weight:700;margin:4px 0">• ${dv.dvTuHoa}</div>
                <div style="margin-top:4px">${formatBold(dv.summary)}</div>
              </div>

              ${dv.careerLuck ? `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;padding-top:10px;border-top:1px dashed var(--border-light)">
                  <div style="padding:8px 10px;background:#f8fafc;border-radius:8px;font-size:0.82rem">
                    <strong style="color:var(--brand-primary)">💼 Sự Nghiệp & Công Danh:</strong>
                    <div style="margin-top:3px;color:var(--text-body);line-height:1.5">${dv.careerLuck}</div>
                  </div>
                  <div style="padding:8px 10px;background:#f8fafc;border-radius:8px;font-size:0.82rem">
                    <strong style="color:#15803d">💰 Tài Lộc & Tích Sản:</strong>
                    <div style="margin-top:3px;color:var(--text-body);line-height:1.5">${dv.wealthLuck}</div>
                  </div>
                  <div style="padding:8px 10px;background:#f8fafc;border-radius:8px;font-size:0.82rem">
                    <strong style="color:#0284c7">🩺 Gia Đạo & Sức Khỏe:</strong>
                    <div style="margin-top:3px;color:var(--text-body);line-height:1.5">${dv.familyHealth}</div>
                  </div>
                  <div style="padding:8px 10px;background:#f8fafc;border-radius:8px;font-size:0.82rem">
                    <strong style="color:#b45309">🧭 Năm Then Chốt & Lời Khuyên:</strong>
                    <div style="margin-top:3px;color:var(--text-body);line-height:1.5">${dv.keyYears} • ${dv.actionAdvice}</div>
                  </div>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }

    // 5. Trình Khám Nghiệm Kho Tiền Tử Vi & 5 Mô Hình Làm Giàu
    else if (mod.id === 'tuvi-mod-wealthtombs') {
      bodyHtml = `
        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
          🏦 I. Khám Nghiệm 5 Ngôi Sao Tài Lộc Lớn Nhất Trong Lá Số Của Bạn:
        </h4>
        <div class="deep-domains-grid" style="margin-bottom:16px">
          ${mod.fourWealthStarsCards.map(ws => `
            <div class="domain-box" style="background:#ffffff;border:${ws.hasLeak ? '1.5px solid #f59e0b' : '1.5px solid #10b981'}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0">💎 Sao ${ws.name} — Đóng tại cung ${ws.palaceName} (${ws.palaceChi})</h4>
                <span class="chip" style="font-size:0.74rem">${ws.statusBadge}</span>
              </div>
              <div style="font-size:0.78rem;color:#0f766e;font-weight:700;margin-bottom:6px">${ws.title} • ${ws.bright}</div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div>• <strong>Đặc tính tài lộc:</strong> ${ws.desc}</div>
                <div style="margin-top:4px">• <strong>Chẩn đoán Kho Tiền:</strong> ${formatBold(ws.advice)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:#0f766e;margin-bottom:10px">
          💼 II. Chấm Điểm 5 Mô Hình Làm Giàu Theo Tinh Hệ Tử Vi:
        </h4>
        <div class="deep-domains-grid">
          ${mod.tuviWealthModels.map((wm, idx) => `
            <div class="domain-box" style="background:${idx === 0 ? '#fffdf5' : '#ffffff'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <h4 style="margin:0">${wm.name}</h4>
                <span class="chip ${idx === 0 ? 'active' : ''}">${wm.score}/100 điểm ${idx === 0 ? '🏆 Hợp nhất' : ''}</span>
              </div>
              <div class="el-bar-track" style="margin-bottom:8px">
                <div class="el-bar-fill" style="width:${wm.score}%;background:${idx === 0 ? '#b45309' : '#0f766e'}"></div>
              </div>
              <p style="font-size:0.84rem;margin:0">${wm.desc}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 6. Ma Trận Nhân Duyên Nghiệp Quả Lục Thân Tử Vi
    else if (mod.id === 'tuvi-mod-karmakin') {
      bodyHtml = `
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th style="min-width:160px">Mối Quan Hệ Lục Thân</th>
                <th style="min-width:155px">Cung Vị &amp; Chính Tinh</th>
                <th style="min-width:150px">Tính Chất Duyên Nghiệp</th>
                <th>Đường Bay Tứ Hóa &amp; Lời Khuyên Ứng Xử</th>
              </tr>
            </thead>
            <tbody>
              ${mod.karmaKinRows.map(kr => `
                <tr>
                  <td><strong style="color:var(--brand-primary)">${kr.role}</strong></td>
                  <td>
                    <div><strong>${kr.palaceLabel}</strong></div>
                    <div style="font-size:0.79rem;color:var(--text-muted)">${kr.starsDesc}</div>
                  </td>
                  <td>
                    <span class="chip" style="font-size:0.75rem;background:#ffffff">${kr.karmaBadge}</span>
                    <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">Cát tinh: ${kr.goodStars}</div>
                  </td>
                  <td>
                    <div>${formatBold(kr.phiSummary)}</div>
                    <div style="margin-top:4px">${formatBold(kr.advice)}</div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 7. Radar Định Vị Ngôi Sao Cứu Mạng (Giải Thần) & Chẩn Đoán Tật Ách
    else if (mod.id === 'tuvi-mod-lifeguard') {
      bodyHtml = `
        <h4 style="font-size:0.95rem;font-weight:800;color:#15803d;margin-bottom:10px">
          🛡️ I. Vị Trí 8 "Ngôi Sao Cứu Mạng / Giải Ách" Trong Lá Số Của Bạn:
        </h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:16px">
          ${mod.detectedLifeguards.map(lg => `
            <div style="padding:12px 14px;border-radius:10px;background:${lg.isInCore ? '#f0fdf4' : '#ffffff'};border:${lg.isInCore ? '1.5px solid #15803d' : '1px solid var(--border-light)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <strong style="font-size:0.92rem;color:var(--text-main)">🌟 Sao ${lg.name}</strong>
                <span class="chip" style="font-size:0.73rem;padding:2px 8px">Cung ${lg.palaceName} (${lg.palaceChi})</span>
              </div>
              <div style="font-size:0.76rem;font-weight:700;color:#0f766e;margin-bottom:4px">${lg.title}</div>
              <div style="font-size:0.81rem;color:var(--text-body)">${lg.power}</div>
            </div>
          `).join('')}
        </div>

        <div class="two-col-grid">
          <div class="domain-box" style="background:#ffffff">
            <h4>🏥 II. Chẩn Đoán Cung Tật Ách (${mod.tatP.can} ${mod.tatP.chi})</h4>
            <p>${formatBold(`• **Chính tinh tại Tật Ách:** ${mod.tatP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}\n• **Phụ tinh đi kèm:** ${[...mod.tatP.phuTinhTot, ...mod.tatP.phuTinhXau].map(s => s.name).join(', ') || 'Bình hòa'}\n• **Lưu ý dưỡng sinh:** Chú trọng kiểm tra sức khỏe định kỳ và giải tỏa căng thẳng thần kinh; khi gặp năm hạn đi vào cung ${mod.tatP.chi}, hãy chủ động khám sức khỏe tổng quát hoặc hiến máu nhân đạo để ứng giải.`)}</p>
          </div>

          <div class="domain-box" style="background:#ffffff">
            <h4>🙏 III. Gốc Rễ Cứu Giải Tại Cung Phúc Đức (${mod.phucP.can} ${mod.phucP.chi})</h4>
            <p>${formatBold(`• **Chính tinh tại Phúc Đức:** ${mod.phucP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}\n• **Cát tinh hộ trì:** ${mod.phucP.phuTinhTot.map(s => s.name).join(', ') || 'Bình hòa'}\n• **Bí quyết kích hoạt Giải Thần:** Cổ nhân dạy *"Phúc Đức tốt thì Tật Ách tự tiêu"*. Mỗi khi gặp việc khó, hãy dùng năng lượng của các sao Giải Thần bên trên (học hỏi chuyên gia, giữ tâm từ hòa, làm việc thiện giúp người) để chuyển nguy thành an.`)}</p>
          </div>
        </div>
      `;
    }

    // 8. Giải Mã Phong Thủy Điền Trạch & Vận Mua Đất Cất Nhà
    else if (mod.id === 'tuvi-mod-realestate') {
      bodyHtml = `
        <div class="two-col-grid" style="margin-bottom:14px">
          <div class="domain-box" style="background:#fffdf5;border:1.5px solid var(--border-gold)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0">🏠 Cấu Trúc Cung Điền Trạch (${mod.dienP.can} ${mod.dienP.chi})</h4>
              <span class="chip active">Độ vượng Điền Sản: ${mod.dienScore}/100 điểm</span>
            </div>
            <div class="el-bar-track" style="margin-bottom:10px">
              <div class="el-bar-fill" style="width:${mod.dienScore}%;background:#b45309"></div>
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
              <div>• <strong>Chính tinh trấn giữ kho đất đai:</strong> <strong>${mod.dienChinhStr}</strong></div>
              <div>• <strong>Cát tinh tụ khí:</strong> ${mod.dienP.phuTinhTot.map(s => s.name).join(', ') || 'Bình hòa'}</div>
              <div>• <strong>Sát/Hao tinh cần lưu ý:</strong> ${mod.dienP.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh (Giữ đất rất bền)'}</div>
              <div style="margin-top:6px">• <strong>Gợi ý Phong Thủy Môi Trường Nhà Ở:</strong> ${mod.dienEnvTips.join(' ')}</div>
            </div>
          </div>

          <div class="domain-box" style="background:#ffffff">
            <h4>📅 Dự Báo Các Năm Lưu Niên Vượng Mua Đất • Sửa Nhà • Chuyển Chỗ Ở (2025 – 2036):</h4>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
              ${mod.realEstateYears.map(ry => `
                <div style="padding:8px 12px;border-radius:8px;background:var(--bg-subtle);border-left:3px solid #0f766e;font-size:0.83rem">
                  <strong style="color:var(--brand-primary)">Năm ${ry.year} (${ry.canChi}):</strong> ${ry.reason}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // 9. Lịch Hạn 12 Tháng Lưu Nguyệt Năm 2026 Thuần Tử Vi
    else if (mod.id === 'tuvi-mod-luunguyet') {
      bodyHtml = `
        <div style="font-size:0.86rem;color:var(--text-body);margin-bottom:12px;padding:10px 14px;background:#f0fdfa;border-radius:10px;border-left:4px solid #0f766e">
          👉 <strong>Bản Đồ 12 Tháng Âm Lịch Năm 2026 Bính Ngọ:</strong> Khởi Tháng Giêng từ <strong>Cung ${mod.thang1ChiName}</strong> theo thuật khởi Nguyệt Hạn chuẩn xác của Tử Vi Đẩu Số. Nhấn vào từng tháng để đối chiếu hoặc xem tổng quan cả năm.
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px">
          ${mod.months12List.map(m => `
            <div class="domain-box" style="background:${m.isLoc ? '#f0fdf4' : (m.isKy ? '#fef2f2' : '#ffffff')};border:1.5px solid ${m.isLoc ? '#86efac' : (m.isKy ? '#fca5a5' : 'var(--border-light)')}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:gap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0;color:var(--brand-primary);font-size:0.95rem">
                  Tháng ${m.monthNum} ÂL (${m.canChi})
                </h4>
                <span class="chip" style="font-size:0.75rem;color:${m.ratingColor};background:#ffffff;border-color:${m.ratingColor};font-weight:800">
                  ${m.score}đ • ${m.ratingBadge}
                </span>
              </div>
              <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:6px">
                Dương lịch: <strong>${m.solarRange}</strong>
              </div>
              <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5;margin-bottom:6px">
                <div>• <strong>Cung Tọa Thủ:</strong> <strong>${m.palaceName} (${m.palaceChi})</strong></div>
                <div>• <strong>Chính Tinh:</strong> ${m.starsStr}</div>
                <div>• <strong>Cát Tinh Hội:</strong> ${m.goodStr}</div>
                ${m.badStr !== 'Ít sát tinh' ? `<div>• <strong>Sát Tinh Chiếu:</strong> ${m.badStr}</div>` : ''}
              </div>
              <div style="padding:6px 10px;border-radius:8px;background:${m.isLoc ? '#dcfce7' : (m.isKy ? '#fee2e2' : 'var(--bg-subtle)')};font-size:0.8rem;color:var(--text-body);line-height:1.45">
                💡 ${formatBold(m.focusTip)}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 10. Quản Trị Nhân Sự & Cung Nô Bộc
    else if (mod.id === 'tuvi-mod-noboc') {
      bodyHtml = `
        <div class="two-col-grid" style="margin-bottom:14px">
          <div class="domain-box" style="background:#fffdf5;border:1.5px solid var(--border-gold)">
            <h4 style="color:var(--brand-primary);margin-top:0">👤 I. Mẫu Nhân Sự &amp; Cộng Sự Lý Tưởng Nhất Cho Bạn</h4>
            <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
              <div>• <strong>Đặc trưng phong cách:</strong> ${mod.hrArchetype}</div>
              <div style="margin-top:6px">• <strong>Bí quyết dùng người &amp; phân quyền:</strong> ${formatBold(mod.hrRecruitTip)}</div>
            </div>
          </div>

          <div class="domain-box" style="background:${mod.noHasBetrayal ? '#fff5f5' : '#f0fdf4'};border:1.5px solid ${mod.noHasBetrayal ? '#fca5a5' : '#86efac'}">
            <h4 style="color:${mod.noHasBetrayal ? '#dc2626' : '#15803d'};margin-top:0">🛡️ II. Chẩn Đoán Rủi Ro "Nô Bộc Phản Trắc / Thất Thoát"</h4>
            <p style="font-size:0.85rem;color:var(--text-body);line-height:1.6;margin:0">${formatBold(mod.betrayalAdvice)}</p>
          </div>
        </div>

        <div class="domain-box" style="background:#ffffff">
          <h4 style="color:#0f766e;margin-top:0">🌟 III. Cấu Trúc Tinh Đẩu Cung Nô Bộc (${mod.noP.can} ${mod.noP.chi})</h4>
          <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
            <div>• <strong>Chính tinh tọa thủ:</strong> ${mod.noMainStars.join(', ') || 'Vô Chính Diệu (Nhìn sang cung Huynh Đệ đối xung)'}</div>
            <div>• <strong>Cát tinh phò tá:</strong> ${mod.noGoodStars.join(', ') || 'Bình hòa'}</div>
            <div>• <strong>Sát/Hao tinh cần kiểm soát:</strong> ${mod.noBadStars.join(', ') || 'Ít sát tinh (Môi trường đồng nghiệp hòa hảo)'}</div>
            <div style="margin-top:6px;padding:8px 12px;background:#f8fafc;border-radius:8px">
              💡 <strong>Lời khuyên vàng:</strong> "Xem Nô Bộc để biết cách dùng người — người thông minh dùng quy trình và chữ Tín để quản trị, người yếu thế dùng cảm xúc để đối đãi". Hãy biến khách hàng và cộng sự thành quý nhân đồng hành!
            </div>
          </div>
        </div>
      `;
    }

    // 11. Ma Trận Điểm Nóng (Hotspots): Top 2 "Mỏ Vàng" & 1 "Huyệt Đạo Nhạy Cảm"
    else if (mod.id === 'tuvi-mod-hotspots') {
      bodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px">
          <!-- Mỏ Vàng 1 -->
          <div class="domain-box" style="background:#fffdf5;border:2px solid #b45309">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0;color:#b45309;font-size:0.98rem">${mod.gold1.title}</h4>
              <span class="chip active">Mỏ Vàng #1</span>
            </div>
            <div style="font-size:0.78rem;color:#0f766e;font-weight:700;margin-bottom:8px">Tinh đẩu: ${mod.gold1.stars}</div>
            <p style="font-size:0.85rem;color:var(--text-body);line-height:1.6;margin:0">${formatBold(mod.gold1.actionTip)}</p>
          </div>

          <!-- Mỏ Vàng 2 -->
          <div class="domain-box" style="background:#f0fdf4;border:1.5px solid #15803d">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0;color:#15803d;font-size:0.98rem">${mod.gold2.title}</h4>
              <span class="chip" style="background:#15803d;color:#ffffff">Mỏ Vàng #2</span>
            </div>
            <div style="font-size:0.78rem;color:#0f766e;font-weight:700;margin-bottom:8px">Tinh đẩu: ${mod.gold2.stars}</div>
            <p style="font-size:0.85rem;color:var(--text-body);line-height:1.6;margin:0">${formatBold(mod.gold2.actionTip)}</p>
          </div>

          <!-- Huyệt Nhạy Cảm -->
          <div class="domain-box" style="background:#fef2f2;border:1.5px solid #dc2626">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h4 style="margin:0;color:#dc2626;font-size:0.98rem">${mod.sensitiveP.title}</h4>
              <span class="chip" style="background:#dc2626;color:#ffffff">Cần Bảo Hộ</span>
            </div>
            <div style="font-size:0.78rem;color:#991b1b;font-weight:700;margin-bottom:8px">Tinh đẩu: ${mod.sensitiveP.stars}</div>
            <p style="font-size:0.85rem;color:var(--text-body);line-height:1.6;margin:0">${formatBold(mod.sensitiveP.warningTip)}</p>
          </div>
        </div>
      `;
    }

    // 12. Chuyển Hóa Lục Sát Tinh ("Hóa Sát Vi Quyền")
    else if (mod.id === 'tuvi-mod-hoasat') {
      bodyHtml = `
        <div style="margin-bottom:14px;padding:12px 16px;background:#ffffff;border-radius:10px;border:1px solid var(--border-light)">
          <div style="font-weight:800;color:var(--brand-primary);font-size:0.92rem;margin-bottom:6px">
            📍 Vị Trí Các Sát Tinh Trong Lá Số Của Bạn:
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${mod.mySatStars.map(s => `
              <span class="chip" style="background:${s.isCore ? '#fef2f2' : '#f8fafc'};border-color:${s.isCore ? '#fca5a5' : '#cbd5e1'};color:${s.isCore ? '#dc2626' : 'var(--text-body)'}">
                ${s.name} tại Cung ${s.palaceName} (${s.palaceChi}) ${s.isCore ? '★ [Cung Trọng Yếu]' : ''}
              </span>
            `).join('')}
          </div>
        </div>

        <div class="deep-domains-grid">
          ${mod.principles.map(p => `
            <div class="domain-box" style="background:#ffffff">
              <h4 style="color:#b45309">${p.pair}</h4>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                <div>• <strong>Bản chất thực tế:</strong> ${p.nature}</div>
                <div style="margin-top:4px">• <strong>Siêu năng lực thời đại số:</strong> ${formatBold(p.superpower)}</div>
                <div style="margin-top:4px;padding:8px 10px;background:#fffdf5;border-radius:8px;border-left:3px solid #b45309">
                  🛡️ <strong>Pháp chuyển hóa (Hóa Sát Vi Quyền):</strong> ${formatBold(p.remedy)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 13. Tử Vi Synastry: So Sánh Phu Thê & Đối Tác Theo 12 Con Giáp
    else if (mod.id === 'tuvi-mod-synastry') {
      bodyHtml = `
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th style="min-width:110px">Tuổi (Con Giáp)</th>
                <th style="min-width:160px">Cung Tọa Thủ Trên Lá Số</th>
                <th style="min-width:170px">Đánh Giá Tương Hợp</th>
                <th>Lời Khuyên Hôn Nhân &amp; Hợp Tác Làm Ăn</th>
              </tr>
            </thead>
            <tbody>
              ${mod.synastryList.map(s => `
                <tr>
                  <td><strong style="color:var(--brand-primary);font-size:0.95rem">Tuổi ${s.animal}</strong></td>
                  <td>
                    <strong>Cung ${s.palaceName} (${s.palaceChi})</strong>
                    <div style="font-size:0.77rem;color:var(--text-muted)">${s.starsStr}</div>
                  </td>
                  <td>
                    <span class="chip" style="font-weight:700;color:${s.fitColor};border-color:${s.fitColor};background:#ffffff">
                      ${s.fitRating}
                    </span>
                  </td>
                  <td>${formatBold(s.synAdvice)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 14. "Két Sắt Tài Chính" & Phân Bổ Danh Mục Đầu Tư Theo Mệnh Lý
    else if (mod.id === 'tuvi-mod-assetalloc') {
      bodyHtml = `
        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
          📊 I. Tỷ Trọng Danh Mục Phân Bổ 5 Lớp Tài Sản Tối Ưu (Cơ Cấu 100% Vốn):
        </h4>
        <div class="deep-domains-grid" style="margin-bottom:20px">
          ${mod.assetAllocList.map(item => `
            <div class="deep-domain-card" style="border-top:3px solid ${item.color}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <strong style="color:${item.color};font-size:0.92rem">${item.name}</strong>
                <span class="chip" style="font-weight:800;color:${item.color};border-color:${item.color};background:#fff">${item.pct}% Danh Mục</span>
              </div>
              <div style="background:#f1f5f9;border-radius:6px;height:8px;overflow:hidden;margin-bottom:10px">
                <div style="background:${item.color};height:100%;width:${item.pct}%;border-radius:6px"></div>
              </div>
              <div style="font-size:0.83rem;margin-bottom:6px"><strong>Mục tiêu:</strong> ${item.target}</div>
              <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.4"><strong>Ý nghĩa:</strong> ${item.role}</div>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:#dc2626;margin-bottom:10px">
          ⚠️ II. Chẩn Đoán 4 Lỗ Hổng Rò Rỉ Vốn &amp; Điểm Yếu Thất Thoát Tiền Bạc:
        </h4>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px">
          ${mod.wealthLeaksList.map(leak => `
            <div style="background:var(--bg-card);border:1px solid ${leak.isHighRisk ? '#fecaca' : 'var(--border-color)'};border-left:4px solid ${leak.statusColor};border-radius:8px;padding:12px 14px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
                <strong style="font-size:0.9rem;color:var(--text-primary)">${leak.leakName}</strong>
                <span class="chip" style="font-weight:700;color:${leak.statusColor};border-color:${leak.statusColor};background:#fff">${leak.statusBadge}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.4">
                🛡️ <strong>Chiến lược hóa giải:</strong> ${leak.remedy}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="background:linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(217,119,6,0.04) 100%);border:1px solid #fcd34d;border-radius:10px;padding:14px 16px">
          <strong style="color:#b45309;font-size:0.92rem;display:block;margin-bottom:8px">🔐 3 Quy Tắc Vàng "Khóa Két Sắt" Cho Bản Mệnh:</strong>
          <div style="display:flex;flex-direction:column;gap:6px;font-size:0.84rem;color:var(--text-body);line-height:1.45">
            ${mod.lockboxRules.map(r => `<div>${formatBold(r)}</div>`).join('')}
          </div>
        </div>
      `;
    }

    // 15. Bộ Mô Phỏng Kịch Bản Vận Mệnh (What-If Life Simulator 2026)
    else if (mod.id === 'tuvi-mod-whatif') {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:14px">
          ${mod.whatIfScenarios.map((sc, idx) => `
            <div style="background:var(--bg-card);border:1px solid var(--border-color);border-radius:10px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,0.04)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">
                <strong style="font-size:0.95rem;color:var(--brand-primary)">${sc.title}</strong>
                <span class="chip" style="font-weight:800;color:${sc.badgeColor};border-color:${sc.badgeColor};background:#fff">${sc.rateBadge}</span>
              </div>
              <div style="font-size:0.86rem;color:var(--text-muted);font-style:italic;margin-bottom:10px">
                ❓ "${sc.question}"
              </div>
              <div style="background:#f1f5f9;border-radius:6px;height:8px;overflow:hidden;margin-bottom:12px">
                <div style="background:${sc.badgeColor};height:100%;width:${sc.successRate}%;border-radius:6px"></div>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:10px;margin-bottom:10px">
                <div style="background:rgba(21,128,61,0.06);border:1px solid #bbf7d0;border-radius:8px;padding:10px">
                  <strong style="color:#15803d;font-size:0.82rem;display:block;margin-bottom:4px">🌟 Đòn bẩy cơ hội lớn nhất:</strong>
                  <div style="font-size:0.82rem;color:var(--text-body);line-height:1.4">${sc.opportunity}</div>
                </div>
                <div style="background:rgba(220,38,38,0.06);border:1px solid #fecaca;border-radius:8px;padding:10px">
                  <strong style="color:#dc2626;font-size:0.82rem;display:block;margin-bottom:4px">⚠️ Rủi ro chí tử cần phòng thủ:</strong>
                  <div style="font-size:0.82rem;color:var(--text-body);line-height:1.4">${sc.risk}</div>
                </div>
              </div>
              <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:8px;padding:10px 12px;font-size:0.85rem;color:#6b21a8;line-height:1.45">
                💡 <strong>Quyết nghị hành động:</strong> ${formatBold(sc.decisionAdvice)}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 16. Bản Đồ Sinh Học Cơ Thể & Dưỡng Sinh Đông Y Ngũ Hành
    else if (mod.id === 'tuvi-mod-medical') {
      bodyHtml = `
        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
          🩺 I. Bảng Khám Nghiệm 5 Hệ Tạng Phủ Cơ Thể Theo Ngũ Hành &amp; Cung Tật Ách:
        </h4>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px">
          ${mod.organList.map(o => `
            <div style="background:var(--bg-card);border:1px solid var(--border-color);border-left:4px solid ${o.levelColor};border-radius:8px;padding:12px 14px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
                <div>
                  <strong style="font-size:0.92rem;color:var(--text-primary)">${o.name}</strong>
                  <span style="font-size:0.8rem;color:var(--text-muted);margin-left:8px">(${o.organs})</span>
                </div>
                <span class="chip" style="font-weight:700;color:${o.levelColor};border-color:${o.levelColor};background:#fff">${o.level}</span>
              </div>
              <div style="font-size:0.82rem;color:#b45309;margin-bottom:4px">
                ⚠️ <strong>Dấu hiệu cảnh báo:</strong> ${o.signals}
              </div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.4">
                🍵 <strong>Thực dưỡng &amp; Lối sống:</strong> ${o.remedy}
              </div>
            </div>
          `).join('')}
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:#0f766e;margin-bottom:10px">
          ⏰ II. Đồng Hồ Sinh Học Kinh Lạc — 5 Khung Giờ Vàng Bảo Dưỡng Thân Tâm:
        </h4>
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th style="min-width:140px">Khung Giờ</th>
                <th style="min-width:180px">Kinh Lạc Khí Huyết Mở</th>
                <th>Hướng Dẫn Dưỡng Sinh Tối Ưu</th>
              </tr>
            </thead>
            <tbody>
              ${mod.clockGuide.map(cg => `
                <tr>
                  <td><strong style="color:var(--brand-primary)">${cg.time}</strong></td>
                  <td><strong>${cg.meridian}</strong></td>
                  <td>${cg.tip}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 17. Lộ Trình Chiến Lược Sự Nghiệp & Kinh Doanh 5 Năm (2026 – 2030)
    else if (mod.id === 'tuvi-mod-career5y') {
      bodyHtml = `
        <div style="background:linear-gradient(135deg, rgba(30,58,138,0.06) 0%, rgba(59,130,246,0.03) 100%);border:1px solid #bfdbfe;border-radius:10px;padding:14px 16px;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <h4 style="margin:0;font-size:1rem;color:#1e40af">${mod.roleArchetype.title}</h4>
            <span class="chip active" style="font-size:0.78rem">${mod.roleArchetype.badge}</span>
          </div>
          <p style="font-size:0.85rem;color:var(--text-body);margin-bottom:8px;line-height:1.45">${mod.roleArchetype.desc}</p>
          <div style="font-size:0.84rem;color:#1e40af"><strong>🎯 Vị trí phát huy sức mạnh lớn nhất:</strong> ${mod.roleArchetype.bestPosition}</div>
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
          📅 Ma Trận Chiến Lược Từng Năm Trong Giai Đoạn 2026 – 2030:
        </h4>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${mod.fiveYearsRoadmap.map(y => `
            <div style="background:var(--bg-card);border:1px solid var(--border-color);border-left:4px solid ${y.themeColor};border-radius:8px;padding:12px 14px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
                <div>
                  <strong style="font-size:0.95rem;color:var(--brand-primary)">Năm ${y.year} (${y.canChi})</strong>
                  <span style="font-size:0.82rem;font-weight:700;color:${y.themeColor};margin-left:8px">${y.theme}</span>
                </div>
                <span class="chip" style="font-weight:800;color:${y.themeColor};border-color:${y.themeColor};background:#fff">${y.score}/100đ</span>
              </div>
              <div style="font-size:0.83rem;color:var(--text-muted);margin-bottom:6px">
                🌟 <strong>Sự kiện trọng tâm:</strong> ${y.event}
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.4">
                🎯 <strong>Chiến lược hành động:</strong> ${formatBold(y.strategy)}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <div class="deep-school-block" style="margin-bottom:16px">
        <div class="deep-school-header">
          <div>
            <h3>${mod.title}</h3>
          </div>
          <span class="chip active">${mod.badge}</span>
        </div>

        <div class="easy-tip-box" style="margin-bottom:14px">
          💡 <strong>Hiểu đơn giản:</strong> ${formatBold(mod.easySummary)}
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  function renderDeep12Palaces() {
    const { tuvi, bazi } = currentState;
    if (!tuvi || !bazi) return;
    const selectedChi = currentState.selectedPalaceChiIdx ?? tuvi.menhChiIdx;
    const allPalacesDeep = DeepAnalysisEngine.generate12PalacesDeep(tuvi, bazi);

    // TÍNH NĂNG 3: BẢNG XẾP HẠNG SỨC MẠNH 12 CUNG TỪ CAO XUỐNG THẤP (#tuvi-12palaces-ranking-box)
    const rankBoxEl = document.getElementById('tuvi-12palaces-ranking-box');
    if (rankBoxEl) {
      const ranked = [...allPalacesDeep].sort((a, b) => b.powerScore - a.powerScore);
      const top1 = ranked[0];
      const top2 = ranked[1];
      const weakest = ranked[ranked.length - 1];

      rankBoxEl.innerHTML = `
        <div style="background:linear-gradient(135deg,#fffdf5 0%,#f8fafc 100%);border:1.5px solid var(--border-gold);border-radius:12px;padding:14px 16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h3 style="margin:0;font-size:0.98rem;color:var(--brand-primary)">
                📊 Bảng Xếp Hạng Sức Mạnh 12 Cung Tử Vi Của Bạn (Nhìn 5 Giây Biết Ngay Cung Nào Mạnh Nhất / Yếu Nhất)
              </h3>
              <span style="font-size:0.78rem;color:var(--text-muted)">
                Chấm điểm dựa trên: Độ sáng 14 Chính Tinh (Miếu/Vượng/Hãm) • Cát Tinh / Sát Tinh Tam Phương Tứ Chính • Tứ Hóa • Dụng Thần Bát Tự
              </span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:0.74rem">
              <span class="chip" style="background:#f0fdf4;color:#15803d;border-color:#86efac;font-weight:800">🟢 Đại Cường ≥78đ</span>
              <span class="chip" style="background:#f0f9ff;color:#0284c7;border-color:#7dd3fc;font-weight:800">🔵 Khá Tốt 66–77đ</span>
              <span class="chip" style="background:#fffbeb;color:#d97706;border-color:#fcd34d;font-weight:800">🟠 Cần Bồi Đắp &lt;66đ</span>
            </div>
          </div>

          <!-- 3 Điểm Nhấn Chiến Lược -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-bottom:12px;font-size:0.8rem">
            <div style="padding:8px 12px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${top1.chiIdx})">
              <strong style="color:#15803d">🥇 Cung Mạnh Số 1 (Mỏ Vàng #1): Cung ${top1.palaceName} (${top1.canChi} — ${top1.powerScore}đ)</strong>
              <div style="color:var(--text-body);font-size:0.76rem;margin-top:2px">${top1.mainStarsShort} • Lĩnh vực dễ thành công rực rỡ nhất!</div>
            </div>
            <div style="padding:8px 12px;background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${top2.chiIdx})">
              <strong style="color:#1d4ed8">🥈 Cung Mạnh Số 2 (Mỏ Vàng #2): Cung ${top2.palaceName} (${top2.canChi} — ${top2.powerScore}đ)</strong>
              <div style="color:var(--text-body);font-size:0.76rem;margin-top:2px">${top2.mainStarsShort} • Trụ cột hậu thuẫn đắc lực thứ hai!</div>
            </div>
            <div style="padding:8px 12px;background:#fff7ed;border:1px solid #fdba74;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${weakest.chiIdx})">
              <strong style="color:#c2410c">🛡️ Cung Cần Chăm Sóc Kỹ Nhất: Cung ${weakest.palaceName} (${weakest.canChi} — ${weakest.powerScore}đ)</strong>
              <div style="color:var(--text-body);font-size:0.76rem;margin-top:2px">${weakest.mainStarsShort} • Cần điềm tĩnh, giữ kỷ luật và bồi phúc.</div>
            </div>
          </div>

          <!-- Lưới 12 Thanh Xếp Hạng (Click để chọn cung) -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(225px,1fr));gap:8px">
            ${ranked.map((rp, idx) => {
              const isSel = rp.chiIdx === selectedChi && currentState.selectedPalaceFilter !== 'all';
              return `
                <div onclick="App.selectAndScrollToPalace(${rp.chiIdx})"
                  style="padding:7px 10px;border-radius:8px;background:${isSel ? '#fffbeb' : '#ffffff'};border:${isSel ? '2px solid var(--brand-primary)' : '1px solid var(--border-light)'};cursor:pointer;transition:all 0.15s"
                  title="Bấm để mở chi tiết 6 tầng của Cung ${rp.palaceName}">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;margin-bottom:4px">
                    <span style="font-weight:800;color:var(--text-main)">#${idx + 1}. ${rp.palaceName} (${rp.chi}) ${rp.isMenh ? '👑' : (rp.isThan ? '🌱' : '')}</span>
                    <span style="font-weight:800;color:${rp.powerColor}">${rp.powerScore}đ</span>
                  </div>
                  <div style="height:6px;background:#e2e8f0;border-radius:4px;overflow:hidden;margin-bottom:3px">
                    <div style="height:100%;width:${rp.powerScore}%;background:${rp.powerColor};border-radius:4px"></div>
                  </div>
                  <div style="font-size:0.71rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                    ${rp.mainStarsShort}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const filterEl = document.getElementById('tuvi-palace-filter');
    if (filterEl) {
      filterEl.innerHTML = [
        ...allPalacesDeep.map(p => ({
          key: String(p.chiIdx),
          label: `${p.palaceName} (${p.canChi} • ${p.powerScore}đ)`
        })),
        { key: 'all', label: '📑 Xem Toàn Bộ 12 Cung Cùng Lúc' }
      ].map(item => {
        const isActive = (currentState.selectedPalaceFilter === 'all' && item.key === 'all') ||
                         (currentState.selectedPalaceFilter !== 'all' && item.key === String(selectedChi));
        return `
          <button type="button" class="school-tab-btn ${isActive ? 'active' : ''}" data-pfilter="${item.key}">
            ${item.label}
          </button>
        `;
      }).join('');

      filterEl.querySelectorAll('[data-pfilter]').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.pfilter;
          if (val === 'all') {
            currentState.selectedPalaceFilter = 'all';
          } else {
            currentState.selectedPalaceFilter = 'selected';
            currentState.selectedPalaceChiIdx = parseInt(val, 10);
          }
          renderTuViTab(tuvi, currentState.synthesis);
        });
      });
    }

    const visiblePalaces = currentState.selectedPalaceFilter === 'all'
      ? allPalacesDeep
      : allPalacesDeep.filter(p => p.chiIdx === selectedChi);

    const isLayersOpen = Boolean(currentState.allPalaceLayersExpanded);
    const toggleAllBtn = document.getElementById('btn-toggle-all-palace-layers');
    if (toggleAllBtn) {
      toggleAllBtn.innerHTML = isLayersOpen
        ? '🔼 Thu Gọn 6 Tầng Học Thuật'
        : '📂 Bung Toàn Bộ 6 Tầng Học Thuật';
    }

    document.getElementById('tuvi-12palaces-detail').innerHTML = visiblePalaces.map(pd => `
      <div class="palace-deep-card" id="palace-card-anchor-${pd.chiIdx}">
        <div class="deep-school-header">
          <div>
            <h3>🏛️ Cung ${pd.palaceName} (${pd.canChi}) — ${pd.lifeDomain}</h3>
            <div class="school-classic">${pd.palaceSub} • Hành cung: ${pd.chiElement} • Phương vị: ${pd.compassDirection} • Thái Tuế: ${pd.vongThaiTue} • Trường Sinh: ${pd.vongTruongSinh}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="chip" style="background:${pd.powerColor};color:#ffffff;border-color:${pd.powerColor};font-weight:800">
              ${pd.powerScore}/100đ • ${pd.powerBadge}
            </span>
            ${pd.isMenh ? '<span class="badge-than" style="background:#b45309;padding:4px 8px;font-size:0.75rem">CUNG MỆNH</span>' : ''}
            ${pd.isThan ? '<span class="badge-than" style="padding:4px 8px;font-size:0.75rem">THÂN CƯ</span>' : ''}
            ${pd.isLaiNhan ? '<span class="badge-lainhan" style="padding:4px 8px;font-size:0.75rem">LAI NHÂN CUNG</span>' : ''}
            <span class="chip" style="background:#ffffff">Đại Hạn: ${pd.daiHanRange}</span>
            <span class="chip" style="background:#ffffff">Tiểu Hạn: Năm ${pd.tieuHanChi}</span>
          </div>
        </div>

        <!-- TÍNH NĂNG 4: DASHBOARD CHẤM ĐIỂM CUNG • CÁN CÂN CÁT/SÁT TAM PHƯƠNG • SƠ ĐỒ MŨI TÊN PHI TINH CUNG -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:10px;margin-bottom:14px">
          <!-- Cột 1: Điểm Sức Mạnh & Chính Tinh -->
          <div style="padding:11px 13px;background:#ffffff;border:1.5px solid var(--border-gold);border-radius:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <strong style="font-size:0.83rem;color:var(--brand-primary)">🌟 1. Chỉ Số Năng Lượng Cung ${pd.palaceName}:</strong>
              <span style="font-size:0.84rem;font-weight:800;color:${pd.powerColor}">${pd.powerScore}/100 điểm</span>
            </div>
            <div style="height:8px;background:#e2e8f0;border-radius:5px;overflow:hidden;margin-bottom:8px">
              <div style="height:100%;width:${pd.powerScore}%;background:${pd.powerColor};border-radius:5px"></div>
            </div>
            <div style="font-size:0.79rem;color:var(--text-body);line-height:1.5">
              <div>• <strong>Chính tinh:</strong> <strong style="color:var(--brand-primary)">${pd.mainStarsShort}</strong></div>
              <div>• <strong>Không Vong:</strong> ${pd.tuanTriet.length > 0 ? `<span style="color:#dc2626;font-weight:700">Đóng ${pd.tuanTriet.join(' & ')}</span>` : 'Không vướng Tuần/Triệt'}</div>
              <div>• <strong>Dụng/Hỷ Thần Bát Tự:</strong> ${pd.isDungHy ? '<span style="color:#15803d;font-weight:700">✅ Trùng khớp hành Dụng/Hỷ Thần!</span>' : `Hành cung ${pd.chiElement} (Bổ trợ tự nhiên)`}</div>
            </div>
          </div>

          <!-- Cột 2: Cán Cân Lực Lượng Tam Phương Tứ Chính -->
          <div style="padding:11px 13px;background:#ffffff;border:1px solid var(--border-light);border-radius:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <strong style="font-size:0.83rem;color:#0f766e">⚖️ 2. Cán Cân Cát Tinh vs. Sát Tinh Hội Chiếu:</strong>
              <span style="font-size:0.75rem;font-weight:700;color:#0f766e">${pd.tamPhuongStats.goodPct}% Cát / ${pd.tamPhuongStats.badPct}% Sát</span>
            </div>
            <div style="display:flex;height:8px;border-radius:5px;overflow:hidden;margin-bottom:8px;background:#fee2e2">
              <div style="width:${pd.tamPhuongStats.goodPct}%;background:#15803d" title="Tỷ lệ Cát tinh hội chiếu"></div>
              <div style="width:${pd.tamPhuongStats.badPct}%;background:#ef4444" title="Tỷ lệ Sát/Hung tinh hội chiếu"></div>
            </div>
            <div style="font-size:0.78rem;color:var(--text-body);line-height:1.45">
              <div style="font-weight:700;color:var(--text-main);margin-bottom:3px">${pd.tamPhuongStats.supportVerdict}</div>
              <div>• <strong style="color:#15803d">Bản cung:</strong> ${pd.tamPhuongStats.selfGoodCount} Cát tinh / ${pd.tamPhuongStats.selfBadCount} Sát tinh</div>
              <div>• <strong style="color:#0284c7">Tam phương hội:</strong> ${pd.tamPhuongStats.tpGoodCount} Cát tinh hỗ trợ</div>
            </div>
          </div>

          <!-- Cột 3: Sơ Đồ Đường Bay Phi Tinh Của Cung (Xuất & Nhập) -->
          <div style="padding:11px 13px;background:#ffffff;border:1px solid var(--border-light);border-radius:10px">
            <div style="font-weight:800;font-size:0.83rem;color:#7c3aed;margin-bottom:6px">
              🏹 3. Sơ Đồ Phi Tinh Cung ${pd.palaceName} (Can ${pd.can}):
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;font-size:0.75rem;margin-bottom:6px">
              ${pd.outgoingFlows.map(f => `
                <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="Can ${pd.can} phi Hóa ${f.type} (${f.star}) sang cung ${f.toPalaceName}">
                  <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${f.color}"></span>
                  <strong>${f.type}:</strong> ${f.star} ➔ <strong>${f.toPalaceName}</strong>
                </div>
              `).join('')}
            </div>
            <div style="font-size:0.74rem;padding-top:5px;border-top:1px dashed #e2e8f0;color:var(--text-body)">
              📥 <strong>Tia bay về cung:</strong> ${pd.incomingFlowsStructured.length > 0
                ? pd.incomingFlowsStructured.slice(0, 3).map(inf => `<span style="display:inline-block;margin-right:4px"><strong>${inf.fromPalaceName}</strong> phi <strong style="color:${inf.color}">${inf.type}</strong></span>`).join(' • ')
                : '<span style="color:var(--text-muted)">Cung tự chủ độc lập</span>'}
            </div>
          </div>
        </div>

        ${pd.quickUnderstand ? `
          <div style="margin-bottom:12px;padding:11px 15px;background:#fffbeb;border-radius:10px;border-left:4px solid var(--brand-primary);font-size:0.89rem;color:var(--text-body);line-height:1.6">
            ${formatBold(pd.quickUnderstand)}
          </div>
        ` : ''}

        ${pd.easyActionCard ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-bottom:14px">
            <div style="padding:10px 12px;background:#f8fafc;border-radius:10px;border:1px solid var(--border-light)">
              <div style="font-weight:700;color:var(--brand-primary);font-size:0.83rem;margin-bottom:3px">💼 Bản Chất &amp; Sự Nghiệp:</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${pd.easyActionCard.careerWealth}</div>
            </div>
            <div style="padding:10px 12px;background:#f0fdf4;border-radius:10px;border:1px solid #bbf7d0">
              <div style="font-weight:700;color:#15803d;font-size:0.83rem;margin-bottom:3px">✨ Lợi Thế Cốt Lõi:</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${pd.easyActionCard.advantage}</div>
            </div>
            <div style="padding:10px 12px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe">
              <div style="font-weight:700;color:#1d4ed8;font-size:0.83rem;margin-bottom:3px">💡 Việc Nên Làm (Đón Cát):</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${pd.easyActionCard.adviceDo}</div>
            </div>
            <div style="padding:10px 12px;background:#fff7ed;border-radius:10px;border:1px solid #fed7aa">
              <div style="font-weight:700;color:#c2410c;font-size:0.83rem;margin-bottom:3px">⚠️ Điều Cần Tránh (Phòng Hung):</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.5">${pd.easyActionCard.adviceAvoid}</div>
            </div>
          </div>
        ` : ''}

        <div style="margin-top:8px">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;padding:6px 14px;border-radius:8px;cursor:pointer" onclick="App.togglePalaceLayers('${pd.chiIdx}')" id="btn-toggle-layers-${pd.chiIdx}">
            <span>📜</span> ${isLayersOpen ? 'Thu Gọn 6 Tầng Học Thuật Chuyên Sâu ▲' : 'Xem Chi Tiết 6 Tầng Học Thuật Chuyên Sâu (Tinh Đẩu • Phi Tinh • Thái Tuế • Đại Vận) ▼'}
          </button>
          <div id="palace-layers-${pd.chiIdx}" style="display:${isLayersOpen ? 'block' : 'none'};margin-top:14px">
            <div class="palace-layers-grid">
              <div class="domain-box">
                <h4>🌟 I. Cấu Trúc Tinh Đẩu &amp; Tam Phương Tứ Chính</h4>
                <p>${formatBold(pd.layer1_stars)}</p>
              </div>
              <div class="domain-box">
                <h4>📜 II. Luận Chuyên Sâu Ý Nghĩa Thực Tế (${pd.palaceName})</h4>
                <p>${formatBold(pd.layer2_meaning)}</p>
              </div>
              <div class="domain-box">
                <h4>🏹 III. Mật Mã Bắc Phái Phi Tinh Tứ Hóa (Xuất &amp; Nhập)</h4>
                <p>${formatBold(pd.layer3_phitinh)}</p>
              </div>
              <div class="domain-box">
                <h4>☯ IV. Vòng Thái Tuế • Bác Sĩ • Trường Sinh (Pháp Cụ Thiên Lương)</h4>
                <p>${formatBold(pd.layer4_cycles)}</p>
              </div>
              <div class="domain-box">
                <h4>🌊 V. Luận Đại Hạn (${pd.daiHanRange}) &amp; Tiểu Hạn Lưu Niên</h4>
                <p>${formatBold(pd.layer5_luck)}</p>
              </div>
              <div class="domain-box">
                <h4>🧭 VI. Giao Thoa Dụng Thần Bát Tự &amp; Lời Khuyên Cải Vận</h4>
                <p>${formatBold(pd.layer6_baziCross)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  /**
   * TÍNH NĂNG 6: BỘ VISUAL DASHBOARD CHUYÊN BIỆT CHO TỪNG TRƯỜNG PHÁI TỬ VI (5 TRƯỜNG PHÁI)
   */
  function renderTuViSchoolVisualDashboard(sc, tuvi, bazi) {
    const { palaces, menhChiIdx, thanChiIdx, schools, phiTinhMatrix } = tuvi;
    const menhP = palaces[menhChiIdx];
    const taiP = palaces.find(p => p.key === 'tai') || palaces[(menhChiIdx + 4) % 12];
    const quanP = palaces.find(p => p.key === 'quan') || palaces[(menhChiIdx + 8) % 12];
    const diP = palaces.find(p => p.key === 'di') || palaces[(menhChiIdx + 6) % 12];
    const phucP = palaces.find(p => p.key === 'phuc') || palaces[(menhChiIdx + 10) % 12];
    const laiNhanP = palaces.find(p => p.isLaiNhan) || menhP;

    const starShort = (p) => p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu';

    // 1. Nam Phái Tam Hợp: Sơ đồ Tam Giác Mệnh - Tài - Quan + Xung Chiếu Thiên Di & Cách Cục
    if (sc.id === 'tv-nam-phai') {
      return `
        <div style="margin-bottom:14px;padding:13px 16px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 100%);border:1.5px solid var(--border-gold);border-radius:11px">
          <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            📐 Sơ Đồ Tam Phương Tứ Chính (Mệnh – Tài – Quan – Di) &amp; Cách Cục Đắc Cách (Nam Phái):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px;margin-bottom:10px;font-size:0.79rem">
            <div style="padding:8px 10px;background:#ffffff;border:2px solid #b45309;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${menhP.chiIdx})">
              <strong style="color:#b45309">👑 Bản Cung MỆNH (${menhP.can} ${menhP.chi})</strong>
              <div style="margin-top:2px;font-weight:700">${starShort(menhP)}</div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Trụ cột cốt cách &amp; chỉ huy</div>
            </div>
            <div style="padding:8px 10px;background:#ffffff;border:1.5px solid #15803d;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${taiP.chiIdx})">
              <strong style="color:#15803d">💰 Tam Hợp TÀI BẠCH (${taiP.can} ${taiP.chi})</strong>
              <div style="margin-top:2px;font-weight:700">${starShort(taiP)}</div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Mạch nguồn dòng tiền</div>
            </div>
            <div style="padding:8px 10px;background:#ffffff;border:1.5px solid #0284c7;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${quanP.chiIdx})">
              <strong style="color:#0284c7">🏛️ Tam Hợp QUAN LỘC (${quanP.can} ${quanP.chi})</strong>
              <div style="margin-top:2px;font-weight:700">${starShort(quanP)}</div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Con đường công danh</div>
            </div>
            <div style="padding:8px 10px;background:#ffffff;border:1.5px solid #7c3aed;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${diP.chiIdx})">
              <strong style="color:#7c3aed">🌍 Xung Chiếu THIÊN DI (${diP.can} ${diP.chi})</strong>
              <div style="margin-top:2px;font-weight:700">${starShort(diP)}</div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Môi trường xã hội bên ngoài</div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:0.78rem">
            <strong style="color:var(--brand-primary)">🏅 Cách cục cổ truyền phát hiện:</strong>
            ${schools.namPhai.cachCucDetected.map(c => `<span class="chip" style="background:#fef3c7;border-color:#f59e0b;color:#92400e;font-weight:700">${c.name}</span>`).join('')}
          </div>
        </div>
      `;
    }

    // 2. Phái Cụ Thiên Lương: La Bàn Tam Yếu Tố Thiên Thời - Địa Lợi - Nhân Hòa
    if (sc.id === 'tv-thien-luong') {
      return `
        <div style="margin-bottom:14px;padding:13px 16px;background:linear-gradient(135deg,#f0fdf4 0%,#ffffff 100%);border:1.5px solid #86efac;border-radius:11px">
          <div style="font-size:0.84rem;font-weight:800;color:#15803d;margin-bottom:8px">
            ☯ La Bàn Nghiệm Lý "Thiên Thời • Địa Lợi • Nhân Hòa" (Cụ Thiên Lương):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;font-size:0.8rem">
            <div style="padding:9px 12px;background:#ffffff;border-radius:8px;border-left:4px solid #0284c7">
              <strong style="color:#0284c7">🌌 1. Lý Âm Dương (Thiên Thời):</strong>
              <div style="margin-top:3px;color:var(--text-body)">${schools.thienLuong.amDuongLy}</div>
            </div>
            <div style="padding:9px 12px;background:#ffffff;border-radius:8px;border-left:4px solid #15803d">
              <strong style="color:#15803d">⛰️ 2. Tương Quan Mệnh – Cục (Địa Lợi):</strong>
              <div style="margin-top:3px;color:var(--text-body)">${schools.thienLuong.menhCucRelation}</div>
            </div>
            <div style="padding:9px 12px;background:#ffffff;border-radius:8px;border-left:4px solid #b45309">
              <strong style="color:#b45309">🤝 3. Vòng Thái Tuế Tại Mệnh (Nhân Hòa):</strong>
              <div style="margin-top:3px;color:var(--text-body)">Mệnh tọa <strong>${menhP.vongThaiTue}</strong> • Phúc tọa <strong>${phucP.vongThaiTue}</strong> • Tài tọa <strong>${taiP.vongThaiTue}</strong></div>
            </div>
          </div>
        </div>
      `;
    }

    // 3. Bắc Phái Khâm Thiên Môn: Bản Đồ Đường Đạn Tứ Hóa Từ Lai Nhân Cung & Cảnh Báo Tự Hóa
    if (sc.id === 'tv-bac-phai') {
      const locP = palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc')) || taiP;
      const quyenP = palaces.find(p => p.tuHoa.some(h => h.short === 'Quyền')) || quanP;
      const khoaP = palaces.find(p => p.tuHoa.some(h => h.short === 'Khoa')) || menhP;
      const kyP = palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ')) || diP;
      const tuHoaPalaces = Object.values(phiTinhMatrix).filter(pm => pm.flows.some(f => f.isSelf));

      return `
        <div style="margin-bottom:14px;padding:13px 16px;background:linear-gradient(135deg,#faf5ff 0%,#ffffff 100%);border:1.5px solid #d8b4fe;border-radius:11px">
          <div style="font-size:0.84rem;font-weight:800;color:#6b21a8;margin-bottom:8px">
            🏹 Bản Đồ Phát Xạ Tứ Hóa Tiên Thiên Từ Lai Nhân Cung (${laiNhanP.name} — Can ${tuvi.yearCan}):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px;margin-bottom:8px;font-size:0.79rem">
            <div style="padding:8px 10px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${locP.chiIdx})">
              <strong style="color:#15803d">💰 Tiên Thiên HÓA LỘC</strong>
              <div style="margin-top:2px">Nhập <strong>Cung ${locP.name} (${locP.chi})</strong></div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Mỏ vàng phúc lộc trời ban</div>
            </div>
            <div style="padding:8px 10px;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${quyenP.chiIdx})">
              <strong style="color:#b45309">👑 Tiên Thiên HÓA QUYỀN</strong>
              <div style="margin-top:2px">Nhập <strong>Cung ${quyenP.name} (${quyenP.chi})</strong></div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Quyền tự quyết &amp; lãnh đạo</div>
            </div>
            <div style="padding:8px 10px;background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${khoaP.chiIdx})">
              <strong style="color:#0284c7">🎓 Tiên Thiên HÓA KHOA</strong>
              <div style="margin-top:2px">Nhập <strong>Cung ${khoaP.name} (${khoaP.chi})</strong></div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Quý nhân &amp; danh tiếng bảo hộ</div>
            </div>
            <div style="padding:8px 10px;background:#fef2f2;border:1.5px solid #fca5a5;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${kyP.chiIdx})">
              <strong style="color:#dc2626">⚠️ Tiên Thiên HÓA KỴ</strong>
              <div style="margin-top:2px">Nhập <strong>Cung ${kyP.name} (${kyP.chi})</strong></div>
              <div style="font-size:0.72rem;color:var(--text-muted)">Huyệt nhân quả cần kỷ luật</div>
            </div>
          </div>
          <div style="font-size:0.78rem;color:var(--text-body)">
            🔄 <strong>Các cung có Tự Hóa (Ly Tâm) trên lá số:</strong> ${tuHoaPalaces.length > 0
              ? tuHoaPalaces.map(tp => {
                  const sf = tp.flows.filter(f => f.isSelf).map(f => `Tự Hóa ${f.type} (${f.star})`).join(', ');
                  return `<span class="chip" style="background:#ffffff;font-size:0.73rem">${tp.palaceName} (${tp.chi}): ${sf}</span>`;
                }).join(' ')
              : 'Không có cung Tự Hóa (Khí lực 12 cung ngưng tụ rất bền vững).'}
          </div>
        </div>
      `;
    }

    // 4. Trung Châu Vương Đình Chi: Sơ Đồ Tam Trục Tinh Hệ (Giáp Trái - Bản Cung - Giáp Phải - Đối Cung)
    if (sc.id === 'tv-trung-chau') {
      const giapLeft = palaces[(menhChiIdx + 11) % 12];
      const giapRight = palaces[(menhChiIdx + 1) % 12];
      return `
        <div style="margin-bottom:14px;padding:13px 16px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 100%);border:1.5px solid #93c5fd;border-radius:11px">
          <div style="font-size:0.84rem;font-weight:800;color:#1d4ed8;margin-bottom:8px">
            🧭 Sơ Đồ Kết Cấu "Bản Cung • Đối Cung • Hai Cung Giáp Kề" (Trung Châu 60 Tinh Hệ):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px;font-size:0.79rem">
            <div style="padding:8px 10px;background:#ffffff;border:1px dashed #64748b;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${giapLeft.chiIdx})">
              <strong style="color:#475569">⬅️ Cung Giáp Kề 1: ${giapLeft.name} (${giapLeft.chi})</strong>
              <div style="margin-top:2px">${starShort(giapLeft)}</div>
            </div>
            <div style="padding:8px 10px;background:#eff6ff;border:2px solid #1d4ed8;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${menhP.chiIdx})">
              <strong style="color:#1d4ed8">🎯 Trục Bản Cung: MỆNH (${menhP.chi})</strong>
              <div style="margin-top:2px;font-weight:800">${starShort(menhP)}</div>
            </div>
            <div style="padding:8px 10px;background:#ffffff;border:1px dashed #64748b;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${giapRight.chiIdx})">
              <strong style="color:#475569">➡️ Cung Giáp Kề 2: ${giapRight.name} (${giapRight.chi})</strong>
              <div style="margin-top:2px">${starShort(giapRight)}</div>
            </div>
            <div style="padding:8px 10px;background:#f0fdf4;border:1.5px solid #15803d;border-radius:8px;cursor:pointer" onclick="App.selectAndScrollToPalace(${diP.chiIdx})">
              <strong style="color:#15803d">🔄 Trục Đối Cung: THIÊN DI (${diP.chi})</strong>
              <div style="margin-top:2px;font-weight:700">${starShort(diP)}</div>
            </div>
          </div>
        </div>
      `;
    }

    // 5. Tử Vi Phong Thủy Không Gian: Bản đồ 12 Phương Vị Không Gian Sống
    if (sc.id === 'tv-phong-thuy') {
      const COMPASS_LABELS = ['Chính Bắc (0°)', 'Đông Bắc (30°)', 'Đông Bắc (60°)', 'Chính Đông (90°)', 'Đông Nam (120°)', 'Đông Nam (150°)', 'Chính Nam (180°)', 'Tây Nam (210°)', 'Tây Nam (240°)', 'Chính Tây (270°)', 'Tây Bắc (300°)', 'Tây Bắc (330°)'];
      const locP = palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc')) || taiP;
      const quyenP = palaces.find(p => p.tuHoa.some(h => h.short === 'Quyền')) || quanP;
      const kyP = palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ')) || diP;

      return `
        <div style="margin-bottom:14px;padding:13px 16px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 100%);border:1.5px solid #5eead4;border-radius:11px">
          <div style="font-size:0.84rem;font-weight:800;color:#0f766e;margin-bottom:8px">
            🧭 La Bàn 12 Phương Vị Không Gian Sống &amp; Bàn Làm Việc Ứng Với 12 Cung Tử Vi:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;font-size:0.75rem">
            ${palaces.map(p => {
              const isLoc = p.chiIdx === locP.chiIdx;
              const isQuyen = p.chiIdx === quyenP.chiIdx;
              const isKy = p.chiIdx === kyP.chiIdx;
              const bg = isLoc ? '#f0fdf4' : (isQuyen ? '#fffbeb' : (isKy ? '#fef2f2' : '#ffffff'));
              const border = isLoc ? '#15803d' : (isQuyen ? '#d97706' : (isKy ? '#dc2626' : '#cbd5e1'));
              return `
                <div style="padding:6px 8px;border-radius:7px;background:${bg};border:1.5px solid ${border};cursor:pointer" onclick="App.selectAndScrollToPalace(${p.chiIdx})">
                  <div style="display:flex;justify-content:space-between;font-weight:800">
                    <span>${p.chi} • ${COMPASS_LABELS[p.chiIdx]}</span>
                    ${isLoc ? '<span style="color:#15803d">★LỘC</span>' : (isQuyen ? '<span style="color:#b45309">★QUYỀN</span>' : (isKy ? '<span style="color:#dc2626">⚠️KỴ</span>' : ''))}
                  </div>
                  <div style="color:var(--text-muted)">Cung ${p.name}: ${p.chinhTinh.map(s => s.name).join(', ') || 'VCD'}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderDeepTuViSchools() {
    const { tuvi, bazi } = currentState;
    if (!tuvi || !bazi) return;
    const tvSchools = DeepAnalysisEngine.generateTuViSchoolsDeep(tuvi, bazi);

    // TÍNH NĂNG 5: BẢNG HỢP THAM ĐỒNG THUẬN 5 TRƯỜNG PHÁI TỬ VI (#tuvi-schools-consensus-box)
    const consensusEl = document.getElementById('tuvi-schools-consensus-box');
    if (consensusEl) {
      const cons = DeepAnalysisEngine.generateTuViSchoolsConsensus(tuvi, bazi);
      consensusEl.innerHTML = `
        <div style="background:linear-gradient(135deg,#fffdf5 0%,#f0fdfa 100%);border:2px solid var(--border-gold);border-radius:12px;padding:15px 18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h3 style="margin:0;font-size:1.02rem;color:var(--brand-primary)">
                ⚖️ Ma Trận Hợp Tham Đồng Thuận 5 Trường Phái Tử Vi Lớn (Độ Đồng Thuận: ${cons.consensusRate}%)
              </h3>
              <span style="font-size:0.79rem;color:var(--text-muted)">
                Bấm vào bất kỳ dòng trường phái nào trong bảng để chuyển nhanh tới phân tích chuyên sâu của trường phái đó
              </span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <span class="chip active" style="font-size:0.74rem">👑 Cách cục: ${cons.menhGroup}</span>
              <span class="chip" style="background:#f0fdf4;color:#15803d;border-color:#86efac;font-weight:800;font-size:0.74rem">💰 Mỏ Vàng: ${cons.locSummary}</span>
            </div>
          </div>

          <div style="overflow-x:auto;margin-bottom:12px">
            <table class="adv-clean-table" style="background:#ffffff">
              <thead>
                <tr>
                  <th style="min-width:175px">Trường Phái Tử Vi</th>
                  <th style="min-width:155px">Phương Pháp Cốt Lõi</th>
                  <th style="min-width:165px">Chẩn Đoán Chủ Đạo</th>
                  <th style="min-width:160px">Cung / Phương Vị Vàng</th>
                  <th>Chiến Lược Hành Động Thực Tế</th>
                </tr>
              </thead>
              <tbody>
                ${cons.schoolMatrixRows.map(row => `
                  <tr style="cursor:pointer" onclick="App.selectTuViSchoolFromMatrix('${row.id}')" title="Bấm để xem chi tiết ${row.schoolName}">
                    <td><strong style="color:var(--brand-primary)">${row.schoolName}</strong></td>
                    <td style="font-size:0.79rem;color:var(--text-muted)">${row.focusMethod}</td>
                    <td><span class="chip" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;font-weight:700;font-size:0.74rem">${row.coreVerdict}</span></td>
                    <td><strong style="color:#15803d;font-size:0.81rem">${row.goldenPalace}</strong></td>
                    <td style="font-size:0.81rem">${row.actionAdvice}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div style="padding:11px 14px;background:#ffffff;border-radius:10px;border-left:4px solid #0f766e;font-size:0.85rem;color:var(--text-body);line-height:1.6">
            🌟 <strong>Đúc Kết "Điểm Giao Thoa Vàng" Của Cả 5 Trường Phái:</strong> ${formatBold(cons.goldenSynthesisConclusion)}
          </div>
        </div>
      `;
    }

    const filterEl = document.getElementById('tuvi-school-filter');
    if (filterEl) {
      filterEl.innerHTML = [
        ...tvSchools.map(s => ({ id: s.id, label: s.title.split(' (')[0] })),
        { id: 'all', label: '📑 Xem Tất Cả 5 Trường Phái' }
      ].map(item => `
        <button type="button" class="school-tab-btn ${currentState.selectedTuViSchoolId === item.id ? 'active' : ''}" data-tvschool="${item.id}">
          ${item.label}
        </button>
      `).join('');

      filterEl.querySelectorAll('[data-tvschool]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentState.selectedTuViSchoolId = btn.dataset.tvschool;
          renderDeepTuViSchools();
        });
      });
    }

    const visible = currentState.selectedTuViSchoolId === 'all'
      ? tvSchools
      : tvSchools.filter(s => s.id === currentState.selectedTuViSchoolId);

    const isCollapsed = currentState.allTuViSchoolSectionsExpanded === false;
    const toggleBtn = document.getElementById('btn-toggle-all-tuvi-schools');
    if (toggleBtn) {
      toggleBtn.innerHTML = isCollapsed
        ? '📂 Mở Rộng Chi Tiết 5 Phái'
        : '🔼 Thu Gọn Chi Tiết 5 Phái';
    }

    document.getElementById('tuvi-schools-grid').innerHTML = visible.map(sc => `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>${sc.title}</h3>
            <div class="school-classic">${sc.classic}</div>
          </div>
          <span class="chip" style="background:#ffffff;border-color:var(--border-gold);color:var(--brand-primary)">${sc.badge}</span>
        </div>

        ${sc.easyTakeaway ? `
          <div style="margin-bottom:14px;padding:11px 15px;background:#fefce8;border-radius:10px;border-left:4px solid #f59e0b;font-size:0.89rem;color:var(--text-body);line-height:1.6">
            ${formatBold(sc.easyTakeaway)}
          </div>
        ` : ''}

        ${renderTuViSchoolVisualDashboard(sc, tuvi, bazi)}

        <div class="deep-domains-grid" style="display:${isCollapsed ? 'none' : 'grid'}">
          ${sc.sections.map(sec => `
            <div class="domain-box">
              <h4><span>${sec.icon}</span> ${sec.heading}</h4>
              <p>${formatBold(sec.content)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  /**
   * Vẽ Đường Tam Phương Tứ Chính & Mũi Tên Phi Tinh Tứ Hóa trên Lá Số Tử Vi
   */
  function drawTuViSvgOverlay() {
    const board = document.getElementById('tuvi-board');
    const svg = document.getElementById('tuvi-svg-overlay');
    if (!board || !svg || !currentState.tuvi) return;

    if (currentState.svgOverlayMode === 'none') {
      svg.innerHTML = '';
      return;
    }

    const boardRect = board.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${boardRect.width} ${boardRect.height}`);

    const getCenter = (chiIdx) => {
      const el = board.querySelector(`.palace-chi-${chiIdx}`);
      if (!el) return { x: 0, y: 0 };
      const r = el.getBoundingClientRect();
      return {
        x: r.left - boardRect.left + r.width / 2,
        y: r.top - boardRect.top + r.height / 2
      };
    };

    const selChi = currentState.selectedPalaceChiIdx ?? currentState.tuvi.menhChiIdx;
    const p0 = getCenter(selChi);
    const p1 = getCenter((selChi + 4) % 12);
    const p2 = getCenter((selChi + 8) % 12);
    const pOpp = getCenter((selChi + 6) % 12);

    let html = `
      <defs>
        <marker id="arrow-Lộc" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#16a34a" />
        </marker>
        <marker id="arrow-Quyền" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
        </marker>
        <marker id="arrow-Khoa" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7" />
        </marker>
        <marker id="arrow-Kỵ" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#9333ea" />
        </marker>
      </defs>
    `;

    if (currentState.svgOverlayMode === 'both' || currentState.svgOverlayMode === 'tamhop') {
      html += `
        <polygon points="${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y}" fill="rgba(2, 132, 199, 0.04)" stroke="rgba(2, 132, 199, 0.45)" stroke-width="1.8" stroke-dasharray="6,4"/>
        <line x1="${p0.x}" y1="${p0.y}" x2="${pOpp.x}" y2="${pOpp.y}" stroke="rgba(180, 83, 9, 0.5)" stroke-width="1.8" stroke-dasharray="4,4"/>
      `;
    }

    if (currentState.svgOverlayMode === 'both' || currentState.svgOverlayMode === 'phitinh') {
      const phi = currentState.tuvi.phiTinhMatrix[selChi];
      phi.flows.forEach((f, idx) => {
        const target = getCenter(f.toChiIdx);
        if (f.isSelf) {
          html += `<circle cx="${p0.x + (idx - 1.5) * 18}" cy="${p0.y - 25}" r="11" fill="none" stroke="${f.color}" stroke-width="2.2"/>`;
        } else {
          const midX = (p0.x + target.x) / 2 + (idx - 1.5) * 20;
          const midY = (p0.y + target.y) / 2 + (idx - 1.5) * 20;
          html += `
            <path d="M ${p0.x} ${p0.y} Q ${midX} ${midY} ${target.x} ${target.y}"
                  fill="none" stroke="${f.color}" stroke-width="2.2" marker-end="url(#arrow-${f.type})" opacity="0.82"/>
          `;
        }
      });
    }

    svg.innerHTML = html;
  }

  /**
   * 4B. Render Bản Tin Vận Khí Hôm Nay Cá Nhân Hóa (Thu Gọn 1 Dòng / Mở Rộng Linh Hoạt — 7 Nâng Cấp Dễ Xem • Dễ Đọc • Dễ Hiểu • Dễ Dùng)
   */
  function renderDailyPersonalBanner() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('daily-luck-banner');
    if (!bazi || !tuvi || !container) return;

    const daily = AdvancedToolsEngine.calculateDailyPersonalLuck(bazi, tuvi, currentState.dailyCustomDate);
    const isExp = currentState.isDailyExpanded;
    const show7Days = currentState.isDaily7DaysOpen !== false; // Mặc định hiển thị sóng 7 ngày khi mở rộng

    const selectedHourIdx = currentState.dailySelectedHourChiIdx !== undefined && currentState.dailySelectedHourChiIdx !== null
      ? Number(currentState.dailySelectedHourChiIdx)
      : daily.currentHourObj.chiIdx;
    const activeHourObj = daily.hoursList.find(h => h.chiIdx === selectedHourIdx) || daily.currentHourObj;

    const scoreColor = daily.score >= 82 ? '#15803d' : (daily.score >= 68 ? '#0284c7' : '#b45309');
    const scoreBg = daily.score >= 82 ? '#f0fdf4' : (daily.score >= 68 ? '#f0f9ff' : '#fffbeb');
    const scoreBorder = daily.score >= 82 ? '#86efac' : (daily.score >= 68 ? '#7dd3fc' : '#fcd34d');

    container.innerHTML = `
      <div class="daily-compact-bar" style="align-items:center;gap:10px">
        <div class="daily-compact-left" style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;line-height:1.45">
          <span class="chip active" style="font-size:0.78rem;padding:4px 10px;background:${scoreColor};border-color:${scoreColor};color:#ffffff">
            ☀️ ${daily.isRealToday ? 'Vận Khí Hôm Nay' : 'Vận Khí Ngày'} ${daily.solarStr} (${daily.lunarStr})
          </span>
          <span style="padding:3px 9px;border-radius:99px;font-size:0.77rem;font-weight:800;background:${scoreBg};color:${scoreColor};border:1px solid ${scoreBorder}">
            ${daily.shortBadge}: ${daily.score}/100đ
          </span>
          <span style="font-size:0.82rem;font-weight:800;color:var(--brand-primary)">
            ${daily.plainTitle}
          </span>
          <span style="font-size:0.79rem;color:var(--text-body)">
            • 👕 Màu may mắn: <strong>${daily.luckyColorToday.split('(')[0].trim()}</strong>
          </span>
          <span style="font-size:0.79rem;color:var(--text-body)">
            • ⏰ Giờ vàng: <strong style="color:#0f766e">${daily.bestHours.map(h => `${h.chi} (${h.timeRange})`).slice(0, 2).join(', ')}</strong>
          </span>
        </div>

        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <button type="button" class="chip" style="padding:4px 8px;font-size:0.74rem;cursor:pointer" onclick="App.shiftDailyLuckDate(-1)" title="Xem ngày hôm trước">◀ Hôm qua</button>
          <button type="button" class="chip ${daily.isRealToday ? 'active' : ''}" style="padding:4px 8px;font-size:0.74rem;cursor:pointer" onclick="App.resetDailyLuckToToday()" title="Quay về ngày hôm nay">📍 Hôm nay</button>
          <button type="button" class="chip" style="padding:4px 8px;font-size:0.74rem;cursor:pointer" onclick="App.shiftDailyLuckDate(1)" title="Xem ngày mai">Ngày mai ▶</button>
          <input type="date" id="daily-custom-date" class="form-control" value="${daily.dateISO}" style="padding:3px 8px;font-size:0.76rem;width:auto" title="Chọn ngày bất kỳ để tra vận khí cá nhân" />
          <button type="button" class="btn ${isExp ? 'btn-primary' : ''}" id="btn-toggle-daily" style="padding:5px 12px;font-size:0.78rem;font-weight:800">
            ${isExp ? '🔼 Thu gọn' : '🔽 Xem Chi Tiết & 12 Giờ Tốt'}
          </button>
        </div>
      </div>

      ${isExp ? `
        <div class="daily-expanded-panel" style="margin-top:12px">
          <!-- 1. THANH TIÊU ĐỀ TỔNG QUAN NGÀY ĐANG XEM & NÚT BẬT/TẮT SÓNG 7 NGÀY -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 14px;border-radius:12px;background:${scoreBg};border:1.5px solid ${scoreBorder};margin-bottom:14px">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:1.02rem;color:${scoreColor}">${daily.plainTitle}</strong>
                <span class="chip" style="background:#ffffff;border-color:${scoreBorder};color:${scoreColor};font-weight:800;font-size:0.74rem">
                  ${daily.badge} (${daily.score}/100đ)
                </span>
              </div>
              <div style="font-size:0.8rem;color:var(--text-body);margin-top:4px">
                📅 Dương lịch: <strong>${daily.solarStr}</strong> • Âm lịch: <strong>${daily.lunarStr}</strong> • Ngày <strong class="text-${daily.canEl}">${daily.canChiDay}</strong> (${daily.napAmDay} — ${daily.napAmMeaning}) • Trực <strong>${daily.trucName}</strong> (${daily.trucInfo.short}) • Sao <strong>${daily.dayHoangDaoObj.name}</strong>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:0.75rem;font-weight:700" onclick="App.toggleDaily7DaysStrip()">
                ${show7Days ? '🔼 Ẩn Sóng 7 Ngày' : '📅 Xem Sóng 7 Ngày Tới'}
              </button>
            </div>
          </div>

          <!-- 2. DẢI DỰ BÁO NHANH SÓNG VẬN KHÍ 7 NGÀY TỚI (1-CLICK ĐỔI NGÀY) -->
          ${show7Days ? `
            <div style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <strong style="font-size:0.83rem;color:var(--brand-primary)">
                  📅 Sóng Vận Khí 7 Ngày Liên Tiếp Từ ${daily.solarStr} (Bấm vào ngày bất kỳ để xem giờ tốt &amp; việc nên làm):
                </strong>
                <span style="font-size:0.74rem;color:var(--text-muted)">💡 Chọn ngày điểm cao (🟢 Đại Cát) để xếp lịch hẹn quan trọng</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px">
                ${daily.sevenDaysForecast.map(fd => {
                  const isSelDay = fd.isoDate === daily.dateISO;
                  return `
                    <div onclick="App.setDailyLuckDate('${fd.isoDate}')" style="cursor:pointer;padding:8px 10px;border-radius:10px;background:${isSelDay ? '#fffbeb' : 'var(--bg-surface)'};border:${isSelDay ? '2px solid var(--brand-primary)' : '1px solid var(--border-light)'};border-top:3.5px solid ${fd.color};transition:all 0.15s">
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.75rem;margin-bottom:2px">
                        <strong style="color:${isSelDay ? 'var(--brand-primary)' : 'var(--text-main)'}">${fd.weekday} (${fd.shortDate})</strong>
                        <span style="font-weight:900;color:${fd.color}">${fd.score}đ</span>
                      </div>
                      <div style="font-size:0.74rem;font-weight:700;color:var(--text-body)">Ngày ${fd.canChi}</div>
                      <div style="font-size:0.71rem;color:${fd.color};font-weight:700;margin-top:2px">${fd.badge} • ${fd.tag}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- 3. BẢNG 4 THẺ HÀNH ĐỘNG NHANH (NHÌN 5 GIÂY HIỂU NGAY KHÔNG CẦN THUẬT NGỮ) -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:12px;margin-bottom:14px">
            <!-- Thẻ 1: Việc Nên Làm & Cần Tránh Hôm Nay -->
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #15803d;margin:0">
              <h4 style="margin:0 0 8px;font-size:0.9rem;color:#15803d">🎯 1. Việc Nên Làm &amp; Cần Tránh Trong Ngày</h4>
              <div style="font-size:0.82rem;line-height:1.52;color:var(--text-body)">
                <div style="font-weight:800;color:#15803d;margin-bottom:3px">✅ Nên ưu tiên làm:</div>
                ${daily.doList.map(item => `<div style="margin-left:4px">• ${item}</div>`).join('')}
                <div style="font-weight:800;color:#dc2626;margin:7px 0 3px">⚠️ Điều cần tránh:</div>
                ${daily.avoidList.map(item => `<div style="margin-left:4px">• ${item}</div>`).join('')}
              </div>
            </div>

            <!-- Thẻ 2: Trang Phục, Con Số & Phương Vị Đón Lộc -->
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #b45309;margin:0">
              <h4 style="margin:0 0 8px;font-size:0.9rem;color:#b45309">👕 2. Màu Sắc, Con Số &amp; Hướng Xuất Hành</h4>
              <div style="font-size:0.82rem;line-height:1.58;color:var(--text-body);display:flex;flex-direction:column;gap:4px">
                <div>🎨 <strong>Màu trang phục / phụ kiện:</strong> <strong style="color:var(--brand-primary)">${daily.luckyColorToday}</strong></div>
                <div>💰 <strong>Hướng đón Tài Thần (Tiền bạc):</strong> <strong style="color:#15803d">Hướng ${daily.taiThanDir}</strong></div>
                <div>🎉 <strong>Hướng đón Hỷ Thần (Tin vui/Nhân duyên):</strong> <strong style="color:#be185d">Hướng ${daily.hyThanDir}</strong></div>
                <div>🧭 <strong>Hướng ngồi làm việc hợp mệnh:</strong> <strong>${daily.luckyDirToday}</strong></div>
                <div>🔢 <strong>Con số may mắn (Dụng thần ${daily.dung1}):</strong> <strong>${daily.luckyNumberToday}</strong></div>
              </div>
            </div>

            <!-- Thẻ 3: Khung Giờ Hiện Tại & Top 3 Giờ Vàng Ban Ngày -->
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #0f766e;margin:0">
              <h4 style="margin:0 0 8px;font-size:0.9rem;color:#0f766e">⏰ 3. Khung Giờ Hiện Tại &amp; Top 3 Giờ Vàng</h4>
              <div style="padding:7px 10px;border-radius:8px;background:#f0fdfa;border:1px solid #99f6e4;font-size:0.8rem;margin-bottom:8px">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="color:#0f766e">📍 Ngay lúc này: Giờ ${daily.currentHourObj.canChi} (${daily.currentHourObj.timeRange})</strong>
                  <span style="font-weight:800;color:#0f766e">${daily.currentHourObj.score}đ</span>
                </div>
                <div style="font-size:0.76rem;color:var(--text-body);margin-top:2px">${formatBold(daily.currentHourObj.bestActivity)}</div>
              </div>
              <div style="font-size:0.78rem;font-weight:800;color:var(--brand-primary);margin-bottom:4px">🌟 3 Khung Giờ Đẹp Nhất Ban Ngày:</div>
              <div style="display:flex;flex-direction:column;gap:4px;font-size:0.79rem">
                ${daily.bestHours.map((bh, idx) => `
                  <div onclick="App.selectDailyHour(${bh.chiIdx})" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:4px 8px;border-radius:6px;background:var(--bg-subtle);border:1px solid var(--border-light)">
                    <span><strong>#${idx + 1}. Giờ ${bh.canChi}</strong> (${bh.timeRange}) • ${bh.hoangDaoShort}</span>
                    <strong style="color:#15803d">${bh.score}đ</strong>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Thẻ 4: 4 Chỉ Số Năng Lượng Trong Ngày -->
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #0284c7;margin:0">
              <h4 style="margin:0 0 8px;font-size:0.9rem;color:#0284c7">📊 4. Chỉ Số 4 Phương Diện Trong Ngày</h4>
              <div style="display:flex;flex-direction:column;gap:7px">
                ${daily.domainScores.map(ds => {
                  const barCol = ds.score >= 80 ? '#15803d' : (ds.score >= 68 ? '#0284c7' : '#d97706');
                  return `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:2px">
                        <span>${ds.icon} ${ds.label}</span>
                        <span style="color:${barCol}">${ds.score}/100đ</span>
                      </div>
                      <div class="el-bar-track" style="height:6px;margin-bottom:2px">
                        <div class="el-bar-fill" style="width:${ds.score}%;background:${barCol}"></div>
                      </div>
                      <div style="font-size:0.72rem;color:var(--text-muted)">${ds.tip}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- 4. BẢNG 12 CANH GIỜ TƯƠNG TÁC (BẤM VÀO TỪNG GIỜ ĐỂ XEM CHI TIẾT) -->
          <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <strong style="font-size:0.86rem;color:var(--brand-primary)">
                🕰️ Bảng Năng Lượng 12 Canh Giờ (24 Tiếng) Ngày ${daily.solarStr} — Bấm Vào Giờ Bất Kỳ Để Xem Chi Tiết:
              </strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.73rem;font-weight:700">
                <span style="color:#15803d">🟢 ≥82đ: Giờ Đại Cát</span>
                <span style="color:#0284c7">🔵 68–81đ: Giờ Thuận Hòa</span>
                <span style="color:#b45309">🟠 &lt;68đ: Giờ Nên Tĩnh</span>
              </div>
            </div>

            <div class="luunien-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:10px">
              ${daily.hoursList.map(h => {
                const isSelH = h.chiIdx === activeHourObj.chiIdx;
                const hColor = h.isClashSelf ? '#dc2626' : (h.score >= 82 ? '#15803d' : (h.score >= 68 ? '#0284c7' : '#64748b'));
                const hBg = isSelH ? '#fffbeb' : (h.score >= 82 && !h.isClashSelf ? '#f0fdf4' : 'var(--bg-surface)');
                const hBorder = isSelH ? '2px solid var(--brand-primary)' : (h.score >= 82 && !h.isClashSelf ? '1.5px solid #86efac' : '1px solid var(--border-light)');
                return `
                  <div onclick="App.selectDailyHour(${h.chiIdx})" style="cursor:pointer;padding:8px 10px;border-radius:10px;background:${hBg};border:${hBorder};transition:all 0.15s">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;font-weight:800;color:${hColor}">
                      <span>Giờ ${h.canChi} ${h.isCurrent ? '📍' : ''}</span>
                      <span>${h.score}đ</span>
                    </div>
                    <div style="font-size:0.73rem;font-weight:700;color:var(--text-main);margin-top:2px">${h.timeRange}</div>
                    <div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px">
                      ${h.isHoangDao ? `✨ ${h.hoangDaoShort} (H.Đạo)` : `• ${h.hoangDaoShort}`}
                    </div>
                    <div style="font-size:0.71rem;font-weight:800;color:${hColor};margin-top:3px">
                      ${h.status}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Hộp giải nghĩa chi tiết Canh Giờ đang bấm chọn -->
            <div style="padding:10px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid var(--brand-primary);font-size:0.82rem;line-height:1.55">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
                <strong style="color:var(--brand-primary);font-size:0.88rem">
                  🔍 Chi Tiết ${activeHourObj.timeLabel} — Giờ ${activeHourObj.canChi} (${activeHourObj.timeRange}) ${activeHourObj.isCurrent ? '• [ĐANG Ở KHUNG GIỜ NÀY]' : ''}
                </strong>
                <span class="chip active" style="font-size:0.72rem">${activeHourObj.score}/100đ • ${activeHourObj.hoangDaoStar}</span>
              </div>
              <div>• <strong>Căn cứ mệnh lý:</strong> Ngũ hành giờ <strong>${activeHourObj.canEl}/${activeHourObj.chiEl}</strong> (Thập thần: <strong>${activeHourObj.thapThanFull}</strong>) — ${formatBold(activeHourObj.reasonsText)}.</div>
              <div style="margin-top:3px;color:#0f766e">👉 <strong>Lời khuyên hành động trong khung giờ này:</strong> ${formatBold(activeHourObj.bestActivity)}</div>
            </div>
          </div>

          <!-- 5. GIẢI THÍCH CHUYÊN SÂU TẠI SAO HÔM NAY TỐT/XẤU VỚI RIÊNG BẠN & LIÊN KẾT CÔNG CỤ NHANH -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:6px">
            <details style="flex:1;min-width:280px;background:var(--bg-surface);padding:9px 14px;border-radius:10px;border:1px solid var(--border-light);cursor:pointer">
              <summary style="font-size:0.82rem;font-weight:800;color:var(--brand-primary)">
                💡 Giải Thích Chi Tiết: Tại Sao Ngày ${daily.solarStr} (${daily.canChiDay}) Đạt ${daily.score}/100đ Với Lá Số Của Bạn? ▼
              </summary>
              <div style="margin-top:8px;font-size:0.81rem;line-height:1.58;color:var(--text-body)">
                <div><strong>1. Góc nhìn Tứ Trụ Bát Tự (Dụng Thần ${daily.dung1} • Hỷ Thần ${daily.hy1}):</strong></div>
                <div style="margin:3px 0 6px 8px">
                  ${daily.reasons.length ? daily.reasons.map(r => `<div>• ${formatBold(r)}</div>`).join('') : `<div>• Ngày <strong>${daily.canChiDay}</strong> (${daily.napAmDay}) giao hòa bình ổn với Nhật Chủ <strong>${bazi.pillars.day.can} (${bazi.pillars.day.canElement})</strong>.</div>`}
                </div>
                <div><strong>2. Góc nhìn Lưu Nhật Tử Vi Đẩu Số:</strong></div>
                <div style="margin:3px 0 6px 8px">• ${formatBold(daily.tuviToday)}</div>
                <div><strong>3. Góc nhìn Trạch Nhật Cổ Truyền (12 Trực &amp; Sao Hoàng Đạo):</strong></div>
                <div style="margin:3px 0 0 8px">• Trực <strong>${daily.trucName}</strong>: ${daily.trucInfo.desc} Sao trực日: <strong>${daily.dayHoangDaoObj.name}</strong> (${daily.dayHoangDaoObj.tip}).</div>
              </div>
            </details>

            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:0.75rem" onclick="App.quickJump('qimen')">⛩️ Xem Hướng Kỳ Môn</button>
              <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:0.75rem" onclick="App.quickJump('clock')">⏰ Giờ Kinh Lạc Đông Y</button>
              <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:0.75rem" onclick="App.quickJump('iching')">🪙 Gieo Quẻ Hỏi Việc</button>
              <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:0.75rem" onclick="App.quickJump('luckjournal')">📈 Ghi Nhật Ký Ngày</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    document.getElementById('btn-toggle-daily')?.addEventListener('click', () => {
      currentState.isDailyExpanded = !currentState.isDailyExpanded;
      renderDailyPersonalBanner();
    });

    document.getElementById('daily-custom-date')?.addEventListener('change', (e) => {
      currentState.dailyCustomDate = e.target.value;
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
    });
  }

  /**
   * 4C. Tìm Kiếm Nhanh Toàn Trang & Nút Nhảy Nhanh Thông Minh (Quick Jump & Global Search)
   */
  const SEARCH_INDEX_ITEMS = [
    { title: '☀️ Bản Tin Vận Khí Hôm Nay & 12 Canh Giờ Lưu Thời', keywords: 'hôm nay vận khí lưu nhật lưu thời giờ tốt màu may mắn ngày hôm nay', action: () => quickJump('daily') },
    { title: '📜 Bước 1 Bát Tự: Bàn 4 Trụ (Năm • Tháng • Ngày • Giờ) & 4 Giai Đoạn Đời Người', keywords: 'bàn tứ trụ bát tự trụ năm trụ tháng trụ ngày trụ giờ tiền vận trung vận hậu vận', action: () => activateTabAndScroll('tab-bazi', 'bazi-step-1') },
    { title: '⚖️ Bước 2 Bát Tự: Định Chuẩn 1 Dụng Thần & 1 Hỷ Thần Duy Nhất', keywords: 'dụng thần hỷ thần nhàn thần kỵ thần cừu thần vượng suy ngũ hành khuyết thiếu', action: () => activateTabAndScroll('tab-bazi', 'bazi-step-2') },
    { title: '📚 Từ Điển Vạn Vật Loại Tượng Ngũ Hành Ứng Với 5 Thần (18 Lĩnh Vực)', keywords: 'từ điển ngũ hành màu sắc đồ ăn thức uống con vật thú cưng cây cối phương hướng con số đá quý trang sức nhà cửa đông y bộ thủ đặt tên màu xe', action: () => quickJump('fivegods') },
    { title: '💎 Bước 3 Bát Tự: Luận Giải 8 Trụ Cột Đời Người (Tính Cách, Sự Nghiệp, Tài Lộc, Hôn Nhân, Con Cái, Sức Khỏe)', keywords: 'tính cách sự nghiệp công danh tiền tài hôn nhân vợ chồng con cái sức khỏe quý nhân', action: () => activateTabAndScroll('tab-bazi', 'bazi-step-3') },
    { title: '🏦 Chuyên Đề Mộ Khố: Tứ Đại Mộ Khố (Thìn • Tuất • Sửu • Mùi) & Năm Mở Kho Tiền', keywords: 'mộ khố tài khố quan khố ấn khố khai khố mở kho tiền thìn tuất sửu mùi', action: () => quickJump('tombs') },
    { title: '🔄 Chuyên Đề Thông Quan: Sơ Đồ Dòng Chảy Sinh Khắc & Cầu Nối Thông Quan', keywords: 'thông quan dòng chảy sinh khắc tỷ kiếp tranh tài thương quan kiến quan tài phá ấn', action: () => { currentState.selectedBaziAdv7Id = 'mod-flow'; renderBaziAdvanced7ModulesUI(currentState.bazi); activateTabAndScroll('tab-bazi', 'bazi-step-4'); } },
    { title: '👨‍👩‍👧‍👦 Chuyên Đề Lục Thân Bát Tự: Ông Bà • Cha Mẹ • Anh Em • Vợ Chồng • Con Cái', keywords: 'lục thân ông bà cha mẹ bố mẹ anh chị em vợ chồng con cái', action: () => { currentState.selectedBaziAdv7Id = 'mod-relatives'; renderBaziAdvanced7ModulesUI(currentState.bazi); activateTabAndScroll('tab-bazi', 'bazi-step-4'); } },
    { title: '💼 Chuyên Đề 6 Mô Hình Làm Giàu & Kiếm Tiền Hợp Mệnh Nhất', keywords: 'mô hình làm giàu kiếm tiền đầu tư kinh doanh cổ phần bất động sản chuyên gia', action: () => { currentState.selectedBaziAdv7Id = 'mod-wealthmodels'; renderBaziAdvanced7ModulesUI(currentState.bazi); activateTabAndScroll('tab-bazi', 'bazi-step-4'); } },
    { title: '🩺 Chuyên Đề Đông Y Mệnh Lý: Hàn Nhiệt Táo Thấp & Bảng Ngũ Tạng (Gan, Tim, Dạ Dày, Phổi, Thận)', keywords: 'đông y sức khỏe bệnh tật gan mật tim mạch huyết áp dạ dày tiêu hóa phổi hô hấp thận xương khớp mất ngủ', action: () => { currentState.selectedBaziAdv7Id = 'mod-dongy'; renderBaziAdvanced7ModulesUI(currentState.bazi); activateTabAndScroll('tab-bazi', 'bazi-step-4'); } },
    { title: '🌊 Bước 5 Bát Tự: Chu Kỳ Đại Vận 90 Năm & Tiểu Vận Lưu Niên Từng Năm', keywords: 'đại vận lưu niên tiểu vận vận hạn năm 2026 2027 2028', action: () => activateTabAndScroll('tab-bazi', 'bazi-step-5') },
    { title: '📚 Luận Giải 6 Trường Phái Bát Tự Cổ Điển (Tử Bình, Trích Thiên Tủy, Cùng Thông, Manh Phái)', keywords: '6 trường phái tử bình chân thuyên trích thiên tủy cùng thông bảo giám điều hầu manh phái', action: () => activateTabAndScroll('tab-bazi-schools', 'bazi-schools-grid') },
    { title: '🌌 Bàn Lá Số Tử Vi 12 Cung & Giải Mã Chi Tiết Từng Cung', keywords: 'tử vi 12 cung mệnh phụ mẫu phúc đức điền trạch quan lộc nô bộc thiên di tật ách tài bạch tử tức phu thê huynh đệ', action: () => activateTabAndScroll('tab-tuvi', 'tuvi-step-1') },
    { title: '👑 Chuyên Đề 1: Máy Quét Đại Cách Cục & Phá Cách Tử Vi', keywords: 'đại cách cục tử phủ vũ tướng sát phá liêm tham cơ nguyệt đồng lương cự nhật tam kỳ gia hội', action: () => jumpToTuViModule('tuvi-mod-patterns') },
    { title: '🏹 Chuyên Đề 2: Đường Bay Tứ Hóa 12 Cung (Bắc Phái Phi Tinh)', keywords: 'đường bay tứ hóa bắc phái phi tinh lai nhân cung phi lộc phi quyền phi khoa phi kỵ tự hóa', action: () => jumpToTuViModule('tuvi-mod-phitinh') },
    { title: '⚖️ Chuyên Đề 3: Giải Mã Trục Mệnh – Thân (Tiền Vận & Hậu Vận)', keywords: 'trục mệnh thân thân cư mệnh thân cư tài thân cư quan thân cư di thân cư thê tiền vận hậu vận sau 30 tuổi', action: () => jumpToTuViModule('tuvi-mod-menhthan') },
    { title: '🌊 Chuyên Đề 4: 9 Đại Hạn 10 Năm & Lưu Niên Thuần Tử Vi 2026', keywords: 'đại hạn 10 năm lưu niên năm 2026 bính ngọ tiểu hạn lưu thái tuế lưu lộc tồn lưu kình đà lưu mã', action: () => jumpToTuViModule('tuvi-mod-daivan') },
    { title: '💰 Chuyên Đề 5: Kho Tiền Tử Vi & 5 Mô Hình Làm Giàu Theo Sao', keywords: 'kho tiền tử vi 5 mô hình làm giàu vũ khúc thiên phủ thái âm lộc tồn hóa lộc kiếm tiền kinh doanh', action: () => jumpToTuViModule('tuvi-mod-wealthtombs') },
    { title: '🧬 Chuyên Đề 6: Nhân Duyên Nghiệp Quả Lục Thân Tử Vi', keywords: 'nhân duyên lục thân cha mẹ vợ chồng con cái anh em đối tác quý nhân nợ duyên ân tình', action: () => jumpToTuViModule('tuvi-mod-karmakin') },
    { title: '🛡️ Chuyên Đề 7: Radar Sao Cứu Mạng & Phòng Bệnh Cung Tật Ách', keywords: 'sao cứu mạng giải thần thiên quan thiên phúc quang quý tật ách hóa giải tai ương', action: () => jumpToTuViModule('tuvi-mod-lifeguard') },
    { title: '🏠 Chuyên Đề 8: Phong Thủy Điền Trạch & Vận Mua Nhà Đất', keywords: 'phong thủy điền trạch mua đất cất nhà năm vượng điền sản bất động sản môi trường sống', action: () => jumpToTuViModule('tuvi-mod-realestate') },
    { title: '📅 Chuyên Đề 9: Lịch Vận Hạn 12 Tháng Năm 2026 (Lưu Nguyệt Thuần Tử Vi)', keywords: 'lịch 12 tháng lưu nguyệt năm 2026 bính ngọ tháng giêng tháng 2 tháng 3 lưu tứ hóa lưu lộc lưu kỵ', action: () => jumpToTuViModule('tuvi-mod-luunguyet') },
    { title: '👥 Chuyên Đề 10: Quản Trị Nhân Sự & Cung Nô Bộc Hiện Đại', keywords: 'quản trị nhân sự cung nô bộc nhân viên cấp dưới cổ đông đối tác bạn bè rò rỉ tiền phản trắc tuyển dụng', action: () => jumpToTuViModule('tuvi-mod-noboc') },
    { title: '🎯 Chuyên Đề 11: Ma Trận Điểm Nóng (Hotspots) — Top 2 Mỏ Vàng & 1 Huyệt Nhạy Cảm', keywords: 'ma trận điểm nóng hotspots mỏ vàng huyệt nhạy cảm đòn bẩy lớn nhất cung nhạy cảm bảo hiểm rủi ro', action: () => jumpToTuViModule('tuvi-mod-hotspots') },
    { title: '⚔️ Chuyên Đề 12: Cẩm Nang Chuyển Hóa Lục Sát Tinh ("Hóa Sát Vi Quyền")', keywords: 'lục sát tinh hóa sát vi quyền địa không địa kiếp kình dương đà la hỏa tinh linh tinh siêu năng lực thuần hóa', action: () => jumpToTuViModule('tuvi-mod-hoasat') },
    { title: '🪞 Chuyên Đề 13: Tử Vi Synastry — So Sánh 12 Con Giáp (Hợp Hôn & Làm Ăn)', keywords: 'tử vi synastry 12 con giáp tý sửu dần mão thìn tỵ ngọ mùi thân dậu tuất hợi hợp tuổi kết hôn làm ăn quý nhân', action: () => jumpToTuViModule('tuvi-mod-synastry') },
    { title: '🪙 Chuyên Đề 14: "Két Sắt Tài Chính" & Phân Bổ Danh Mục Đầu Tư Theo Mệnh Lý', keywords: 'két sắt tài chính danh mục đầu tư phân bổ tài sản bất động sản cổ phiếu vàng tiền mặt rò rỉ vốn khóa van', action: () => jumpToTuViModule('tuvi-mod-assetalloc') },
    { title: '🎯 Chuyên Đề 15: Bộ Mô Phỏng Kịch Bản Vận Mệnh (What-If Life Simulator 2026)', keywords: 'what if mô phỏng kịch bản 2026 bính ngọ nghỉ việc khởi nghiệp xuất ngoại mua đất mua nhà chung vốn làm ăn', action: () => jumpToTuViModule('tuvi-mod-whatif') },
    { title: '🏥 Chuyên Đề 16: Bản Đồ Sinh Học Cơ Thể & Dưỡng Sinh Đông Y Ngũ Hành', keywords: 'bản đồ sinh học đông y ngũ tạng tâm can tỳ phế thận tim mạch gan mật dạ dày phổi thận đồng hồ kinh lạc thực dưỡng', action: () => jumpToTuViModule('tuvi-mod-medical') },
    { title: '🚀 Chuyên Đề 17: Lộ Trình Chiến Lược Sự Nghiệp & Kinh Doanh 5 Năm (2026 – 2030)', keywords: 'lộ trình sự nghiệp kinh doanh 5 năm 2026 2027 2028 2029 2030 nhà sáng lập quân sư chuyên gia điều hành', action: () => jumpToTuViModule('tuvi-mod-career5y') },
    { title: '💞 Hợp Hôn Vợ Chồng & Đọ Lá Số Đối Tác Kinh Doanh (CEO • CFO • CMO)', keywords: 'hợp hôn tình duyên vợ chồng đối tác kinh doanh cổ đông làm ăn chung ceo cfo cmo', action: () => activateTabAndScroll('tab-synastry', 'synastry-subtab-bar') },
    { title: '👨‍👩‍👧‍👦 Ma Trận Ngũ Hành Tủ Hồ Sơ Gia Đình (Family Harmony Matrix)', keywords: 'ma trận gia đình tủ hồ sơ bố mẹ con cái cầu nối thông quan gia đình', action: () => quickJump('family') },
    { title: '📅 Xem Tháng Lưu Nguyệt & Coi Ngày Giờ Tốt (Trạch Nhật Bát Tự & Tử Vi)', keywords: 'lưu nguyệt xem tháng coi ngày tốt giờ hoàng đạo khai trương cưới hỏi nhập trạch động thổ xuất hành', action: () => activateTabAndScroll('tab-calendar', 'calendar-result') },
    { title: '🏠 La Bàn Phong Thủy Bát Trạch & Cửu Cung Huyền Không Phi Tinh Năm', keywords: 'phong thủy bát trạch hướng nhà hướng bàn làm việc hướng bếp giường ngủ cửu tinh phi tinh', action: () => quickJump('fengshui') },
    { title: '🪙 Gieo Quẻ Kinh Dịch Mai Hoa & 3 Đồng Xu Cổ Hỏi Việc Tức Thời', keywords: 'gieo quẻ bói kinh dịch mai hoa dịch số lục hào đồng xu hỏi việc cát hung', action: () => quickJump('iching') },
    { title: '🪪 Tạo Thẻ Hộ Mệnh Cá Nhân (Tải Ảnh PNG Làm Hình Nền Điện Thoại)', keywords: 'thẻ hộ mệnh lucky card tải ảnh png hình nền điện thoại bùa hộ mệnh', action: () => quickJump('luckycard') },
    { title: '👶 Đặt Tên Con, Nghệ Danh & Thương Hiệu Theo 1 Dụng Thần & 1 Hỷ Thần', keywords: 'đặt tên con tên bé trai tên bé gái tên công ty thương hiệu danh tính học', action: () => quickJump('naming') },
    { title: '🔮 Trắc Nghiệm Xác Định Giờ Sinh Chuẩn (So Sánh 3 Khung Giờ)', keywords: 'định giờ sinh trắc nghiệm giờ sinh xoáy tóc khuôn mặt lệch giờ sinh', action: () => quickJump('rectify') },
    { title: '⛩️ Kỳ Môn Độn Giáp Xuất Hành & Chọn Hướng Cầu Tài Đàm Phán', keywords: 'kỳ môn độn giáp sinh môn khai môn hưu môn xuất hành đàm phán cầu tài', action: () => quickJump('qimen') },
    { title: '⏰ Đồng Hồ Kinh Lạc Đông Y 24h & Khung Giờ Dưỡng Mệnh Cá Nhân', keywords: 'đồng hồ kinh lạc tý ngọ lưu chú 12 canh giờ tạng phủ đông y dưỡng sinh', action: () => quickJump('clock') },
    { title: '🔢 Thần Số Học Pythagoras Đông – Tây Tương Hợp (Số Chủ Đạo, 4 Kim Tự Tháp)', keywords: 'thần số học pythagoras số chủ đạo life path sứ mệnh linh hồn năm cá nhân 4 kim tự tháp đỉnh cao', action: () => quickJump('numerology') },
    { title: '🔮 Bói Bài Tarot 22 Lá Ẩn Chính & Thông Điệp Vũ Trụ (Rút 1 Lá, 3 Lá)', keywords: 'bói bài tarot trải bài tarot 1 lá 3 lá thông điệp vũ trụ tình duyên sự nghiệp tài lộc rider waite', action: () => quickJump('tarot') },
    { title: '📱 Tra Cứu Sim Số & Biển Số Xe Phong Thủy Theo Dụng Thần & Quẻ Dịch', keywords: 'sim số phong thủy biển số xe quẻ dịch số nút đuôi số tài lộc', action: () => quickJump('simplate') },
    { title: '👥 Tương Hợp Nhóm Bạn Bè & Đội Ngũ Cổ Đông (CEO • CFO • CMO • Bridge)', keywords: 'tương hợp nhóm bạn bè đội ngũ cổ đông ngũ hành nhóm team synergy', action: () => quickJump('team') },
    { title: '🌌 Bản Đồ Vòng Tròn Thần Sát Bát Tự Cổ Truyền (25+ Cát Thần & Hung Sát)', keywords: 'vòng tròn thần sát bát tự thiên ất quý nhân đào hoa dịch mã lộc thần tướng tinh', action: () => quickJump('stars') },
    { title: '📅 Thông Thư Trạch Nhật Cá Nhân Hóa (Chọn Ngày Khởi Sự Đại Cát)', keywords: 'trạch nhật chọn ngày tốt ngày đại cát khai trương ký hợp đồng mua xe mua nhà xuất hành cưới hỏi', action: () => quickJump('auspiciousdate') },
    { title: '🗺️ Bản Đồ Địa Lý & Vùng Đất Vượng Mệnh (Astro-Cartography)', keywords: 'bản đồ địa lý vùng đất vượng mệnh astro cartography du học lập nghiệp định cư đầu tư bất động sản', action: () => quickJump('astrogeo') },
    { title: '📏 Thước Lỗ Ban Phong Thủy Tương Tác (3 Chuẩn: 52.2cm • 42.9cm • 38.8cm)', keywords: 'thước lỗ ban đo cửa thông thủy bàn thờ tủ bếp giường ngủ 52.2 42.9 38.8 kích thước đỏ đẹp', action: () => quickJump('luban') },
    { title: '🏡 Xem Tuổi Xây Nhà, Sửa Nhà, Mua Đất (Tam Tai • Kim Lâu • Hoang Ốc • Thái Tuế) & Mượn Tuổi', keywords: 'xem tuổi làm nhà xây nhà sửa nhà động thổ mua đất tam tai kim lâu hoang ốc thái tuế mượn tuổi', action: () => quickJump('buildage') },
    { title: '🧭 Huyền Không Phi Tinh Lập Cực Chuyên Sâu (24 Sơn Hướng & Đại Vận 9: 2024–2043)', keywords: 'huyền không phi tinh vận 9 2024 2043 sơn tinh hướng tinh vượng sơn vượng hướng song tinh đáo hướng', action: () => quickJump('xuankong') },
    { title: '⛰️ Phong Thủy Loan Đầu — Chẩn Đoán Ngoại Cảnh & Nội Thất Thực Tế (Hóa Giải Sát Khí)', keywords: 'phong thủy loan đầu hình thế ngoại cảnh đường đâm xà ngang đè đầu cửa đối cửa gương chiếu giường thóp hậu', action: () => quickJump('loandau') },
    { title: '🐉 Thủy Pháp Tam Hợp & Minh Đường Tụ Thủy (12 Trường Sinh Thủy Pháp Đặt Bể Cá / Cổng)', keywords: 'thủy pháp tam hợp minh đường tụ thủy đặt bể cá hòn non bộ mở cổng thoát nước 12 trường sinh', action: () => quickJump('water') },
    { title: '🪙 Lục Hào Quỷ Cốc — Bốc Dịch Văn Vương (Nạp Giáp Lục Thân • Lục Thú • Thế Ứng)', keywords: 'lục hào quỷ cốc bốc dịch văn vương nạp giáp lục thân thế ứng lục thú hào động dụng thần', action: () => quickJump('luchao') },
    { title: '✋ Thủ Tướng Học Phương Đông (Bàn Tay Ngũ Hành & 4 Đường Chỉ Tay Chính)', keywords: 'thủ tướng học xem chỉ tay bàn tay ngũ hành đường sinh đạo trí đạo tâm đạo sự nghiệp mắt phượng chữ M', action: () => quickJump('palmistry') },
    { title: '🕯️ Sao Chiếu Mệnh Cửu Diệu • 8 Hạn Niên • Thái Tuế • Chọn Tuổi Xông Đất Mở Hàng & Phong Thủy Bàn Làm Việc 9 Ô', keywords: 'sao chiếu mệnh cửu diệu la hầu kế đô thái bạch thái dương thái âm mộc đức thủy diệu thổ tú vân hán hạn năm tam kheo ngũ mộ thái tuế xông đất mở hàng bàn làm việc', action: () => quickJump('cuudieu') },
    { title: '👶 Xem Năm Sinh Con Hợp Tuổi Bố Mẹ & Cầu Nối Thông Quan Gia Đình (2026–2032)', keywords: 'năm sinh con hợp tuổi bố mẹ sinh con năm 2026 2027 2028 2029 2030 cầu nối thông quan gia đình', action: () => quickJump('childyear') }
  ];

  function activateTabAndScroll(tabId, elementId) {
    // Đảm bảo khi nhảy nhanh từ thanh tìm kiếm / nút mở nhanh thì phân khu đích luôn được hiển thị
    if (tabId === 'tab-bazi' && currentState.baziStepView && currentState.baziStepView !== 'all') {
      currentState.baziStepView = 'all';
      applyBaziStepView();
    }
    if (tabId === 'tab-bazi-schools' && currentState.baziSchoolsStepView && currentState.baziSchoolsStepView !== 'all') {
      currentState.baziSchoolsStepView = 'all';
      applyBaziSchoolsStepView();
    }
    if (tabId === 'tab-tuvi' && currentState.tuviStepView && currentState.tuviStepView !== 'all') {
      currentState.tuviStepView = 'all';
      applyTuViStepView();
    }
    if (tabId === 'tab-synthesis' && currentState.synthesisMasterView && currentState.synthesisMasterView !== 'all') {
      currentState.synthesisMasterView = 'all';
      applySynthesisMasterView();
    }
    if (tabId === 'tab-western' && currentState.westernMasterZone && currentState.westernMasterZone !== 'all') {
      currentState.westernMasterZone = 'all';
      renderWesternAstrologyTab();
    }
    if (tabId === 'tab-palmistry' && currentState.palmStepView && currentState.palmStepView !== 'all') {
      currentState.palmStepView = 'all';
      renderPalmistryMasterTab();
    }

    document.querySelectorAll('.tab-btn').forEach(b => {
      const isMatch = b.dataset.tab === tabId;
      b.classList.toggle('active', isMatch);
      if (isMatch) {
        b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
    document.querySelectorAll('.tab-pane').forEach(p => {
      p.classList.toggle('active', p.id === tabId);
    });
    if (tabId === 'tab-tuvi') {
      setTimeout(() => drawTuViSvgOverlay(), 50);
    }
    setTimeout(() => {
      const el = document.getElementById(elementId) || document.getElementById(tabId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.remove('search-highlight-pulse');
        void el.offsetWidth;
        el.classList.add('search-highlight-pulse');
      }
    }, 60);
  }

  function quickJump(targetKey) {
    if (targetKey === 'daily') {
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
      const el = document.getElementById('daily-luck-banner');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('search-highlight-pulse');
      }
      return;
    }
    if (targetKey === 'fivegods') {
      activateTabAndScroll('tab-bazi', 'bazi-five-gods-encyclopedia');
      return;
    }
    if (targetKey === 'tombs') {
      currentState.selectedBaziAdv7Id = 'mod-tombs';
      if (currentState.bazi) renderBaziAdvanced7ModulesUI(currentState.bazi);
      activateTabAndScroll('tab-bazi', 'bazi-step-4');
      return;
    }
    if (targetKey === 'family') {
      activateTabAndScroll('tab-synastry', 'synastry-subtab-bar');
      const famBtn = document.querySelector('#synastry-subtab-bar [data-synmode="family"]');
      if (famBtn) famBtn.click();
      return;
    }
    if (targetKey === 'team') {
      activateTabAndScroll('tab-synastry', 'synastry-subtab-bar');
      const teamBtn = document.querySelector('#synastry-subtab-bar [data-synmode="team"]');
      if (teamBtn) teamBtn.click();
      return;
    }
    if (targetKey === 'childyear') {
      activateTabAndScroll('tab-synastry', 'synastry-subtab-bar');
      const childBtn = document.querySelector('#synastry-subtab-bar [data-synmode="childyear"]');
      if (childBtn) childBtn.click();
      return;
    }
    if (targetKey === 'stars') {
      activateTabAndScroll('tab-bazi', 'btn-toggle-star-radar');
      const wrap = document.getElementById('bazi-star-radar-wrap');
      if (wrap && wrap.style.display !== 'block') {
        document.getElementById('btn-toggle-star-radar')?.click();
      }
      return;
    }
    if (targetKey === 'western') {
      activateTabAndScroll('tab-western', 'western-summary-card');
      return;
    }
    if (targetKey === 'palmistry') {
      if (!currentState.bazi) {
        runAnalysis();
      }
      renderPalmistryMasterTab();
      activateTabAndScroll('tab-palmistry', 'palm-step-1');
      return;
    }
    if (['luban', 'buildage', 'xuankong', 'loandau', 'water', 'luchao', 'cuudieu'].includes(targetKey)) {
      if (!currentState.bazi) {
        runAnalysis();
      }
      currentState.easternMasterMode = targetKey;
      renderEasternMasterSuite();
      activateTabAndScroll('tab-synthesis', 'eastern-master-suite-card');
      return;
    }
    if (['fengshui', 'qimen', 'iching', 'simplate', 'numerology', 'clock', 'luckycard', 'naming', 'rectify', 'kline', 'auspiciousdate', 'astrogeo', 'aiadvisor', 'physiognomy', 'luckjournal', 'floorplan', 'tarot'].includes(targetKey)) {
      if (!currentState.bazi) {
        runAnalysis();
      }
      activateTabAndScroll('tab-synthesis', 'tools-subtab-bar');
      const subBtn = document.querySelector(`#tools-subtab-bar [data-subtool="${targetKey}"]`);
      if (subBtn) subBtn.click();
    }
  }

  function bindGlobalSearchEvents() {
    const inp = document.getElementById('inp-global-search');
    const clearBtn = document.getElementById('btn-clear-search');
    const resBox = document.getElementById('global-search-results');
    if (!inp || !resBox) return;

    const runSearch = () => {
      const q = inp.value.trim().toLowerCase();
      if (clearBtn) clearBtn.style.display = q ? 'inline-flex' : 'none';
      if (!q) {
        resBox.style.display = 'none';
        return;
      }

      const matches = SEARCH_INDEX_ITEMS.filter(item =>
        item.title.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        resBox.innerHTML = `<div style="padding:10px;font-size:0.84rem;color:var(--text-muted)">Không tìm thấy mục trùng khớp với "${inp.value}". Thử gõ: <strong>Dụng thần, Tài khố, Mua nhà, Đông y, Kinh Dịch, Thẻ hộ mệnh...</strong></div>`;
      } else {
        resBox.innerHTML = matches.map((m, idx) => `
          <div class="search-hit-item" data-hitidx="${idx}">
            <div>
              <div style="font-size:0.88rem;font-weight:700;color:var(--text-main)">${m.title}</div>
              <div style="font-size:0.75rem;color:var(--text-muted)">Từ khóa liên quan: ${m.keywords.split(' ').slice(0, 8).join(', ')}...</div>
            </div>
            <span class="chip active" style="font-size:0.74rem">Mở ngay ➔</span>
          </div>
        `).join('');

        resBox.querySelectorAll('.search-hit-item').forEach(el => {
          el.addEventListener('click', () => {
            const idx = parseInt(el.dataset.hitidx, 10);
            resBox.style.display = 'none';
            if (matches[idx]) matches[idx].action();
          });
        });
      }
      resBox.style.display = 'block';
    };

    inp.addEventListener('input', runSearch);
    inp.addEventListener('focus', () => {
      if (inp.value.trim()) runSearch();
    });

    clearBtn?.addEventListener('click', () => {
      inp.value = '';
      clearBtn.style.display = 'none';
      resBox.style.display = 'none';
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#global-search-bar')) {
        resBox.style.display = 'none';
      }
    });
  }

  /**
   * 5. Render Mục 4: Hợp Hôn • Đối Tác Kinh Doanh (CEO/CFO/CMO) • Ma Trận Gia Đình (Nâng cấp 8 Chuyên Đề)
   */
  function renderSynastryTab() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('synastry-result');
    if (!bazi || !tuvi || !container) return;

    const nameB = document.getElementById('syn-name')?.value.trim() || 'Người Thứ 2';
    const genderB = document.getElementById('syn-gender')?.value || 'female';
    const dateB = document.getElementById('syn-date')?.value || '1990-10-24';
    const timeB = document.getElementById('syn-time')?.value || '15:15';
    const mode = document.getElementById('syn-mode')?.value || 'marriage';
    const secFilter = currentState.synastrySectionFilter || 'all';

    let [yB, mB, dB] = dateB.split('-').map(Number);
    if (!yB || !mB || !dB || isNaN(yB) || isNaN(mB) || isNaN(dB)) {
      yB = 1990; mB = 10; dB = 24;
    }
    let [hB, minB] = timeB.split(':').map(Number);
    if (isNaN(hB)) hB = 15;
    if (isNaN(minB)) minB = 15;

    const inputB = {
      name: nameB,
      gender: genderB,
      year: yB, month: mB, day: dB,
      hour: hB, minute: minB,
      longitude: 105.85,
      useTrueSolarTime: true
    };

    const res = AdvancedToolsEngine.analyzeCompatibility(bazi, tuvi, inputB, mode);
    const baziB = res.chartB_bazi;
    const tuviB = res.chartB_tuvi;
    const bzSyn = res.businessSynergy;
    const mRadar = mode === 'marriage' ? AdvancedToolsEngine.calculateMarriageRadar(bazi, tuvi, baziB, tuviB) : null;
    const nameA = bazi.input.name || 'Người Thứ 1';
    const elColors = { 'Mộc': '#16a34a', 'Hỏa': '#dc2626', 'Thổ': '#b45309', 'Kim': '#eab308', 'Thủy': '#0284c7' };

    const showSec = (secId) => secFilter === 'all' || secFilter === secId;

    // 1. Thẻ Tóm Tắt "Đọc Hiểu Trong 30 Giây" & Biểu Đồ Ngũ Hành 2 Người Song Song
    const q30 = res.quick30sSummary;
    const dualEls = res.dualElementComparison || [];
    const sec1Html = showSec('sec-overview') ? `
      <div class="domain-box" style="grid-column: 1 / -1;background:linear-gradient(135deg,#fffdf7,#fdf8ed);border:2px solid var(--border-gold)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="margin:0;color:var(--brand-primary);font-size:1.02rem">🌟 1. Thẻ Tóm Tắt "Đọc Hiểu Trong 30 Giây" &amp; Biểu Đồ Ngũ Hành Song Phương</h4>
          <span class="chip active" style="font-size:0.8rem">${q30.verdictBadge}</span>
        </div>

        <div style="padding:10px 14px;background:#ffffff;border-radius:10px;border-left:4px solid var(--brand-primary);margin-bottom:12px;font-size:0.86rem;line-height:1.55">
          ${formatBold(q30.complementSummary)}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px">
          <!-- Cột Trái: 3 Điểm Sáng & 1 Quy Tắc Vàng -->
          <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
            <div style="font-weight:800;font-size:0.86rem;color:#15803d">✅ 3 Điểm Cộng Tương Trợ Lớn Nhất:</div>
            ${q30.threeStrengths.map((st, idx) => `
              <div style="font-size:0.83rem;line-height:1.5;padding:6px 10px;background:#f8fafc;border-radius:8px;border-left:3px solid #16a34a">
                <strong>${idx + 1}.</strong> ${formatBold(st)}
              </div>
            `).join('')}
            <div style="margin-top:4px;padding:9px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:9px;font-size:0.83rem;line-height:1.5;color:#92400e">
              ${formatBold(q30.oneGoldenRule)}
            </div>
          </div>

          <!-- Cột Phải: Biểu Đồ Thanh Ngũ Hành Song Song (Người 1 vs Người 2) -->
          <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:12px;padding:12px 14px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
              <span style="font-weight:800;font-size:0.86rem;color:var(--brand-primary)">⚖️ Biểu Đồ Khí Lực Ngũ Hành 2 Người (Ai Bù Đắp Cho Ai?):</span>
              <span style="font-size:0.74rem;color:var(--text-muted)">Thanh trên: <strong>${nameA}</strong> • Thanh dưới: <strong>${nameB}</strong></span>
            </div>
            <div style="display:flex;flex-direction:column;gap:9px">
              ${dualEls.map(row => `
                <div style="padding:6px 9px;background:#f8fafc;border-radius:8px;border:1px solid var(--border-light)">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;margin-bottom:4px;flex-wrap:wrap;gap:4px">
                    <div>
                      <span class="el-badge el-${row.el}" style="font-size:0.72rem;padding:1px 7px">Hành ${row.el}</span>
                      ${row.isDungA ? `<span class="chip active" style="font-size:0.68rem;padding:1px 6px;margin-left:3px">Dụng ${nameA}</span>` : ''}
                      ${row.isDungB ? `<span class="chip active" style="font-size:0.68rem;padding:1px 6px;margin-left:3px;background:#0f766e;border-color:#0f766e">Dụng ${nameB}</span>` : ''}
                    </div>
                    <span style="font-size:0.74rem;font-weight:700;color:${row.synergyType === 'good' ? '#15803d' : row.synergyType === 'remedy' ? '#0369a1' : '#b45309'}">${row.synergyNote}</span>
                  </div>
                  <div style="display:grid;grid-template-columns:95px 1fr 38px;align-items:center;gap:6px;font-size:0.73rem;margin-bottom:3px">
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-muted)">1. ${nameA}</span>
                    <div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden">
                      <div style="width:${Math.min(100, row.pctA * 1.8)}%;height:100%;background:${elColors[row.el]};border-radius:99px"></div>
                    </div>
                    <strong style="text-align:right">${row.pctA}%</strong>
                  </div>
                  <div style="display:grid;grid-template-columns:95px 1fr 38px;align-items:center;gap:6px;font-size:0.73rem">
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-muted)">2. ${nameB}</span>
                    <div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden">
                      <div style="width:${Math.min(100, row.pctB * 1.8)}%;height:100%;background:${elColors[row.el]};opacity:0.75;border-radius:99px"></div>
                    </div>
                    <strong style="text-align:right">${row.pctB}%</strong>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    ` : '';

    // 2. Bảng Đọ Từng Cặp 4 Trụ Bát Tự & Hợp Tuổi Cung Phi Bát Trạch + Nạp Âm + Pháp Hóa Giải
    const bt = res.batTrachAndNapAmSynastry;
    const fpList = res.fourPillarsComparison || [];
    const sec2Html = showSec('sec-bazi-battrach') ? `
      <div class="domain-box" style="grid-column: 1 / -1">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="margin:0">🏛️ 2. Bảng Đọ Từng Cặp 4 Trụ Bát Tự (Niên • Nguyệt • Nhật • Thời Tương Hợp)</h4>
          <span style="font-size:0.78rem;color:var(--text-muted)">Xét từ Gốc rễ gia tộc → Lối sống hàng ngày → Cung Hôn Nhân/Nội tâm → Con cái &amp; Hậu vận</span>
        </div>
        <div style="overflow-x:auto;margin-bottom:14px">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Trụ &amp; Ý Nghĩa Đời Sống</th>
                <th>Lá Số 1 (${nameA})</th>
                <th>Lá Số 2 (${nameB})</th>
                <th>Thiên Can &amp; Địa Chi Giao Cảm</th>
                <th>Đánh Giá &amp; Lời Khuyên Ứng Xử</th>
              </tr>
            </thead>
            <tbody>
              ${fpList.map(fp => `
                <tr>
                  <td>
                    <strong style="color:var(--brand-primary)">${fp.title}</strong>
                    <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px">${fp.subtitle}</div>
                    <span class="chip" style="font-size:0.68rem;padding:1px 6px;margin-top:3px">${fp.weightLabel}</span>
                  </td>
                  <td>
                    <strong style="font-size:0.92rem">${fp.pillarA}</strong>
                    <div style="font-size:0.74rem;color:var(--text-muted)">${fp.napAmA}</div>
                  </td>
                  <td>
                    <strong style="font-size:0.92rem">${fp.pillarB}</strong>
                    <div style="font-size:0.74rem;color:var(--text-muted)">${fp.napAmB}</div>
                  </td>
                  <td style="font-size:0.8rem;line-height:1.45">
                    <div>• Can: <strong>${fp.canRel}</strong></div>
                    <div>• Chi: <strong>${fp.chiRel}</strong></div>
                    <div>• Nạp âm: <span>${fp.napAmRel}</span></div>
                  </td>
                  <td style="max-width:320px">
                    <div style="margin-bottom:4px">
                      <span style="display:inline-block;padding:2px 8px;border-radius:99px;font-size:0.74rem;font-weight:700;color:${fp.statusBadge.color};background:${fp.statusBadge.bg}">
                        ${fp.statusBadge.text} (${fp.score}đ)
                      </span>
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-body);line-height:1.45">${fp.meaning}</div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Hộp Cung Phi Bát Trạch & Nạp Âm Hóa Giải Cổ Truyền -->
        <div style="background:${bt.isDuNienGood ? '#f0fdf4' : '#fffbeb'};border:1.5px solid ${bt.isDuNienGood ? '#86efac' : '#fde68a'};border-radius:12px;padding:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h4 style="margin:0;font-size:0.95rem;color:${bt.isDuNienGood ? '#15803d' : '#b45309'}">
              🧭 Đối Chiếu Cung Phi Bát Trạch &amp; Nạp Âm Cổ Truyền (Kèm Pháp Hóa Giải Phong Thủy)
            </h4>
            <span class="chip active" style="background:${bt.isDuNienGood ? '#15803d' : '#b45309'};border-color:${bt.isDuNienGood ? '#15803d' : '#b45309'}">
              Biến Quái Du Niên: ${bt.duNienName} (${bt.duNienRank})
            </span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:10px">
            <div style="background:#ffffff;padding:9px 12px;border-radius:8px;border:1px solid var(--border-light);font-size:0.82rem">
              <strong>👤 Cung Phi ${nameA}:</strong> Quái số <strong>${bt.kuaA.kua} – Cung ${bt.kuaA.name} (${bt.kuaA.element})</strong> • Thuộc <strong>${bt.kuaA.group}</strong>
            </div>
            <div style="background:#ffffff;padding:9px 12px;border-radius:8px;border:1px solid var(--border-light);font-size:0.82rem">
              <strong>👤 Cung Phi ${nameB}:</strong> Quái số <strong>${bt.kuaB.kua} – Cung ${bt.kuaB.name} (${bt.kuaB.element})</strong> • Thuộc <strong>${bt.kuaB.group}</strong>
            </div>
            <div style="background:#ffffff;padding:9px 12px;border-radius:8px;border:1px solid var(--border-light);font-size:0.82rem">
              <strong>🌉 Hành Cầu Nối Thông Quan Nạp Âm:</strong> Hành <span class="el-badge el-${bt.napAmBridgeEl}">${bt.napAmBridgeEl}</span>
            </div>
          </div>
          <div style="font-size:0.84rem;line-height:1.55;color:var(--text-body)">
            <div>• <strong>Luận giải Bát Trạch (${bt.duNienName}):</strong> ${bt.duNienDesc}</div>
            <div style="margin-top:4px">• <strong>Luận giải Nạp Âm:</strong> ${formatBold(bt.napAmSummary)}</div>
            <div style="margin-top:6px;padding:8px 12px;background:#ffffff;border-radius:8px;border-left:3.5px solid #0f766e">
              🛠️ <strong>Pháp Hóa Giải &amp; Kích Hoạt Cát Khí:</strong> ${formatBold(bt.duNienRemedy)}
            </div>
          </div>
        </div>
      </div>
    ` : '';

    // 3. Bản Đồ "Tứ Hóa Phi Tinh Giao Cảm 2 Chiều" (8 Đường Bắn Lộc • Quyền • Khoa • Kỵ)
    const cf = res.tuviCrossFlows;
    const flowBadgeColor = { 'Lộc': '#16a34a', 'Quyền': '#d97706', 'Khoa': '#0284c7', 'Kỵ': '#dc2626' };
    const sec3Html = showSec('sec-tuvi-cross') && cf ? `
      <div class="domain-box" style="grid-column: 1 / -1">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="margin:0">🏹 3. Bản Đồ "Tứ Hóa Phi Tinh Giao Cảm 2 Chiều" (8 Đường Bắn Lộc • Quyền • Khoa • Kỵ Giữa 2 Lá Số)</h4>
          <span style="font-size:0.78rem;color:var(--text-muted)">Khám phá xem ai là Thần Tài (Lộc), Người Tiếp Sức (Quyền), Quý Nhân (Khoa) của người kia</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:14px">
          <!-- Chiều A -> B -->
          <div style="background:#fdfcf9;border:1px solid var(--border-gold);border-radius:12px;padding:12px 14px">
            <div style="font-weight:800;font-size:0.88rem;color:var(--brand-primary);margin-bottom:4px">
              ➡️ Chiều 1: Từ Mệnh ${nameA} Bắn Sang Lá Số ${nameB}
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:10px">${formatBold(cf.menhASummary)}</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${cf.fromAToB.map(f => `
                <div style="padding:8px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid ${flowBadgeColor[f.type] || '#0284c7'};font-size:0.82rem;line-height:1.45">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
                    <span style="font-weight:800;color:${flowBadgeColor[f.type]}">Hóa ${f.type} (${f.star}) → Cung ${f.toChi}</span>
                    <span class="chip" style="font-size:0.72rem;padding:1px 7px">Nhập cung <strong>${f.targetPalaceName}</strong> của ${nameB}</span>
                  </div>
                  <div>${formatBold(f.meaning)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Chiều B -> A -->
          <div style="background:#f8fafc;border:1px solid var(--border-light);border-radius:12px;padding:12px 14px">
            <div style="font-weight:800;font-size:0.88rem;color:#0f766e;margin-bottom:4px">
              ⬅️ Chiều 2: Từ Mệnh ${nameB} Bắn Sang Lá Số ${nameA}
            </div>
            <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:10px">${formatBold(cf.menhBSummary)}</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${cf.fromBToA.map(f => `
                <div style="padding:8px 10px;background:#ffffff;border-radius:8px;border-left:3.5px solid ${flowBadgeColor[f.type] || '#0284c7'};font-size:0.82rem;line-height:1.45">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
                    <span style="font-weight:800;color:${flowBadgeColor[f.type]}">Hóa ${f.type} (${f.star}) → Cung ${f.toChi}</span>
                    <span class="chip" style="font-size:0.72rem;padding:1px 7px">Nhập cung <strong>${f.targetPalaceName}</strong> của ${nameA}</span>
                  </div>
                  <div>${formatBold(f.meaning)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    ` : '';

    // 4. Biểu Đồ Sóng Đồng Hành 10 Năm Tới (2025 – 2034) Của Cả 2 Người
    const wave10 = res.tenYearDualWave || [];
    const sec4Html = showSec('sec-10yr-wave') ? `
      <div class="domain-box" style="grid-column: 1 / -1">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="margin:0">📈 4. Biểu Đồ Sóng Đồng Hành 10 Năm Tới (2025 – 2034): Năm Nào Ai Đứng Mũi Chịu Sào?</h4>
          <span style="font-size:0.78rem;color:var(--text-muted)">Biết trước năm Cùng Vượng (Song Phát), năm Bọc Lót Bù Trừ và năm Cần Giữ Hòa Khí</span>
        </div>

        <!-- Biểu đồ cột đôi trực quan 10 năm -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:8px;margin-bottom:14px;padding:12px;background:#f8fafc;border-radius:12px;border:1px solid var(--border-light)">
          ${wave10.map(w => `
            <div style="background:${w.year === 2026 ? '#fffbeb' : '#ffffff'};border:${w.year === 2026 ? '2px solid #d97706' : '1px solid var(--border-light)'};border-radius:9px;padding:8px 6px;text-align:center">
              <div style="font-size:0.76rem;font-weight:800;color:var(--brand-primary)">${w.year}${w.year === 2026 ? ' ★' : ''}</div>
              <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:6px">${w.canChi}</div>
              <div style="display:flex;justify-content:center;align-items:flex-end;gap:5px;height:56px;margin-bottom:4px">
                <div title="${nameA}: ${w.scoreA}đ" style="width:14px;height:${Math.round(w.scoreA * 0.55)}px;background:#b45309;border-radius:3px 3px 0 0"></div>
                <div title="${nameB}: ${w.scoreB}đ" style="width:14px;height:${Math.round(w.scoreB * 0.55)}px;background:#0f766e;border-radius:3px 3px 0 0"></div>
              </div>
              <div style="font-size:0.68rem;font-weight:700"><span style="color:#b45309">${w.scoreA}</span> • <span style="color:#0f766e">${w.scoreB}</span></div>
            </div>
          `).join('')}
        </div>

        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Năm &amp; Nạp Âm</th>
                <th>Điểm Vận ${nameA}</th>
                <th>Điểm Vận ${nameB}</th>
                <th>Trạng Thái Sóng Đồng Hành</th>
                <th>Ai Nên Đứng Tên / Quyết Định?</th>
                <th>Chiến Lược Hành Động Trong Năm</th>
              </tr>
            </thead>
            <tbody>
              ${wave10.map(w => `
                <tr style="${w.year === 2026 ? 'background:#fffbeb' : ''}">
                  <td><strong>${w.year} (${w.canChi})</strong><br/><span style="font-size:0.73rem;color:var(--text-muted)">${w.napAm}</span></td>
                  <td><strong style="color:#b45309">${w.scoreA}/100đ</strong></td>
                  <td><strong style="color:#0f766e">${w.scoreB}/100đ</strong></td>
                  <td><span class="chip active" style="font-size:0.73rem;background:${w.badgeColor};border-color:${w.badgeColor}">${w.waveType}</span></td>
                  <td><strong style="font-size:0.81rem">${w.whoLeads}</strong></td>
                  <td style="font-size:0.8rem">${w.yearlyAdvice}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : '';

    // 5A. (Chế độ Hợp Hôn) Đồ Hình Radar Hôn Nhân 360° + Chọn Năm Sinh Con (2026-2032) + Phân Công Tay Hòm Chìa Khóa
    const marriageRadarHtml = (mode === 'marriage' && showSec('sec-mode-special') && mRadar) ? `
      <div class="marriage-radar-card" style="grid-column: 1 / -1">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.05rem;color:var(--brand-primary)">
              💍 5A. Đồ Hình Radar Hôn Nhân 360° &amp; 6 Trục Cảm Ứng Duyên Nợ
            </h4>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px">
              Đánh giá toàn diện 6 chiều kích: Tâm đầu ý hợp, Cảm xúc/Sức hút, Tài chính/Quản khố, Con cái, Gia đạo và Độ bền duyên nợ
            </div>
          </div>
          <span class="chip active" style="font-size:0.85rem">${mRadar.rating}</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:center">
          <!-- Radar SVG Chart -->
          <div style="display:flex;justify-content:center;background:#fdfcf9;border-radius:12px;padding:12px;border:1px solid var(--border-light)">
            <svg viewBox="0 0 360 360" style="width:100%;max-width:320px;height:auto">
              <polygon points="180,60 283.9,120 283.9,240 180,300 76.1,240 76.1,120" fill="none" stroke="#e2e8f0" stroke-width="1.5"/>
              <polygon points="180,84 263.1,132 263.1,228 180,276 96.9,228 96.9,132" fill="none" stroke="#f1f5f9" stroke-width="1"/>
              <polygon points="180,108 242.3,144 242.3,216 180,252 117.7,216 117.7,144" fill="none" stroke="#f1f5f9" stroke-width="1"/>
              <polygon points="180,132 221.6,156 221.6,204 180,228 138.4,204 138.4,156" fill="none" stroke="#f1f5f9" stroke-width="1"/>
              <line x1="180" y1="180" x2="180" y2="60" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <line x1="180" y1="180" x2="283.9" y2="120" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <line x1="180" y1="180" x2="283.9" y2="240" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <line x1="180" y1="180" x2="180" y2="300" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <line x1="180" y1="180" x2="76.1" y2="240" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <line x1="180" y1="180" x2="76.1" y2="120" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,3"/>
              <polygon points="${mRadar.radarPoints}" fill="rgba(180, 83, 9, 0.22)" stroke="#b45309" stroke-width="2.5"/>
              <text x="180" y="48" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">TÂM ĐẦU Ý HỢP (${mRadar.axes[0].score})</text>
              <text x="294" y="118" text-anchor="start" font-size="9.5" font-weight="800" fill="#0f766e">CẢM XÚC (${mRadar.axes[1].score})</text>
              <text x="294" y="246" text-anchor="start" font-size="9.5" font-weight="800" fill="#2563eb">TÀI CHÍNH (${mRadar.axes[2].score})</text>
              <text x="180" y="322" text-anchor="middle" font-size="10" font-weight="800" fill="#7c3aed">CON CÁI (${mRadar.axes[3].score})</text>
              <text x="66" y="246" text-anchor="end" font-size="9.5" font-weight="800" fill="#b45309">GIA ĐẠO (${mRadar.axes[4].score})</text>
              <text x="66" y="118" text-anchor="end" font-size="9.5" font-weight="800" fill="#15803d">DUYÊN NỢ (${mRadar.axes[5].score})</text>
              <circle cx="180" cy="180" r="4" fill="#b45309"/>
            </svg>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px">
            <div style="padding:10px 14px;background:#f0fdf4;border-radius:10px;border-left:3.5px solid #15803d;font-size:0.84rem">
              ${formatBold(mRadar.mutualNourishment.descA)}
            </div>
            <div style="padding:10px 14px;background:#fdfaf3;border-radius:10px;border-left:3.5px solid #b45309;font-size:0.84rem">
              ${formatBold(mRadar.mutualNourishment.descB)}
            </div>
            <div style="padding:10px 14px;background:#fffdfa;border-radius:10px;border:1px solid var(--border-gold);font-size:0.82rem">
              <strong style="color:#b45309">⏳ Các mốc năm cần chú ý hòa khí:</strong>
              <div style="margin-top:4px;color:var(--text-body)">${mRadar.turbulentYears.map(t => `<div>• <strong>${t.note}</strong> 👉 <em>${t.remedy}</em></div>`).join('')}</div>
            </div>
          </div>
        </div>

        <div class="marriage-axes-grid">
          ${mRadar.axes.map(a => `
            <div class="marriage-axis-box">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <span style="font-weight:800;font-size:0.86rem;color:var(--brand-primary)">${a.label}</span>
                <span class="chip active" style="font-size:0.75rem">${a.score}/100đ</span>
              </div>
              <div style="font-size:0.8rem;color:var(--text-body);line-height:1.4">${a.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 5B. Phân Công Tay Hòm Chìa Khóa & Chọn Năm Sinh Con Hợp Tuổi Bố Mẹ (2026 - 2032) -->
      <div class="domain-box" style="grid-column: 1 / -1;background:#fffdf7;border:1.5px solid var(--border-gold)">
        <h4 style="margin:0 0 10px 0">🔑 5B. Phân Công "Tay Hòm Chìa Khóa" Trong Gia Đình &amp; Chọn Năm Sinh Con Hợp Tuổi Bố Mẹ (2026 – 2032)</h4>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:14px">
          ${(res.householdRoles || []).map(hr => `
            <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:10px;padding:10px 12px">
              <div style="font-size:0.8rem;font-weight:800;color:var(--brand-primary)">${hr.roleTitle}</div>
              <div style="margin:5px 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span class="chip active" style="font-size:0.76rem">🌟 Giao cho: ${hr.recommendedPerson}</span>
                <span style="font-size:0.71rem;color:var(--text-muted)">${hr.scoreCompare}</span>
              </div>
              <div style="font-size:0.78rem;color:var(--text-body);line-height:1.45">${hr.reason}</div>
            </div>
          `).join('')}
        </div>

        <div style="font-weight:800;font-size:0.88rem;color:#0f766e;margin-bottom:8px">
          👶 Bảng Xếp Hạng Năm Tốt Sinh Con ("Tiểu Quý Nhân Cầu Nối Thông Quan" Giai Đoạn 2026 – 2032):
        </div>
        <div style="overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Năm Dự Kiến Sinh Bé</th>
                <th>Ngũ Hành &amp; Nạp Âm Của Bé</th>
                <th>Điểm Tương Hợp Bố Mẹ</th>
                <th>Đánh Giá</th>
                <th>Lý Giải Độ Hợp Với Bố (${nameA}) &amp; Mẹ (${nameB})</th>
              </tr>
            </thead>
            <tbody>
              ${(res.childYearPlanner || []).map(c => `
                <tr>
                  <td><strong>Năm ${c.year} (${c.canChi})</strong></td>
                  <td>${c.napAm}<br/><span style="font-size:0.73rem;color:var(--text-muted)">${c.mainElements}</span></td>
                  <td><strong style="color:var(--brand-primary)">${c.score}/100đ</strong></td>
                  <td><span class="chip ${c.score >= 82 ? 'active' : ''}" style="font-size:0.74rem">${c.verdict}</span></td>
                  <td style="font-size:0.8rem;line-height:1.45">${c.reasons}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : '';

    // 5B. (Chế độ Kinh Doanh) Ma Trận CEO/CFO/CMO/COO + Top 3 Ngành Nghề Chung + 5 Điều Khoản Vàng Hợp Đồng Cổ Đông
    const businessMatrixHtml = (mode === 'business' && showSec('sec-mode-special') && bzSyn) ? `
      <div class="domain-box" style="grid-column: 1 / -1;background:#fffdf5;border:2px solid var(--border-gold)">
        <h4>🤝 5A. Ma Trận Phân Vai Cổ Đông &amp; Cộng Sự Kinh Doanh (CEO • CFO • CMO • COO)</h4>
        <div style="overflow-x:auto;margin:10px 0">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Vị Trí Cốt Lõi</th>
                <th>Điểm Năng Lực ${nameA}</th>
                <th>Điểm Năng Lực ${nameB}</th>
                <th>Đề Xuất Người Đứng Đầu Phụ Trách</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>👑 CEO (Hoạch Định Chiến Lược &amp; Pháp Lý)</strong></td>
                <td>${bzSyn.bizRolesA.ceo}/100đ</td>
                <td>${bzSyn.bizRolesB.ceo}/100đ</td>
                <td><span class="chip active">🌟 ${bzSyn.ceoLeader}</span></td>
              </tr>
              <tr>
                <td><strong>💰 CFO (Quản Trị Tài Chính &amp; Giữ Kho Tiền)</strong></td>
                <td>${bzSyn.bizRolesA.cfo}/100đ</td>
                <td>${bzSyn.bizRolesB.cfo}/100đ</td>
                <td><span class="chip active" style="background:#0f766e;border-color:#0f766e">🌟 ${bzSyn.cfoKeeper}</span></td>
              </tr>
              <tr>
                <td><strong>🚀 CMO (Phát Triển Thị Trường &amp; Đối Ngoại)</strong></td>
                <td>${bzSyn.bizRolesA.cmo}/100đ</td>
                <td>${bzSyn.bizRolesB.cmo}/100đ</td>
                <td><span class="chip active">🌟 ${bzSyn.cmoPioneer}</span></td>
              </tr>
              <tr>
                <td><strong>⚙️ COO (Vận Hành Nội Bộ &amp; Kiểm Soát Quy Trình)</strong></td>
                <td>${bzSyn.bizRolesA.coo}/100đ</td>
                <td>${bzSyn.bizRolesB.coo}/100đ</td>
                <td><span class="chip active" style="background:#0f766e;border-color:#0f766e">🌟 ${bzSyn.cooManager}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Top 3 Ngành Nghề Kinh Doanh Chung Vượng Nhất -->
        <h4 style="margin:16px 0 8px 0;color:#0f766e">🚀 5B. Top 3 Ngành Nghề &amp; Mô Hình Kinh Doanh Chung Vượng Tài Lộc Nhất</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:16px">
          ${(res.jointIndustries || []).map(ind => `
            <div style="background:#ffffff;border:1px solid var(--border-light);border-top:3.5px solid ${elColors[ind.element] || '#b45309'};border-radius:10px;padding:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <span class="el-badge el-${ind.element}">Top ${ind.rank} • Hành ${ind.element}</span>
              </div>
              <div style="font-weight:800;font-size:0.86rem;color:var(--text-main);margin-bottom:4px">${ind.title}</div>
              <div style="font-size:0.79rem;color:var(--text-body);margin-bottom:6px"><strong>Mô hình gợi ý:</strong> ${ind.models}</div>
              <div style="font-size:0.77rem;color:#0f766e;line-height:1.45">${formatBold(ind.whyFit)}</div>
            </div>
          `).join('')}
        </div>

        <!-- 5 Điều Khoản Vàng Trong Hợp Đồng Cổ Đông -->
        <h4 style="margin:14px 0 8px 0;color:var(--brand-primary)">📜 5C. 5 Điều Khoản Vàng Cần Ghi Rõ Trong Hợp Đồng Cổ Đông (Shareholder Agreement)</h4>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${(res.fiveShareholderClauses || []).map(cl => `
            <div style="padding:10px 14px;background:#ffffff;border-radius:9px;border:1px solid var(--border-light);border-left:4px solid var(--brand-primary)">
              <div style="font-weight:800;font-size:0.85rem;color:var(--brand-primary);margin-bottom:3px">Điều khoản ${cl.num}: ${cl.title}</div>
              <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5">${formatBold(cl.content)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="deep-school-block" style="margin-bottom:0">
        <div class="deep-school-header">
          <div>
            <h3>${mode === 'business' ? '🤝 Kết Quả Đọ Lá Số Đối Tác Kinh Doanh:' : '💞 Kết Quả Đối Chiếu Hợp Hôn:'} ${nameA} &amp; ${nameB}</h3>
            <div class="school-classic">Đánh giá tổng hợp: <strong>${res.rating}</strong></div>
          </div>
          <span class="chip active" style="font-size:0.95rem;padding:6px 16px">Điểm Tương Hợp: ${res.totalScore} / 100</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:14px">
          <div class="ribbon-card">
            <div class="r-label">Lá Số 1 (Chủ Sự): ${nameA}</div>
            <div class="r-value">Nhật chủ: <span class="text-${bazi.pillars.day.canElement}">${bazi.pillars.day.can} ${bazi.pillars.day.chi} (${bazi.pillars.day.canElement})</span> • Nạp âm: ${bazi.pillars.year.napAm.name}</div>
            <div class="r-sub">1 Dụng thần: <strong>${bazi.schools.phuUc.dungSingle}</strong> • 1 Hỷ thần: <strong>${bazi.schools.phuUc.hySingle}</strong> • Mệnh Tử Vi: <strong>${tuvi.palaces[tuvi.menhChiIdx].chi}</strong> • Cung Phi: <strong>${bt.kuaA.name} (${bt.kuaA.element})</strong></div>
          </div>
          <div class="ribbon-card">
            <div class="r-label">Lá Số 2 (${mode === 'marriage' ? 'Phối Ngẫu' : 'Đối Tác'}): ${nameB}</div>
            <div class="r-value">Nhật chủ: <span class="text-${baziB.pillars.day.canElement}">${baziB.pillars.day.can} ${baziB.pillars.day.chi} (${baziB.pillars.day.canElement})</span> • Nạp âm: ${baziB.pillars.year.napAm.name}</div>
            <div class="r-sub">1 Dụng thần: <strong>${baziB.schools.phuUc.dungSingle}</strong> • 1 Hỷ thần: <strong>${baziB.schools.phuUc.hySingle}</strong> • Mệnh Tử Vi: <strong>${tuviB.palaces[tuviB.menhChiIdx].chi}</strong> • Cung Phi: <strong>${bt.kuaB.name} (${bt.kuaB.element})</strong></div>
          </div>
        </div>

        <!-- Thanh Lọc Chuyên Đề Nhanh Giúp Dễ Xem Không Bị Rối Mắt -->
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;padding:8px 10px;background:var(--bg-subtle);border-radius:10px;border:1px solid var(--border-light)">
          <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);display:flex;align-items:center;margin-right:4px">🔍 Lọc mục xem nhanh:</span>
          <button type="button" class="chip ${secFilter === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('all')">🌟 Xem Trọn Bộ Tất Cả (5 Chuyên Đề)</button>
          <button type="button" class="chip ${secFilter === 'sec-overview' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('sec-overview')">1. Tóm Tắt 30s &amp; Ngũ Hành Đôi</button>
          <button type="button" class="chip ${secFilter === 'sec-bazi-battrach' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('sec-bazi-battrach')">2. Đọ 4 Trụ Bát Tự &amp; Cung Phi Bát Trạch</button>
          <button type="button" class="chip ${secFilter === 'sec-tuvi-cross' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('sec-tuvi-cross')">3. Bản Đồ 8 Đường Tứ Hóa Tử Vi</button>
          <button type="button" class="chip ${secFilter === 'sec-10yr-wave' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('sec-10yr-wave')">4. Sóng Đồng Hành 10 Năm (2025–2034)</button>
          <button type="button" class="chip ${secFilter === 'sec-mode-special' ? 'active' : ''}" style="cursor:pointer" onclick="App.setSynastrySectionFilter('sec-mode-special')">
            ${mode === 'marriage' ? '5. Radar Hôn Nhân 360° & Chọn Năm Sinh Con' : '5. Ma Trận CEO/CFO, Top 3 Ngành & 5 Điều Khoản'}
          </button>
        </div>

        <div class="deep-domains-grid">
          ${sec1Html}
          ${sec2Html}
          ${sec3Html}
          ${sec4Html}
          ${marriageRadarHtml}
          ${businessMatrixHtml}
        </div>
      </div>
    `;

    if (document.getElementById('child-birth-year-result')?.style.display === 'block') {
      renderChildBirthYearCompatibilityUI();
    }
  }

  /**
   * 5A-2. Render Xem Năm Sinh Con Hợp Tuổi Bố Mẹ & Cầu Nối Thông Quan Gia Đình (2026 - 2032)
   */
  function renderChildBirthYearCompatibilityUI() {
    const { bazi } = currentState;
    const container = document.getElementById('child-birth-year-result');
    if (!bazi || !container) return;

    const nameB = document.getElementById('syn-name')?.value.trim() || 'Người Thứ 2 (Phối Ngẫu)';
    const genderB = document.getElementById('syn-gender')?.value || 'female';
    const dateValB = document.getElementById('syn-date')?.value || '1992-08-16';
    const timeValB = document.getElementById('syn-time')?.value || '15:15';
    let [yB, mB, dB] = dateValB.split('-').map(Number);
    if (!yB || isNaN(yB)) { yB = 1992; mB = 8; dB = 16; }
    let [hB, minB] = timeValB.split(':').map(Number);
    if (isNaN(hB)) { hB = 15; minB = 15; }

    const baziB = BaziEngine.calculateBazi({
      name: nameB, gender: genderB, year: yB, month: mB, day: dB,
      hour: hB, minute: minB, longitude: 105.85, useTrueSolarTime: true, viewYear: 2026
    });

    const childData = AdvancedToolsEngine.calculateChildBirthYearCompatibility(bazi, baziB);

    container.innerHTML = `
      <div class="deep-school-block" style="margin-bottom:0;border:2px solid var(--border-gold)">
        <div class="deep-school-header">
          <div>
            <h3>👶 Thẩm Định Năm Sinh Con Hợp Tuổi Bố Mẹ &amp; Cầu Nối Thông Quan Gia Đình (2026 – 2032)</h3>
            <div class="school-classic">
              Đối chiếu Thiên Can • Địa Chi (Tam Hợp/Lục Hợp) • Ngũ Hành Nạp Âm &amp; 1 Dụng Thần của <strong>${childData.p1Name} (Tuổi ${childData.p1YearChi} • Dụng thần ${childData.p1Dung})</strong> và <strong>${childData.p2Name} (Tuổi ${childData.p2YearChi} • Dụng thần ${childData.p2Dung})</strong>
            </div>
          </div>
          <span class="chip active">Top 1: Năm ${childData.bestYears[0]?.year} (${childData.bestYears[0]?.can} ${childData.bestYears[0]?.chi} • ${childData.bestYears[0]?.score}đ)</span>
        </div>

        <!-- Top 3 Năm Vàng Sinh Con -->
        <div style="margin-bottom:16px;padding:14px 16px;border-radius:12px;background:linear-gradient(135deg,#f0fdf4 0%,#ffffff 100%);border:1.5px solid #86efac">
          <div style="font-size:0.88rem;font-weight:800;color:#15803d;margin-bottom:10px">
            🏆 Top 3 Năm Hoàng Kim Sinh Con Vượng Phụ Mẫu &amp; Gắn Kết Gia Đạo Nhất:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
            ${childData.bestYears.map((by, idx) => `
              <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1.5px solid ${by.ratingColor};box-shadow:var(--shadow-sm)">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.95rem;color:${by.ratingColor}">#${idx + 1}. Năm ${by.year} (${by.can} ${by.chi})</strong>
                  <span class="chip active" style="background:${by.ratingColor};border-color:${by.ratingColor};color:#fff;font-size:0.74rem">${by.score}/100đ</span>
                </div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--text-main);margin-bottom:4px">Nạp âm: ${by.napAm}</div>
                <div style="font-size:0.76rem;color:#0f766e">📅 <strong>Mùa/Tháng sinh đẹp nhất:</strong> ${by.bestSeasons}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Bảng chi tiết 7 năm 2026 - 2032 -->
        <div class="deep-domains-grid">
          ${childData.yearEvaluations.map(cy => `
            <div class="domain-box" style="background:#ffffff;border-left:4px solid ${cy.ratingColor}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0;color:${cy.ratingColor}">👶 Năm ${cy.year} — Tuổi ${cy.can} ${cy.chi} (${cy.canEl} / ${cy.chiEl})</h4>
                <span class="chip" style="font-size:0.73rem;font-weight:800;color:${cy.ratingColor};border-color:${cy.ratingColor}">${cy.ratingBadge} (${cy.score}đ)</span>
              </div>
              <div style="font-size:0.8rem;font-weight:700;color:var(--brand-primary);margin-bottom:6px">
                🌟 Mệnh Nạp Âm: ${cy.napAm}
              </div>
              <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
                ${cy.highlights.map(h => `<div>✅ ${formatBold(h)}</div>`).join('')}
                ${cy.cautions.map(c => `<div style="color:#b45309;margin-top:3px">💡 ${formatBold(c)}</div>`).join('')}
                <div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border-light);color:#0f766e">
                  🌸 <strong>Gợi ý Mùa &amp; Tháng Sinh Đại Cát:</strong> ${cy.bestSeasons}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 5B. Render Ma Trận Ngũ Hành Tủ Hồ Sơ Gia Đình & Tương Tác Từng Cặp Trong Nhà
   */
  function renderFamilyHarmonyMatrixUI() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('family-matrix-result');
    if (!bazi || !tuvi || !container) return;

    let customFam = null;
    try {
      const savedFam = JSON.parse(localStorage.getItem('hk_family_members_v1') || 'null');
      if (Array.isArray(savedFam) && savedFam.length > 0) {
        customFam = savedFam;
      }
    } catch (e) {}

    const vaultList = getVaultList();
    const fam = AdvancedToolsEngine.analyzeFamilyHarmonyMatrix(vaultList, bazi, tuvi, customFam);
    const elColors = { 'Mộc': '#16a34a', 'Hỏa': '#dc2626', 'Thổ': '#b45309', 'Kim': '#eab308', 'Thủy': '#0284c7' };

    container.innerHTML = `
      <div class="deep-school-block" style="margin-bottom:0">
        <div class="deep-school-header">
          <div>
            <h3>👨‍👩‍👧‍👦 Ma Trận Ngũ Hành &amp; Tương Tác Từng Cặp Trong Gia Đình (${fam.members.length} Thành Viên)</h3>
            <div class="school-classic">
              ${fam.isDemoAdded
                ? '💡 Đang hiển thị kèm 2 thành viên mẫu. Bạn có thể thêm nhanh Vợ/Chồng/Con cái/Bố mẹ ở khung bên dưới hoặc nạp mẫu gia đình 4 người để xem ngay!'
                : 'Phân tích tổng hòa khí trường Ngũ Hành, Cầu Nối Thông Quan và Tương Tác Từng Cặp trong gia đình'}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <span class="chip active">Độ Hòa Hợp Gia Đạo: ${fam.avgHarmonyScore}/100đ</span>
            <span class="chip active" style="background:#0f766e;border-color:#0f766e">🌉 Cầu Nối: ${fam.bestBridgeMember.cleanName}</span>
          </div>
        </div>

        <!-- Thanh Nạp Nhanh Mẫu Gia Đình & Quản Lý Thành Viên Trực Tiếp -->
        <div style="background:#ffffff;border:1.5px dashed var(--border-gold);border-radius:12px;padding:14px;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <span style="font-size:0.86rem;font-weight:800;color:var(--brand-primary)">➕ Thêm Nhanh Thành Viên Gia Đình Vào Ma Trận (Vợ/Chồng • Con Cái • Bố Mẹ):</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn" style="padding:3px 9px;font-size:0.75rem" onclick="App.loadSampleFamily('nuclear4')">👨‍👩‍👧‍👦 Nạp Mẫu Gia Đình 4 Người</button>
              <button type="button" class="btn" style="padding:3px 9px;font-size:0.75rem" onclick="App.loadSampleFamily('threeGen')">👵👨‍👩‍👧 Nạp Mẫu Tam Đại Đồng Đường</button>
              <button type="button" class="btn" style="padding:3px 9px;font-size:0.75rem" onclick="App.loadSampleFamily('vault')">🗂️ Đồng Bộ Từ Tủ Hồ Sơ Đã Lưu</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end">
            <div>
              <label style="font-size:0.74rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:3px">Họ Tên Thành Viên</label>
              <input type="text" id="fam-add-name" class="form-control" placeholder="VD: Nguyễn Minh Châu" style="padding:6px 10px;font-size:0.82rem" />
            </div>
            <div>
              <label style="font-size:0.74rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:3px">Vai Trò Trong Nhà</label>
              <select id="fam-add-role" class="form-control" style="padding:6px 10px;font-size:0.82rem">
                <option value="💍 Vợ / Chồng">💍 Vợ / Chồng</option>
                <option value="👦 Con trai">👦 Con trai</option>
                <option value="👧 Con gái" selected>👧 Con gái</option>
                <option value="👴👵 Bố / Mẹ">👴👵 Bố / Mẹ</option>
                <option value="🤝 Anh / Chị / Em">🤝 Anh / Chị / Em</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.74rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:3px">Giới Tính</label>
              <select id="fam-add-gender" class="form-control" style="padding:6px 10px;font-size:0.82rem">
                <option value="female" selected>Nữ</option>
                <option value="male">Nam</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.74rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:3px">Ngày Sinh Dương Lịch</label>
              <input type="date" id="fam-add-date" class="form-control" value="2019-09-15" style="padding:6px 10px;font-size:0.82rem" />
            </div>
            <div>
              <label style="font-size:0.74rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:3px">Giờ Sinh</label>
              <input type="time" id="fam-add-time" class="form-control" value="08:30" style="padding:6px 10px;font-size:0.82rem" />
            </div>
            <div>
              <button type="button" class="btn btn-primary" style="width:100%;padding:7px 10px;font-size:0.82rem;justify-content:center" onclick="App.addFamilyMember()">
                ➕ Thêm Vào Gia Đình
              </button>
            </div>
          </div>
        </div>

        <div class="two-col-grid" style="margin-bottom:16px">
          <div class="domain-box" style="background:#fffdf5;border:1.5px solid var(--border-gold)">
            <h4>🌟 Thành Viên "Cầu Nối Thông Quan" Trong Nhà: ${fam.bestBridgeMember.cleanName} (${fam.bestBridgeMember.role})</h4>
            <p>${formatBold(`• **Lý giải Mệnh Lý:** **${fam.bestBridgeMember.cleanName}** có Nhật Chủ **${fam.bestBridgeMember.dayMaster}**, hành vượng nhất là **${fam.bestBridgeMember.strongestEl}** — trùng khớp để bồi đắp vào đúng hành **1 Dụng Thần / 1 Hỷ Thần** mà các thành viên khác trong nhà đang cần.\n• **Vai trò thực tế:** Khi trong nhà có việc lớn cần bàn bạc hoặc có bất đồng giữa hai thế hệ, lời nói và sự hiện diện của **${fam.bestBridgeMember.cleanName}** chính là chất keo gắn kết, hóa giải xung khắc hiệu quả nhất.`)}</p>
          </div>

          <div class="domain-box" style="background:#f0fdfa;border:1.5px solid #0f766e">
            <h4 style="color:#0f766e">🏡 Phong Thủy Phòng Khách Chung &amp; Cân Bằng Khí Trường Cả Nhà</h4>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">
              ${Object.entries(fam.familyAvg).map(([el, pct]) => `
                <span class="el-badge el-${el}">TB ${el}: ${pct}%</span>
              `).join('')}
            </div>
            <p>${formatBold(fam.livingRoomAdvice)}</p>
          </div>
        </div>

        <!-- Bảng Danh Sách Thành Viên Gia Đình -->
        <h4 style="font-size:0.95rem;color:var(--brand-primary);margin:0 0 8px 0">📋 1. Bảng Tổng Hợp Bản Mệnh &amp; Định Hướng Từng Thành Viên Trong Nhà</h4>
        <div style="overflow-x:auto;margin-bottom:18px">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Thành Viên &amp; Vai Trò</th>
                <th>Năm Sinh &amp; Nạp Âm</th>
                <th>Nhật Chủ &amp; Hành Vượng</th>
                <th>1 Dụng Thần &amp; 1 Hỷ Thần</th>
                <th>Cung Mệnh Tử Vi</th>
                <th>Định Hướng Giáo Dục / Phối Hợp Trong Gia Đình</th>
                <th style="text-align:center">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              ${fam.members.map((m, idx) => `
                <tr>
                  <td>
                    <strong>${m.cleanName}</strong> (${m.genderLabel})
                    <div style="font-size:0.74rem;color:var(--brand-primary);font-weight:700;margin-top:2px">${m.role}</div>
                  </td>
                  <td>${m.birthYear}<br/><span style="font-size:0.76rem;color:var(--text-muted)">${m.napAm}</span></td>
                  <td><strong>${m.dayMaster}</strong><br/><span style="font-size:0.76rem;color:var(--brand-primary)">Vượng: ${m.strongestEl}</span></td>
                  <td>
                    <span class="el-badge el-${m.dung1}">Dụng: ${m.dung1}</span>
                    <span class="el-badge el-${m.hy1}" style="margin-left:4px">Hỷ: ${m.hy1}</span>
                  </td>
                  <td>${m.tuviMenh}</td>
                  <td>${formatBold(m.educationOrRoleTip)}</td>
                  <td style="text-align:center">
                    ${m.isFixedSelf
                      ? '<span style="font-size:0.73rem;color:var(--text-muted)">Chủ sự</span>'
                      : `<button type="button" class="btn" style="padding:2px 8px;font-size:0.74rem;color:#dc2626;border-color:#fca5a5" onclick="App.removeFamilyMember(${idx - 1})">✕ Xóa</button>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Ma Trận Tương Tác Từng Cặp Trong Nhà (Pairwise Family Interaction Matrix) -->
        <h4 style="font-size:0.95rem;color:#0f766e;margin:0 0 8px 0">💞 2. Ma Trận Tương Tác Từng Cặp Trong Nhà (Ai Hợp Ai • Ai Là Cầu Nối Hòa Giải?)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">
          ${(fam.pairwiseRelations || []).map(pr => `
            <div style="background:#ffffff;border:1px solid var(--border-light);border-left:4px solid ${pr.score >= 82 ? '#16a34a' : pr.score >= 70 ? '#0284c7' : '#d97706'};border-radius:10px;padding:11px 14px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                <strong style="font-size:0.88rem;color:var(--text-main)">${pr.pairLabel}</strong>
                <span class="chip ${pr.score >= 80 ? 'active' : ''}" style="font-size:0.72rem;padding:1px 8px">${pr.statusBadge} (${pr.score}đ)</span>
              </div>
              <div style="font-size:0.73rem;color:var(--text-muted);margin-bottom:6px">${pr.rolesLabel}</div>
              <div style="font-size:0.8rem;color:var(--text-body);line-height:1.45;margin-bottom:6px">• ${pr.notes}</div>
              <div style="font-size:0.78rem;color:#0f766e;background:#f8fafc;padding:6px 9px;border-radius:7px;line-height:1.4">
                ${formatBold(pr.mediatorAdvice)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 5.2. Render Tương Hợp Nhóm Bạn Bè / Đội Ngũ Cổ Đông (Team Synergy & 4 Key Roles)
   */
  function renderTeamSynergyUI() {
    const { bazi } = currentState;
    const container = document.getElementById('team-synergy-result');
    if (!bazi || !container) return;

    try {
      localStorage.setItem('hk_team_synergy_v1', JSON.stringify(currentState.teamMembers));
    } catch (e) {}

    const team = AdvancedToolsEngine.analyzeTeamSynergy(currentState.teamMembers, bazi);
    const elColors = { 'Kim': '#eab308', 'Mộc': '#16a34a', 'Thủy': '#0284c7', 'Hỏa': '#dc2626', 'Thổ': '#b45309' };

    container.innerHTML = `
      <div class="deep-school-block" style="margin-bottom:0">
        <div class="deep-school-header">
          <div>
            <h3>👥 Tương Hợp Nhóm Bạn Bè &amp; Đội Ngũ Cổ Đông (${team.members.length} Thành Viên)</h3>
            <div class="school-classic">
              Phân tích bánh xe Ngũ Hành cả đội, xác định 4 vị trí cốt lõi và tìm hành khuyết thiếu để cân bằng vận hành dự án
            </div>
          </div>
          <span class="chip active">Bổ Khuyết Đội Ngũ</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:18px">
          <div class="team-role-card role-ceo">
            <span class="team-role-badge">👑 VAI TRÒ CEO / THỦ LĨNH</span>
            <div style="font-size:1.15rem;font-weight:900;color:var(--text-main);margin:4px 0">${team.leaderName}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.4">Quyết đoán, chịu trách nhiệm pháp lý &amp; chiến lược định hướng</div>
          </div>
          <div class="team-role-card role-cfo">
            <span class="team-role-badge">🏦 VAI TRÒ CFO / QUẢN TÀI CHÍNH</span>
            <div style="font-size:1.15rem;font-weight:900;color:var(--text-main);margin:4px 0">${team.financeName}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.4">Giữ kho tiền, thẩm định dòng tiền &amp; kiểm soát rủi ro ngân sách</div>
          </div>
          <div class="team-role-card role-cmo">
            <span class="team-role-badge">🚀 VAI TRÒ CMO / THỊ TRƯỜNG</span>
            <div style="font-size:1.15rem;font-weight:900;color:var(--text-main);margin:4px 0">${team.innovatorName}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.4">Tiên phong sáng tạo, truyền thông, marketing &amp; mở rộng đối tác</div>
          </div>
          <div class="team-role-card role-bridge">
            <span class="team-role-badge">🕊️ CẦU NỐI / GẮN KẾT NỘI BỘ</span>
            <div style="font-size:1.15rem;font-weight:900;color:var(--text-main);margin:4px 0">${team.harmonizerName}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.4">Lắng nghe, điều phối nhân sự, giải tỏa xung đột nội bộ</div>
          </div>
        </div>

        <div class="domain-box" style="background:#ffffff;border:1px solid var(--border-light);margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <h4 style="margin:0;font-size:0.95rem">⚖️ Bánh Xe Ngũ Hành Trung Bình Cả Nhóm:</h4>
            <span class="chip" style="font-size:0.78rem">Thừa nhất: <strong>${team.excessEl} (${team.teamAvg[team.excessEl]}%)</strong> • Thiếu nhất: <strong>${team.missingEl} (${team.teamAvg[team.missingEl]}%)</strong></span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].map(el => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:2px">
                  <span>Hành ${el}</span>
                  <span>${team.teamAvg[el]}%</span>
                </div>
                <div class="el-bar-track">
                  <div class="el-bar-fill" style="width:${team.teamAvg[el]}%;background:${elColors[el]}"></div>
                </div>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:14px;padding:12px 16px;background:#fdfaf3;border-left:3.5px solid var(--brand-primary);border-radius:8px;font-size:0.85rem;line-height:1.6">
            ${formatBold(team.teamAdvice)}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin:0">
            📋 Danh Sách Thành Viên &amp; Dụng Hỷ Thần Từng Cá Nhân:
          </h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn" style="font-size:0.75rem;padding:3px 8px" onclick="App.loadSampleTeam('startup')">🚀 Nạp Mẫu Startup Công Nghệ</button>
            <button type="button" class="btn" style="font-size:0.75rem;padding:3px 8px" onclick="App.loadSampleTeam('business')">💼 Nạp Mẫu Kinh Doanh &amp; BĐS</button>
          </div>
        </div>
        <div style="overflow-x:auto;margin-bottom:18px">
          <table class="table-compact" style="width:100%;font-size:0.85rem">
            <thead>
              <tr style="background:var(--bg-subtle)">
                <th>Họ Tên</th>
                <th>Nhật Chủ</th>
                <th>Hành Vượng Nhất</th>
                <th>1 Dụng Thần</th>
                <th>1 Hỷ Thần</th>
                <th>Điểm CEO / CFO / CMO / Cầu Nối</th>
                <th style="text-align:center">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              ${team.members.map((m, idx) => `
                <tr>
                  <td><strong>${m.name}</strong></td>
                  <td><span class="el-badge el-${m.dayElem}">${m.dayCanChi} (${m.dayElem})</span></td>
                  <td><strong>${m.dominantElem}</strong></td>
                  <td><span class="text-${m.dungThan}"><strong>${m.dungThan}</strong></span></td>
                  <td><span class="text-${m.hyThan}"><strong>${m.hyThan}</strong></span></td>
                  <td style="font-size:0.8rem">
                    CEO: <strong>${Math.round(m.scores.ceo)}</strong> | CFO: <strong>${Math.round(m.scores.cfo)}</strong> | CMO: <strong>${Math.round(m.scores.cmo)}</strong> | Cầu nối: <strong>${Math.round(m.scores.bridge)}</strong>
                  </td>
                  <td style="text-align:center">
                    ${currentState.teamMembers.length > 2 ? `
                      <button type="button" class="btn" style="padding:2px 8px;font-size:0.75rem;color:#dc2626;border-color:#fca5a5" onclick="App.removeTeamMember(${idx})">
                        ✕ Xóa
                      </button>
                    ` : '<span style="font-size:0.75rem;color:var(--text-muted)">Cố định</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="background:#ffffff;border:1px dashed var(--border-gold);border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
          <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            ➕ Thêm Thành Viên Mới Vào Đội Ngũ:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;align-items:flex-end">
            <div>
              <label style="font-size:0.75rem;font-weight:700">Họ và tên:</label>
              <input type="text" id="new-team-name" class="form-control" placeholder="Nguyễn Văn X..." style="padding:6px 10px;font-size:0.82rem">
            </div>
            <div>
              <label style="font-size:0.75rem;font-weight:700">Giới tính:</label>
              <select id="new-team-gender" class="form-control" style="padding:6px 10px;font-size:0.82rem">
                <option value="male">Nam Mệnh</option>
                <option value="female">Nữ Mệnh</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.75rem;font-weight:700">Ngày sinh (Dương lịch):</label>
              <input type="date" id="new-team-date" class="form-control" value="1992-05-18" style="padding:6px 10px;font-size:0.82rem">
            </div>
            <div>
              <label style="font-size:0.75rem;font-weight:700">Giờ sinh:</label>
              <input type="time" id="new-team-time" class="form-control" value="09:30" style="padding:6px 10px;font-size:0.82rem">
            </div>
            <div>
              <button type="button" class="btn btn-primary" style="width:100%;padding:7px 12px;font-size:0.82rem" onclick="App.addTeamMember()">
                + Thêm Thành Viên
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 6. Render Mục 5: Xem Tháng Lưu Nguyệt & Coi Ngày Giờ Tốt Tách Biệt Theo 2 Phương Pháp Độc Lập + 8 Chuyên Đề Nâng Cấp:
   *    - 1. Thẻ Tổng Quan 30 Giây & Bản Đồ Sóng Đôi 12 Tháng (Bát Tự × Tử Vi)
   *    - 2. Đồng Bộ Hóa Trạch Nhật Theo Đúng Tháng Đang Chọn & 8 Mục Đích Thực Tế
   *    - 3. Tờ Lịch Vạn Niên Cá Nhân Hóa Nguyên Tháng (30/31 Ngày Bấm Chọn Trực Tiếp)
   *    - 4. Công Cụ Thẩm Định Nhanh 1 Ngày Giờ Cụ Thể Của Bạn (Date & Hour Inspector)
   *    - 5. Tích Hợp Chuẩn Trạch Nhật Cổ Truyền: 12 Trực Kiến Trừ • Hoàng Đạo/Hắc Đạo • Bộ Lọc Bách Kỵ
   *    - 6. Bảng 12 Canh Giờ Chi Tiết Trong Ngày (Tý → Hợi) & Phương Vị Tài Thần – Hỷ Thần
   *    - 7. Danh Sách Ngày Đại Kỵ Cá Nhân Trong Tháng (Personal Blackout Days)
   *    - 8. Danh Sách Ngày Hoàng Kim Song Hợp (Bát Tự + Tử Vi Đồng Cát & Kiểm Tra Kèm Tuổi Vợ/Chồng)
   */
  function renderCalendarTab() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('calendar-result');
    if (!bazi || !tuvi || !container) return;

    const targetYear = parseInt(document.getElementById('cal-target-year')?.value || '2026', 10) || 2026;
    const validPurposes = ['wealth', 'career', 'marriage', 'property', 'travel', 'vehicle', 'medical', 'negotiate'];
    const rawPurpose = document.getElementById('cal-purpose')?.value || 'wealth';
    const purpose = validPurposes.includes(rawPurpose) ? rawPurpose : 'wealth';

    const selBaziM = currentState.selectedBaziMonthOrder || 9;
    const selTuViM = currentState.selectedTuViMonthOrder || 9;
    const activeMonthOrder = typeof selBaziM === 'number' ? selBaziM : (typeof selTuViM === 'number' ? selTuViM : 9);
    const solarMonthForGrid = currentState.selectedCalendarSolarMonth || ((activeMonthOrder % 12) + 1);

    // Lấy tuổi Người Thứ 2 từ Mục 4 Hợp Hôn/Đối Tác để đối chiếu không xung tuổi cả 2 người
    const synDateVal = document.getElementById('syn-date')?.value || '1990-10-24';
    const synNameVal = document.getElementById('syn-name')?.value?.trim() || 'Người phối ngẫu / Đối tác';
    const partnerBirthYear = parseInt(synDateVal.split('-')[0], 10) || 1990;

    const data = AdvancedToolsEngine.calculateMonthlyLuckAndAuspiciousDays(bazi, tuvi, targetYear, purpose, {
      selectedMonthOrder: activeMonthOrder,
      solarMonthForGrid,
      inspectDateStr: currentState.calendarInspectDateStr,
      inspectHour: currentState.calendarInspectHour ?? 9,
      partnerBirthYear,
      partnerName: synNameVal
    });

    const method = currentState.calendarMethod || 'both';
    const calSecFilter = currentState.calendarSectionFilter || 'all';
    const showCalSec = (secKey) => calSecFilter === 'all' || calSecFilter === secKey;

    const visibleBaziMonths = selBaziM === 'all'
      ? data.baziMethod.months
      : data.baziMethod.months.filter(m => m.monthOrder === selBaziM);

    const visibleTuViMonths = selTuViM === 'all'
      ? data.tuviMethod.months
      : data.tuviMethod.months.filter(m => m.monthOrder === selTuViM);

    const ov = data.yearlyOverview30s;
    const grid = data.monthlyCalendarGrid;
    const insp = data.customDateInspector;
    const activeBaziMonthObj = data.baziMethod.months.find(m => m.monthOrder === activeMonthOrder) || data.baziMethod.months[0];
    const activeTuViMonthObj = data.tuviMethod.months.find(m => m.monthOrder === activeMonthOrder) || data.tuviMethod.months[0];

    // Helper render Bảng 12 Canh Giờ thu gọn/mở rộng cho từng thẻ Ngày Tốt
    const render12HoursDetailsHtml = (dayObj) => `
      <details style="margin-top:8px;background:#f8fafc;border:1px solid var(--border-light);border-radius:8px;padding:6px 10px">
        <summary style="cursor:pointer;font-size:0.79rem;font-weight:800;color:var(--brand-primary);user-select:none">
          ⏰ Bấm xem Bảng 12 Canh Giờ Chi Tiết Trong Ngày ${dayObj.solarDate} (Tý 23h → Hợi 23h) &amp; Hướng Xuất Hành
        </summary>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-size:0.77rem">
          <span class="chip active" style="font-size:0.73rem">🧭 Hướng Đón Tài Thần: <strong>${dayObj.taiThanDir}</strong></span>
          <span class="chip active" style="font-size:0.73rem;background:#0f766e;border-color:#0f766e">🌸 Hướng Đón Hỷ Thần: <strong>${dayObj.hyThanDir}</strong></span>
          <span class="chip" style="font-size:0.73rem">📜 Trực <strong>${dayObj.trucName}</strong> • Sao <strong>${dayObj.hoangDaoStar}</strong></span>
        </div>
        <div style="overflow-x:auto">
          <table class="table-compact" style="width:100%;font-size:0.75rem">
            <thead>
              <tr style="background:#eef2f6">
                <th>Canh Giờ</th>
                <th>Khung Giờ</th>
                <th>Ngũ Hành</th>
                <th>Sao Hoàng/Hắc Đạo</th>
                <th>Đánh Giá Bát Tự &amp; Dụng Thần</th>
                <th>Kết Luận</th>
              </tr>
            </thead>
            <tbody>
              ${(dayObj.twelveHoursTable || []).map(h => `
                <tr style="${h.score >= 82 && !h.isClash ? 'background:#f0fdf4' : h.isClash ? 'background:#fef2f2;opacity:0.8' : ''}">
                  <td><strong>Giờ ${h.canChi}</strong></td>
                  <td>${h.timeRange}</td>
                  <td>${h.element}</td>
                  <td>${h.isHoangDao ? '🌟 ' : ''}${h.hoangDaoStar}</td>
                  <td>${h.tags}</td>
                  <td><strong>${h.verdict} (${h.score}đ)</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </details>
    `;

    // 1. Khối Tổng Quan 30 Giây & Bản Đồ Sóng Đôi 12 Tháng + Ngày Hoàng Kim Song Hợp
    const overviewAndGoldenHtml = showCalSec('sec-overview-wave') ? `
      <div class="deep-school-block" style="border:2px solid var(--border-gold);background:linear-gradient(135deg,#fffdf7,#fdf8ed);margin-bottom:20px">
        <div class="deep-school-header">
          <div>
            <h3 style="color:var(--brand-primary)">🌟 1. Bản Đồ Sóng Đôi 12 Tháng Năm ${targetYear} &amp; Điểm Giao Thoa Song Kiếm Hợp Bích (Bát Tự × Tử Vi)</h3>
            <div class="school-classic">
              Nhìn 30 giây biết ngay: Tháng nào tốt đồng thời ở cả 2 phương pháp? Bấm vào bất kỳ cột tháng nào để chuyển toàn bộ Lịch &amp; Trạch Nhật sang tháng đó!
            </div>
          </div>
          <span class="chip active">Đang xem: Tháng ${activeMonthOrder} (${activeBaziMonthObj.can} ${activeBaziMonthObj.chi})</span>
        </div>

        <!-- 4 Thẻ Điểm Nhấn Chiến Lược Trong Năm -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px">
          <div style="background:#ffffff;border:1px solid #86efac;border-left:4px solid #16a34a;border-radius:10px;padding:10px 12px">
            <div style="font-size:0.75rem;font-weight:800;color:#15803d">🏆 TOP 3 THÁNG HOÀNG KIM SONG HỢP</div>
            <div style="font-size:0.83rem;font-weight:700;color:var(--text-main);margin-top:3px">
              ${ov.top3GoldenMonths.map(gm => `Tháng ${gm.monthOrder} (${gm.baziCanChi} — TB ${gm.avgScore}đ)`).join(' • ')}
            </div>
          </div>
          <div style="background:#ffffff;border:1px solid var(--border-gold);border-left:4px solid #b45309;border-radius:10px;padding:10px 12px">
            <div style="font-size:0.75rem;font-weight:800;color:#b45309">💰 THÁNG VƯỢNG TÀI LỘC NHẤT</div>
            <div style="font-size:0.83rem;font-weight:700;color:var(--text-main);margin-top:3px">${ov.bestWealthMonth}</div>
          </div>
          <div style="background:#ffffff;border:1px solid #93c5fd;border-left:4px solid #0284c7;border-radius:10px;padding:10px 12px">
            <div style="font-size:0.75rem;font-weight:800;color:#0369a1">🏛️ THÁNG VƯỢNG QUAN LỘC NHẤT</div>
            <div style="font-size:0.83rem;font-weight:700;color:var(--text-main);margin-top:3px">${ov.bestCareerMonth}</div>
          </div>
          <div style="background:#ffffff;border:1px solid #fca5a5;border-left:4px solid #dc2626;border-radius:10px;padding:10px 12px">
            <div style="font-size:0.75rem;font-weight:800;color:#b91c1c">🛡️ THÁNG CẦN THỦ THÀNH &amp; DƯỠNG SINH</div>
            <div style="font-size:0.83rem;font-weight:700;color:var(--text-main);margin-top:3px">${ov.cautionMonth}</div>
          </div>
        </div>

        <!-- Biểu Đồ Cột Đôi 12 Tháng (Bấm chọn tháng trực tiếp) -->
        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:12px;padding:12px;margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <span style="font-size:0.82rem;font-weight:800;color:var(--brand-primary)">📊 Biểu Đồ Sóng Đôi 12 Tháng (Bấm vào tháng bất kỳ để lọc Ngày Tốt của tháng đó):</span>
            <span style="font-size:0.75rem;color:var(--text-muted)">
              <span style="color:#b45309;font-weight:800">■ Cột Vàng:</span> Điểm Tứ Trụ Bát Tự • <span style="color:#0f766e;font-weight:800">■ Cột Ngọc:</span> Điểm Tử Vi Đẩu Số
            </span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:8px">
            ${ov.dualWave12Months.map(m => {
              const isSelected = m.monthOrder === activeMonthOrder;
              return `
                <div onclick="App.selectCalendarMonthUnified(${m.monthOrder})"
                     style="cursor:pointer;background:${isSelected ? '#fffbeb' : m.isGoldenDualMonth ? '#f0fdf4' : '#f8fafc'};border:${isSelected ? '2px solid #b45309' : m.isGoldenDualMonth ? '1.5px solid #86efac' : '1px solid var(--border-light)'};border-radius:10px;padding:7px 5px;text-align:center;transition:all 0.15s">
                  <div style="font-size:0.75rem;font-weight:800;color:${isSelected ? '#b45309' : 'var(--text-main)'}">Tháng ${m.monthOrder}${m.isGoldenDualMonth ? ' 🌟' : ''}</div>
                  <div style="font-size:0.68rem;color:var(--text-muted)">${m.baziCanChi}</div>
                  <div style="display:flex;justify-content:center;align-items:flex-end;gap:4px;height:48px;margin:5px 0">
                    <div title="Bát Tự: ${m.baziScore}đ" style="width:12px;height:${Math.round(m.baziScore * 0.48)}px;background:#b45309;border-radius:3px 3px 0 0"></div>
                    <div title="Tử Vi: ${m.tuviScore}đ" style="width:12px;height:${Math.round(m.tuviScore * 0.48)}px;background:#0f766e;border-radius:3px 3px 0 0"></div>
                  </div>
                  <div style="font-size:0.68rem;font-weight:700"><span style="color:#b45309">${m.baziScore}</span>•<span style="color:#0f766e">${m.tuviScore}</span></div>
                  <div style="font-size:0.64rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.solarRange}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Danh Sách Ngày Hoàng Kim Song Hợp (Vừa Đại Cát Bát Tự Vừa Đại Cát Tử Vi) Trong Tháng Đang Chọn -->
        <div style="background:#ffffff;border:1.5px solid #86efac;border-radius:12px;padding:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h4 style="margin:0;color:#15803d;font-size:0.96rem">
                💎 Top Ngày "Hoàng Kim Song Hợp" Trong Tháng Đang Chọn (Vừa Đắc Dụng Thần Bát Tự Vừa Đắc Cát Tinh Tử Vi &amp; Không Phạm Bách Kỵ)
              </h4>
              <div style="font-size:0.77rem;color:var(--text-muted)">
                Đã lọc sạch Tam Nương, Nguyệt Kỵ, Tuế Phá, Nhật Phá và đối chiếu kèm tuổi của <strong>${synNameVal}</strong>
              </div>
            </div>
            <span class="chip active" style="background:#15803d;border-color:#15803d">${data.goldenDualDays.length} Ngày Thượng Cát Song Hợp</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px">
            ${data.goldenDualDays.map(gd => `
              <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:11px 13px">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.9rem;color:#14532d">🌟 Ngày ${gd.solarDate} (${gd.lunarDate})</strong>
                  <span class="chip active" style="background:#15803d;border-color:#15803d;font-size:0.72rem">TB ${gd.avgDayScore}đ (BT ${gd.baziScore} • TV ${gd.tuviScore})</span>
                </div>
                <div style="font-size:0.78rem;color:#166534;font-weight:700;margin-bottom:4px">
                  Trụ Ngày: ${gd.canChi} (${gd.napAm}) • Trực ${gd.trucName} • ${gd.hoangDaoStar}
                </div>
                <div style="font-size:0.78rem;color:var(--text-body);line-height:1.45">
                  <div>• <strong>Bát Tự:</strong> ${gd.thapThanCan} / ${gd.thapThanChi} (Đắc khí Dụng/Hỷ)</div>
                  <div>• <strong>Tử Vi:</strong> Lưu Nhật cung <strong>${gd.luuNhatPalace}</strong></div>
                  <div>• <strong>⏰ Giờ tốt nhất:</strong> <span style="color:#b45309;font-weight:700">${gd.goodHours}</span></div>
                  <div>• <strong>🧭 Hướng xuất hành:</strong> Tài Thần <strong>${gd.taiThanDir}</strong> • Hỷ Thần <strong>${gd.hyThanDir}</strong></div>
                  <div style="margin-top:3px;font-size:0.74rem;color:${gd.isPartnerClash ? '#b45309' : '#15803d'}">${gd.partnerClashNote}</div>
                </div>
                <div style="margin-top:6px;text-align:right">
                  <button type="button" class="btn" style="padding:3px 9px;font-size:0.73rem" onclick="App.inspectSpecificCalendarDate('${gd.isoDate}')">
                    🔍 Xem Chi Tiết 12 Giờ &amp; Thẩm Định Ngày Này
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    ` : '';

    // 2. Khối Tờ Lịch Vạn Niên Cá Nhân Hóa Nguyên Tháng (30/31 Ngày) & Công Cụ Thẩm Định Nhanh 1 Ngày Giờ Cụ Thể
    const WEEKDAYS_HEADER = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
    const emptyCellsHtml = Array.from({ length: grid.leadingEmptyCells }).map(() => `<div style="background:transparent"></div>`).join('');

    const gridAndInspectorHtml = showCalSec('sec-grid-inspector') ? `
      <div class="deep-school-block" style="border:2px solid #0284c7;background:#ffffff;margin-bottom:20px">
        <div class="deep-school-header" style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe)">
          <div>
            <h3 style="color:#0369a1">🗓️ 2. Tờ Lịch Vạn Niên Cá Nhân Hóa Nguyên Tháng &amp; Công Cụ Thẩm Định 1 Ngày Giờ Cụ Thể</h3>
            <div class="school-classic">
              Bấm vào bất kỳ ô ngày nào trên tờ lịch 30 ngày bên trái để xem ngay kết quả chấm điểm chi tiết ở khung Thẩm Định bên phải!
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:0.78rem;font-weight:700;color:#0369a1">Chọn Tháng Dương Lịch:</span>
            <select id="cal-grid-solar-month" class="form-control" style="padding:4px 8px;font-size:0.82rem;width:auto" onchange="App.selectCalendarSolarMonth(this.value)">
              ${Array.from({ length: 12 }, (_, i) => i + 1).map(sm => `
                <option value="${sm}" ${sm === grid.solarMonth ? 'selected' : ''}>Tháng ${sm} / ${targetYear} Dương Lịch</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px;align-items:start">
          <!-- Cột Trái: Tờ Lịch Tháng 30/31 Ngày Có Mã Màu Cá Nhân Hóa -->
          <div style="background:#f8fafc;border:1px solid var(--border-light);border-radius:12px;padding:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
              <strong style="font-size:0.88rem;color:var(--brand-primary)">📅 Tờ Lịch Tháng ${grid.solarMonth}/${grid.solarYear} (Của Riêng ${bazi.input.name})</strong>
              <div style="display:flex;gap:6px;font-size:0.7rem;flex-wrap:wrap">
                <span style="padding:1px 6px;border-radius:4px;background:#dcfce7;color:#15803d;font-weight:700">🟢 Đại Cát</span>
                <span style="padding:1px 6px;border-radius:4px;background:#e0f2fe;color:#0369a1;font-weight:700">🔵 Khá Tốt</span>
                <span style="padding:1px 6px;border-radius:4px;background:#fee2e2;color:#b91c1c;font-weight:700">🔴 Xung/Kỵ</span>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center;margin-bottom:5px">
              ${WEEKDAYS_HEADER.map((wd, idx) => `
                <div style="font-size:0.72rem;font-weight:800;padding:4px 0;color:${idx === 6 ? '#dc2626' : 'var(--text-muted)'}">${wd}</div>
              `).join('')}
            </div>

            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">
              ${emptyCellsHtml}
              ${grid.days.map(d => {
                const isInspected = d.isoDate === insp.inputDateStr;
                const isBad = d.isNhatPha || d.isTuePha || d.cautionFlags.length >= 2;
                const isGreat = d.isGoldenDualDay || (d.isSafeFromMajorTaboo && d.avgDayScore >= 78);
                const isGood = d.isSafeFromMajorTaboo && d.avgDayScore >= 71;
                const cellBg = isBad ? '#fef2f2' : isGreat ? '#f0fdf4' : isGood ? '#f0f9ff' : '#ffffff';
                const cellBorder = isInspected ? '2px solid #b45309' : isBad ? '1px solid #fecaca' : isGreat ? '1px solid #86efac' : '1px solid #e2e8f0';
                return `
                  <div onclick="App.inspectSpecificCalendarDate('${d.isoDate}')"
                       title="Ngày ${d.solarDate} (${d.lunarDate}) — ${d.canChi} • Trực ${d.trucName} • Điểm TB: ${d.avgDayScore}đ"
                       style="cursor:pointer;background:${cellBg};border:${cellBorder};border-radius:8px;padding:5px 3px;text-align:center;transition:transform 0.1s">
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:0 3px">
                      <span style="font-size:0.82rem;font-weight:800;color:var(--text-main)">${d.day}</span>
                      <span style="font-size:0.65rem;color:var(--text-muted)">${d.lunarDay}/${d.lunarMonth}</span>
                    </div>
                    <div style="font-size:0.64rem;font-weight:700;color:var(--brand-primary);margin:2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d.canChi}</div>
                    <div style="font-size:0.65rem;font-weight:800;color:${isBad ? '#dc2626' : isGreat ? '#15803d' : '#0369a1'}">
                      ${isBad ? '⚠️ Kỵ' : isGreat ? `🌟 ${d.avgDayScore}đ` : `${d.avgDayScore}đ`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Cột Phải: Công Cụ Thẩm Định Nhanh 1 Ngày Giờ Cụ Thể (Date & Hour Inspector) -->
          <div style="background:#fffdf7;border:1.5px solid var(--border-gold);border-radius:12px;padding:14px">
            <div style="font-weight:800;font-size:0.92rem;color:var(--brand-primary);margin-bottom:8px">
              🔍 Thẩm Định Nhanh 1 Ngày &amp; Giờ Dự Kiến Của Bạn (Date &amp; Hour Inspector)
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;margin-bottom:12px">
              <div>
                <label style="font-size:0.73rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:2px">Chọn Ngày Dương Lịch</label>
                <input type="date" id="cal-inspect-date" class="form-control" value="${insp.inputDateStr}" style="padding:5px 8px;font-size:0.82rem" />
              </div>
              <div>
                <label style="font-size:0.73rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:2px">Chọn Giờ Dự Kiến</label>
                <select id="cal-inspect-hour" class="form-control" style="padding:5px 8px;font-size:0.82rem">
                  ${[
                    [0, '00:00 (Giờ Tý)'], [2, '02:00 (Giờ Sửu)'], [4, '04:00 (Giờ Dần)'],
                    [6, '06:00 (Giờ Mão)'], [8, '08:00 (Giờ Thìn)'], [10, '10:00 (Giờ Tỵ)'],
                    [12, '12:00 (Giờ Ngọ)'], [14, '14:00 (Giờ Mùi)'], [16, '16:00 (Giờ Thân)'],
                    [18, '18:00 (Giờ Dậu)'], [20, '20:00 (Giờ Tuất)'], [22, '22:00 (Giờ Hợi)']
                  ].map(([hVal, hLabel]) => `
                    <option value="${hVal}" ${Number(insp.inputHour) === hVal || (Math.abs(Number(insp.inputHour) - hVal) <= 1 && hVal === 8 && Number(insp.inputHour) === 9) ? 'selected' : ''}>${hLabel}</option>
                  `).join('')}
                </select>
              </div>
              <button type="button" class="btn btn-primary" style="padding:6px 12px;font-size:0.8rem" onclick="App.runCustomDateInspector()">
                🎯 Chấm Điểm
              </button>
            </div>

            <!-- Kết quả chấm điểm Ngày & Giờ đang chọn -->
            <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:10px;padding:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                <div>
                  <strong style="font-size:0.92rem;color:var(--brand-primary)">
                    📌 Ngày ${insp.dayDetail.solarDate} (${insp.dayDetail.lunarDate}) — ${insp.dayDetail.canChi}
                  </strong>
                  <div style="font-size:0.75rem;color:var(--text-muted)">
                    Nạp âm: ${insp.dayDetail.napAm} • Trực <strong>${insp.dayDetail.trucName}</strong> • Sao <strong>${insp.dayDetail.hoangDaoStar}</strong>
                  </div>
                </div>
                <span class="chip active" style="font-size:0.8rem">Tổng Điểm Ngày &amp; Giờ: ${insp.overallScore}/100đ</span>
              </div>

              ${insp.dayDetail.cautionFlags.length > 0 ? `
                <div style="padding:7px 10px;background:#fef2f2;border-left:3.5px solid #dc2626;border-radius:6px;font-size:0.78rem;color:#991b1b;margin-bottom:8px">
                  ⚠️ <strong>Cảnh báo Bách Kỵ / Xung Khắc:</strong> ${insp.dayDetail.cautionFlags.join(' • ')}
                </div>
              ` : `
                <div style="padding:7px 10px;background:#f0fdf4;border-left:3.5px solid #16a34a;border-radius:6px;font-size:0.78rem;color:#166534;margin-bottom:8px">
                  ✅ <strong>An Toàn Bách Kỵ:</strong> Không phạm Tam Nương, Nguyệt Kỵ, Tuế Phá hay Nhật Phá. (${insp.dayDetail.partnerClashNote})
                </div>
              `}

              <div style="font-size:0.8rem;line-height:1.5;display:flex;flex-direction:column;gap:5px">
                <div>• <strong>1. Tầng Bát Tự (${insp.dayDetail.baziScore}đ):</strong> ${formatBold(insp.dayDetail.phuUcReason)}</div>
                <div>• <strong>2. Tầng Tử Vi (${insp.dayDetail.tuviScore}đ):</strong> ${formatBold(insp.dayDetail.namPhaiReason)}</div>
                <div>• <strong>3. Tầng 12 Trực (Trực ${insp.dayDetail.trucName}):</strong> ${insp.dayDetail.trucDesc}</div>
                <div>• <strong>4. Giờ Bạn Chọn (Giờ ${insp.hourDetail.canChi} — ${insp.hourDetail.timeRange}):</strong> <strong>${insp.hourDetail.verdict} (${insp.hourDetail.score}đ)</strong> — ${insp.hourDetail.tags}</div>
              </div>

              <div style="margin-top:8px;padding:9px 11px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:0.78rem;line-height:1.5;color:#92400e">
                ${formatBold(insp.remedyIfForced)}
              </div>

              ${render12HoursDetailsHtml(insp.dayDetail)}
            </div>
          </div>
        </div>
      </div>
    ` : '';

    // 3. Khối Cảnh Báo Ngày Đại Kỵ Cá Nhân Trong Tháng (Personal Blackout Days)
    const blackoutDaysHtml = showCalSec('sec-blackout') ? `
      <div class="deep-school-block" style="border:1.5px solid #fca5a5;background:#fffafa;margin-bottom:20px">
        <div class="deep-school-header" style="background:linear-gradient(135deg,#fef2f2,#fee2e2)">
          <div>
            <h3 style="color:#b91c1c">⚠️ Danh Sách Ngày Đại Kỵ Cá Nhân Trong Tháng ${grid.solarMonth}/${grid.solarYear} Cần Tránh Làm Việc Lớn</h3>
            <div class="school-classic">
              Các ngày phạm <strong>Nhật Phá (Xung thẳng Trụ Ngày ${bazi.pillars.day.chi})</strong>, <strong>Tuế Phá (Xung Trụ Năm ${bazi.pillars.year.chi})</strong>, <strong>Tam Nương / Nguyệt Kỵ</strong> hoặc <strong>Lưu Nhật Hóa Kỵ</strong>
            </div>
          </div>
          <span class="chip" style="background:#dc2626;color:#ffffff;border-color:#dc2626">Phòng Ngừa Rủi Ro</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px">
          ${data.personalBlackoutDays.map(bd => `
            <div style="background:#ffffff;border:1px solid #fecaca;border-left:4px solid #dc2626;border-radius:9px;padding:10px 12px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <strong style="color:#991b1b;font-size:0.86rem">⛔ Ngày ${bd.solarDate} (${bd.lunarDate})</strong>
                <span class="chip" style="font-size:0.7rem;color:#dc2626;border-color:#fca5a5">Ngày ${bd.canChi} (${bd.avgDayScore}đ)</span>
              </div>
              <div style="font-size:0.77rem;color:#b91c1c;font-weight:700;margin-bottom:4px">
                Lý do kỵ: ${bd.cautionFlags.join(' • ') || `Trực ${bd.trucName} / Khí Kỵ Thần vượng`}
              </div>
              <div style="font-size:0.76rem;color:var(--text-body);line-height:1.4">
                💡 <strong>Lời dặn:</strong> Tránh ký kết hợp đồng lớn, không cho vay mượn tiền, giữ bình tĩnh khi lái xe và nhường nhịn trong gia đình. Nếu bắt buộc có việc, hãy dùng <strong>${bd.goodHours.split('•')[0]}</strong>.
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    // 4. Khối HTML của PHƯƠNG PHÁP 1: THUẦN TỨ TRỤ BÁT TỰ
    const baziMethodHtml = `
      <div class="deep-school-block" style="border:2px solid var(--border-gold);margin-bottom:24px">
        <div class="deep-school-header" style="background:linear-gradient(135deg,#fffbeb,#fef3c7)">
          <div>
            <h3 style="font-size:1.12rem;color:#92400e">
              📜 PHƯƠNG PHÁP 1: XEM THÁNG &amp; COI NGÀY GIỜ THEO TỨ TRỤ BÁT TỰ (THUẦN TỬ BÌNH MỆNH LÝ)
            </h3>
            <div class="school-classic">
              Tính theo <strong>24 Tiết Khí Mặt Trời</strong> (Khởi tháng Dần từ Lập Xuân) • Luận theo <strong>Dụng/Hỷ/Kỵ Thần (${bazi.schools.phuUc.dungThan.join(', ')})</strong>, <strong>Điều Hầu</strong>, <strong>Hình Xung Hội Hợp</strong> &amp; <strong>12 Trực Trạch Nhật</strong>
            </div>
          </div>
          <span class="chip active">Nhật Chủ: ${bazi.pillars.day.can} (${bazi.pillars.day.canElement})</span>
        </div>

        <!-- I. 12 THÁNG TIẾT KHÍ BÁT TỰ -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <h4 style="font-size:1rem;font-weight:800;color:var(--brand-primary);margin-bottom:2px">
              🗓️ A. Vận Khí 12 Tháng Lưu Nguyệt Theo Tiết Khí Bát Tự Năm ${targetYear}
            </h4>
            <div style="font-size:0.8rem;color:var(--text-muted)">
              👉 Nhấn vào từng Tháng Tiết Khí để đồng bộ cả Luận Giải Tháng và Danh Sách Ngày Tốt Bát Tự của đúng tháng đó
            </div>
          </div>
          <button type="button" class="school-tab-btn ${selBaziM === 'all' ? 'active' : ''}" id="btn-show-all-bazi-months">
            📑 Xem Chi Tiết Cả 12 Tháng Tiết Khí
          </button>
        </div>

        <div class="daivan-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr));margin-bottom:18px">
          ${data.baziMethod.months.map(m => `
            <div class="daivan-card ${selBaziM === m.monthOrder ? 'active' : ''}" data-bzmonth="${m.monthOrder}">
              <div style="font-size:0.8rem;font-weight:800;color:var(--brand-primary)">Tháng ${m.monthOrder}: ${m.can} ${m.chi}</div>
              <div style="font-size:0.71rem;color:var(--text-muted)">${m.tietName}</div>
              <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px">(${m.solarRange})</div>
              <div style="font-size:0.8rem;font-weight:700;color:var(--text-main)">${m.ttCan} / ${m.ttChi}</div>
              <div style="font-size:0.73rem;color:var(--brand-secondary);font-weight:700;margin-top:3px">Điểm Bát Tự: ${m.score}đ</div>
            </div>
          `).join('')}
        </div>

        ${visibleBaziMonths.map(m => `
          <div class="deep-school-block" style="background:#ffffff;margin-bottom:16px">
            <div class="deep-school-header">
              <div>
                <h3>🌿 Luận Bát Tự Lưu Nguyệt: Tháng ${m.can} ${m.chi} (Tiết ${m.tietName}: ${m.solarRange})</h3>
                <div class="school-classic">
                  Thiên Can: <strong>${m.can} (${m.canEl} — ${m.ttCan})</strong> • Địa Chi: <strong>${m.chi} (${m.chiEl} — ${m.ttChi})</strong> • Tàng Can: ${m.tangList}
                </div>
              </div>
              <span class="chip active">Điểm Bát Tự: ${m.score}/100 (${m.badge})</span>
            </div>

            <div class="deep-domains-grid">
              <div class="domain-box">
                <h4>⚖️ 1. Phù Ức &amp; Đắc Dụng Thần (Tử Bình / Trích Thiên Tủy)</h4>
                <p>${formatBold(m.dungThanText)}</p>
              </div>
              <div class="domain-box">
                <h4>☀️ 2. Khí Hầu Hàn Nhiệt &amp; Điều Hầu (Cùng Thông Bảo Giám)</h4>
                <p>${formatBold(m.dieuHauText)}</p>
              </div>
              <div class="domain-box">
                <h4>⚡ 3. Hình • Xung • Hội • Hợp &amp; Manh Phái Tác Công</h4>
                <p>${formatBold(m.hinhXungText)}</p>
              </div>
              <div class="domain-box">
                <h4>💼 4. Công Danh Sự Nghiệp &amp; Tiền Tài Đầu Tư Trong Tháng</h4>
                <p>${formatBold(m.careerWealthText)}</p>
              </div>
              <div class="domain-box" style="grid-column: 1 / -1; border-left-color: #0f766e;">
                <h4>🏡 5. Tình Cảm Phu Thê, Gia Đạo &amp; Dưỡng Sinh Tháng ${m.can} ${m.chi}</h4>
                <p>${formatBold(m.familyHealthText)}</p>
              </div>
            </div>
          </div>
        `).join('')}

        <!-- II. TRẠCH NHẬT COI NGÀY GIỜ TỐT THUẦN TỨ TRỤ BÁT TỰ (ĐỒNG BỘ THEO THÁNG ĐANG CHỌN) -->
        <div style="margin-top:20px;padding-top:16px;border-top:2px dashed var(--border-light)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="font-size:1.02rem;font-weight:800;color:var(--brand-primary)">
                ✨ B. Coi Ngày Giờ Hoàng Đạo Theo Thuần Tứ Trụ Bát Tự — Tháng ${activeBaziMonthObj.can} ${activeBaziMonthObj.chi} (${data.purposeLabel})
              </h4>
              <div style="font-size:0.8rem;color:var(--text-muted)">
                Đắc <strong>Dụng Thần / Hỷ Thần</strong> • Đắc <strong>Thập Thần mục tiêu</strong> • Kèm <strong>12 Trực Kiến Trừ, Sao Hoàng Đạo, Hướng Tài/Hỷ Thần &amp; Bảng 12 Giờ Ngũ Thử Độn</strong>
              </div>
            </div>
            <span class="chip" style="background:#ffffff;border-color:var(--border-gold);color:var(--brand-primary)">
              Dụng Thần: ${bazi.schools.phuUc.dungThan.join(', ')} • Hỷ Thần: ${bazi.schools.phuUc.hyThan.join(', ')}
            </span>
          </div>

          <div class="deep-domains-grid">
            ${data.baziMethod.auspiciousDays.map(d => `
              <div class="domain-box" style="background:#ffffff">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                  <h4 style="margin-bottom:0">🌟 Ngày ${d.solarDate} (${d.lunarDate}) — Trụ Ngày: ${d.canChi}</h4>
                  <span class="chip active" style="font-size:0.75rem">${d.score}đ • Trực ${d.trucName}</span>
                </div>
                <p><strong>• 1. Ngũ Hành &amp; Dụng Hỷ Thần:</strong> ${formatBold(d.phuUcReason)}
<strong>• 2. Thập Thần Ứng Mục Đích (${d.thapThanCan} / ${d.thapThanChi}):</strong> ${formatBold(d.thapThanReason)}
<strong>• 3. Hợp Nhật Chi, 12 Trực &amp; Thần Sát:</strong> ${formatBold(d.thanSatReason)}
<strong>• 4. Phương Vị Xuất Hành:</strong> Đón Tài Thần hướng <strong>${d.taiThanDir}</strong> • Đón Hỷ Thần hướng <strong>${d.hyThanDir}</strong>
<strong>• ⏰ Giờ Hoàng Đạo Bát Tự (Ngũ Thử Độn):</strong> <span style="color:var(--brand-primary);font-weight:700">${d.goodHours}</span></p>
                ${render12HoursDetailsHtml(d)}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // 5. Khối HTML của PHƯƠNG PHÁP 2: THUẦN TỬ VI ĐẨU SỐ (4 TRƯỜNG PHÁI)
    const tuviMethodHtml = `
      <div class="deep-school-block" style="border:2px solid #0f766e;margin-bottom:20px">
        <div class="deep-school-header" style="background:linear-gradient(135deg,#f0fdfa,#ccfbf1)">
          <div>
            <h3 style="font-size:1.12rem;color:#0f766e">
              🌌 PHƯƠNG PHÁP 2: XEM THÁNG &amp; COI NGÀY GIỜ THEO TỬ VI ĐẨU SỐ (4 TRƯỜNG PHÁI ĐỘC LẬP)
            </h3>
            <div class="school-classic">
              Tính theo <strong>12 Tháng Âm Lịch (Mùng 1 → 30 ÂL)</strong> • An Nguyệt Hạn theo <strong>Đẩu Quân (Tháng Giêng khởi tại cung ${data.dauQuanPalaceName} - ${data.dauQuanChi})</strong> • Luận đủ <strong>Nam Phái • Bắc Phái Phi Tinh • Cụ Thiên Lương • Trung Châu Phái</strong>
            </div>
          </div>
          <span class="chip" style="background:#0f766e;color:#ffffff;border-color:#0f766e">
            Đẩu Quân Tháng 1 ÂL: Cung ${data.dauQuanPalaceName} (${data.dauQuanChi})
          </span>
        </div>

        <!-- I. 12 THÁNG ÂM LỊCH NGUYỆT HẠN TỬ VI -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <h4 style="font-size:1rem;font-weight:800;color:#0f766e;margin-bottom:2px">
              🗓️ A. Vận Khí 12 Tháng Âm Lịch Nguyệt Hạn Theo 4 Trường Phái Tử Vi Năm ${targetYear}
            </h4>
            <div style="font-size:0.8rem;color:var(--text-muted)">
              👉 Nhấn vào từng Tháng Âm Lịch để đồng bộ cả Luận Giải Nguyệt Hạn và Danh Sách Ngày Tốt Tử Vi của đúng tháng đó
            </div>
          </div>
          <button type="button" class="school-tab-btn ${selTuViM === 'all' ? 'active' : ''}" id="btn-show-all-tuvi-months">
            📑 Xem Chi Tiết Cả 12 Tháng Âm Lịch
          </button>
        </div>

        <div class="daivan-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr));margin-bottom:18px">
          ${data.tuviMethod.months.map(m => `
            <div class="daivan-card ${selTuViM === m.monthOrder ? 'active' : ''}" data-tvmonth="${m.monthOrder}">
              <div style="font-size:0.8rem;font-weight:800;color:#0f766e">Tháng ${m.monthOrder} Âm Lịch</div>
              <div style="font-size:0.74rem;font-weight:700;color:var(--text-main);margin:4px 0">
                Cung ${m.tvPalaceName} (${m.tvPalaceChi})
              </div>
              <div style="font-size:0.71rem;color:var(--text-muted)">Nguyệt Lộc: ${m.lnLocInfo}</div>
              <div style="font-size:0.71rem;color:var(--text-muted)">Sao: ${m.vongThaiTue}</div>
              <div style="font-size:0.73rem;color:var(--brand-primary);font-weight:700;margin-top:3px">Điểm Tử Vi: ${m.score}đ</div>
            </div>
          `).join('')}
        </div>

        ${visibleTuViMonths.map(m => `
          <div class="deep-school-block" style="background:#ffffff;margin-bottom:16px">
            <div class="deep-school-header">
              <div>
                <h3 style="color:#0f766e">🌕 Luận Tử Vi Nguyệt Hạn: ${m.lunarMonthLabel} — Nhập Cung ${m.tvPalaceName} (${m.tvPalaceChi})</h3>
                <div class="school-classic">
                  Chính tinh tọa thủ: <strong>${m.tvMainStars}</strong> • Vòng Thái Tuế: <strong>${m.vongThaiTue}</strong> • Trường Sinh: <strong>${m.vongTruongSinh}</strong>
                </div>
              </div>
              <span class="chip" style="background:#0f766e;color:#ffffff;border-color:#0f766e">Điểm Tử Vi: ${m.score}/100 (${m.badge})</span>
            </div>

            <div class="deep-domains-grid">
              <div class="domain-box" style="border-left-color:#0f766e">
                <h4>🌌 1. Nam Phái Tam Hợp &amp; Đẩu Quân Nguyệt Hạn</h4>
                <p>${formatBold(m.namPhaiText)}</p>
              </div>
              <div class="domain-box" style="border-left-color:#0f766e">
                <h4>🏹 2. Bắc Phái Khâm Thiên Môn (Lưu Nguyệt Tứ Hóa Phi Tinh)</h4>
                <p>${formatBold(m.bacPhaiText)}</p>
              </div>
              <div class="domain-box" style="border-left-color:#0f766e">
                <h4>☯ 3. Trường Phái Cụ Thiên Lương (Vòng Thái Tuế • Bác Sĩ • Ngũ Hành)</h4>
                <p>${formatBold(m.thienLuongText)}</p>
              </div>
              <div class="domain-box" style="border-left-color:#0f766e">
                <h4>🏛️ 4. Trường Phái Trung Châu Phái (Trục Tinh Hệ Bản Cung ↔ Đối Cung)</h4>
                <p>${formatBold(m.trungChauText)}</p>
              </div>
              <div class="domain-box" style="grid-column: 1 / -1; border-left-color: var(--brand-primary);">
                <h4>🎯 5. Ứng Kỳ Thực Tiễn Trong Tháng Âm Lịch (Công Danh • Tài Lộc • Gia Đạo)</h4>
                <p>${formatBold(m.domainsText)}</p>
              </div>
            </div>
          </div>
        `).join('')}

        <!-- II. TRẠCH NHẬT COI NGÀY GIỜ TỐT THUẦN TỬ VI ĐẨU SỐ (4 TRƯỜNG PHÁI) -->
        <div style="margin-top:20px;padding-top:16px;border-top:2px dashed var(--border-light)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="font-size:1.02rem;font-weight:800;color:#0f766e">
                ✨ B. Coi Ngày Giờ Hoàng Đạo Theo Thuần Tử Vi Đẩu Số — ${activeTuViMonthObj.lunarMonthLabel} (${data.purposeLabel})
              </h4>
              <div style="font-size:0.8rem;color:var(--text-muted)">
                Chấm điểm thuần Tử Vi: <strong>Cung Lưu Nhật Nam Phái</strong> • <strong>Lưu Nhật Tứ Hóa Phi Tinh Bắc Phái</strong> • <strong>Vòng Thái Tuế Cụ Thiên Lương</strong> • <strong>Giờ Hoàng Đạo Lưu Thời Tử Vi</strong>
              </div>
            </div>
            <span class="chip" style="background:#ffffff;border-color:#0f766e;color:#0f766e">
              Mệnh Tử Vi: ${tuvi.palaces[tuvi.menhChiIdx].chi} • Cục: ${tuvi.cucInfo.cucName}
            </span>
          </div>

          <div class="deep-domains-grid">
            ${data.tuviMethod.auspiciousDays.map(d => `
              <div class="domain-box" style="background:#ffffff;border-left-color:#0f766e">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                  <h4 style="margin-bottom:0;color:#0f766e">🌟 Ngày ${d.solarDate} (${d.lunarDate}) — Lưu Nhật: Cung ${d.luuNhatPalace}</h4>
                  <span class="chip" style="background:#0f766e;color:#ffffff;border-color:#0f766e;font-size:0.75rem">${d.tuviScore}đ • Cát Nhật Tử Vi</span>
                </div>
                <p><strong>• 1. Nam Phái (Cung Lưu Nhật &amp; Tinh Đẩu):</strong> ${formatBold(d.namPhaiReason)}
<strong>• 2. Bắc Phái (Lưu Nhật Tứ Hóa Phi Tinh):</strong> ${formatBold(d.bacPhaiReason)}
<strong>• 3. Pháp Cụ Thiên Lương (Vòng Thái Tuế &amp; Trường Sinh):</strong> ${formatBold(d.thienLuongReason)}
<strong>• 4. Trung Châu Phái (Trục Tinh Hệ Lưu Nhật):</strong> ${formatBold(d.trungChauReason)}
<strong>• ⏰ Giờ Hoàng Đạo Lưu Thời Tử Vi:</strong> <span style="color:#0f766e;font-weight:700">${d.tuviGoodHours}</span></p>
                ${render12HoursDetailsHtml(d)}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.innerHTML = `
      <!-- Thanh Điều Hướng & Lọc Chuyên Đề Nhanh Giúp Dễ Nhìn, Dễ Đọc, Không Ngợp Chữ -->
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;padding:10px 12px;background:var(--bg-subtle);border-radius:12px;border:1px solid var(--border-light)">
        <span style="font-size:0.78rem;font-weight:800;color:var(--brand-primary);display:flex;align-items:center;margin-right:4px">🧭 Chế độ hiển thị nhanh:</span>
        <button type="button" class="chip ${calSecFilter === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('all')">🌟 Xem Trọn Bộ Tất Cả</button>
        <button type="button" class="chip ${calSecFilter === 'sec-overview-wave' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('sec-overview-wave')">📊 1. Sóng Đôi 12 Tháng &amp; Ngày Hoàng Kim Song Hợp</button>
        <button type="button" class="chip ${calSecFilter === 'sec-grid-inspector' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('sec-grid-inspector')">🗓️ 2. Tờ Lịch 30 Ngày &amp; Thẩm Định Ngày Giờ Cụ Thể</button>
        <button type="button" class="chip ${calSecFilter === 'sec-bazi-only' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('sec-bazi-only')">📜 3. Phương Pháp 1: Thuần Tứ Trụ Bát Tự</button>
        <button type="button" class="chip ${calSecFilter === 'sec-tuvi-only' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('sec-tuvi-only')">🌌 4. Phương Pháp 2: Thuần Tử Vi Đẩu Số</button>
        <button type="button" class="chip ${calSecFilter === 'sec-blackout' ? 'active' : ''}" style="cursor:pointer" onclick="App.setCalendarViewSection('sec-blackout')">⚠️ 5. Ngày Đại Kỵ Cá Nhân Cần Tránh</button>
      </div>

      ${overviewAndGoldenHtml}
      ${gridAndInspectorHtml}
      ${blackoutDaysHtml}

      <!-- Thanh Chọn Tách Biệt 2 Phương Pháp Xem Tháng & Coi Ngày Giờ -->
      ${(calSecFilter === 'all' || calSecFilter === 'sec-bazi-only' || calSecFilter === 'sec-tuvi-only') ? `
        <div class="school-selector-bar" style="margin-bottom:18px;background:var(--bg-subtle);padding:10px;border-radius:12px;border:1px solid var(--border-light)">
          <button type="button" class="school-tab-btn ${(method === 'bazi' && calSecFilter !== 'sec-tuvi-only') || calSecFilter === 'sec-bazi-only' ? 'active' : ''}" data-calmethod="bazi">
            📜 Phương Pháp 1: Xem Tháng &amp; Coi Ngày Theo TỨ TRỤ BÁT TỰ (24 Tiết Khí &amp; Dụng Thần)
          </button>
          <button type="button" class="school-tab-btn ${(method === 'tuvi' && calSecFilter !== 'sec-bazi-only') || calSecFilter === 'sec-tuvi-only' ? 'active' : ''}" data-calmethod="tuvi">
            🌌 Phương Pháp 2: Xem Tháng &amp; Coi Ngày Theo TỬ VI ĐẨU SỐ (Lịch Âm &amp; 4 Trường Phái)
          </button>
          <button type="button" class="school-tab-btn ${method === 'both' && calSecFilter === 'all' ? 'active' : ''}" data-calmethod="both">
            ⚖️ Hiển Thị Cả 2 Phương Pháp (Tách Biệt 2 Khối Độc Lập)
          </button>
        </div>
      ` : ''}

      ${(calSecFilter === 'sec-bazi-only' || (calSecFilter === 'all' && (method === 'bazi' || method === 'both'))) ? baziMethodHtml : ''}
      ${(calSecFilter === 'sec-tuvi-only' || (calSecFilter === 'all' && (method === 'tuvi' || method === 'both'))) ? tuviMethodHtml : ''}
    `;

    // Gắn sự kiện chuyển đổi giữa Phương Pháp 1 (Tứ Trụ Bát Tự) và Phương Pháp 2 (Tử Vi Đẩu Số)
    container.querySelectorAll('[data-calmethod]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.calendarSectionFilter = 'all';
        currentState.calendarMethod = btn.dataset.calmethod;
        renderCalendarTab();
      });
    });

    // Gắn sự kiện chọn Tháng Tiết Khí (Phương pháp 1: Bát Tự) -> Đồng bộ luôn Tờ Lịch & Trạch Nhật
    container.querySelectorAll('[data-bzmonth]').forEach(card => {
      card.addEventListener('click', () => {
        const mOrd = parseInt(card.dataset.bzmonth, 10);
        currentState.selectedBaziMonthOrder = mOrd;
        currentState.selectedTuViMonthOrder = mOrd;
        currentState.selectedCalendarSolarMonth = (mOrd % 12) + 1;
        renderCalendarTab();
      });
    });

    document.getElementById('btn-show-all-bazi-months')?.addEventListener('click', () => {
      currentState.selectedBaziMonthOrder = (currentState.selectedBaziMonthOrder === 'all') ? 9 : 'all';
      renderCalendarTab();
    });

    // Gắn sự kiện chọn Tháng Âm Lịch (Phương pháp 2: Tử Vi) -> Đồng bộ luôn Tờ Lịch & Trạch Nhật
    container.querySelectorAll('[data-tvmonth]').forEach(card => {
      card.addEventListener('click', () => {
        const mOrd = parseInt(card.dataset.tvmonth, 10);
        currentState.selectedTuViMonthOrder = mOrd;
        currentState.selectedBaziMonthOrder = mOrd;
        currentState.selectedCalendarSolarMonth = (mOrd % 12) + 1;
        renderCalendarTab();
      });
    });

    document.getElementById('btn-show-all-tuvi-months')?.addEventListener('click', () => {
      currentState.selectedTuViMonthOrder = (currentState.selectedTuViMonthOrder === 'all') ? 9 : 'all';
      renderCalendarTab();
    });
  }

  /**
   * 7. Render Mục 6: La Bàn Phong Thủy • Kinh Dịch • Thẻ Hộ Mệnh • Đặt Tên • Định Giờ Sinh
   */
  function renderAdvancedSubTools() {
    const { bazi, tuvi } = currentState;
    if (!bazi || !tuvi) return;

    try {
      renderFengShuiIChingOverview30s();
    } catch (err) {
      console.error('Lỗi render [FengShui Overview 30s]:', err);
    }

    const subtoolList = [
      ['Phong Thủy Bát Trạch', renderFengShuiSubTool],
      ['Kỳ Môn Độn Giáp', renderQiMenSubTool],
      ['Đồng Hồ Kinh Lạc', renderCircadianClockSubTool],
      ['Thần Số Học', renderNumerologySubTool],
      ['Sim & Biển Số', renderSimPlateSubTool],
      ['Kinh Dịch Hỏi Việc', renderIChingSubTool],
      ['Thẻ Hộ Mệnh', renderLuckyCardSubTool],
      ['Đặt Tên Dụng Thần', renderNamingSubTool],
      ['Định Giờ Sinh', renderRectifySubTool],
      ['Trạch Nhật Chọn Ngày', renderAuspiciousDateSubTool],
      ['Vùng Đất Vượng Mệnh', renderAstroGeoSubTool],
      ['Trợ Lý AI', renderAIChatAdvisorSubTool],
      ['Nhân Tướng Học', renderPhysiognomySubTool],
      ['Nhật Ký Nghiệm Lý', renderLuckJournalSubTool],
      ['Áp Mặt Bằng Phong Thủy', renderFloorplanSubTool],
      ['Bói Bài Tarot', renderTarotSubTool],
      ['Bộ 7 Môn Phong Thủy & Thuật Số Kinh Điển', renderEasternMasterSuite]
    ];

    subtoolList.forEach(([name, fn]) => {
      try {
        fn();
      } catch (err) {
        console.error(`Lỗi render subtool [${name}]:`, err);
      }
    });

    applySynthesisMasterView();
  }

  function applySynthesisMasterView() {
    const viewKey = currentState.synthesisMasterView || 'all';
    const synMap = {
      'fengshui-iching-overview-30s': ['all', 'overview30s'],
      'eastern-master-suite-card': ['all', 'suite7'],
      'ecosystem-17-tools-card': ['all', 'tools17']
    };
    Object.keys(synMap).forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        el.style.display = synMap[secId].includes(viewKey) ? '' : 'none';
      }
    });
    document.querySelectorAll('#synthesis-master-view-bar [data-synview]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-synview') === viewKey);
    });
  }

  /**
   * 6.9. Render Bảng Tóm Tắt Phong Thủy & Kinh Dịch 30 Giây (#fengshui-iching-overview-30s)
   */
  function renderFengShuiIChingOverview30s() {
    const { bazi, tuvi } = currentState;
    const box = document.getElementById('fengshui-iching-overview-30s');
    if (!box || !bazi || !tuvi) return;

    const fs = AdvancedToolsEngine.calculateFengShuiCompass(bazi, tuvi, currentState.fengShuiYear || 2026);
    const fp = AdvancedToolsEngine.calculateFloorplanFengShui(bazi, currentState.floorplanDir || 'Nam', tuvi);
    const spList = Array.isArray(fp.sacredPlacements) ? fp.sacredPlacements : [];

    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#fffbeb 0%,#ffffff 55%,#f0fdfa 100%);border:2px solid var(--border-gold);border-radius:14px;padding:16px 18px;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <div style="font-size:0.75rem;font-weight:800;color:var(--brand-primary);text-transform:uppercase;letter-spacing:0.6px">
              ⚡ TÓM TẮT PHONG THỦY &amp; KINH DỊCH 30 GIÂY CỦA RIÊNG BẠN
            </div>
            <h4 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
              Cung Mệnh: <span style="color:var(--brand-primary)">${fs.kuaName} (${fs.group})</span> &nbsp;•&nbsp; 1 Dụng Thần: <span style="color:#0f766e">${fs.dungThan} (${fs.baziDirection})</span> &nbsp;•&nbsp; 1 Hỷ Thần: <span style="color:#0284c7">${fs.hyThan}</span>
            </h4>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="chip active" style="font-size:0.76rem">🌟 Hướng Sinh Khí: ${fs.goodDirs[0]?.dir.split(' (')[0] || ''}</span>
            <span class="chip" style="font-size:0.76rem;background:#0f766e;color:#fff">🩺 Hướng Thiên Y: ${fs.goodDirs[1]?.dir.split(' (')[0] || ''}</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:12px">
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #86efac;border-left:4px solid #15803d">
            <div style="font-size:0.8rem;font-weight:800;color:#15803d;margin-bottom:4px">✅ 4 Hướng Đại Cát (Mở Cửa • Giường • Bàn Thờ • Bàn Làm Việc)</div>
            <div style="font-size:0.8rem;color:var(--text-body);line-height:1.5">
              ${fs.goodDirs.map(g => `<strong>${g.type}:</strong> ${g.dir.split(' (')[0]}`).join(' • ')}
            </div>
          </div>

          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #fca5a5;border-left:4px solid #dc2626">
            <div style="font-size:0.8rem;font-weight:800;color:#dc2626;margin-bottom:4px">🔥 4 Hướng Hung (Nên Đặt Bếp Nấu Hoặc Kho/WC Trấn Áp)</div>
            <div style="font-size:0.8rem;color:var(--text-body);line-height:1.5">
              ${fs.badDirs.join(' • ')}
            </div>
          </div>

          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #fde68a;border-left:4px solid #b45309">
            <div style="font-size:0.8rem;font-weight:800;color:#b45309;margin-bottom:4px">🙏 An Vị Tâm Linh &amp; Tài Lộc Theo Tuổi (${bazi.pillars.year.can})</div>
            <div style="font-size:0.8rem;color:var(--text-body);line-height:1.5">
              • <strong>Thần Tài:</strong> ${spList[1]?.badge || ''}<br>
              • <strong>Bếp nấu:</strong> ${spList[2]?.badge || ''}
            </div>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px dashed var(--border-gold);font-size:0.79rem;color:var(--text-muted)">
          <span>💡 <strong>Mẹo sử dụng dễ nhất:</strong> Bấm vào thanh <strong>"Lọc nhanh theo nhu cầu"</strong> ngay bên dưới để thu gọn 17 công cụ thành đúng nhóm bạn đang cần tra cứu!</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.74rem" onclick="App.quickJump('floorplan')">🏠 Áp Mặt Bằng &amp; Bàn Thờ</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.74rem" onclick="App.quickJump('luban')">📏 Thước Lỗ Ban 2.0</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.74rem" onclick="App.quickJump('iching')">🪙 Gieo Quẻ 64 Quẻ Dịch</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.74rem" onclick="App.quickJump('qimen')">⛩️ Kỳ Môn 12 Canh Giờ</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 7.0. Render Bộ 7 Môn Phong Thủy & Thuật Số Phương Đông Kinh Điển (#eastern-master-suite-container)
   * 1. Thước Lỗ Ban (52.2cm • 42.9cm • 38.8cm)
   * 2. Xem Tuổi Xây Nhà, Động Thổ (Tam Tai • Kim Lâu • Hoang Ốc • Thái Tuế) & Mượn Tuổi
   * 3. Huyền Không Phi Tinh Lập Cực Chuyên Sâu (24 Sơn Hướng & Đại Vận 9: 2024–2043)
   * 4. Phong Thủy Loan Đầu — Chẩn Đoán Ngoại Cảnh & Nội Thất Thực Tế
   * 5. Thủy Pháp Tam Hợp & Minh Đường Tụ Thủy (12 Trường Sinh Thủy Pháp)
   * 6. Lục Hào Quỷ Cốc — Bốc Dịch Văn Vương (Nạp Giáp Lục Thân • Lục Thú • Thế Ứng)
   * 7. Thủ Tướng Học Phương Đông (Bàn Tay Ngũ Hành & 4 Đường Chỉ Tay Chính)
   */
  function renderEasternMasterSuite() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('eastern-master-suite-container');
    if (!container || !bazi || !tuvi) return;

    const activeMode = currentState.easternMasterMode || 'luban';
    const lubanMm = currentState.lubanLengthMm || 810;
    const buildYr = currentState.buildHouseYear || 2026;
    const xkPeriod = currentState.xkPeriod || 9;
    const xkDir = currentState.xkDirKey || 'Nam';
    const loanDauIds = currentState.loanDauSelectedIds || ['no_hau', 'xuyen_tam', 'xa_ngang'];
    const loanDauCatFilter = currentState.loanDauCatFilter || 'all';
    const waterDir = currentState.waterHouseDir || 'Nam';
    const lucHaoTopic = currentState.lucHaoTopic || 'wealth';
    const lucHaoSeed = currentState.lucHaoSeed || 108;
    const palmHandEl = currentState.palmHandEl || null;
    const palmFeat = currentState.palmFeature || 'mas_m';

    const lubanData = AdvancedToolsEngine.calculateLuBanRuler(lubanMm);
    const buildData = AdvancedToolsEngine.calculateHouseBuildingAge(bazi, tuvi, buildYr);
    const xkExtraOpts = currentState.xkExtraOpts || {};
    const xkSubMode = currentState.xkSubMode || 'all';
    const xkData = AdvancedToolsEngine.calculateXuanKongFlyingStars(bazi, tuvi, xkPeriod, xkDir, xkExtraOpts);
    const loanDauData = AdvancedToolsEngine.calculateLoanDauDiagnostics(bazi, loanDauIds);
    const waterData = AdvancedToolsEngine.calculateTamHopWaterFormula(bazi, tuvi, waterDir);
    const lucHaoData = AdvancedToolsEngine.castLucHaoWenWang(bazi, lucHaoTopic, lucHaoSeed);
    const palmData = AdvancedToolsEngine.analyzePalmistryHand(bazi, tuvi, palmHandEl, palmFeat);
    const cuuDieuYr = currentState.cuuDieuYear || 2026;
    const cuuDieuData = AdvancedToolsEngine.calculateAnnualCuuDieuXongDatAndDesk(bazi, tuvi, cuuDieuYr);

    const modeTabs = [
      { id: 'all', label: '🌟 Xem Tất Cả 8 Môn' },
      { id: 'luban', label: '📏 1. Thước Lỗ Ban (3 Chuẩn)' },
      { id: 'buildage', label: '🏡 2. Tuổi Xây Nhà & Mượn Tuổi' },
      { id: 'xuankong', label: '🧭 3. Huyền Không Vận 9' },
      { id: 'loandau', label: '⛰️ 4. Phong Thủy Loan Đầu' },
      { id: 'water', label: '🐉 5. Thủy Pháp Tam Hợp' },
      { id: 'luchao', label: '🪙 6. Bốc Dịch Lục Hào' },
      { id: 'palmistry', label: '✋ 7. Chỉ Tay Thủ Tướng' },
      { id: 'cuudieu', label: '🕯️ 8. Sao Cửu Diệu • Xông Đất & Bàn Làm Việc' }
    ];

    container.innerHTML = `
      <!-- Thanh chọn nhanh 7 Môn Phong Thủy & Thuật Số Phương Đông -->
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
        ${modeTabs.map(t => `
          <button type="button" class="btn ${activeMode === t.id ? 'btn-primary' : 'btn-secondary'}" style="padding:7px 13px;font-size:0.8rem;font-weight:700" onclick="App.setEasternMasterToolMode('${t.id}')">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 1: THƯỚC LỖ BAN PHONG THỦY TƯƠNG TÁC (52.2CM • 42.9CM • 38.8CM) -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'luban' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid var(--border-gold);box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:var(--brand-primary)">📏 1. Thước Lỗ Ban Phong Thủy Tương Tác (Chuẩn 3 Thước: 52.2cm • 42.9cm • 38.8cm)</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> Tránh nhầm lẫn khi đo đạc xây nhà &amp; đóng nội thất: <strong>Thước 52.2cm</strong> dùng đo khoảng rỗng lọt gió (cửa đi, cửa sổ); <strong>Thước 42.9cm</strong> dùng đo khối đặc (bếp, giường, bàn làm việc, bậc tam cấp); <strong>Thước 38.8cm</strong> dùng đo đồ tâm linh (bàn thờ, tủ thờ, mộ phần).
            </div>
          </div>
          <span class="chip active" style="font-size:0.85rem;padding:6px 14px;background:${lubanData.goodCount === 3 ? '#15803d' : (lubanData.goodCount >= 1 ? '#b45309' : '#dc2626')};color:#fff">
            ${lubanData.overallBadge}
          </span>
        </div>

        <!-- Bộ nhập kích thước tương tác & Các mốc Vàng Đỏ Cả 3 Thước -->
        <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
            <label style="font-size:0.86rem;font-weight:800;color:var(--brand-primary)">Nhập kích thước cần tra (mm):</label>
            <input type="number" id="inp-luban-mm" class="form-control" value="${lubanData.mm}" min="10" max="10000" step="10" style="width:130px;font-weight:800;font-size:0.95rem;padding:6px 10px" onchange="App.setLuBanLength(this.value)">
            <button type="button" class="btn btn-primary" style="padding:6px 14px;font-size:0.82rem" onclick="App.setLuBanLength(document.getElementById('inp-luban-mm')?.value)">🔍 Tra Thước Lỗ Ban</button>
            <span style="font-size:0.9rem;font-weight:800;color:var(--text-main)">= ${lubanData.cm} cm (${(lubanData.mm / 1000).toFixed(2)} m)</span>
          </div>

          <div style="font-size:0.79rem;font-weight:700;color:var(--text-muted);margin-bottom:6px">
            ✨ Bấm chọn nhanh các <strong>"Kích Thước Hoàng Kim (Đỏ Cả 3 Thước)"</strong> hay dùng nhất trong thực tế:
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
            ${lubanData.goldenSizes.map(g => `
              <button type="button" class="btn ${lubanData.mm === g.mm ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem" onclick="App.setLuBanLength(${g.mm})" title="${g.use}">
                🔴 ${g.label}
              </button>
            `).join('')}
          </div>

          <!-- Máy Dò Khoảng Đỏ Cả 3 Thước Gần Nhất (Nearest Golden Ranges) -->
          ${lubanData.nearestGoldenRanges && lubanData.nearestGoldenRanges.length > 0 ? `
            <div style="padding:10px 12px;border-radius:10px;background:#fff1f2;border:1.5px solid #fda4af;margin-bottom:12px">
              <div style="font-size:0.8rem;font-weight:800;color:#be123c;margin-bottom:6px">
                🎯 Máy Dò Tự Động: Các "Khoảng Đỏ Cả 3 Thước" Gần Với ${lubanData.mm}mm Nhất (Bấm để áp dụng ngay):
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${lubanData.nearestGoldenRanges.map(rng => `
                  <button type="button" onclick="App.setLuBanLength(${rng.midMm})" style="cursor:pointer;padding:6px 12px;border-radius:8px;background:#ffffff;border:1.5px solid #e11d48;font-size:0.77rem;font-weight:800;color:#9f1239;display:inline-flex;align-items:center;gap:6px">
                    <span>🔴 ${rng.label}</span>
                    <span style="padding:1px 6px;border-radius:99px;background:#ffe4e6;font-size:0.7rem;color:#be123c">
                      ${rng.dist === 0 ? '★ Đang ở trong khoảng này!' : `Cách ${rng.dist}mm (Gợi ý: ${rng.midMm}mm)`}
                    </span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Băng Thước Cuộn Trực Quan ±40mm quanh kích thước đang chọn -->
          ${lubanData.visualTapeTicks && lubanData.visualTapeTicks.length > 0 ? `
            <div>
              <div style="font-size:0.76rem;font-weight:700;color:var(--text-muted);margin-bottom:5px">
                📐 Băng Thước Cuộn Trực Quan (±40mm quanh mốc ${lubanData.mm}mm — Bấm vào vạch bất kỳ để dịch chuyển từng cm):
              </div>
              <div style="display:grid;grid-template-columns:repeat(${lubanData.visualTapeTicks.length},1fr);gap:4px">
                ${lubanData.visualTapeTicks.map(t => `
                  <button type="button" onclick="App.setLuBanLength(${t.mm})" style="cursor:pointer;padding:6px 2px;border-radius:7px;text-align:center;border:${t.isCenter ? '2px solid #fbbf24' : '1px solid var(--border-light)'};background:${t.goodCount === 3 ? '#dc2626' : (t.goodCount === 2 ? '#ea580c' : (t.goodCount === 1 ? '#fef3c7' : '#334155'))};color:${t.goodCount === 1 ? '#92400e' : '#ffffff'}">
                    <div style="font-size:0.74rem;font-weight:900">${t.isCenter ? '▼ ' : ''}${t.cm}cm</div>
                    <div style="font-size:0.65rem;opacity:0.9">${t.mm}mm</div>
                    <div style="font-size:0.63rem;font-weight:800;margin-top:2px">${t.goodCount}/3 Đỏ</div>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- 3 Thanh Thước Lỗ Ban Trực Quan -->
        <div style="display:flex;flex-direction:column;gap:14px">
          ${lubanData.rulers.map(r => `
            <div style="padding:14px;border-radius:12px;background:${r.isGood ? 'rgba(220,38,38,0.04)' : 'var(--bg-subtle)'};border:1.5px solid ${r.isGood ? '#dc2626' : '#64748b'}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
                <strong style="font-size:0.92rem;color:var(--text-main)">${r.title}</strong>
                <span style="padding:4px 10px;border-radius:99px;font-size:0.78rem;font-weight:800;background:${r.isGood ? '#dc2626' : '#334155'};color:#fff">
                  ${r.badge}
                </span>
              </div>
              <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px">🎯 <strong>Ứng dụng:</strong> ${r.useFor}</div>

              <!-- Băng chia cung Đỏ / Đen trên thước -->
              <div style="display:grid;grid-template-columns:repeat(${r.allSegments.length},1fr);gap:3px;margin-bottom:8px">
                ${r.allSegments.map(seg => `
                  <div style="padding:6px 4px;text-align:center;border-radius:6px;font-size:0.73rem;font-weight:${seg.isCurrent ? '900' : '600'};background:${seg.isGood ? (seg.isCurrent ? '#dc2626' : '#fee2e2') : (seg.isCurrent ? '#1e293b' : '#e2e8f0')};color:${seg.isCurrent ? '#ffffff' : (seg.isGood ? '#991b1b' : '#475569')};border:${seg.isCurrent ? '2px solid #fbbf24' : '1px solid transparent'}">
                    ${seg.isCurrent ? '▼ ' : ''}${seg.name}
                  </div>
                `).join('')}
              </div>

              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.5">
                👉 <strong>Luận giải cung ${r.cungName} (Tiểu cung ${r.subCungName}):</strong> ${r.meaning}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 2: XEM TUỔI XÂY NHÀ, SỬA NHÀ, ĐỘNG THỔ & MƯỢN TUỔI ĐẸP         -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'buildage' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #0f766e;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:#0f766e">🏡 2. Xem Tuổi Xây Nhà, Sửa Nhà, Mua Đất (Tam Tai • Kim Lâu • Hoang Ốc • Thái Tuế) &amp; Mượn Tuổi</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              Gia chủ sinh năm <strong>${buildData.birthLunarYear} (${buildData.birthCanChi})</strong> • Đang kiểm tra năm khởi công: <strong>Năm ${buildData.buildYear} (${buildData.currentEval.targetCanChi} — ${buildData.currentEval.lunarAge} tuổi mụ)</strong>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <label style="font-size:0.8rem;font-weight:700;color:#0f766e">Chọn năm dự kiến làm nhà:</label>
            <select class="form-control" style="width:auto;padding:5px 10px;font-size:0.82rem;font-weight:700" onchange="App.setBuildHouseYear(this.value)">
              ${buildData.tenYearRoadmap.map(r => `
                <option value="${r.targetYr}" ${r.targetYr === buildData.buildYear ? 'selected' : ''}>Năm ${r.targetYr} (${r.targetCanChi} - ${r.lunarAge}t)</option>
              `).join('')}
            </select>
          </div>
        </div>

        <!-- Kết luận tổng quan năm đang chọn -->
        <div style="padding:12px 16px;border-radius:10px;background:${buildData.currentEval.isGoodToBuild ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.12)'};border-left:4px solid ${buildData.currentEval.isGoodToBuild ? '#15803d' : '#b45309'};margin-bottom:14px;font-size:0.9rem;font-weight:800;color:${buildData.currentEval.isGoodToBuild ? '#15803d' : '#b45309'}">
          ${buildData.currentEval.verdictBadge}
        </div>

        <!-- 4 Tiêu chí Kim Lâu - Hoang Ốc - Tam Tai - Thái Tuế -->
        <div class="deep-domains-grid" style="margin-bottom:16px">
          <div class="domain-box" style="border-left:4px solid ${buildData.currentEval.kimLau.isBad ? '#dc2626' : '#15803d'}">
            <h4 style="margin:0 0 4px;color:${buildData.currentEval.kimLau.isBad ? '#dc2626' : '#15803d'}">
              ${buildData.currentEval.kimLau.isBad ? '⚠️' : '✅'} 1. Hạn Kim Lâu: ${buildData.currentEval.kimLau.type}
            </h4>
            <p style="font-size:0.83rem;margin:0">${buildData.currentEval.kimLau.desc}</p>
          </div>
          <div class="domain-box" style="border-left:4px solid ${buildData.currentEval.hoangOc.isBad ? '#dc2626' : '#15803d'}">
            <h4 style="margin:0 0 4px;color:${buildData.currentEval.hoangOc.isBad ? '#dc2626' : '#15803d'}">
              ${buildData.currentEval.hoangOc.isBad ? '⚠️' : '✅'} 2. Hạn Hoang Ốc: ${buildData.currentEval.hoangOc.name}
            </h4>
            <p style="font-size:0.83rem;margin:0">${buildData.currentEval.hoangOc.desc}</p>
          </div>
          <div class="domain-box" style="border-left:4px solid ${buildData.currentEval.tamTai.isBad ? '#d97706' : '#15803d'}">
            <h4 style="margin:0 0 4px;color:${buildData.currentEval.tamTai.isBad ? '#d97706' : '#15803d'}">
              ${buildData.currentEval.tamTai.isBad ? '⚠️' : '✅'} 3. Hạn Tam Tai: ${buildData.currentEval.tamTai.type}
            </h4>
            <p style="font-size:0.83rem;margin:0">${buildData.currentEval.tamTai.desc}</p>
          </div>
          <div class="domain-box" style="border-left:4px solid ${buildData.currentEval.thaiTue.isBad ? '#dc2626' : '#15803d'}">
            <h4 style="margin:0 0 4px;color:${buildData.currentEval.thaiTue.isBad ? '#dc2626' : '#15803d'}">
              ${buildData.currentEval.thaiTue.isBad ? '⚠️' : '✅'} 4. Thái Tuế Lưu Niên: ${buildData.currentEval.thaiTue.type}
            </h4>
            <p style="font-size:0.83rem;margin:0">${buildData.currentEval.thaiTue.desc}</p>
          </div>
        </div>

        <!-- Bảng lộ trình 10 năm xây nhà đẹp nhất cho gia chủ -->
        <div style="margin-bottom:16px">
          <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            🗓️ Lộ Trình 10 Năm Xây Nhà / Cải Tạo Nhà Của Riêng Bạn (2025 – 2034) — Bấm vào năm bất kỳ để xem:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px">
            ${buildData.tenYearRoadmap.map(r => `
              <div onclick="App.setBuildHouseYear(${r.targetYr})" style="cursor:pointer;padding:8px 10px;border-radius:10px;background:${r.targetYr === buildData.buildYear ? '#fffbeb' : 'var(--bg-subtle)'};border:${r.targetYr === buildData.buildYear ? '2px solid var(--brand-primary)' : '1px solid var(--border-light)'};text-align:center">
                <div style="font-size:0.84rem;font-weight:800;color:var(--text-main)">Năm ${r.targetYr} (${r.targetCanChi})</div>
                <div style="font-size:0.75rem;color:var(--text-muted)">${r.lunarAge} tuổi mụ</div>
                <div style="margin-top:4px;font-size:0.74rem;font-weight:800;color:${r.isGoodToBuild ? '#15803d' : '#dc2626'}">
                  ${r.isGoodToBuild ? '✅ ĐƯỢC TUỔI' : '⚠️ Mượn Tuổi'}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Danh sách tuổi đẹp để Mượn Tuổi Động Thổ trong năm đang chọn -->
        <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-gold)">
          <div style="font-size:0.88rem;font-weight:800;color:#0f766e;margin-bottom:6px">
            🤝 Danh Sách 8 Tuổi Đại Cát Để "Mượn Tuổi Động Thổ" Trong Năm ${buildData.buildYear} (Không Phạm Kim Lâu • Hoang Ốc • Tam Tai • Thái Tuế):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-bottom:10px">
            ${buildData.borrowCandidates.map(c => `
              <div style="padding:8px 10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light);font-size:0.8rem">
                <strong style="color:var(--brand-primary)">Sinh năm ${c.birthYear} (${c.canChi})</strong> — ${c.lunarAge} tuổi mụ
                <div style="font-size:0.74rem;color:#15803d;margin-top:2px">✦ ${c.hoangOcName} • ${c.napAm}</div>
              </div>
            `).join('')}
          </div>
          <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
            ${formatBold(buildData.borrowGuide)}
          </div>
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 3: HUYỀN KHÔNG PHI TINH & VI TINH LẬP CỰC CHUYÊN SÂU (8 TÍNH NĂNG) -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'xuankong' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #7c3aed;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.12rem;color:#7c3aed">🧭 3. Huyền Không Phi Tinh &amp; Vi Tinh Chuyên Sâu (24 Sơn Hướng • 81 Song Tinh • 6 Cách Cục • Thành Môn Quyết • 4 Tầng Thời Gian)</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:4px;line-height:1.5">
              💡 <strong>Hiểu đơn giản:</strong> Khác với Bát Trạch tĩnh, <strong>Huyền Không Vi Tinh (Thẩm Thị Huyền Không)</strong> chia la bàn thành <strong>24 Sơn Hướng (mỗi sơn 15°)</strong> và tính sự dịch chuyển của 9 ngôi sao theo từng <strong>Đại Vận 20 năm</strong> (Từ 2024–2043 toàn cầu bước vào <strong>Đại Vận 9 — Sao Cửu Tử Hỏa</strong> làm chủ). Mỗi ô trong nhà có: <strong>Sơn Tinh</strong> (quản sức khỏe/con người), <strong>Hướng Tinh</strong> (quản tiền tài/cửa đón khí), <strong>Vận Tinh</strong> (nền tảng) cộng thêm <strong>Sao Lưu Niên (Năm) &amp; Lưu Nguyệt (Tháng)</strong>!
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <select class="form-control" style="width:auto;padding:6px 10px;font-size:0.8rem;font-weight:700" onchange="App.setXuanKongConfig(this.value, null)">
              <option value="9" ${xkData.period === 9 ? 'selected' : ''}>🔥 Đại Vận 9 (2024–2043)</option>
              <option value="8" ${xkData.period === 8 ? 'selected' : ''}>⛰️ Đại Vận 8 (2004–2023)</option>
              <option value="7" ${xkData.period === 7 ? 'selected' : ''}>🪙 Đại Vận 7 (1984–2003)</option>
              <option value="1" ${xkData.period === 1 ? 'selected' : ''}>💧 Đại Vận 1 (2044–2063)</option>
            </select>
            <select class="form-control" style="width:auto;padding:6px 10px;font-size:0.8rem;font-weight:700" onchange="App.setXuanKongConfig(null, this.value)">
              ${['Nam', 'Bắc', 'Đông', 'Tây', 'Đông Nam', 'Tây Bắc', 'Đông Bắc', 'Tây Nam'].map(d => `
                <option value="${d}" ${xkData.dirKey === d ? 'selected' : ''}>Nhóm Hướng: ${d}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <!-- THANH ĐIỀU HƯỚNG NHANH 8 CHUYÊN ĐỀ HUYỀN KHÔNG VI TINH -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:#faf5ff;border:1px solid #d8b4fe;margin-bottom:16px">
          ${[
            { id: 'all', label: '🌟 Xem Đủ 8 Phần Huyền Không Vi Tinh' },
            { id: 'mountain24', label: '🧭 1. La Bàn 24 Sơn & Độ Số' },
            { id: 'combos81', label: '🔥 2. Bàn 9 Ô & 81 Song Tinh' },
            { id: 'formations6', label: '👑 3. 6 Đại Cách Cục' },
            { id: 'castlegate', label: '🚪 4. Thành Môn Quyết' },
            { id: 'fourlayers', label: '🗓️ 5. Bàn 4 Tầng Năm/Tháng' },
            { id: 'sixrooms', label: '🛋️ 6. Chẩn Đoán 6 Phòng' },
            { id: 'afflictions', label: '⚡ 7. Tam Đại Sát Khí' },
            { id: 'personal', label: '👤 8. Mệnh Chủ Phối Tinh' }
          ].map(tab => `
            <button type="button" class="btn ${xkSubMode === tab.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;font-size:0.77rem;font-weight:700;${xkSubMode === tab.id ? 'background:#7c3aed;border-color:#7c3aed;color:#fff' : ''}" onclick="App.setXuanKongSubMode('${tab.id}')">
              ${tab.label}
            </button>
          `).join('')}
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 1: LA BÀN 24 SƠN HƯỚNG CHÍNH TINH & NHẬP ĐỘ SỐ (0° – 360°) -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'mountain24' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #c4b5fd">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <h5 style="margin:0;font-size:0.98rem;color:#6d28d9">🧭 Phần 1: La Bàn 24 Sơn Hướng Chính Tinh &amp; Kiểm Tra Tuyến Không Vong / Thế Quái</h5>
            <span class="chip" style="background:${xkData.mountain24AndCompass.compassStatus.color};color:#fff;font-weight:800;font-size:0.75rem">
              ${xkData.mountain24AndCompass.compassStatus.badge}
            </span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Trong Huyền Không Vi Tinh, mỗi hướng Đông – Tây – Nam – Bắc lại chia nhỏ thành <strong>3 Sơn (mỗi sơn rộng 15°, tổng cộng 24 Sơn)</strong>. Cùng là nhà hướng Nam nhưng cửa nằm ở sơn <strong>Bính (165°)</strong> sẽ có sao bay ngược chiều hoàn toàn với sơn <strong>Ngọ (180°)</strong>! Hãy bấm chọn <strong>1 trong 24 Sơn</strong> bên dưới hoặc nhập đúng <strong>số độ la bàn điện thoại (0°–360°)</strong> của cửa nhà bạn:
          </div>

          <!-- Ô nhập độ số trực tiếp & Thông tin Nguyên Long -->
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-light)">
            <label style="font-size:0.83rem;font-weight:800;color:#6d28d9">📐 Nhập độ số la bàn cửa chính (0° – 360°):</label>
            <input type="number" id="inp-xk-compass-deg" class="form-control" value="${xkData.mountain24AndCompass.activeCompassDeg}" min="0" max="360" step="0.5" style="width:110px;font-weight:800;font-size:0.9rem;padding:5px 8px" onchange="App.setXuanKongDegree(this.value)">
            <button type="button" class="btn btn-primary" style="padding:5px 12px;font-size:0.78rem;background:#7c3aed;border-color:#7c3aed" onclick="App.setXuanKongDegree(document.getElementById('inp-xk-compass-deg')?.value)">🔍 Tra Độ Số</button>
            <div style="font-size:0.82rem;color:var(--text-main);font-weight:700">
              ➔ <strong>${xkData.orientationLabel}</strong> • Sơn tinh bay: <span style="color:#15803d">${xkData.mountain24AndCompass.sitForward ? 'Dương Thuận (+)' : 'Âm Nghịch (-)'}</span> • Hướng tinh bay: <span style="color:#dc2626">${xkData.mountain24AndCompass.faceForward ? 'Dương Thuận (+)' : 'Âm Nghịch (-)'}</span>
            </div>
          </div>

          <!-- Lưới 24 nút Sơn Hướng chia theo 8 Quái -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:6px;margin-bottom:12px">
            ${xkData.mountain24AndCompass.all24Mountains.map(m => {
              const isSel = m.key === xkData.mountain24AndCompass.selectedMountain.key;
              return `
                <button type="button" onclick="App.setXuanKongMountain('${m.key}')" style="padding:6px 8px;border-radius:8px;cursor:pointer;text-align:center;border:${isSel ? '2px solid #7c3aed' : '1px solid var(--border-light)'};background:${isSel ? '#f3e8ff' : 'var(--bg-surface)'}">
                  <div style="font-size:0.82rem;font-weight:800;color:${isSel ? '#6d28d9' : 'var(--text-main)'}">${m.key} (${m.polarity})</div>
                  <div style="font-size:0.68rem;color:var(--text-muted)">${m.dirGroup} • ${m.midDeg}°</div>
                  <div style="font-size:0.65rem;color:#7c3aed;font-weight:700">${m.yuanLong.replace(' Nguyên Long', '')}</div>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Kết quả kiểm tra Chính Hướng / Kiêm Hướng / Không Vong -->
          <div style="padding:10px 14px;border-radius:8px;background:var(--bg-surface);border-left:4px solid ${xkData.mountain24AndCompass.compassStatus.color};font-size:0.83rem;line-height:1.55">
            ${formatBold(xkData.mountain24AndCompass.compassStatus.advice)}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 2: BÀN CỬU CUNG 3x3 & GIẢI MÃ 81 TỔ HỢP SONG TINH          -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'combos81' ? 'block' : 'none'};margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <h5 style="margin:0;font-size:0.98rem;color:#6d28d9">🔥 Phần 2: Bàn Cửu Cung Phi Tinh &amp; Giải Mã 81 Tổ Hợp Song Tinh (Sơn Tinh × Hướng Tinh Tại 9 Ô)</h5>
            <span class="chip active" style="font-size:0.75rem">Sơn Quản Nhân Đinh • Thủy Quản Tài Lộc</span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản cách đọc từng ô:</strong> Trong mỗi ô bên dưới có 3 con số chính: <strong>Số bên trái (Màu Xanh Lá - Sơn Tinh)</strong> cai quản sức khỏe, giấc ngủ và con người; <strong>Số ở giữa (Vận Tinh)</strong> là nền tảng của Đại Vận; <strong>Số bên phải (Màu Đỏ - Hướng Tinh)</strong> cai quản tiền mặt, cơ hội làm ăn. <strong>Sự va chạm giữa Sơn Tinh và Hướng Tinh (81 cặp Song Tinh)</strong> sẽ quyết định ô đó phát tài, phát văn chương hay cần hóa giải!
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px">
            ${xkData.cells.map(c => `
              <div style="padding:12px 14px;border-radius:12px;background:${c.isFacePalace ? '#fefce8' : (c.isSitPalace ? '#f0fdf4' : 'var(--bg-subtle)')};border:${c.isFacePalace ? '2px solid #b45309' : (c.isSitPalace ? '2px solid #15803d' : '1px solid var(--border-light)')}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap">
                  <strong style="font-size:0.9rem;color:var(--text-main)">${c.name}</strong>
                  ${c.isFacePalace ? '<span class="chip active" style="font-size:0.68rem;padding:2px 7px">🚪 CUNG HƯỚNG (Cửa)</span>' : (c.isSitPalace ? '<span class="chip" style="font-size:0.68rem;padding:2px 7px;background:#15803d;color:#fff">⛰️ CUNG TỌA (Lưng)</span>' : `<span style="font-size:0.7rem;color:var(--text-muted)">${c.familyRole}</span>`)}
                </div>

                <!-- 3 Sao Cố Định + 2 Sao Lưu Niên / Lưu Nguyệt -->
                <div style="display:flex;justify-content:space-around;align-items:center;padding:8px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light);margin-bottom:8px">
                  <div style="text-align:center">
                    <div style="font-size:0.67rem;color:var(--text-muted)">Sơn Tinh (Đinh)</div>
                    <div style="font-size:1.2rem;font-weight:900;color:#15803d">${c.mountainStar}</div>
                  </div>
                  <div style="text-align:center">
                    <div style="font-size:0.67rem;color:var(--text-muted)">Vận Tinh</div>
                    <div style="font-size:0.95rem;font-weight:800;color:#64748b">${c.baseStar}</div>
                  </div>
                  <div style="text-align:center">
                    <div style="font-size:0.67rem;color:var(--text-muted)">Hướng Tinh (Tài)</div>
                    <div style="font-size:1.2rem;font-weight:900;color:#dc2626">${c.facingStar}</div>
                  </div>
                  <div style="text-align:center;border-left:1px dashed var(--border-light);padding-left:8px">
                    <div style="font-size:0.65rem;color:#7c3aed">Năm/Tháng</div>
                    <div style="font-size:0.85rem;font-weight:800;color:#7c3aed">${c.annualStar} / ${c.monthlyStar}</div>
                  </div>
                </div>

                <!-- Luận giải cặp Song Tinh (81 Tổ hợp) -->
                <div style="padding:8px 10px;border-radius:8px;background:var(--bg-surface);border-left:3.5px solid ${c.pairAnalysis.color};margin-bottom:6px">
                  <div style="font-size:0.79rem;font-weight:800;color:${c.pairAnalysis.color};margin-bottom:3px">${c.pairAnalysis.title}</div>
                  <div style="font-size:0.77rem;color:var(--text-body);line-height:1.45;margin-bottom:4px">${c.pairAnalysis.meaning}</div>
                  <div style="font-size:0.75rem;color:#0f766e;font-weight:600">🛠️ <strong>Cách bố trí / Hóa giải:</strong> ${c.pairAnalysis.remedy}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 3: QUÉT 6 ĐẠI CÁCH CỤC ĐẶC BIỆT CỦA HUYỀN KHÔNG VI TINH     -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'formations6' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-gold)">
          <h5 style="margin:0 0 8px;font-size:0.98rem;color:var(--brand-primary)">👑 Phần 3: Quét 6 Đại Cách Cục Đặc Biệt Của Huyền Không (Bắt Mạch Toàn Căn Nhà)</h5>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Giống như con người có những "Cách cục" làm quan hoặc làm giàu lớn, một ngôi nhà trong Huyền Không nếu rơi vào <strong>Vượng Sơn Vượng Hướng, Thiên Tâm Hợp Thập, Tam Ban Quái</strong> hay <strong>Thất Tinh Đả Kiếp</strong> sẽ giúp gia chủ phất lên nhanh gấp nhiều lần bình thường!
          </div>
          <div class="deep-domains-grid">
            ${xkData.specialFormations.map(f => `
              <div class="domain-box" style="border-left:4px solid ${f.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
                  <h4 style="margin:0;color:${f.color};font-size:0.88rem">${f.name}</h4>
                  <span class="chip" style="background:${f.color};color:#fff;font-size:0.7rem;padding:2px 8px">${f.badge}</span>
                </div>
                <p style="font-size:0.82rem;margin:0;line-height:1.55">${formatBold(f.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 4: PHÁP "THÀNH MÔN QUYẾT" KÍCH TÀI LỘC CỰC NHANH            -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'castlegate' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:#f0fdf4;border:1.5px solid #86efac">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h5 style="margin:0;font-size:0.98rem;color:#15803d">🚪 Phần 4: Pháp "Thành Môn Quyết" — Bí Quyết Mở Cửa Phụ &amp; Đặt Bể Cá Thu Tài Lộc Cấp Tốc</h5>
            <span class="chip" style="background:#15803d;color:#fff;font-size:0.74rem">Cung Thủy Kích Tài Tốt Nhất: ${xkData.castleGateFormula.bestWaterPalace}</span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Trong Huyền Không Vi Tinh, 2 góc nằm kề hai bên <strong>Cung Hướng (${xkData.castleGateFormula.facePalaceName})</strong> được gọi là <strong>2 cổng Thành Môn</strong>. Nếu cửa chính nhà bạn chưa đón được sao Đại Vượng, chỉ cần mở thêm cửa sổ lớn, cửa ngách hoặc đặt <strong>Bể cá / Thác nước phong thủy</strong> tại đúng <strong>Chính Thành Môn</strong> là tiền bạc sẽ lưu thông mạnh mẽ ngay lập tức!
          </div>
          <div class="two-col-grid">
            ${xkData.castleGateFormula.gates.map(g => `
              <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border:1.5px solid ${g.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                  <strong style="font-size:0.88rem;color:var(--text-main)">${g.sideLabel}: ${g.palaceName}</strong>
                  <span class="chip" style="background:${g.color};color:#fff;font-size:0.7rem;padding:2px 8px">${g.badge}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px">
                  Sơn tinh: <strong>${g.mountainStar}</strong> • Vận tinh: <strong>${g.baseStar}</strong> • Hướng tinh: <strong style="color:#dc2626">${g.facingStar}</strong>
                </div>
                <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5">${formatBold(g.advice)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 5: BÀN CHỒNG LỚP 4 TẦNG THỜI GIAN (VẬN • NIÊN • NGUYỆT)     -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'fourlayers' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #38bdf8">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <h5 style="margin:0;font-size:0.98rem;color:#0284c7">🗓️ Phần 5: Bàn Chồng Lớp 4 Tầng Thời Gian (Đại Vận ${xkData.period} × Năm ${xkData.fourLayerTimeGrid.transitYear} × Tháng ${xkData.fourLayerTimeGrid.transitMonth} ÂL)</h5>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <select class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem;font-weight:700" onchange="App.setXuanKongTimeTransit(this.value, null)">
                ${[2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map(yr => `
                  <option value="${yr}" ${xkData.fourLayerTimeGrid.transitYear === yr ? 'selected' : ''}>Năm ${yr}</option>
                `).join('')}
              </select>
              <select class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem;font-weight:700" onchange="App.setXuanKongTimeTransit(null, this.value)">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `
                  <option value="${m}" ${xkData.fourLayerTimeGrid.transitMonth === m ? 'selected' : ''}>Tháng ${m} ÂL</option>
                `).join('')}
              </select>
            </div>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Tại sao cùng một ngôi nhà nhưng có tháng làm ăn cực kỳ may mắn, có tháng lại hay hỏng đồ đạc hoặc ốm vặt? Đó là vì mỗi năm và mỗi tháng, các ngôi sao Lưu Niên / Lưu Nguyệt lại bay sang ô mới, kích hoạt các góc khác nhau trong nhà bạn!
          </div>
          <div class="two-col-grid">
            <div style="padding:12px 14px;border-radius:10px;background:#f0fdf4;border-left:4px solid #15803d">
              <div style="font-size:0.86rem;font-weight:800;color:#15803d;margin-bottom:4px">💰 Góc Vượng Lộc Nhất Trong Tháng ${xkData.fourLayerTimeGrid.transitMonth} ÂL/${xkData.fourLayerTimeGrid.transitYear}: ${xkData.fourLayerTimeGrid.bestMonthPalace}</div>
              <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5">${formatBold(xkData.fourLayerTimeGrid.bestMonthReason)}</div>
            </div>
            <div style="padding:12px 14px;border-radius:10px;background:#fef2f2;border-left:4px solid #dc2626">
              <div style="font-size:0.86rem;font-weight:800;color:#dc2626;margin-bottom:4px">⛔ Góc Cấm Động Thổ &amp; Giữ Tĩnh Tháng Này: ${xkData.fourLayerTimeGrid.dangerMonthPalace}</div>
              <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5">${formatBold(xkData.fourLayerTimeGrid.dangerMonthReason)}</div>
            </div>
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 6: CHẨN ĐOÁN TƯƠNG TÁC "LỤC SỰ NỘI CỤC" (6 PHÒNG TRONG NHÀ) -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'sixrooms' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #f59e0b">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h5 style="margin:0;font-size:0.98rem;color:#b45309">🛋️ Phần 6: Chẩn Đoán Tương Tác "Lục Sự Nội Cục" (Cửa • Phòng Ngủ • Bếp • Bàn Làm Việc • Phòng Thờ • Toilet)</h5>
            <span class="chip active" style="background:#b45309;color:#fff;font-size:0.78rem">Điểm Bố Cục 6 Phòng: ${xkData.sixRoomsAuditor.sixRoomsAvgScore}/100đ</span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Bạn chỉ cần chọn xem hiện tại <strong>Cửa chính, Phòng ngủ, Bếp nấu, Bàn làm việc, Bàn thờ và Nhà vệ sinh</strong> của nhà mình đang nằm ở góc nào (Đông, Tây, Nam, Bắc...). Hệ thống sẽ tự động đối chiếu với cặp sao tại góc đó và chỉ cho bạn cách hóa giải êm đẹp không cần đập phá! (<em>Đặc biệt: Nhà vệ sinh nếu đặt đè lên sao xấu 2, 5, 3, 7 lại được cộng điểm Đại Cát vì giúp khóa chặt hung khí!</em>)
          </div>
          <div class="deep-domains-grid">
            ${xkData.sixRoomsAuditor.sixRoomsList.map(r => `
              <div class="domain-box" style="border-left:4px solid ${r.color};background:var(--bg-surface)">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
                  <strong style="font-size:0.88rem;color:var(--text-main)">${r.icon} ${r.roomTitle}</strong>
                  <select class="form-control" style="width:auto;padding:3px 8px;font-size:0.76rem;font-weight:700" onchange="App.setXuanKongRoomPlacement('${r.roomKey}', this.value)">
                    ${['Đông Nam', 'Nam', 'Tây Nam', 'Đông', 'Trung Cung', 'Tây', 'Đông Bắc', 'Bắc', 'Tây Bắc'].map(dirOpt => `
                      <option value="${dirOpt}" ${r.shortDir === dirOpt ? 'selected' : ''}>Đặt tại: ${dirOpt}</option>
                    `).join('')}
                  </select>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <span style="font-size:0.76rem;font-weight:800;color:${r.color}">${r.verdict} (Cặp sao ${r.mS}–${r.fS})</span>
                  <span class="chip" style="font-size:0.7rem;padding:1px 7px;background:${r.color};color:#fff">${r.score}/100đ</span>
                </div>
                <p style="font-size:0.8rem;margin:0 0 6px;line-height:1.5">${formatBold(r.detail)}</p>
                <div style="font-size:0.77rem;color:#0f766e;background:#f0fdfa;padding:6px 8px;border-radius:6px">
                  🛡️ <strong>Mẹo bố trí / Hóa giải:</strong> ${r.remedy}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 7: CẢNH BÁO "TAM ĐẠI SÁT KHÍ LƯU NIÊN" KHI SỬA NHÀ / KHOAN TƯỜNG -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'afflictions' ? 'block' : 'none'};margin-bottom:18px;padding:14px 16px;border-radius:12px;background:#fef2f2;border:1.5px solid #fca5a5">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h5 style="margin:0;font-size:0.98rem;color:#dc2626">⚡ Phần 7: Bản Đồ Cảnh Báo "Tam Đại Sát Khí" Năm ${xkData.annualAfflictionsMap.transitYear} (${xkData.annualAfflictionsMap.yrCanChiStr}) Khi Sửa Nhà / Khoan Tường</h5>
            <span class="chip" style="background:#dc2626;color:#fff;font-size:0.74rem">Ngũ Hoàng • Tam Sát • Thái Tuế</span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Trong Phong Thủy Huyền Không, điều tối kỵ nhất là <strong>đập tường, khoan bê tông hoặc đào đất</strong> ngay tại góc có <strong>Ngũ Hoàng Đại Sát, Tam Sát hoặc Thái Tuế</strong> của năm đó. Hãy kiểm tra 4 vị trí dưới đây trước khi gọi thợ sửa nhà:
          </div>
          <div class="deep-domains-grid">
            ${xkData.annualAfflictionsMap.afflictions.map(af => `
              <div class="domain-box" style="border-left:4px solid ${af.color};background:var(--bg-surface)">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
                  <strong style="font-size:0.86rem;color:${af.color}">${af.name}</strong>
                  <span class="chip" style="background:${af.color};color:#fff;font-size:0.68rem;padding:2px 7px">${af.severity}</span>
                </div>
                <div style="font-size:0.8rem;font-weight:800;color:var(--text-main);margin-bottom:4px">📍 Vị trí năm ${xkData.annualAfflictionsMap.transitYear}: ${af.sector}</div>
                <p style="font-size:0.8rem;margin:0 0 6px;line-height:1.5">${formatBold(af.rule)}</p>
                <div style="font-size:0.76rem;color:#0f766e;font-weight:600">🛡️ <strong>Cách hóa sát:</strong> ${af.remedy}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- PHẦN 8: CÁ NHÂN HÓA "MỆNH CHỦ PHỐI PHI TINH" (LONG MẠCH CÁ NHÂN) -->
        <!-- ================================================================ -->
        <div style="display:${xkSubMode === 'all' || xkSubMode === 'personal' ? 'block' : 'none'};padding:14px 16px;border-radius:12px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h5 style="margin:0;font-size:0.98rem;color:#92400e">👤 Phần 8: Cá Nhân Hóa "Mệnh Chủ Phối Phi Tinh" — Tìm Phòng Ngủ &amp; Góc Ngồi Hợp Riêng Với Bát Tự Của Bạn</h5>
            <span class="chip active" style="font-size:0.75rem">Nhật Chủ: ${xkData.personalStarMatching.dayMaster} • 1 Dụng Thần: ${xkData.personalStarMatching.dungThan}</span>
          </div>
          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản:</strong> Cùng sống trong một ngôi nhà, nhưng góc phòng có sao Hỏa vượng sẽ giúp người <strong>Dụng Thần Hỏa/Thổ</strong> phát tài rực rỡ, ngược lại người kỵ Hỏa nằm đó lại dễ mất ngủ! Bảng dưới đây kết hợp trực tiếp <strong>1 Dụng Thần (${xkData.personalStarMatching.dungThan}) &amp; 1 Hỷ Thần (${xkData.personalStarMatching.hyThan})</strong> của riêng bạn với 8 góc nhà để tìm ra <strong>"Long Mạch Cá Nhân"</strong> cho bạn:
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
            ${xkData.personalStarMatching.topPalaces.slice(0, 4).map((tp, idx) => `
              <div style="padding:12px;border-radius:10px;background:var(--bg-surface);border:${idx === 0 ? '2px solid #15803d' : '1px solid var(--border-light)'}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.88rem;color:var(--brand-primary)">#${idx + 1}. ${tp.name}</strong>
                  <span class="chip" style="background:${tp.pScore >= 85 ? '#15803d' : '#0284c7'};color:#fff;font-size:0.72rem;padding:2px 7px">${tp.pScore}/100đ</span>
                </div>
                <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:4px">
                  Sơn tinh: <strong>${tp.mountainStar} (${tp.mountEl})</strong> • Hướng tinh: <strong>${tp.facingStar} (${tp.faceEl})</strong> • Đại diện: ${tp.familyRole}
                </div>
                <div style="font-size:0.78rem;color:var(--text-body);line-height:1.45;margin-bottom:6px">${formatBold(tp.reasons)}</div>
                <div style="font-size:0.76rem;font-weight:700;color:#15803d">${tp.bestUse}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 4: PHONG THỦY LOAN ĐẦU — CHẨN ĐOÁN NGOẠI CẢNH & NỘI THẤT       -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'loandau' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #b45309;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:var(--brand-primary)">⛰️ 4. Phong Thủy Loan Đầu — Chẩn Đoán Ngoại Cảnh &amp; Nội Thất Thực Tế ("Nhất Hình Nhì Khí")</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> Các cụ dạy <em>"Nhất vị nhì hướng"</em> — hình thế thực tế nhìn thấy bằng mắt (đường đâm, xà ngang đè đầu, cửa thông cửa, gương chiếu giường...) tác động trực tiếp đến tâm sinh lý và dòng tiền nhanh hơn cả phương hướng. Hãy bấm chọn những đặc điểm ngôi nhà của bạn đang có bên dưới để nhận cách hóa giải êm đẹp không cần đập phá!
            </div>
          </div>
          <span class="chip active" style="font-size:0.84rem;padding:6px 14px">
            Điểm Loan Đầu: ${loanDauData.totalScore}/100 • ${loanDauData.badge}
          </span>
        </div>

        <!-- Bộ lọc 4 Nhóm Không Gian & Danh sách 20 thế Loan Đầu -->
        <div style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div style="font-size:0.82rem;font-weight:700;color:var(--text-muted)">
              👇 Lọc theo khu vực &amp; Tích chọn các đặc điểm thực tế tại ngôi nhà/căn hộ của bạn (Đủ 20 thế Loan Đầu):
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${(loanDauData.categories || []).map(cat => `
                <button type="button" class="btn ${loanDauCatFilter === cat.key ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px;font-size:0.75rem" onclick="App.setLoanDauCatFilter('${cat.key}')">
                  ${cat.label}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:8px">
            ${loanDauData.allItems
              .filter(item => loanDauCatFilter === 'all' || item.catKey === loanDauCatFilter)
              .map(item => `
              <button type="button" onclick="App.toggleLoanDauItem('${item.id}')" style="text-align:left;padding:10px 12px;border-radius:10px;cursor:pointer;border:1.5px solid ${item.isSelected ? (item.isGood ? '#15803d' : '#dc2626') : 'var(--border-light)'};background:${item.isSelected ? (item.isGood ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.08)') : 'var(--bg-subtle)'};font-size:0.8rem;font-weight:${item.isSelected ? '800' : '600'};color:var(--text-main);display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div>
                  <div>${item.title}</div>
                  <div style="font-size:0.69rem;color:var(--text-muted);font-weight:600;margin-top:2px">${item.category} • ${item.priority || ''}</div>
                </div>
                <span style="font-size:0.74rem;padding:2px 7px;border-radius:99px;white-space:nowrap;background:${item.isSelected ? (item.isGood ? '#15803d' : '#dc2626') : '#e2e8f0'};color:${item.isSelected ? '#fff' : '#475569'}">
                  ${item.isSelected ? '✓ Đang chọn' : '+ Chọn'}
                </span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Phác đồ hóa giải chi tiết cho các mục đã chọn (Đã sắp xếp theo Mức Độ Ưu Tiên Xử Lý) -->
        <div style="display:flex;flex-direction:column;gap:10px">
          ${loanDauData.selectedItems.map(item => `
            <div style="padding:12px 16px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid ${item.isGood ? '#15803d' : (item.priorityRank === 1 ? '#dc2626' : '#d97706')}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
                <div style="font-size:0.9rem;font-weight:800;color:${item.isGood ? '#15803d' : '#dc2626'}">
                  ${item.title} <span style="font-size:0.76rem;color:var(--text-muted)">(${item.category})</span>
                </div>
                ${item.priority ? `<span class="chip" style="font-size:0.7rem;padding:2px 8px;background:${item.isGood ? '#15803d' : (item.priorityRank === 1 ? '#dc2626' : '#b45309')};color:#fff">${item.priority}</span>` : ''}
              </div>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:4px">🔎 <strong>Dấu hiệu nhận biết:</strong> ${item.symptom}</div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">🛡️ ${formatBold(item.remedy)}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 5: THỦY PHÁP TAM HỢP & MINH ĐƯỜNG TỤ THỦY (ĐẶT BỂ CÁ / CỔNG)   -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'water' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #0284c7;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:#0284c7">🐉 5. Thủy Pháp Tam Hợp &amp; Minh Đường Tụ Thủy (Đặt Bể Cá • Hòn Non Bộ • Mở Cổng Đón Lộc)</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              ${formatBold(waterData.easySummary)}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <label style="font-size:0.8rem;font-weight:700;color:#0284c7">Chọn hướng nhà:</label>
            <select class="form-control" style="width:auto;padding:5px 10px;font-size:0.82rem;font-weight:700" onchange="App.setTamHopWaterDir(this.value)">
              ${['Nam', 'Bắc', 'Đông', 'Tây', 'Đông Nam', 'Tây Bắc', 'Đông Bắc', 'Tây Nam'].map(d => `
                <option value="${d}" ${waterData.houseDir === d ? 'selected' : ''}>Hướng ${d}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="deep-domains-grid" style="margin-bottom:14px">
          <div class="domain-box" style="border-left:4px solid #0284c7">
            <h4 style="color:#0284c7">🌊 1. Quy Luật Thủy Pháp Tam Hợp (${waterData.bureau.bureauName})</h4>
            <div style="font-size:0.84rem;line-height:1.6;color:var(--text-body)">
              <div>• <strong>Hướng Nước Đến / Mở Cổng Đón Khí (Thủy Lai Trường Sinh – Vượng):</strong> ${waterData.bureau.incomingWater}</div>
              <div>• <strong>Hướng Nước Thoát Đi (Thủy Khứ Mộ Khố — Giữ Tài Không Thất Thoát):</strong> ${waterData.bureau.outgoingWater}</div>
              <div>• <strong>Vị trí Vàng đặt Bể Cá / Bình Nước / Tiểu Cảnh:</strong> ${formatBold(waterData.bureau.aquariumBestPos)}</div>
              <div>• <strong>Lưu ý tránh:</strong> ${waterData.bureau.avoidWaterPos}</div>
            </div>
          </div>
          <div class="domain-box" style="border-left:4px solid #15803d">
            <h4 style="color:#15803d">🐠 2. Cẩm Nang Nuôi Cá Phong Thủy Hợp Dụng Thần (${waterData.dungThan})</h4>
            <div style="font-size:0.84rem;line-height:1.6;color:var(--text-body)">
              <div>• <strong>Mức độ hợp nuôi cá / đặt tiểu cảnh nước:</strong> <strong>${waterData.fishGuide.shouldKeep}</strong></div>
              <div>• <strong>Số lượng cá may mắn (Hà Đồ):</strong> <strong>${waterData.fishGuide.count}</strong></div>
              <div>• <strong>Màu sắc cá &amp; ánh sáng bể:</strong> ${waterData.fishGuide.color}</div>
              <div>• <strong>Lời khuyên chuyên sâu:</strong> ${waterData.fishGuide.note}</div>
            </div>
          </div>
        </div>

        <!-- Vòng La Bàn 12 Cung Trường Sinh Thủy Pháp -->
        ${waterData.twelveStageWaterRing && waterData.twelveStageWaterRing.length > 0 ? `
          <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid #7dd3fc">
            <div style="font-size:0.86rem;font-weight:800;color:#0369a1;margin-bottom:4px">
              🧭 3. Vòng La Bàn 12 Cung Trường Sinh Thủy Pháp (${waterData.bureau.bureauName}) — Tra Cứu Từng Phương Vị Đặt Nước / Thoát Nước:
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:10px">
              💡 <strong>Cách đọc nhanh:</strong> Ô viền <strong>Xanh lá (Trường Sinh, Quan Đới, Lâm Quan, Đế Vượng)</strong> là nơi nên mở cổng, đón đường cái hoặc đặt Bể cá/Thác nước. Ô <strong>Xanh dương (Mộ, Tuyệt, Thai)</strong> là nơi đặt cống thoát nước để tiền tài không trôi mất. Ô <strong>Đỏ (Mộc Dục, Bệnh, Tử)</strong> kỵ đặt nước lớn!
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px">
              ${waterData.twelveStageWaterRing.map(st => `
                <div style="padding:9px 11px;border-radius:9px;background:var(--bg-surface);border:1.5px solid ${st.color}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:3px">
                    <strong style="font-size:0.83rem;color:var(--text-main)">Cung ${st.stage}</strong>
                    <span style="font-size:0.68rem;font-weight:800;padding:1px 6px;border-radius:99px;background:${st.color};color:#fff">${st.badge}</span>
                  </div>
                  <div style="font-size:0.75rem;font-weight:700;color:#0369a1;margin-bottom:3px">📍 Phương ${st.branchDir}</div>
                  <div style="font-size:0.75rem;color:var(--text-body);line-height:1.4">${st.advice}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 6: LỤC HÀO QUỶ CỐC — BỐC DỊCH VĂN VƯƠNG                        -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'luchao' ? 'block' : 'none'};margin-bottom:22px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #b45309;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:var(--brand-primary)">🪙 6. Lục Hào Quỷ Cốc — Bốc Dịch Văn Vương (Hỗn Thiên Nạp Giáp • Lục Thân • Lục Thú • Thế Ứng • Tuần Không)</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> <strong>Bốc Dịch Lục Hào Văn Vương</strong> nạp Địa Chi chuẩn theo <strong>8 Quẻ (Càn, Đoài, Ly, Chấn, Tốn, Khảm, Cấn, Khôn)</strong> và an Lục Thân theo <strong>Ngũ Hành Bát Cung (${lucHaoData.palaceName || ''})</strong>, chỉ rõ <strong>Hào Thế (Bản thân)</strong>, <strong>Hào Ứng (Đối phương)</strong>, <strong>Tuần Không</strong> và <strong>Hào Biến (Hồi Đầu Sinh/Khắc)</strong>!
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <select class="form-control" style="width:auto;padding:5px 10px;font-size:0.8rem;font-weight:700" onchange="App.castNewLucHao(this.value)">
              <option value="wealth" ${lucHaoData.topicKey === 'wealth' ? 'selected' : ''}>💰 Cầu Tài Lộc • Kinh Doanh • Đầu Tư</option>
              <option value="career" ${lucHaoData.topicKey === 'career' ? 'selected' : ''}>🏛️ Cầu Quan Lộc • Thăng Chức • Thi Cử</option>
              <option value="property" ${lucHaoData.topicKey === 'property' ? 'selected' : ''}>🏠 Mua Bán Nhà Đất • Hợp Đồng</option>
              <option value="love" ${lucHaoData.topicKey === 'love' ? 'selected' : ''}>💞 Tình Duyên • Hôn Nhân • Hòa Giải</option>
              <option value="health" ${lucHaoData.topicKey === 'health' ? 'selected' : ''}>🧘 Sức Khỏe • Bình An • Xuất Hành</option>
            </select>
            <button type="button" class="btn btn-primary" style="padding:6px 14px;font-size:0.8rem;font-weight:700" onclick="App.castNewLucHao()">
              🪙 Gieo Quẻ Lục Hào Mới
            </button>
          </div>
        </div>

        <!-- Thông tin Quẻ Chủ -> Quẻ Biến, Bát Cung, Nguyệt Kiến, Nhật Thần, Tuần Không -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;border-radius:10px;background:#fffbeb;border:1px solid var(--border-gold);margin-bottom:12px;font-size:0.82rem">
          <div>
            🔮 <strong>Tượng Quẻ:</strong> <strong style="color:var(--brand-primary)">${lucHaoData.mainHexName || ''}</strong> ➔ Biến sang: <strong style="color:#0f766e">${lucHaoData.changedHexName || ''}</strong> &nbsp;•&nbsp; <span class="chip active" style="font-size:0.73rem">${lucHaoData.palaceName || ''}</span>
          </div>
          <div style="color:var(--text-body)">
            🗓️ <strong>Nguyệt Kiến:</strong> Tháng ${lucHaoData.monthBranchStr || ''} &nbsp;|&nbsp; <strong>Nhật Thần:</strong> Ngày ${lucHaoData.dayCanChiStr || ''} &nbsp;|&nbsp; <strong>Tuần Không (Không Vong):</strong> <strong style="color:#dc2626">${lucHaoData.voidBranchesStr || ''}</strong>
          </div>
        </div>

        <!-- Bảng 6 Hào Nạp Giáp Văn Vương -->
        <div style="overflow-x:auto;margin-bottom:14px">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Vị Trí Hào</th>
                <th>Tượng Hào (Chủ)</th>
                <th>Lục Thân (Bản Quẻ)</th>
                <th>Nạp Giáp Địa Chi</th>
                <th>Thế / Ứng</th>
                <th>Lục Thú Lâm Hào</th>
                <th>Trạng Thái &amp; Hào Biến (Hồi Đầu Sinh / Khắc)</th>
              </tr>
            </thead>
            <tbody>
              ${lucHaoData.lines.map(l => `
                <tr style="${l.theUng ? 'background:rgba(180,83,9,0.06);font-weight:700' : ''}">
                  <td><strong>${l.lineLabel}</strong></td>
                  <td style="font-family:monospace;font-weight:900;color:${l.isYang ? '#b45309' : '#0f766e'}">${l.symbol}</td>
                  <td><span class="chip ${lucHaoData.targetLucThan.includes(l.lucThan) ? 'active' : ''}" style="font-size:0.75rem">${l.lucThan}</span></td>
                  <td><strong>${l.napGiap}</strong></td>
                  <td style="color:#dc2626;font-weight:800">${l.theUng || '—'}</td>
                  <td><strong>${l.lucThu}</strong> <span style="font-size:0.74rem;color:var(--text-muted)">(${l.lucThuDesc})</span></td>
                  <td style="color:${l.isMoving ? '#dc2626' : 'var(--text-muted)'};font-weight:${l.isMoving ? '800' : '500'}">
                    <div>${l.movingLabel}</div>
                    ${l.isMoving ? `<div style="font-size:0.75rem;color:#0f766e;margin-top:2px">${l.changedText || ''} • <strong>${l.movingEffect || ''}</strong></div>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="padding:12px 16px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid var(--brand-primary);font-size:0.85rem;line-height:1.6">
          ${formatBold(lucHaoData.plainInterpretation)}
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 7: THỦ TƯỚNG HỌC PHƯƠNG ĐÔNG (BÀN TAY NGŨ HÀNH & 4 ĐƯỜNG CHỈ)  -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'palmistry' ? 'block' : 'none'};margin-bottom:10px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #be185d;box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:#be185d">✋ 7. Thủ Tướng Học Phương Đông (Xem Bàn Tay Ngũ Hành, 4 Đường Chỉ Tay Chính &amp; Quý Văn Phú Quý)</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> <em>"Tướng tùy tâm sinh, chỉ tay tùy vận chuyển"</em> — Hình dáng bàn tay Ngũ Hành cho biết cốt cách bẩm sinh, còn các đường chỉ tay và vân quý (Chữ M, Mắt Phượng, Thỏi Vàng) tiết lộ trực giác tài chính và phúc đức tích lũy của bạn!
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="btn btn-primary" style="padding:6px 12px;font-size:0.78rem;background:#be185d;border-color:#be185d" onclick="App.quickJump('palmistry')">
              ✋ Mở Mục 8 Riêng: Xem Chỉ Tay Chuyên Sâu (Đồ Hình SVG • Hoa Tay • Nốt Ruồi) ➔
            </button>
            <span class="chip active" style="background:#be185d;border-color:#be185d;color:#fff">
              Nhật Chủ: ${palmData.dmEl} • Dụng Thần: ${palmData.dungThan}
            </span>
          </div>
        </div>

        <!-- Chọn dáng bàn tay Ngũ Hành & Vân quý trên tay -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:16px">
          <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="font-size:0.82rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
              1️⃣ Chọn Dáng Bàn Tay Ngũ Hành Của Bạn:
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              ${palmData.allHandTypes.map(h => `
                <button type="button" class="btn ${palmData.handEl === h.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.78rem" onclick="App.setPalmistryConfig('${h.key}', null)">
                  ${h.icon} Tay Hành ${h.key}
                </button>
              `).join('')}
            </div>
            <div style="font-size:0.88rem;font-weight:800;color:var(--text-main);margin-bottom:4px">${palmData.curHand.icon} ${palmData.curHand.name}</div>
            <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
              <div>• <strong>Đặc điểm nhận diện:</strong> ${palmData.curHand.traits}</div>
              <div>• <strong>Thế mạnh thiên bẩm:</strong> ${palmData.curHand.strengths}</div>
              <div>• <strong>Phong cách làm giàu:</strong> ${palmData.curHand.wealthStyle}</div>
            </div>
          </div>

          <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="font-size:0.82rem;font-weight:800;color:#be185d;margin-bottom:8px">
              2️⃣ Khám Phá 5 Dấu Ấn Quý Tướng Trên Bàn Tay (Bấm để đối chiếu):
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              ${palmData.allFeatures.map(f => `
                <button type="button" class="btn ${palmData.selectedPalmFeature === f.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem" onclick="App.setPalmistryConfig(null, '${f.key}')">
                  ${f.name.split(' (')[0]}
                </button>
              `).join('')}
            </div>
            <div style="font-size:0.88rem;font-weight:800;color:#be185d;margin-bottom:4px">${palmData.curFeature.name}</div>
            <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">${palmData.curFeature.desc}</div>
          </div>
        </div>

        <!-- 4 Đường Chỉ Tay Chính -->
        <div class="deep-domains-grid">
          ${palmData.mainLines.map(line => `
            <div class="domain-box" style="border-left:4px solid #be185d">
              <h4 style="color:#be185d">${line.icon} ${line.title}</h4>
              <p style="font-size:0.83rem;line-height:1.58">${formatBold(line.content)}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- ================================================================== -->
      <!-- MÔN 8: SAO CHIẾU MỆNH CỬU DIỆU • HẠN NIÊN • THÁI TUẾ • XÔNG ĐẤT & BÀN LÀM VIỆC 9 Ô -->
      <!-- ================================================================== -->
      <div style="display:${activeMode === 'all' || activeMode === 'cuudieu' ? 'block' : 'none'};margin-top:18px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid var(--border-gold);box-shadow:var(--shadow-sm)">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <h4 style="margin:0;font-size:1.08rem;color:var(--brand-primary)">🕯️ 8. Sao Chiếu Mệnh Cửu Diệu • 8 Hạn Niên • Thái Tuế • Chọn Tuổi Xông Đất Mở Hàng &amp; Sơ Đồ 9 Ô Bàn Làm Việc</h4>
            <div style="font-size:0.83rem;color:var(--text-muted);margin-top:3px">
              💡 <strong>Hiểu đơn giản:</strong> Tự động tính Sao Cửu Diệu &amp; Hạn năm theo tuổi Âm lịch (${cuuDieuData.ageMu} tuổi mụ — ${cuuDieuData.genderLabel}), chọn Top 6 tuổi hợp nhất để mời <strong>Xông Đất / Mở Hàng Đầu Năm</strong> và hướng dẫn bài trí <strong>9 Ô Mặt Bàn Làm Việc</strong> theo đúng 1 Dụng Thần (${cuuDieuData.dung1}).
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <label style="font-size:0.8rem;font-weight:800;color:var(--brand-primary)">Chọn năm tra cứu:</label>
            <select class="form-control" style="width:auto;padding:4px 10px;font-size:0.83rem;font-weight:800" onchange="App.setCuuDieuYear(this.value)">
              ${[2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032].map(y => `
                <option value="${y}" ${y === cuuDieuData.targetYear ? 'selected' : ''}>Năm ${y}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <!-- Phần 1: Sao Chiếu Mệnh Cửu Diệu, 8 Hạn Niên & Thái Tuế -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:12px;margin-bottom:18px">
          <div style="padding:14px 16px;border-radius:12px;background:${cuuDieuData.starObj.bg};border:1.5px solid ${cuuDieuData.starObj.color}">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <strong style="font-size:0.95rem;color:${cuuDieuData.starObj.color}">🌟 Sao Chiếu Mệnh Năm ${cuuDieuData.targetYear}: SAO ${cuuDieuData.starName.toUpperCase()}</strong>
              <span class="chip" style="background:#ffffff;color:${cuuDieuData.starObj.color};border-color:${cuuDieuData.starObj.color};font-weight:800;font-size:0.73rem">${cuuDieuData.starObj.type} • Hành ${cuuDieuData.starObj.element}</span>
            </div>
            <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
              <div>• <strong>Tính chất sao:</strong> ${cuuDieuData.starObj.summary}</div>
              <div style="margin-top:4px">• <strong>Tháng cần lưu ý / đại lợi:</strong> <strong>${cuuDieuData.starObj.bestMonths}</strong></div>
              <div style="margin-top:4px">• <strong>Nghi thức nghênh sao / giải hạn:</strong> ${cuuDieuData.starObj.worshipDate}.</div>
              <div style="margin-top:6px;padding-top:6px;border-top:1px dashed ${cuuDieuData.starObj.color}60;color:#0f766e">${formatBold(cuuDieuData.baziStarNote)}</div>
            </div>
          </div>

          <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-light)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <strong style="font-size:0.93rem;color:var(--brand-primary)">🛡️ Hạn Niên (${cuuDieuData.ageMu} Tuổi Mụ): HẠN ${cuuDieuData.hanName.toUpperCase()}</strong>
              <span class="chip" style="font-size:0.73rem;font-weight:800;color:${cuuDieuData.thaiTueStatus.color}">${cuuDieuData.thaiTueStatus.badge}</span>
            </div>
            <div style="font-size:0.82rem;color:var(--text-body);line-height:1.55">
              <div>• <strong>Trọng tâm Hạn ${cuuDieuData.hanName}:</strong> <strong>${cuuDieuData.hanObj.focus}</strong></div>
              <div style="margin-top:4px">• <strong>Lời khuyên hóa giải thực tế:</strong> ${cuuDieuData.hanObj.tip}</div>
              <div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border-light)">• <strong>Tương tác Thái Tuế năm ${cuuDieuData.targetYear} (${cuuDieuData.yearCanChi}):</strong> ${formatBold(cuuDieuData.thaiTueStatus.desc)}</div>
              <div style="margin-top:4px;color:#15803d">👉 <strong>Hành động cải vận:</strong> ${cuuDieuData.starObj.practicalRemedy}</div>
            </div>
          </div>
        </div>

        <!-- Phần 2: Chọn Tuổi Xông Đất Đầu Năm & Mở Hàng Khai Trương -->
        <div style="margin-bottom:18px;padding:14px 16px;border-radius:12px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 100%);border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong style="font-size:0.92rem;color:var(--brand-primary)">
              🎊 Top 6 Tuổi Xông Đất Đầu Năm &amp; Mở Hàng Khai Trương Năm ${cuuDieuData.targetYear} (${cuuDieuData.yearCanChi}) Đại Cát Cho Riêng Bạn:
            </strong>
            <span style="font-size:0.75rem;color:var(--text-muted)">Đắc Tam Hợp/Lục Hợp với Gia Chủ &amp; Năm Mới + Mang Dụng/Hỷ Thần (${cuuDieuData.dung1}/${cuuDieuData.hy1})</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:10px">
            ${cuuDieuData.topXongDatList.map((xd, idx) => `
              <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid var(--border-gold);border-left:4px solid #15803d">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.88rem;color:#15803d">#${idx + 1}. Sinh Năm ${xd.birthYear} (${xd.canChi})</strong>
                  <span class="chip active" style="font-size:0.72rem;background:#15803d;color:#fff">${xd.score}đ</span>
                </div>
                <div style="font-size:0.75rem;font-weight:700;color:var(--brand-primary);margin-bottom:4px">${xd.ageInYear} tuổi • Ngũ hành Can/Chi: ${xd.elementBadge}</div>
                <div style="font-size:0.77rem;color:var(--text-body);line-height:1.45">
                  ${xd.reasons.map(r => `<div>• ${formatBold(r)}</div>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Phần 3: Sơ Đồ 9 Ô Bố Trí Bàn Làm Việc Phong Thủy ("Khai Vận Bàn Làm Việc") -->
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #0f766e">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <strong style="font-size:0.93rem;color:#0f766e">
                🛋️ Sơ Đồ 9 Ô Bài Trí Bàn Làm Việc Phong Thủy Kích Tài Lộc ("Tả Thanh Long • Hữu Bạch Hổ" Theo 1 Dụng Thần ${cuuDieuData.dung1}):
              </strong>
              <div style="font-size:0.77rem;color:var(--text-muted);margin-top:2px">
                Áp dụng ngay trong 5 phút tại văn phòng hoặc bàn làm việc tại nhà (Nhìn từ vị trí bạn ngồi hướng ra phía trước bàn)
              </div>
            </div>
            <span class="chip active" style="background:#0f766e;border-color:#0f766e;color:#fff">Tông màu bàn: ${cuuDieuData.deskSpec.colorTone}</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">
            ${cuuDieuData.deskGrid9.map(cell => `
              <div style="padding:10px 12px;border-radius:10px;background:${cell.bg};border:1px solid var(--border-light);border-top:3.5px solid ${cell.color}">
                <div style="font-size:0.74rem;font-weight:800;color:${cell.color};text-transform:uppercase">${cell.pos}</div>
                <div style="font-size:0.84rem;font-weight:800;color:var(--text-main);margin:3px 0">${cell.title}</div>
                <div style="font-size:0.79rem;color:var(--text-body);line-height:1.48">
                  <div>📌 <strong>Vật phẩm nên đặt:</strong> ${cell.item}</div>
                  <div style="margin-top:3px;color:var(--text-muted)">💡 ${formatBold(cell.rule)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderFengShuiSubTool() {
    const { bazi, tuvi } = currentState;
    const fsEl = document.getElementById('subtool-fengshui');
    if (!fsEl || !bazi || !tuvi) return;

    const fs = AdvancedToolsEngine.calculateFengShuiCompass(bazi, tuvi, currentState.fengShuiYear || 2026);

    // Dựng La Bàn Bát Trạch & Cửu Tinh SVG trực quan
    const dirs8 = [
      { label: 'Bắc (Khảm)', short: 'Chính Bắc', angle: -90 },
      { label: 'Đông Bắc (Cấn)', short: 'Đông Bắc', angle: -45 },
      { label: 'Đông (Chấn)', short: 'Chính Đông', angle: 0 },
      { label: 'Đông Nam (Tốn)', short: 'Đông Nam', angle: 45 },
      { label: 'Nam (Ly)', short: 'Chính Nam', angle: 90 },
      { label: 'Tây Nam (Khôn)', short: 'Tây Nam', angle: 135 },
      { label: 'Tây (Đoài)', short: 'Chính Tây', angle: 180 },
      { label: 'Tây Bắc (Càn)', short: 'Tây Bắc', angle: -135 }
    ];

    const cx = 170, cy = 170, rOuter = 135, rInner = 54;
    const svgSectors = dirs8.map(d => {
      const cell = fs.flyingStarsDynamic.find(c => c.shortDir === d.short) || fs.flyingStarsDynamic[0];
      const rad = (d.angle * Math.PI) / 180;
      const tx = cx + Math.cos(rad) * 98;
      const ty = cy + Math.sin(rad) * 98;
      const isGood = cell.isBatTrachGood;
      return `
        <line x1="${cx + Math.cos(rad - 0.392) * rInner}" y1="${cy + Math.sin(rad - 0.392) * rInner}" x2="${cx + Math.cos(rad - 0.392) * rOuter}" y2="${cy + Math.sin(rad - 0.392) * rOuter}" stroke="#d9b978" stroke-width="1"/>
        <circle cx="${tx}" cy="${ty}" r="29" fill="${isGood ? '#fef3c7' : '#f8fafc'}" stroke="${isGood ? '#b45309' : '#cbd5e1'}" stroke-width="${isGood ? '2' : '1'}"/>
        <text x="${tx}" y="${ty - 8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${isGood ? '#92400e' : '#475569'}">${d.short}</text>
        <text x="${tx}" y="${ty + 5}" text-anchor="middle" font-size="9" font-weight="700" fill="${cell.isGoodStar ? '#0f766e' : '#b91c1c'}">Sao số ${cell.starNum}</text>
        <text x="${tx}" y="${ty + 16}" text-anchor="middle" font-size="8" fill="#64748b">${isGood ? '★ Cát hướng' : 'Thứ hướng'}</text>
      `;
    }).join('');

    fsEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🏠 Quái Mệnh Bát Trạch: Cung ${fs.kuaName} (${fs.group}) &amp; La Bàn Cửu Tinh Năm ${fs.targetYear} (${fs.targetYearCanChi})</h3>
            <div class="school-classic">Kết hợp Quái Mệnh Bát Trạch + Phương hướng 1 Dụng Thần (${fs.dungThan}: ${fs.baziDirection}) &amp; 1 Hỷ Thần (${fs.hyThan})</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <label for="fs-year-select" style="font-size:0.8rem;font-weight:700;color:var(--brand-primary)">Chọn năm Phi Tinh:</label>
            <select id="fs-year-select" class="form-control" style="padding:4px 10px;font-size:0.82rem;width:auto">
              ${[2025, 2026, 2027, 2028, 2029, 2030].map(yr => `
                <option value="${yr}" ${yr === fs.targetYear ? 'selected' : ''}>Năm ${yr}</option>
              `).join('')}
            </select>
            <span class="chip active">1 Dụng Thần: ${fs.dungThan}</span>
          </div>
        </div>

        <p style="font-size:0.9rem;color:var(--text-body);margin-bottom:14px">${formatBold(fs.dienPalaceSummary)}</p>

        <div class="two-col-grid" style="margin-bottom:18px;align-items:center">
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--bg-subtle);border-radius:12px;padding:12px;border:1px solid var(--border-gold)">
            <svg viewBox="0 0 340 340" style="width:100%;max-width:320px;height:auto">
              <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="#fffdf9" stroke="#b45309" stroke-width="2"/>
              ${svgSectors}
              <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
              <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${fs.kuaName}</text>
              <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f766e">Dụng: ${fs.dungThan}</text>
              <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="8.5" fill="#475569">Trung cung: ${fs.centerStarName.split(' ')[0]}</text>
            </svg>
            <div style="font-size:0.76rem;color:var(--text-muted);text-align:center;margin-top:4px">
              🧭 La Bàn 8 Hướng Kết Hợp Bát Trạch (${fs.group}) &amp; Cửu Tinh Năm ${fs.targetYear}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            ${fs.goodDirs.map(g => `
              <div class="domain-box" style="padding:10px 14px">
                <h4 style="margin-bottom:4px">🧭 ${g.type}: <span style="color:var(--brand-primary)">${g.dir}</span></h4>
                <p style="font-size:0.84rem">${g.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="font-size:0.84rem;color:#991b1b;background:#fee2e2;padding:10px 14px;border-radius:8px;margin-bottom:18px">
          <strong>⚠️ 4 Hướng Bát Trạch Cần Tránh / Đặt Bếp Hoặc Kho Trấn Áp:</strong> ${fs.badDirs.join(' • ')}
        </div>

        <h4 style="font-size:1rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
          🌌 Sơ Đồ 9 Ô Cửu Cung Huyền Không Phi Tinh Năm ${fs.targetYear} (${fs.targetYearCanChi} — Sao ${fs.centerStarName} Nhập Trung Cung)
        </h4>
        <div class="cuu-cung-grid">
          ${fs.flyingStarsDynamic.map(cell => `
            <div class="cuu-cung-cell" style="border-color:${cell.isGoodStar ? '#86efac' : 'var(--border-light)'};background:${cell.isGoodStar ? '#f0fdf4' : '#ffffff'}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="color:var(--brand-primary)">${cell.pos}</strong>
                  <span class="chip ${cell.isGoodStar ? 'active' : ''}" style="font-size:0.73rem">${cell.star}</span>
                </div>
                <div style="font-size:0.75rem;color:#0f766e;font-weight:700;margin-bottom:3px">Bát trạch: ${cell.batTrachLabel}</div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--text-main);margin-bottom:6px">${cell.type}</div>
              </div>
              <p style="font-size:0.82rem;color:var(--text-body)">${cell.advice}</p>
            </div>
          `).join('')}
        </div>

        <div style="margin-top:16px;padding:12px 16px;border-radius:10px;background:#faf5ff;border:1.5px solid #c4b5fd;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div style="font-size:0.84rem;color:#6d28d9">
            🧭 <strong>Muốn xem Huyền Không Vi Tinh Chuyên Sâu (24 Sơn Hướng • 81 Cặp Song Tinh • Thành Môn Quyết • Chẩn Đoán 6 Phòng)?</strong>
          </div>
          <button type="button" class="btn btn-primary" style="padding:6px 14px;font-size:0.8rem;background:#7c3aed;border-color:#7c3aed" onclick="App.quickJump('xuankong')">
            🚀 Mở 8 Chuyên Đề Huyền Không Vi Tinh ➔
          </button>
        </div>
      </div>
    `;

    document.getElementById('fs-year-select')?.addEventListener('change', (e) => {
      currentState.fengShuiYear = parseInt(e.target.value, 10);
      renderFengShuiSubTool();
    });
  }

  // 7.1B. Kỳ Môn Độn Giáp Xuất Hành & Chọn Hướng Đại Cát Theo Bát Môn
  function renderQiMenSubTool() {
    const { bazi } = currentState;
    const qmEl = document.getElementById('subtool-qimen');
    if (!qmEl || !bazi) return;

    const qm = AdvancedToolsEngine.calculateQiMenDunJia(
      bazi,
      currentState.qimenTargetDate,
      currentState.qimenTargetHour,
      currentState.qimenPurpose || 'wealth'
    );

    const purposes = [
      { id: 'wealth', label: '💰 Cầu Tài Lộc / Đàm Phán' },
      { id: 'career', label: '📈 Thăng Tiến / Công Danh' },
      { id: 'negotiate', label: '🤝 Ký Kết Hợp Đồng' },
      { id: 'peace', label: '🕊️ Cầu Bình An / Xuất Hành' }
    ];

    const cx = 190, cy = 190, R = 125;
    const dirAngles = {
      'Bắc': -90, 'Đông Bắc': -45, 'Đông': 0, 'Đông Nam': 45,
      'Nam': 90, 'Tây Nam': 135, 'Tây': 180, 'Tây Bắc': -135
    };
    const topShort = (qm.topDirection.shortDir || qm.topDirection.dir || 'Bắc').replace('Chính ', '').split(' (')[0];
    const targetAngle = dirAngles[topShort] !== undefined ? dirAngles[topShort] : -90;

    const svgCompassNodes = qm.sectors.map(s => {
      const short = (s.shortDir || s.dir || '').replace('Chính ', '').split(' (')[0];
      const angDeg = dirAngles[short] !== undefined ? dirAngles[short] : 0;
      const rad = angDeg * (Math.PI / 180);
      const x = cx + R * Math.cos(rad);
      const y = cy + R * Math.sin(rad);
      const isTop = s.dir === qm.topDirection.dir;

      return `
        <g style="cursor:pointer" onclick="App.scrollToQiMenCard('${s.shortDir || s.dir || ''}')">
          <circle cx="${x}" cy="${y}" r="${isTop ? 22 : 19}" fill="${isTop ? '#fdfaf3' : (s.isAuspicious ? '#f0fdf4' : '#ffffff')}" stroke="${isTop ? '#b45309' : (s.isAuspicious ? '#15803d' : '#cbd5e1')}" stroke-width="${isTop ? 2.5 : 1.5}"/>
          <text x="${x}" y="${y - 2}" text-anchor="middle" font-size="${isTop ? 11 : 10}" font-weight="bold" fill="${isTop ? '#78350f' : '#1e293b'}">${short}</text>
          <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${s.doorMeta.isGood ? '#15803d' : '#dc2626'}">${s.door.replace(' Môn', '')}</text>
        </g>
      `;
    }).join('');

    const needleRad = targetAngle * (Math.PI / 180);
    const nx = cx + 80 * Math.cos(needleRad);
    const ny = cy + 80 * Math.sin(needleRad);
    const px1 = cx + 10 * Math.cos(needleRad + Math.PI / 2);
    const py1 = cy + 10 * Math.sin(needleRad + Math.PI / 2);
    const px2 = cx + 10 * Math.cos(needleRad - Math.PI / 2);
    const py2 = cy + 10 * Math.sin(needleRad - Math.PI / 2);

    const compassSvg = `
      <svg viewBox="0 0 380 380" style="width:100%;max-width:320px;height:auto;margin:0 auto;display:block">
        <circle cx="${cx}" cy="${cy}" r="175" fill="#fdfcf9" stroke="#ece8dd" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#e2e8f0" stroke-dasharray="3,3"/>
        <line x1="${cx - 165}" y1="${cy}" x2="${cx + 165}" y2="${cy}" stroke="#f1f5f9" stroke-width="1.5"/>
        <line x1="${cx}" y1="${cy - 165}" x2="${cx}" y2="${cy + 165}" stroke="#f1f5f9" stroke-width="1.5"/>
        <polygon points="${nx},${ny} ${px1},${py1} ${px2},${py2}" fill="#b45309" opacity="0.9"/>
        <circle cx="${cx}" cy="${cy}" r="44" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
        <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="9" font-weight="800" fill="#94a3b8" letter-spacing="0.5">BÁT HƯỚNG KỲ MÔN</text>
        <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="13" font-weight="900" fill="#0f766e">🏆 ${topShort}</text>
        <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#b45309">${qm.topDirection.score}đ • ${qm.topDirection.door}</text>
        ${svgCompassNodes}
      </svg>
    `;

    const curQmDateStr = currentState.qimenTargetDate || new Date().toISOString().slice(0, 10);
    const curQmHourVal = currentState.qimenTargetHour !== undefined && currentState.qimenTargetHour !== null
      ? Number(currentState.qimenTargetHour)
      : new Date().getHours();

    const hours12Options = [
      { h: 0, label: 'Giờ Tý (23h–01h)' },
      { h: 2, label: 'Giờ Sửu (01h–03h)' },
      { h: 4, label: 'Giờ Dần (03h–05h)' },
      { h: 6, label: 'Giờ Mão (05h–07h)' },
      { h: 8, label: 'Giờ Thìn (07h–09h)' },
      { h: 10, label: 'Giờ Tỵ (09h–11h)' },
      { h: 12, label: 'Giờ Ngọ (11h–13h)' },
      { h: 14, label: 'Giờ Mùi (13h–15h)' },
      { h: 16, label: 'Giờ Thân (15h–17h)' },
      { h: 18, label: 'Giờ Dậu (17h–19h)' },
      { h: 20, label: 'Giờ Tuất (19h–21h)' },
      { h: 22, label: 'Giờ Hợi (21h–23h)' }
    ];

    qmEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>⛩️ Kỳ Môn Độn Giáp Xuất Hành &amp; Chọn Hướng Đại Cát (Thời Gia Kỳ Môn • Tam Kỳ Lục Nghi)</h3>
            <div class="school-classic">
              Ứng dụng Bát Môn • Cửu Tinh • Bát Thần • Tam Kỳ (Ất, Bính, Đinh) xoay chuyển theo Can Chi Giờ để chọn hướng xuất hành hoặc ngồi đàm phán kích hoạt Dụng Thần (${qm.dungThan}) &amp; Hỷ Thần (${qm.hyThan})
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="chip" style="background:#7c3aed;color:#fff;font-size:0.74rem">${qm.dunLabel || 'Dương Độn'}</span>
            <span class="chip active">Ngày ${qm.dayCanChi} • Giờ ${qm.hourCanChi}</span>
          </div>
        </div>

        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:18px;margin-bottom:18px;box-shadow:var(--shadow-sm)">
          <!-- Bộ chọn Ngày, Canh Giờ & Mục đích Kỳ Môn -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border-light)">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <label style="font-size:0.82rem;font-weight:800;color:var(--brand-primary)">🗓️ Chọn Ngày &amp; Canh Giờ Xuất Hành:</label>
              <input type="date" id="qimen-date-inp" class="form-control" value="${curQmDateStr}" style="width:auto;padding:4px 8px;font-size:0.8rem;font-weight:700" onchange="App.setQiMenDateTime(this.value, null)">
              <select id="qimen-hour-sel" class="form-control" style="width:auto;padding:4px 8px;font-size:0.8rem;font-weight:700" onchange="App.setQiMenDateTime(null, this.value)">
                ${hours12Options.map(ho => {
                  const isSel = Math.floor(((curQmHourVal + 1) % 24) / 2) === Math.floor(((ho.h + 1) % 24) / 2);
                  return `<option value="${ho.h}" ${isSel ? 'selected' : ''}>${ho.label}</option>`;
                }).join('')}
              </select>
              <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.75rem" onclick="App.resetQiMenToNow()">⚡ Giờ Hiện Tại</button>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">🎯 Mục đích:</span>
              ${purposes.map(p => `
                <button type="button" class="btn ${currentState.qimenPurpose === p.id || (!currentState.qimenPurpose && p.id === 'wealth') ? 'btn-primary' : ''}" style="font-size:0.76rem;padding:4px 11px;border-radius:20px" onclick="App.changeQiMenPurpose('${p.id}')">
                  ${p.label}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:center">
            <div style="background:#fdfcf9;border-radius:12px;padding:16px 18px;border:1px solid var(--border-light);border-left:4px solid #0f766e;box-shadow:var(--shadow-sm)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
                <span style="font-size:0.96rem;font-weight:900;color:#0f766e">
                  🏆 HƯỚNG ĐẠI CÁT ĐẮC LỢI NHẤT: ${qm.topDirection.dir.toUpperCase()} (${qm.topDirection.shortDir})
                </span>
                <span class="chip active" style="background:#0f766e;color:#ffffff;border-color:#0f766e">${qm.topDirection.score} Điểm • ${qm.topDirection.rating}</span>
              </div>
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.65;display:flex;flex-direction:column;gap:6px">
                <div>• <strong>Bát Môn đắc vị:</strong> <strong style="color:#0f766e">${qm.topDirection.door}</strong> (${qm.topDirection.doorMeta.meaning}) — ${qm.topDirection.doorMeta.action}</div>
                <div>• <strong>Cửu Tinh trợ lực:</strong> <strong>${qm.topDirection.star}</strong> (${qm.topDirection.starMeta.desc}) &nbsp;|&nbsp; <strong>Bát Thần hộ mệnh:</strong> <strong>${qm.topDirection.deity}</strong> (${qm.topDirection.deityDesc})</div>
                <div>• <strong>Tam Kỳ Lục Nghi:</strong> Thiên bàn <strong style="color:#b45309">${qm.topDirection.heavenStemTitle || qm.topDirection.heavenStem || ''}</strong> lâm Địa bàn <strong>${qm.topDirection.earthStem || ''}</strong> ${qm.topDirection.specialStruct ? `— <span style="padding:1px 7px;border-radius:99px;background:#fef3c7;color:#92400e;font-weight:800;font-size:0.76rem">${qm.topDirection.specialStruct.name}</span> (${qm.topDirection.specialStruct.desc})` : ''}</div>
                <div>• <strong>Ngũ Hành tương ứng:</strong> Hành <strong>${qm.topDirection.el}</strong> (Tương sinh tương trợ với Dụng Thần <strong>${qm.dungThan}</strong>)</div>
              </div>
            </div>

            <div style="display:flex;justify-content:center;background:#ffffff;border-radius:12px;padding:10px;border:1px solid var(--border-light);box-shadow:var(--shadow-sm)">
              ${compassSvg}
            </div>
          </div>
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px">
          🧭 Bản Đồ 8 Hướng Kỳ Môn Độn Giáp Khung Giờ Đang Chọn (Giờ ${qm.hourCanChi}):
        </h4>
        <div class="qimen-grid" style="margin-bottom:18px">
          ${qm.sectors.map(s => {
            const isTop = s.dir === qm.topDirection.dir;
            return `
              <div class="qimen-card ${isTop ? 'qimen-best' : ''}" id="qimen-card-${s.shortDir.replace('Chính ', '')}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <span style="font-weight:800;font-size:0.88rem;color:${isTop ? '#15803d' : 'var(--text-main)'}">${s.dir}</span>
                  <span class="chip ${s.isAuspicious ? 'active' : ''}" style="font-size:0.72rem">${s.score}đ • ${s.rating}</span>
                </div>
                <div style="font-size:0.8rem;color:var(--text-body);display:flex;flex-direction:column;gap:3px">
                  <div>🚪 Môn: <strong style="color:${s.doorMeta.isGood ? '#15803d' : '#dc2626'}">${s.door}</strong></div>
                  <div>⭐ Tinh: <strong>${s.star}</strong> &nbsp;•&nbsp; 🛡️ Thần: <strong>${s.deity}</strong></div>
                  <div>☯️ Can: <strong style="color:#b45309">${s.heavenStemTitle || s.heavenStem || ''}</strong> / <strong>${s.earthStem || ''}</strong></div>
                  ${s.specialStruct ? `<div style="font-size:0.73rem;font-weight:800;color:${s.specialStruct.isGood ? '#15803d' : '#dc2626'};background:${s.specialStruct.isGood ? '#f0fdf4' : '#fef2f2'};padding:2px 6px;border-radius:6px;margin-top:2px">${s.specialStruct.name}</div>` : ''}
                  <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${s.doorMeta.meaning}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Bảng Tầm Long 12 Canh Giờ Kỳ Môn Trong Ngày -->
        ${qm.daily12HoursQiMen && qm.daily12HoursQiMen.length > 0 ? `
          <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <h4 style="margin:0;font-size:0.94rem;color:var(--brand-primary)">
                ⏱️ Bảng Quét Nhanh 12 Canh Giờ Kỳ Môn Trong Ngày ${qm.dayCanChi} — Bấm Vào Giờ Bất Kỳ Để Lập Bàn:
              </h4>
              <span style="font-size:0.75rem;color:var(--text-muted)">Gợi ý: Ưu tiên chọn khung giờ có Sinh Môn / Khai Môn / Hưu Môn đạt ≥ 80 điểm</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px">
              ${qm.daily12HoursQiMen.map(hItem => {
                const isCurH = hItem.hourCanChi === qm.hourCanChi;
                return `
                  <div onclick="App.setQiMenDateTime(null, ${hItem.repHour})" style="cursor:pointer;padding:9px 11px;border-radius:10px;background:${isCurH ? '#fffbeb' : 'var(--bg-surface)'};border:${isCurH ? '2px solid var(--brand-primary)' : (hItem.bestScore >= 82 ? '1.5px solid #86efac' : '1px solid var(--border-light)')}">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
                      <strong style="font-size:0.81rem;color:var(--text-main)">Giờ ${hItem.hourCanChi} (${hItem.timeRange})</strong>
                      <span class="chip" style="font-size:0.68rem;padding:1px 6px;background:${hItem.bestScore >= 82 ? '#15803d' : '#64748b'};color:#fff">${hItem.bestScore}đ</span>
                    </div>
                    <div style="font-size:0.76rem;color:#0f766e;font-weight:800">🧭 Tốt nhất: ${hItem.bestDir} (${hItem.bestDoor})</div>
                    <div style="font-size:0.71rem;color:var(--text-muted);margin-top:2px">⭐ ${hItem.bestStar} • 🛡️ ${hItem.bestDeity}${hItem.specialBadge ? ` • <strong style="color:#b45309">${hItem.specialBadge}</strong>` : ''}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // 7.1C. Đồng Hồ Kinh Lạc Đông Y 24h & Khung Giờ Dưỡng Mệnh Cá Nhân
  function renderCircadianClockSubTool() {
    const { bazi } = currentState;
    const clkEl = document.getElementById('subtool-clock');
    if (!clkEl || !bazi) return;

    const clock = AdvancedToolsEngine.calculateCircadianBodyClock(bazi);
    const cx = 190, cy = 190, R = 126;
    const [curH, curM] = clock.currentHour.split(':').map(Number);
    const curTimeFloat = curH + curM / 60;
    const handAngle = ((curTimeFloat % 24) / 24) * 360 - 90;
    const hRad = handAngle * (Math.PI / 180);
    const hx = cx + 75 * Math.cos(hRad);
    const hy = cy + 75 * Math.sin(hRad);

    const clockDialNodes = clock.channels.map((ch, idx) => {
      const angDeg = idx * 30 - 90;
      const rad = angDeg * (Math.PI / 180);
      const x = cx + R * Math.cos(rad);
      const y = cy + R * Math.sin(rad);

      const isCur = ch.isCurrent;
      const isDung = ch.isDungThanHour;
      const isHy = ch.isHyThanHour;

      let fill = '#ffffff', stroke = '#cbd5e1', strokeW = 1.5;
      if (isCur) { fill = '#fdfaf3'; stroke = '#b45309'; strokeW = 2.5; }
      else if (isDung) { fill = '#f0fdf4'; stroke = '#15803d'; strokeW = 2; }
      else if (isHy) { fill = '#f0fdfa'; stroke = '#0f766e'; strokeW = 1.8; }

      return `
        <g>
          <circle cx="${x}" cy="${y}" r="${isCur ? 21 : 17}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
          <text x="${x}" y="${y - 2}" text-anchor="middle" font-size="${isCur ? 10.5 : 9}" font-weight="bold" fill="${isCur ? '#78350f' : '#1e293b'}">${ch.chi}</text>
          <text x="${x}" y="${y + 9}" text-anchor="middle" font-size="8" font-weight="600" fill="${isCur ? '#b45309' : '#64748b'}">${ch.organ.split(' / ')[0]}</text>
        </g>
      `;
    }).join('');

    const clockSvg = `
      <svg viewBox="0 0 380 380" style="width:100%;max-width:320px;height:auto;margin:0 auto;display:block">
        <circle cx="${cx}" cy="${cy}" r="175" fill="#fdfcf9" stroke="#ece8dd" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#e2e8f0" stroke-dasharray="3,3"/>
        <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#b45309" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy}" r="44" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
        <text x="${cx}" y="${cy - 9}" text-anchor="middle" font-size="9" font-weight="800" fill="#94a3b8" letter-spacing="0.5">ĐÔNG Y 24H</text>
        <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">${clock.currentHour}</text>
        <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#15803d">Giờ ${clock.currentChannel.chi} • ${clock.currentChannel.organ.split(' / ')[0]}</text>
        ${clockDialNodes}
      </svg>
    `;

    clkEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>⏰ Đồng Hồ Kinh Lạc Đông Y 24h &amp; Khung Giờ Dưỡng Mệnh Cá Nhân</h3>
            <div class="school-classic">
              Phép Tý Ngọ Lưu Chú 12 canh giờ luân chuyển qua 12 đường kinh mạch &amp; tạng phủ, kết hợp dưỡng sinh theo Ngũ Hành Dụng Thần Bát Tự
            </div>
          </div>
          <span class="chip active">Thời gian thực: ${clock.currentHour}</span>
        </div>

        <div style="background:#ffffff;border:1px solid var(--border-light);border-left:4px solid var(--brand-primary);border-radius:14px;padding:18px;margin-bottom:18px;box-shadow:var(--shadow-sm)">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:center">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
                <span style="font-size:0.96rem;font-weight:900;color:var(--brand-primary)">
                  ⏰ CANH GIỜ HIỆN TẠI: GIỜ ${(clock.currentChannel.chi || clock.currentChannel.hourChi || '').toUpperCase()} (${clock.currentChannel.hours || clock.currentChannel.timeRange || ''}) — ${(clock.currentChannel.organ || '').toUpperCase()}
                </span>
                <span class="chip active" style="font-size:0.75rem">Đang trong giờ này</span>
              </div>
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.65;display:flex;flex-direction:column;gap:6px">
                <div>• <strong>Kinh mạch vận hành:</strong> <strong>${clock.currentChannel.meridian || clock.currentChannel.channel || ''}</strong> (Ngũ Hành: <strong>${clock.currentChannel.element}</strong>)</div>
                <div>• <strong>Lời khuyên dưỡng sinh tức thời:</strong> ${clock.currentChannel.advice || clock.currentChannel.action || ''}</div>
              </div>
            </div>

            <div style="display:flex;justify-content:center;background:#ffffff;border-radius:12px;padding:10px;border:1px solid var(--border-light);box-shadow:var(--shadow-sm)">
              ${clockSvg}
            </div>
          </div>
        </div>

        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px">
          🕰️ Chu Trình 12 Canh Giờ Tý Ngọ Lưu Chú Đông Y:
        </h4>
        <div class="bodyclock-grid">
          ${clock.channels.map(ch => `
            <div class="bodyclock-card ${ch.isCurrent ? 'bodyclock-now' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <span style="font-weight:800;font-size:0.86rem;color:${ch.isCurrent ? 'var(--brand-primary)' : 'var(--text-main)'}">
                  Giờ ${ch.chi || ch.hourChi} (${ch.hours || ch.timeRange})
                </span>
                <span class="chip" style="font-size:0.7rem;background:${ch.isCurrent ? 'var(--brand-primary)' : '#ffffff'};color:${ch.isCurrent ? '#ffffff' : 'var(--text-muted)'}">
                  ${ch.isCurrent ? 'Hiện tại' : ch.element}
                </span>
              </div>
              <div style="font-size:0.8rem;color:var(--brand-primary);font-weight:700;margin-bottom:4px">
                ${ch.organ} (${ch.meridian || ch.channel})
              </div>
              <div style="font-size:0.78rem;color:var(--text-body);line-height:1.4">
                ${ch.advice || ch.action}
              </div>
            </div>
          `).join('')}
        </div>

        ${clock.vulnerableElements.length > 0 ? `
          <div class="domain-box" style="background:#fefce8;border:1.5px solid #d97706;margin-top:16px">
            <h4 style="margin:0 0 8px;font-size:0.92rem;color:#b45309">
              🩺 Chẩn Đoán Tạng Phủ Dễ Mỏi Mệt Theo Tứ Trụ Bát Tự Của Bạn:
            </h4>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${clock.vulnerableElements.map(v => `
                <div style="font-size:0.84rem;color:var(--text-body)">
                  • <strong>Hành ${v.el} (${v.type}):</strong> ${v.note}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // 7.1D. Thần Số Học Pythagoras & Chaldean Toàn Diện (Bộ Số Cốt Lõi + 8 Chuyên Đề Thực Chiến)
  function renderNumerologySubTool() {
    const { bazi, tuvi } = currentState;
    const numEl = document.getElementById('subtool-numerology');
    if (!numEl || !bazi || !tuvi) return;

    currentState.numerologyCustom = currentState.numerologyCustom || {
      name: bazi.input.name || 'Nguyen Minh Quan',
      day: bazi.input.day,
      month: bazi.input.month,
      year: bazi.input.year
    };

    const cState = currentState.numerologyCustom;
    const extraOpts = currentState.numerologyExtraOpts || {
      targetYear: 2026,
      customDateStr: new Date().toISOString().slice(0, 10),
      partnerName: 'Nguyễn Bảo Ngọc',
      partnerDateStr: '1993-08-16',
      houseNumber: '1208',
      bankNumber: '6886'
    };

    const secMode = currentState.numerologySectionMode || 'all';
    const num = AdvancedToolsEngine.calculateNumerologySynergy(
      bazi,
      tuvi,
      cState.name,
      cState.day,
      cState.month,
      cState.year,
      extraOpts
    );

    const kl = num.karmicAndLessons;
    const ng = num.nameGridAndBalancer;
    const br = num.bridgeAndDeepIndices;
    const nw = num.nineYearWaveAndDaily;
    const pc = num.partnerCompatibility;
    const ch = num.chaldeanSystem;
    const hb = num.houseAndBankVibration;
    const cw = num.careerAndWealthBlueprint;

    // Vẽ biểu đồ Sóng 9 Năm (SVG 9-Year Epicycle Wave)
    const waveW = 780, waveH = 210, padL = 45, padR = 30, padT = 30, padB = 38;
    const plotW = waveW - padL - padR;
    const plotH = waveH - padT - padB;
    const wavePts = nw.nineYearWave.map((item, idx) => {
      const x = padL + (idx / (nw.nineYearWave.length - 1)) * plotW;
      const y = padT + plotH - ((item.height - 30) / 70) * plotH;
      return { x, y, ...item };
    });
    const wavePoly = wavePts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const waveArea = `${wavePts[0].x.toFixed(1)},${padT + plotH} ${wavePoly} ${wavePts[wavePts.length - 1].x.toFixed(1)},${padT + plotH}`;

    const modeTabs = [
      { id: 'all', label: '🌟 Xem Tất Cả (Trọn Bộ)' },
      { id: 'core', label: '🔢 Cốt Lõi & 4 Đỉnh Cao' },
      { id: 'karmic', label: '🧬 1. Nợ Nghiệp & Bài Học' },
      { id: 'namegrid', label: '🔤 2. Biểu Đồ Tên & Biệt Danh' },
      { id: 'bridges', label: '🌉 3. Cầu Nối & Tiềm Thức' },
      { id: 'wave9y', label: '📈 4. Sóng 9 Năm & Ngày Cá Nhân' },
      { id: 'synastry', label: '💞 5. Đọ Hợp Đôi Lứa & Đối Tác' },
      { id: 'chaldean', label: '🏛️ 6. Hệ Chaldean & Số Kép' },
      { id: 'housebank', label: '🏠 7. Số Nhà • Căn Hộ • STK' },
      { id: 'wealth', label: '💼 8. Hướng Nghiệp & Giữ Tiền' }
    ];

    numEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🔢 Thần Số Học Pythagoras &amp; Chaldean Toàn Diện (Bộ Số Cốt Lõi + 8 Chuyên Đề Thực Chiến)</h3>
            <div class="school-classic">
              Giải mã sâu Con Số Chủ Đạo, 4 Đỉnh Cao, Nợ Nghiệp, Biểu Đồ Họ Tên, Cầu Nối Nội Tâm, Sóng 9 Năm, Tương Hợp Đôi Lứa, Hệ Chaldean, Số Nhà/STK và Bản Đồ Làm Giàu
            </div>
          </div>
          <span class="chip active">Life Path: Số ${num.lifePathNumber}</span>
        </div>

        <!-- Khung Tra Cứu Tùy Biến Thần Số Học -->
        <div class="numerology-custom-bar">
          <div style="font-size:0.8rem;font-weight:700;color:var(--text-heading)">👤 Đương số / Tra cứu người khác:</div>
          <input type="text" id="num-inp-name" class="form-control" style="max-width:190px;padding:4px 8px;font-size:0.82rem" value="${num.name}" placeholder="Họ và tên..." />
          <input type="date" id="num-inp-date" class="form-control" style="max-width:150px;padding:4px 8px;font-size:0.82rem" value="${num.year}-${String(num.month).padStart(2,'0')}-${String(num.day).padStart(2,'0')}" />
          <button type="button" class="btn btn-primary" id="btn-num-calc" style="padding:4px 12px;font-size:0.8rem">✨ Phân Tích Ngay</button>
          <button type="button" class="chip" id="btn-num-reset" style="padding:4px 10px;font-size:0.78rem" title="Đồng bộ lại theo lá số đương số hiện tại">🔄 Đồng Bộ Đương Số</button>
        </div>

        <!-- Thanh lọc nhanh 8 Chuyên Đề Thần Số Học -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 18px;padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
          ${modeTabs.map(t => `
            <button type="button" class="btn ${secMode === t.id ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px;font-size:0.78rem;font-weight:700" onclick="App.setNumerologySectionMode('${t.id}')">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <!-- ================================================================= -->
        <!-- KHỐI CỐT LÕI: SỐ CHỦ ĐẠO, 6 SỐ CỐT LÕI, 4 ĐỈNH CAO & MA TRẬN 3X3  -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'core' ? 'block' : 'none'}">
          <!-- Thẻ Con Số Chủ Đạo Lớn -->
          <div style="background:var(--bg-surface);border:1.5px solid var(--border-gold);border-radius:14px;padding:22px;text-align:center;margin-bottom:18px;box-shadow:var(--shadow-sm)">
            <div class="numerology-circle">${num.lifePathNumber}</div>
            <h3 style="margin:8px 0 4px;font-size:1.3rem;color:var(--brand-primary)">
              Con Số Chủ Đạo (Đường Đời): Số ${num.lifePathNumber}
            </h3>
            <div style="font-size:0.95rem;font-weight:700;color:var(--text-main);margin-bottom:8px">
              ${num.lifePathRole}
            </div>
            <p style="font-size:0.85rem;color:var(--text-muted);max-width:680px;margin:0 auto;line-height:1.5">
              💡 <strong>Hiểu đơn giản:</strong> Số Chủ Đạo giống như "Tuyến đường cao tốc cuộc đời" của bạn — đi đúng tính chất của con số này thì công việc hanh thông, đi ngược lại sẽ thấy vất vả.
            </p>
          </div>

          <!-- Lưới 6 Con Số Cốt Lõi -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:10px;margin-bottom:18px">
            <div class="numerology-card" style="border-top:3.5px solid #b45309">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ SỨ MỆNH</div>
              <div style="font-size:1.6rem;font-weight:900;color:var(--brand-primary);margin:4px 0">${num.destinyNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Vai trò &amp; Nghề nghiệp</div>
            </div>
            <div class="numerology-card" style="border-top:3.5px solid #0f766e">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ LINH HỒN</div>
              <div style="font-size:1.6rem;font-weight:900;color:#0f766e;margin:4px 0">${num.soulNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Khao khát nội tâm</div>
            </div>
            <div class="numerology-card" style="border-top:3.5px solid #2563eb">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ NHÂN CÁCH</div>
              <div style="font-size:1.6rem;font-weight:900;color:#2563eb;margin:4px 0">${num.personalityNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Ấn tượng bên ngoài</div>
            </div>
            <div class="numerology-card" style="border-top:3.5px solid #7c3aed">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ NGÀY SINH</div>
              <div style="font-size:1.6rem;font-weight:900;color:#7c3aed;margin:4px 0">${num.birthDayNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Tài năng bẩm sinh</div>
            </div>
            <div class="numerology-card" style="border-top:3.5px solid #ea580c">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ THÁI ĐỘ</div>
              <div style="font-size:1.6rem;font-weight:900;color:#ea580c;margin:4px 0">${num.attitudeNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Phản xạ trước biến cố</div>
            </div>
            <div class="numerology-card" style="border-top:3.5px solid #059669">
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">SỐ TRƯỞNG THÀNH</div>
              <div style="font-size:1.6rem;font-weight:900;color:#059669;margin:4px 0">${num.maturityNumber}</div>
              <div style="font-size:0.74rem;color:var(--text-muted)">Đỉnh cao tuổi 35+</div>
            </div>
          </div>

          <!-- 4 Kim Tự Tháp Đỉnh Cao Cuộc Đời & Thử Thách -->
          <div class="pinnacle-pyramid-wrap" style="margin-bottom:18px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
              <div>
                <span style="font-size:0.75rem;font-weight:800;color:var(--brand-primary);text-transform:uppercase;letter-spacing:0.05em">LIFE PINNACLES &amp; CHALLENGES</span>
                <h4 style="margin:2px 0 0;font-size:1.05rem;color:var(--text-heading)">🏔️ 4 Kim Tự Tháp Đỉnh Cao Cuộc Đời &amp; 4 Con Số Thử Thách</h4>
              </div>
              <span class="chip" style="background:#fffdf5;border-color:var(--border-gold);color:#92400e;font-size:0.78rem">Chu Kỳ 9 Năm / Đỉnh</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:12px;text-align:left;margin-top:14px">
              ${num.pinnacles.map(p => `
                <div style="background:var(--bg-subtle);border:1px solid var(--border-light);border-radius:10px;padding:14px;border-top:3px solid var(--brand-primary)">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                    <span style="font-weight:800;font-size:0.85rem;color:var(--brand-primary)">Đỉnh ${p.peak}: Tuổi ${p.age}</span>
                    <span style="font-size:1.35rem;font-weight:900;color:#b45309">Số ${p.number}</span>
                  </div>
                  <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:8px">${p.ageRange}</div>
                  <div style="font-size:0.8rem;color:var(--text-body);margin-bottom:8px;line-height:1.45">
                    <strong>Ý nghĩa đỉnh cao:</strong> ${p.meaning}
                  </div>
                  <div style="font-size:0.76rem;color:#991b1b;background:#fef2f2;padding:6px 8px;border-radius:6px;border:1px solid #fecaca">
                    <strong>Thử thách ${p.peak} (Số ${p.challenge}):</strong> ${p.challengeMeaning}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Biểu Đồ Ma Trận Ngày Sinh 3x3 Pythagoras -->
          <div style="background:var(--bg-surface);border:1px solid var(--border-light);border-radius:12px;padding:18px;margin-bottom:20px;box-shadow:var(--shadow-sm)">
            <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px;text-align:center">
              📊 Biểu Đồ Ma Trận Ngày Sinh 3×3 Pythagoras (Birth Chart Grid):
            </div>
            <div class="pythagoras-matrix">
              ${num.matrixGrid.flat().map(cell => `
                <div class="pythagoras-cell ${cell.count > 0 ? 'has-number' : ''}">
                  <div class="cell-digits">${cell.count > 0 ? String(cell.num).repeat(cell.count) : '-'}</div>
                  <div class="cell-label">${cell.label} (${cell.num})</div>
                </div>
              `).join('')}
            </div>

            <div style="margin-top:16px;display:flex;flex-direction:column;gap:10px">
              ${num.arrowsOfStrength.length > 0 ? `
                <div>
                  <span style="font-size:0.82rem;font-weight:800;color:#15803d">✦ Mũi Tên Sức Mạnh Sở Hữu (${num.arrowsOfStrength.length}):</span>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
                    ${num.arrowsOfStrength.map(a => `
                      <span class="chip" style="background:#ecfdf5;color:#065f46;border-color:#a7f3d0;font-size:0.78rem" title="${a.meaning}">
                        ✓ ${a.name}
                      </span>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              ${num.arrowsOfWeakness.length > 0 ? `
                <div>
                  <span style="font-size:0.82rem;font-weight:800;color:#b45309">⚠️ Mũi Tên Trống Cần Khắc Phục (${num.arrowsOfWeakness.length}):</span>
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
                    ${num.arrowsOfWeakness.map(w => `
                      <div style="padding:8px 12px;background:#fdfaf3;border-radius:8px;border:1px solid var(--border-gold);font-size:0.8rem">
                        <strong>${w.name}:</strong> ${formatBold(w.remedy)}
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 1: QUÉT 4 CON SỐ NỢ NGHIỆP, ĐAM MÊ ẨN GIẤU & BÀI HỌC KHUYẾT  -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'karmic' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #dc2626;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#dc2626">🧬 Phần 1: Quét 4 Con Số Nợ Nghiệp (13/4 • 14/5 • 16/7 • 19/1), Đam Mê Ẩn Giấu &amp; Bài Học Khuyết Thiếu</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                💡 <strong>Hiểu đơn giản:</strong> <strong>Nợ Nghiệp (Karmic Debt)</strong> không phải là điều xui xẻo, mà là "bài tập nâng cao" vũ trụ giao cho bạn — vượt qua được thì thành tựu gấp đôi người thường!
              </div>
            </div>
            <span class="chip active" style="background:${kl.detectedKarmicDebts.length > 0 ? '#dc2626' : '#15803d'};border-color:transparent;color:#fff">
              ${kl.detectedKarmicDebts.length > 0 ? `Phát hiện ${kl.detectedKarmicDebts.length} chỉ số Nợ Nghiệp` : '🌟 Không mắc Nợ Nghiệp trong Bộ Số Cốt Lõi'}
            </span>
          </div>

          ${kl.detectedKarmicDebts.length > 0 ? `
            <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px">
              ${kl.detectedKarmicDebts.map(d => `
                <div style="padding:12px 16px;border-radius:10px;background:rgba(220,38,38,0.06);border-left:4px solid #dc2626;font-size:0.84rem;line-height:1.58">
                  <div style="font-weight:800;color:#dc2626;margin-bottom:4px">⚠️ Phát hiện tại [${d.position}]: ${d.title}</div>
                  <div style="margin-bottom:4px">${d.meaning}</div>
                  <div style="color:#15803d;font-weight:700">🛡️ Chìa khóa chuyển hóa: ${d.remedy}</div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div style="padding:12px 16px;border-radius:10px;background:rgba(16,185,129,0.08);border-left:4px solid #15803d;font-size:0.85rem;color:var(--text-body);margin-bottom:14px">
              ✅ <strong>Tin mừng cho bạn:</strong> Toàn bộ 5 vị trí trọng yếu (<em>Ngày Sinh, Đường Đời, Sứ Mệnh, Linh Hồn, Nhân Cách</em>) của <strong>${num.name}</strong> đều hoàn toàn thanh sạch, không vướng vào 4 con số Nợ Nghiệp (13/4, 14/5, 16/7, 19/1)!
            </div>
          `}

          <div class="deep-domains-grid" style="margin-bottom:12px">
            <div class="domain-box" style="border-left:4px solid #b45309">
              <h4 style="color:var(--brand-primary)">🔥 Đam Mê Ẩn Giấu Trong Họ Tên (Hidden Passion)</h4>
              <div style="font-size:0.85rem;line-height:1.6;color:var(--text-body)">
                Con số xuất hiện nhiều nhất trong các chữ cái Họ Tên của bạn là: <strong>${kl.hiddenPassionRole}</strong>.<br>
                👉 Đây chính là nguồn năng lượng "tự nhiên như hơi thở" giúp bạn tỏa sáng nhanh nhất khi theo đuổi sự nghiệp.
              </div>
            </div>
            <div class="domain-box" style="border-left:4px solid #0284c7">
              <h4 style="color:#0284c7">📚 Bài Học Khuyết Thiếu Trong Họ Tên (Karmic Lessons: ${kl.karmicLessons.length} số)</h4>
              <div style="font-size:0.83rem;line-height:1.55;color:var(--text-body);display:flex;flex-direction:column;gap:4px">
                ${kl.karmicLessons.length > 0 ? kl.karmicLessons.map(l => `<div>• <strong>Số ${l.num}:</strong> ${l.desc}</div>`).join('') : '<div>🌟 Họ tên của bạn có mặt đầy đủ cả 9 con số!</div>'}
              </div>
            </div>
          </div>

          <details style="padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);cursor:pointer">
            <summary style="font-size:0.83rem;font-weight:800;color:var(--brand-primary)">📖 Tra cứu Cẩm nang giải nghĩa 4 Con Số Nợ Nghiệp (13/4 • 14/5 • 16/7 • 19/1) ▼</summary>
            <div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;font-size:0.81rem;line-height:1.5">
              ${kl.allKarmicDebtDict.map(d => `
                <div style="padding:10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light)">
                  <strong style="color:#dc2626">${d.title}</strong>
                  <div style="margin-top:4px;color:var(--text-body)">${d.meaning}</div>
                  <div style="margin-top:4px;color:#15803d">👉 <em>${d.remedy}</em></div>
                </div>
              `).join('')}
            </div>
          </details>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 2: BIỂU ĐỒ TỔNG HỢP (NGÀY SINH + TÊN) & ĐẶT BIỆT DANH BÙ SỐ  -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'namegrid' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #0f766e;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#0f766e">🔤 Phần 2: Biểu Đồ Tổng Hợp (Ngày Sinh + Họ Tên) &amp; Thiết Kế Biệt Danh / Tên Thương Hiệu Bù Số Khuyết</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                💡 <strong>Hiểu đơn giản:</strong> Ngày sinh là cố định, nhưng các chữ cái trong <strong>Họ Tên (hoặc Tên gọi thân mật / Tên Tiếng Anh / Nghệ danh)</strong> sẽ cộng thêm năng lượng để lấp đầy các ô trống trong biểu đồ ngày sinh của bạn!
              </div>
            </div>
            <span class="chip active" style="background:#0f766e;border-color:#0f766e;color:#fff">
              Đã bù thêm ${ng.filledArrowsByName.length} Mũi Tên Sức Mạnh
            </span>
          </div>

          <div class="two-col-grid" style="align-items:flex-start;gap:16px">
            <!-- Cột Trái: Ma trận 3x3 Kết hợp Ngày Sinh + Họ Tên -->
            <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.84rem;font-weight:800;color:#0f766e;text-align:center;margin-bottom:10px">
                📊 Ma Trận Tổng Hợp 3×3 (Số Ngày Sinh + Chữ Cái Họ Tên):
              </div>
              <div class="pythagoras-matrix">
                ${ng.combinedMatrixGrid.flat().map(cell => `
                  <div class="pythagoras-cell ${cell.total > 0 ? 'has-number' : ''}" style="${cell.bCount === 0 && cell.nCount > 0 ? 'border:2px solid #0f766e;background:#f0fdfa' : ''}">
                    <div class="cell-digits" style="font-size:0.95rem">${cell.total > 0 ? `Số ${cell.num} (×${cell.total})` : 'Trống'}</div>
                    <div class="cell-label">${cell.label}: Sinh(${cell.bCount}) + Tên(${cell.nCount})</div>
                  </div>
                `).join('')}
              </div>
              <div style="margin-top:10px;font-size:0.8rem;color:var(--text-body);line-height:1.5">
                ${ng.filledArrowsByName.length > 0
                  ? `🌟 <strong>Tuyệt vời:</strong> Nhờ các chữ cái trong tên <strong>${num.name}</strong>, bạn đã kích hoạt thêm được <strong>${ng.filledArrowsByName.map(a => a.name).join(', ')}</strong> mà trong ngày sinh gốc bị thiếu!`
                  : `ℹ️ Hãy xem gợi ý đặt Biệt danh / Tên tiếng Anh bên cạnh để lấp đầy các ô còn trống trên biểu đồ.`}
              </div>
            </div>

            <!-- Cột Phải: Gợi ý Chữ Cái & Biệt Danh / Tên Tiếng Anh Bù Khuyết -->
            <div style="display:flex;flex-direction:column;gap:10px">
              <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary)">
                🎯 Gợi Ý Đặt Biệt Danh (Nickname), Tên Tiếng Anh Hoặc Tên Thương Hiệu Để Bù Số Khuyết:
              </div>
              ${ng.balancerRecommendations.map(rec => `
                <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0f766e;font-size:0.83rem;line-height:1.55">
                  <div style="font-weight:800;color:#0f766e">➕ Bổ sung Con Số ${rec.digit} (Nhóm chữ cái: <span style="color:#dc2626">${rec.letters}</span>)</div>
                  <div style="margin:3px 0">• <strong>Tên đệm / Biệt danh / Tên Tiếng Anh gợi ý:</strong> <strong>${rec.names}</strong></div>
                  <div style="color:var(--text-muted)">• <strong>Tác dụng cải vận:</strong> ${rec.benefit}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 3: 4 CHỈ SỐ CHUYÊN SÂU — CẦU NỐI NỘI TÂM, LÝ TRÍ & TIỀM THỨC -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'bridges' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #7c3aed;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#7c3aed">🌉 Phần 3: Bộ 4 Chỉ Số Chuyên Sâu (Cầu Nối Nội Tâm • Tư Duy Lý Trí • Sức Mạnh Tiềm Thức &amp; Số Cân Bằng)</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                💡 <strong>Hiểu đơn giản:</strong> Giúp bạn hiểu vì sao đôi khi <em>"mình muốn một đằng nhưng người ngoài lại nhìn mình một nẻo"</em> và cách giữ bình tĩnh khi gặp sóng gió!
              </div>
            </div>
            <span class="chip active" style="background:#7c3aed;border-color:#7c3aed;color:#fff">Tiềm Thức: ${br.subconsciousSelfNumber}/9</span>
          </div>

          <div class="deep-domains-grid">
            <div class="domain-box" style="border-left:4px solid #7c3aed">
              <h4 style="color:#7c3aed">🌉 1. Cầu Nối Đường Đời – Sứ Mệnh: Số ${br.bridgeLifeDestiny}</h4>
              <p style="font-size:0.84rem;line-height:1.58">${formatBold(br.bridgeLifeDestinyDesc)}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #2563eb">
              <h4 style="color:#2563eb">🎭 2. Cầu Nối Linh Hồn – Nhân Cách: Số ${br.bridgeSoulPersonality}</h4>
              <p style="font-size:0.84rem;line-height:1.58">${formatBold(br.bridgeSoulPersonalityDesc)}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #0f766e">
              <h4 style="color:#0f766e">🧠 3. Chỉ Số Tư Duy Lý Trí (Số ${br.rationalThoughtNumber}) &amp; Tiềm Thức (${br.subconsciousSelfNumber}/9)</h4>
              <p style="font-size:0.84rem;line-height:1.58">${formatBold(br.rationalThoughtDesc + '\n• ' + br.subconsciousSelfDesc)}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #b45309">
              <h4 style="color:var(--brand-primary)">⚖️ 4. Chỉ Số Cân Bằng Lúc Khủng Hoảng: Số ${br.balanceNumber}</h4>
              <p style="font-size:0.84rem;line-height:1.58">${formatBold(br.balanceDesc)}</p>
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 4: ĐỒ HÌNH SÓNG VẬN MỆNH 9 NĂM & DỰ BÁO NGÀY CÁ NHÂN         -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'wave9y' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #0284c7;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#0284c7">📈 Phần 4: Đồ Hình Sóng Vận Mệnh Chu Kỳ 9 Năm (2024 – 2032) &amp; Dự Báo Ngày Cá Nhân</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                💡 <strong>Hiểu đơn giản:</strong> Đời người trong Thần Số Học vận hành theo từng con sóng 9 năm: <strong>Năm 1</strong> gieo hạt, <strong>Năm 4 &amp; 7</strong> trau dồi củng cố nội lực, <strong>Năm 5, 8 &amp; 9</strong> bứt phá thu hoạch đỉnh cao!
              </div>
            </div>
            <span class="chip active" style="background:#0284c7;border-color:#0284c7;color:#fff">Năm 2026: Năm Cá Nhân Số ${num.personalYearNumber}</span>
          </div>

          <!-- Biểu đồ Sóng Chu Kỳ 9 Năm SVG -->
          <div style="padding:12px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:16px;overflow-x:auto">
            <svg viewBox="0 0 ${waveW} ${waveH}" style="width:100%;min-width:560px;height:auto">
              <polygon points="${waveArea}" fill="rgba(2, 132, 199, 0.14)"/>
              <polyline points="${wavePoly}" fill="none" stroke="#0284c7" stroke-width="3"/>
              ${wavePts.map(p => `
                <g>
                  <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.isSelected ? 7 : 5}" fill="${p.isSelected ? '#dc2626' : ([8, 9, 5].includes(p.personalYear) ? '#15803d' : '#0284c7')}" stroke="#fff" stroke-width="2"/>
                  <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="${p.isSelected ? '#dc2626' : '#0f172a'}">Năm Số ${p.personalYear}</text>
                  <text x="${p.x.toFixed(1)}" y="${waveH - 12}" text-anchor="middle" font-size="11" font-weight="${p.isSelected ? '900' : '700'}" fill="${p.isSelected ? '#dc2626' : '#475569'}">${p.year}${p.isSelected ? ' ★' : ''}</text>
                </g>
              `).join('')}
            </svg>
          </div>

          <!-- Dự báo Ngày Cá Nhân & 12 Tháng Cá Nhân -->
          <div class="two-col-grid" style="margin-bottom:14px;align-items:stretch">
            <div style="padding:14px;border-radius:12px;background:#f0f9ff;border:1.5px solid #0284c7">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
                <strong style="font-size:0.9rem;color:#0284c7">☀️ Xem Năng Lượng Ngày Cá Nhân (${nw.dateFormatted}):</strong>
                <input type="date" id="num-daily-date" class="form-control" style="width:auto;padding:3px 8px;font-size:0.78rem" value="${extraOpts.customDateStr}" onchange="App.updateNumerologyExtraOpts('customDateStr', this.value)" />
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
                <span class="chip active" style="background:#0284c7;color:#fff">Ngày Cá Nhân: Số ${nw.personalDay}</span>
                <span class="chip">Tháng Cá Nhân: Số ${nw.personalMonth}</span>
                <span class="chip">Năm Cá Nhân: Số ${nw.personalYear}</span>
              </div>
              <div style="font-size:0.88rem;font-weight:800;color:var(--text-main);margin-bottom:4px">${nw.dayGuide.badge}</div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                <div>✅ <strong>Việc nên làm trong ngày:</strong> ${nw.dayGuide.doTip}</div>
                <div>⚠️ <strong>Việc cần tránh:</strong> ${nw.dayGuide.avoidTip}</div>
              </div>
            </div>

            <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">🗓️ Tóm Tắt 9 Mốc Năm Từ 2024 – 2032 Của Bạn:</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;font-size:0.78rem">
                ${nw.nineYearWave.map(w => `
                  <div style="padding:5px 8px;border-radius:6px;background:var(--bg-surface);border:1px solid ${w.isSelected ? '#dc2626' : 'var(--border-light)'}">
                    <strong>${w.year}:</strong> ${w.shortTitle}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="personal-months-grid">
            ${num.personalMonths.map(pm => {
              const curM = new Date().getMonth() + 1;
              const isCurrent = pm.month === curM;
              return `
                <div class="month-card-cell ${isCurrent ? 'current-month' : ''}">
                  <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted)">THÁNG ${pm.month} ${isCurrent ? '• Hiện tại' : ''}</div>
                  <div style="font-size:1.3rem;font-weight:900;color:${isCurrent ? 'var(--brand-primary)' : '#0f766e'};margin:2px 0">Số ${pm.number}</div>
                  <div style="font-size:0.72rem;color:var(--text-body);line-height:1.35">${pm.theme}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 5: ĐỌ ĐỘ HỢP THẦN SỐ HỌC ĐÔI LỨA & ĐỐI TÁC KINH DOANH        -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'synastry' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #be185d;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#be185d">💞 Phần 5: Đọ Độ Hợp Thần Số Học Đôi Lứa &amp; Đối Tác Kinh Doanh</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                Nhập họ tên &amp; ngày sinh của Người thương / Vợ chồng hoặc Cộng sự làm ăn để đối chiếu tần số Đường Đời, Linh Hồn và Sứ Mệnh!
              </div>
            </div>
            <span class="chip active" style="background:#be185d;border-color:#be185d;color:#fff">
              Độ Hợp: ${pc.compScore}/100đ • ${pc.verdictBadge}
            </span>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:14px">
            <label style="font-size:0.8rem;font-weight:800;color:#be185d">👤 Người thứ 2:</label>
            <input type="text" id="num-partner-name" class="form-control" style="max-width:190px;padding:5px 8px;font-size:0.82rem" value="${pc.partnerName}" placeholder="Họ tên người thương/đối tác..." />
            <input type="date" id="num-partner-date" class="form-control" style="max-width:150px;padding:5px 8px;font-size:0.82rem" value="${pc.partnerDateStr}" />
            <button type="button" class="btn btn-primary" style="padding:5px 12px;font-size:0.8rem;background:#be185d;border-color:#be185d" onclick="App.updateNumerologyPartner()">💞 Đọ Độ Hợp Ngay</button>
          </div>

          <div class="deep-domains-grid">
            <div class="domain-box" style="border-left:4px solid #be185d">
              <h4 style="color:#be185d">👤 Bạn (${num.name}) vs 💞 ${pc.partnerName}</h4>
              <div style="font-size:0.83rem;line-height:1.6;color:var(--text-body)">
                <div>• <strong>Bạn:</strong> Chủ đạo <strong>Số ${num.lifePathNumber}</strong> (${pc.groupA}) • Linh hồn <strong>${num.soulNumber}</strong> • Sứ mệnh <strong>${num.destinyNumber}</strong></div>
                <div>• <strong>${pc.partnerName}:</strong> Chủ đạo <strong>Số ${pc.pLifePath}</strong> (${pc.groupB}) • Linh hồn <strong>${pc.pSoul}</strong> • Sứ mệnh <strong>${pc.pDestiny}</strong></div>
              </div>
            </div>
            <div class="domain-box" style="border-left:4px solid #15803d">
              <h4 style="color:#15803d">❤️ Hòa Hợp Tình Cảm &amp; Hôn Nhân (Linh Hồn ${num.soulNumber} × ${pc.pSoul})</h4>
              <p style="font-size:0.83rem;line-height:1.58">${formatBold(pc.loveSynergy)}</p>
            </div>
            <div class="domain-box" style="grid-column:1 / -1;border-left:4px solid var(--brand-primary)">
              <h4 style="color:var(--brand-primary)">🤝 Phối Hợp Kinh Doanh &amp; Quản Lý Tài Sản Chung</h4>
              <p style="font-size:0.84rem;line-height:1.58">${formatBold(pc.bizSynergy)}</p>
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 6: HỆ THẦN SỐ HỌC CHALDEAN CỔ ĐẠI & Ý NGHĨA CON SỐ KÉP       -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'chaldean' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #b45309;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:var(--brand-primary)">🏛️ Phần 6: Hệ Thần Số Học Chaldean Cổ Đại (Lưỡng Hà 1–8) &amp; Giải Mã Con Số Kép (10 – 52)</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                💡 <strong>Hiểu đơn giản:</strong> Khác với Pythagoras xếp chữ cái theo thứ tự 1–9, <strong>Hệ Chaldean cổ đại</strong> đo trực tiếp <em>tần số âm thanh (1–8)</em> của tên gọi và giải mã sâu <strong>Con Số Kép 2 chữ số trước khi rút gọn</strong>.
              </div>
            </div>
            <span class="chip active">Chaldean Họ Tên: Số Kép ${ch.chaldeanCompound}/${ch.chaldeanSingle}</span>
          </div>

          <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border-left:4px solid var(--brand-primary);margin-bottom:14px">
            <div style="font-size:0.95rem;font-weight:900;color:var(--brand-primary);margin-bottom:4px">
              🌟 Danh Xưng "${num.name}" Mang Con Số Kép Chaldean: ${ch.matchedCompound.title}
            </div>
            <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
              ${formatBold(ch.matchedCompound.desc)}
            </div>
          </div>

          <details style="padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);cursor:pointer">
            <summary style="font-size:0.83rem;font-weight:800;color:var(--brand-primary)">📜 Bảng Các Con Số Kép Hoàng Kim Đại Cát Trong Hệ Chaldean (Dùng Đặt Tên Thương Hiệu / Công Ty) ▼</summary>
            <div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;font-size:0.8rem;line-height:1.5">
              ${ch.famousCompounds.map(fc => `
                <div style="padding:8px 10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light)">
                  <strong style="color:var(--brand-primary)">✦ ${fc.title}</strong>
                  <div style="margin-top:3px;color:var(--text-body)">${fc.desc}</div>
                </div>
              `).join('')}
            </div>
          </details>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 7: THẦN SỐ HỌC SỐ NHÀ, CĂN HỘ CHUNG CƯ & SỐ TÀI KHOẢN        -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'housebank' ? 'block' : 'none'};margin-bottom:20px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid #059669;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:#059669">🏠 Phần 7: Thần Số Học Địa Chỉ Nhà, Số Phòng Chung Cư &amp; Số Tài Khoản Ngân Hàng</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                Nhập số nhà / số phòng căn hộ và 4–6 số đuôi tài khoản ngân hàng (hoặc mã PIN) để kiểm tra độ cộng hưởng năng lượng với bạn!
              </div>
            </div>
            <span class="chip active" style="background:#059669;border-color:#059669;color:#fff">Nhà Số ${hb.houseVibNum} • STK Số ${hb.bankVibNum}</span>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:14px">
            <label style="font-size:0.8rem;font-weight:700;color:#059669">🏠 Số nhà / Số căn hộ:</label>
            <input type="text" id="num-house-inp" class="form-control" style="max-width:120px;padding:5px 8px;font-size:0.84rem;font-weight:800" value="${hb.houseInput}" placeholder="VD: 1208, 45A" />
            <label style="font-size:0.8rem;font-weight:700;color:#b45309">🏦 Số đuôi STK / Mã PIN:</label>
            <input type="text" id="num-bank-inp" class="form-control" style="max-width:120px;padding:5px 8px;font-size:0.84rem;font-weight:800" value="${hb.bankInput}" placeholder="VD: 6886" />
            <button type="button" class="btn btn-primary" style="padding:5px 12px;font-size:0.8rem;background:#059669;border-color:#059669" onclick="App.updateNumerologyHouseBank()">🔍 Chấm Điểm Số Nhà &amp; STK</button>
          </div>

          <div class="deep-domains-grid">
            <div class="domain-box" style="border-left:4px solid #059669">
              <h4 style="color:#059669">🏡 Giải Mã Số Nhà / Căn Hộ "${hb.houseInput}" → Tần Số ${hb.houseVibNum}</h4>
              <div style="font-size:0.86rem;font-weight:800;color:var(--text-main);margin-bottom:4px">${hb.houseInfo.title}</div>
              <p style="font-size:0.83rem;line-height:1.58;margin-bottom:6px">${hb.houseInfo.desc}</p>
              <div style="font-size:0.82rem;color:var(--text-body)">${formatBold(hb.houseRemedy)}</div>
            </div>
            <div class="domain-box" style="border-left:4px solid #b45309">
              <h4 style="color:var(--brand-primary)">🏦 Giải Mã Đuôi Số Tài Khoản / Mật Khẩu "${hb.bankInput}" → Tần Số ${hb.bankVibNum}</h4>
              <p style="font-size:0.84rem;line-height:1.6">${formatBold(hb.bankInfo)}</p>
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- PHẦN 8: BẢN ĐỒ HƯỚNG NGHIỆP, MÔ HÌNH KIẾM TIỀN & KÉT SẮT GIỮ TIỀN -->
        <!-- ================================================================= -->
        <div style="display:${secMode === 'all' || secMode === 'wealth' ? 'block' : 'none'};margin-bottom:14px;padding:18px;border-radius:14px;background:var(--bg-surface);border:2px solid var(--brand-primary);box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h4 style="margin:0;font-size:1.06rem;color:var(--brand-primary)">💼 Phần 8: Bản Đồ Hướng Nghiệp, Mô Hình Kiếm Tiền &amp; Khóa Lỗ Hổng Rò Rỉ Tài Chính</h4>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">
                ${formatBold(cw.trinitySummary)}
              </div>
            </div>
            <span class="chip active">Đường Đời ${num.lifePathNumber} × Sứ Mệnh ${num.destinyNumber}</span>
          </div>

          <div class="deep-domains-grid">
            <div class="domain-box" style="border-left:4px solid #15803d">
              <h4 style="color:#15803d">🚀 1. Top Ngành Nghề &amp; Vị Trí Dễ Thành Đạt Nhất</h4>
              <p style="font-size:0.84rem;line-height:1.58">${cw.topCareers}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #0284c7">
              <h4 style="color:#0284c7">💰 2. Mô Hình Kiếm Tiền &amp; Nhân Tài Sản Hợp Tần Số</h4>
              <p style="font-size:0.84rem;line-height:1.58">${cw.wealthModel}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #dc2626">
              <h4 style="color:#dc2626">⚠️ 3. "Bẫy Tâm Lý Tài Chính" Dễ Làm Rò Rỉ Tiền Của Bạn</h4>
              <p style="font-size:0.84rem;line-height:1.58">${cw.moneyLeak}</p>
            </div>
            <div class="domain-box" style="border-left:4px solid #b45309">
              <h4 style="color:var(--brand-primary)">🔒 4. Bí Quyết Khóa Chặt Két Sắt Tài Chính</h4>
              <p style="font-size:0.84rem;line-height:1.58">${cw.lockVaultTip}</p>
            </div>
          </div>
        </div>

        <!-- Giao Thoa Năng Lượng Đông - Tây -->
        <div class="domain-box" style="background:var(--bg-surface);border:1px solid var(--border-light);border-left:4px solid var(--brand-primary);margin-top:16px;box-shadow:var(--shadow-sm)">
          <h4 style="margin:0 0 10px;font-size:0.95rem;color:var(--brand-primary)">
            ☯ Giao Thoa Năng Lượng Thần Số Học × Bát Tự Dụng Thần &amp; Mệnh Tử Vi:
          </h4>
          <div style="font-size:0.86rem;color:var(--text-body);line-height:1.65">
            ${formatBold(num.eastWestSynergy)}
          </div>
        </div>
      </div>
    `;

    // Gắn sự kiện tra cứu tùy biến
    document.getElementById('btn-num-calc')?.addEventListener('click', () => {
      const customName = document.getElementById('num-inp-name')?.value.trim();
      const customDate = document.getElementById('num-inp-date')?.value;
      if (customDate) {
        const [y, m, d] = customDate.split('-').map(Number);
        currentState.numerologyCustom = { name: customName || 'Đương Số', day: d, month: m, year: y };
      } else {
        currentState.numerologyCustom.name = customName || 'Đương Số';
      }
      renderNumerologySubTool();
      showToast('✨ Đã cập nhật phân tích Thần Số Học 8 Chuyên Đề!');
    });

    document.getElementById('btn-num-reset')?.addEventListener('click', () => {
      currentState.numerologyCustom = {
        name: bazi.input.name || 'Nguyen Minh Quan',
        day: bazi.input.day,
        month: bazi.input.month,
        year: bazi.input.year
      };
      renderNumerologySubTool();
      showToast('🔄 Đã đồng bộ lại theo đương số hiện tại!');
    });
  }

  // 7.1Q. Bói Bài Tarot 22 Lá Ẩn Chính & Thông Điệp Vũ Trụ
  function renderTarotSubTool() {
    const { bazi, tuvi } = currentState;
    const tarotEl = document.getElementById('subtool-tarot');
    if (!tarotEl) return;

    currentState.tarot = currentState.tarot || {
      mode: 'single',
      question: '',
      selectedIndices: [],
      isReversedArray: [],
      hasRead: false,
      result: null
    };

    const tState = currentState.tarot;
    const requiredCount = tState.mode === 'single' ? 1 : 3;

    const MODES = [
      { id: 'single', label: '🌟 Rút 1 Lá (Tức Thì / Trả Lời Câu Hỏi)', count: 1 },
      { id: 'three_time', label: '⏳ 3 Lá Thời Gian (Quá Khứ – Hiện Tại – Tương Lai)', count: 3 },
      { id: 'relationship', label: '💖 3 Lá Tình Duyên & Mối Quan Hệ', count: 3 },
      { id: 'career', label: '💼 3 Lá Sự Nghiệp & Tài Lộc', count: 3 }
    ];

    const QUICK_PROMPTS = [
      '☀️ Năng lượng và lời khuyên tổng quan cho tôi hôm nay?',
      '💼 Công việc và sự nghiệp của tôi trong thời gian tới thế nào?',
      '💰 Cơ hội tài chính và dòng tiền sắp tới ra sao?',
      '💞 Chuyện tình duyên và mối quan hệ của tôi sẽ phát triển như thế nào?',
      '❓ Tôi có nên đưa ra quyết định thay đổi quan trọng lúc này không?'
    ];

    tarotEl.innerHTML = `
      <div class="tarot-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;border-bottom:1px solid rgba(217,119,6,0.3);padding-bottom:12px">
          <div>
            <span style="font-size:0.75rem;font-weight:800;color:#fbbf24;text-transform:uppercase;letter-spacing:0.08em">MYSTIC TAROT ORACLE</span>
            <h3 style="margin:2px 0 0;font-size:1.25rem;color:#f8fafc">🔮 Bói Bài Tarot 22 Lá Ẩn Chính &amp; Thông Điệp Vũ Trụ</h3>
          </div>
          <span class="chip" style="background:rgba(217,119,6,0.2);color:#fef08a;border-color:rgba(217,119,6,0.5)">Chuẩn Rider-Waite • Đông Tây Tương Hợp</span>
        </div>

        <!-- Chọn Kiểu Trải Bài -->
        <div class="tarot-mode-bar">
          ${MODES.map(m => `
            <button type="button" class="tarot-mode-btn ${tState.mode === m.id ? 'active' : ''}" data-mode="${m.id}">
              ${m.label}
            </button>
          `).join('')}
        </div>

        <!-- Khung Câu Hỏi & Gợi Ý Nhanh -->
        <div class="tarot-prompt-box">
          <label style="display:block;font-size:0.82rem;font-weight:700;color:#fef08a;margin-bottom:6px">
            💬 Nhập câu hỏi bạn đang trăn trở (hoặc bấm chọn gợi ý bên dưới):
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <input type="text" id="tarot-inp-question" class="form-control" style="background:rgba(255,255,255,0.06);border-color:rgba(217,119,6,0.4);color:#ffffff;flex:1;min-width:260px" placeholder="VD: Công việc tháng tới có thuận lợi không? Tôi có nên hợp tác kinh doanh không?..." value="${tState.question}" />
            <button type="button" class="btn btn-primary" id="btn-tarot-shuffle" style="padding:6px 14px;font-size:0.8rem">
              🔀 Xáo Bài
            </button>
            <button type="button" class="chip" id="btn-tarot-quick-pick" style="background:rgba(56,189,248,0.2);border-color:#38bdf8;color:#e0f2fe;font-size:0.8rem">
              ⚡ Rút Nhanh Tự Động
            </button>
            ${tState.hasRead ? `
              <button type="button" class="chip" id="btn-tarot-reset" style="background:rgba(239,68,68,0.2);border-color:#ef4444;color:#fee2e2;font-size:0.8rem">
                🔄 Trải Quẻ Mới
              </button>
            ` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:0.74rem;color:#94a3b8">⚡ Gợi ý:</span>
            ${QUICK_PROMPTS.map(p => `
              <button type="button" class="chip tarot-quick-p" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.15);color:#cbd5e1;font-size:0.72rem" data-prompt="${p}">
                ${p}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Hướng Dẫn & Khu Vực Dàn Bài -->
        ${!tState.hasRead ? `
          <div style="text-align:center;margin-bottom:12px">
            <div style="font-size:0.88rem;color:#fef08a;font-weight:700">
              👉 Hãy tĩnh tâm, nghĩ về câu hỏi của bạn và nhấp chọn <strong>${requiredCount} lá bài</strong> bạn cảm thấy kết nối nhất:
            </div>
            <div style="font-size:0.78rem;color:#94a3b8;margin-top:2px">
              Đã chọn: <strong style="color:#38bdf8;font-size:0.95rem">${tState.selectedIndices.length}</strong> / <strong>${requiredCount}</strong> lá bài
            </div>
          </div>

          <div class="tarot-deck-area" id="tarot-card-deck">
            ${Array.from({ length: 22 }).map((_, idx) => {
              const selPos = tState.selectedIndices.indexOf(idx);
              const isSelected = selPos !== -1;
              return `
                <div class="tarot-card-deck-item ${isSelected ? 'selected' : ''}" data-idx="${idx}" title="Lá bài số ${idx + 1}">
                  <div class="card-back-pattern">
                    ${isSelected ? `<span style="font-size:1.1rem;font-weight:900;color:#ffffff">${selPos + 1}</span>` : '✦'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${tState.selectedIndices.length === requiredCount ? `
            <div style="text-align:center;margin:20px 0 10px">
              <button type="button" class="btn btn-primary" id="btn-tarot-reveal" style="font-size:1rem;padding:10px 28px;background:linear-gradient(135deg, #b45309 0%, #d97706 100%);box-shadow:0 0 20px rgba(217,119,6,0.5)">
                ✨ Lật Bài &amp; Luận Giải Quẻ Tarot (${requiredCount} Lá)
              </button>
            </div>
          ` : ''}
        ` : ''}

        <!-- KẾT QUẢ LUẬN GIẢI QUẺ BÀI -->
        ${tState.hasRead && tState.result ? `
          <div style="border-top:1px solid rgba(217,119,6,0.3);padding-top:20px;margin-top:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px">
              <div>
                <span style="font-size:0.75rem;font-weight:700;color:#38bdf8;text-transform:uppercase">KẾT QUẢ TRẢI BÀI</span>
                <h4 style="margin:2px 0 0;font-size:1.15rem;color:#fef08a">${tState.result.spreadTitle}</h4>
                <div style="font-size:0.82rem;color:#cbd5e1;margin-top:2px">
                  ❓ Câu hỏi: <em>"${tState.result.question}"</em> • ${tState.result.readingTimestamp}
                </div>
              </div>
              <button type="button" class="chip" id="btn-tarot-reroll" style="background:rgba(217,119,6,0.25);border-color:#fbbf24;color:#fef08a">
                🔄 Rút Lại Quẻ Khác
              </button>
            </div>

            <!-- Các Lá Bài Trong Trải Bài -->
            <div class="tarot-reading-grid">
              ${tState.result.cards.map(c => `
                <div class="tarot-reading-card">
                  <!-- Visual Card -->
                  <div class="tarot-card-visual ${c.isReversed ? 'is-reversed' : ''}">
                    <div class="card-top-header">
                      <span>${c.card.roman}</span>
                      <span>${c.card.element.split(' • ')[0]}</span>
                    </div>
                    <div class="card-center-icon">
                      ${c.card.symbol}
                    </div>
                    <div class="card-bottom-footer">
                      ${c.card.name}
                    </div>
                  </div>

                  <!-- Text Details -->
                  <div style="text-align:center;margin-bottom:10px">
                    <span class="tarot-badge-tag ${c.isReversed ? 'tarot-badge-reversed' : 'tarot-badge-upright'}">
                      ${c.isReversed ? '↺ Lá Bài Ngược' : '↑ Lá Bài Xuôi'}
                    </span>
                    <h4 style="margin:6px 0 2px;font-size:1.05rem;color:#f8fafc">
                      ${c.card.roman}. ${c.card.vnName} (${c.card.name})
                    </h4>
                    <div style="font-size:0.78rem;font-weight:800;color:#38bdf8">
                      ${c.positionName}
                    </div>
                    <div style="font-size:0.74rem;color:#94a3b8">${c.positionDesc}</div>
                  </div>

                  <div style="background:rgba(255,255,255,0.05);border-radius:8px;padding:10px;margin-bottom:10px;font-size:0.8rem;color:#e2e8f0;line-height:1.45">
                    <strong style="color:#fbbf24">✦ Từ khóa:</strong> ${c.keywords}
                  </div>

                  <div style="font-size:0.83rem;color:#f1f5f9;line-height:1.55;margin-bottom:10px">
                    ${c.interpretation}
                  </div>

                  <div style="background:rgba(217,119,6,0.12);border-left:3px solid #fbbf24;padding:8px 10px;border-radius:4px;font-size:0.78rem;color:#fef08a;margin-bottom:8px">
                    ${c.cosmicAdvice}
                  </div>

                  <div style="font-size:0.78rem;color:#cbd5e1;line-height:1.4;margin-bottom:8px">
                    <strong style="color:#38bdf8">🎯 Lời khuyên hành động:</strong> ${c.actionAdvice}
                  </div>

                  <div style="font-size:0.76rem;color:#a7f3d0;background:rgba(16,185,129,0.1);padding:6px 8px;border-radius:6px;border:1px solid rgba(16,185,129,0.25)">
                    ${formatBold(c.synergyNote)}
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Tổng Kết Giao Thoa Dụng Thần Đông - Tây -->
            <div style="background:rgba(15,23,42,0.9);border:1px solid rgba(217,119,6,0.4);border-radius:12px;padding:16px 20px;margin-top:20px">
              <h4 style="margin:0 0 8px;font-size:0.95rem;color:#fbbf24">
                ☯ Tổng Quan Năng Lượng Quẻ Bài &amp; Giao Thoa Dụng Thần Bát Tự (${tState.result.dung1}):
              </h4>
              <p style="font-size:0.84rem;color:#cbd5e1;line-height:1.6;margin:0">
                Các lá bài Tarot mở ra tấm gương phản chiếu chính xác trường năng lượng tiềm thức của bạn tại thời điểm hiện tại. Khi kết hợp với hành <strong>Dụng Thần (${tState.result.dung1})</strong> và sao thủ Mệnh <strong>${tState.result.menhStars}</strong>, hãy tự tin đưa ra các quyết định sáng suốt, làm chủ vận mệnh và đón nhận những thời cơ rực rỡ nhất!
              </p>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Event listeners
    tarotEl.querySelectorAll('.tarot-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        tState.mode = btn.dataset.mode;
        tState.selectedIndices = [];
        tState.isReversedArray = [];
        tState.hasRead = false;
        tState.result = null;
        renderTarotSubTool();
      });
    });

    const qInp = document.getElementById('tarot-inp-question');
    if (qInp) {
      qInp.addEventListener('input', (e) => {
        tState.question = e.target.value;
      });
    }

    tarotEl.querySelectorAll('.tarot-quick-p').forEach(btn => {
      btn.addEventListener('click', () => {
        tState.question = btn.dataset.prompt;
        if (qInp) qInp.value = tState.question;
      });
    });

    document.getElementById('btn-tarot-shuffle')?.addEventListener('click', () => {
      tState.selectedIndices = [];
      tState.isReversedArray = [];
      tState.hasRead = false;
      tState.result = null;
      renderTarotSubTool();
      showToast('🔀 Đã xáo bài! Năng lượng vũ trụ đã được tái tạo.');
    });

    tarotEl.querySelectorAll('.tarot-card-deck-item').forEach(card => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.idx);
        const curPos = tState.selectedIndices.indexOf(idx);
        if (curPos !== -1) {
          tState.selectedIndices.splice(curPos, 1);
          tState.isReversedArray.splice(curPos, 1);
        } else {
          if (tState.selectedIndices.length < requiredCount) {
            tState.selectedIndices.push(idx);
            tState.isReversedArray.push(Math.random() < 0.3);
          } else {
            showToast(`⚠️ Bạn đã chọn đủ ${requiredCount} lá bài! Hãy bấm "Lật Bài"`);
            return;
          }
        }
        renderTarotSubTool();
      });
    });

    document.getElementById('btn-tarot-quick-pick')?.addEventListener('click', () => {
      tState.selectedIndices = [];
      tState.isReversedArray = [];
      const pool = Array.from({ length: 22 }, (_, i) => i).sort(() => Math.random() - 0.5);
      tState.selectedIndices = pool.slice(0, requiredCount);
      tState.isReversedArray = tState.selectedIndices.map(() => Math.random() < 0.3);
      tState.hasRead = true;
      tState.result = AdvancedToolsEngine.conductTarotReading(
        tState.mode,
        tState.question,
        tState.selectedIndices,
        tState.isReversedArray,
        bazi,
        tuvi
      );
      renderTarotSubTool();
      showToast('⚡ Đã rút nhanh và hoàn tất luận giải Tarot!');
    });

    document.getElementById('btn-tarot-reveal')?.addEventListener('click', () => {
      if (tState.selectedIndices.length !== requiredCount) return;
      tState.hasRead = true;
      tState.result = AdvancedToolsEngine.conductTarotReading(
        tState.mode,
        tState.question,
        tState.selectedIndices,
        tState.isReversedArray,
        bazi,
        tuvi
      );
      renderTarotSubTool();
      showToast('✨ Đã giải mã thông điệp Tarot thành công!');
    });

    document.getElementById('btn-tarot-reset')?.addEventListener('click', () => {
      tState.selectedIndices = [];
      tState.isReversedArray = [];
      tState.hasRead = false;
      tState.result = null;
      renderTarotSubTool();
    });
    document.getElementById('btn-tarot-reroll')?.addEventListener('click', () => {
      tState.selectedIndices = [];
      tState.isReversedArray = [];
      tState.hasRead = false;
      tState.result = null;
      renderTarotSubTool();
    });
  }

  // 7.1E. Tra Cứu Sim Số Phong Thủy & Biển Số Xe Hợp Mệnh
  function renderSimPlateSubTool() {
    const { bazi } = currentState;
    const spEl = document.getElementById('subtool-simplate');
    if (!spEl || !bazi) return;

    const sim = AdvancedToolsEngine.analyzePhoneAndPlateNumber(bazi, currentState.simPlateInput || '0988686868');
    const trigramSymbols = {
      'Càn': '☰ Càn (Trời)', 'Đoài': '☱ Đoài (Đầm)', 'Ly': '☲ Ly (Hỏa)', 'Chấn': '☳ Chấn (Sấm)',
      'Tốn': '☴ Tốn (Gió)', 'Khảm': '☵ Khảm (Nước)', 'Cấn': '☶ Cấn (Núi)', 'Khôn': '☷ Khôn (Đất)'
    };
    const upperTrigFormatted = trigramSymbols[sim.upperTrigName] || sim.upperTrigName;
    const lowerTrigFormatted = trigramSymbols[sim.lowerTrigName] || sim.lowerTrigName;

    spEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>📱 Tra Cứu Sim Số &amp; Biển Số Xe Phong Thủy Theo 1 Dụng Thần &amp; Quẻ Dịch</h3>
            <div class="school-classic">
              Phân tích Ngũ Hành số đuôi theo Dụng Thần (${sim.dung1}) &amp; Hỷ Thần (${sim.hy1}), tính tổng số Nút và lập quẻ Kinh Dịch Mai Hoa từ dãy số
            </div>
          </div>
          <span class="chip active">${sim.totalScore} Điểm • ${sim.rating}</span>
        </div>

        <div class="simplate-box">
          <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            🔍 Nhập Số Điện Thoại hoặc Biển Số Xe Cần Thẩm Định:
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
            <input type="text" id="inp-simplate-val" class="form-control" value="${currentState.simPlateInput || '0988686868'}" placeholder="Ví dụ: 0988686868 hoặc 30A-999.88" style="max-width:280px;font-size:0.95rem;font-weight:700">
            <button type="button" class="btn btn-primary" id="btn-check-simplate">
              Thẩm Định Ngay
            </button>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn" style="font-size:0.75rem;padding:4px 10px;border-radius:20px" onclick="App.updateSimPlate('0988686868')">Sim 0988.68.68.68</button>
              <button type="button" class="btn" style="font-size:0.75rem;padding:4px 10px;border-radius:20px" onclick="App.updateSimPlate('0912345678')">Sim 0912.345.678</button>
              <button type="button" class="btn" style="font-size:0.75rem;padding:4px 10px;border-radius:20px" onclick="App.updateSimPlate('30A-999.88')">Biển 30A-999.88</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-top:16px">
            <div style="background:#ffffff;border:1px solid var(--border-light);border-top:3.5px solid ${sim.totalScore >= 75 ? '#0f766e' : '#b45309'};border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
              <div style="font-size:0.74rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em">ĐIỂM HỢP MỆNH TỔNG QUAN</div>
              <div style="font-size:1.8rem;font-weight:900;color:${sim.totalScore >= 75 ? '#0f766e' : '#b45309'};margin:4px 0">${sim.totalScore}/100</div>
              <div style="font-size:0.82rem;font-weight:700;color:var(--text-main)">${sim.rating}</div>
            </div>

            <div style="background:#ffffff;border:1px solid var(--border-light);border-top:3.5px solid var(--brand-primary);border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
              <div style="font-size:0.74rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em">TỔNG SỐ NÚT DÃY SỐ</div>
              <div style="font-size:1.8rem;font-weight:900;color:var(--brand-primary);margin:4px 0">${sim.nutScore} Nút</div>
              <div style="font-size:0.8rem;color:var(--text-muted)">${sim.nutScore >= 8 ? 'Nút cao đại cát vượng khí' : 'Nút trung bình bình hòa'}</div>
            </div>

            <div style="background:#ffffff;border:1px solid var(--border-light);border-top:3.5px solid #2563eb;border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
              <div style="font-size:0.74rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em">NGŨ HÀNH ĐUÔI SỐ</div>
              <div style="font-size:1.4rem;font-weight:900;color:var(--text-main);margin:6px 0">Số ${sim.lastDigit} (Hành ${sim.tailEl})</div>
              <div style="font-size:0.8rem;font-weight:700;color:${sim.tailEl === sim.dung1 ? '#0f766e' : (sim.tailEl === sim.hy1 ? '#0284c7' : 'var(--text-muted)')}">
                ${sim.tailEl === sim.dung1 ? '🎯 Đắc 1 Dụng Thần' : (sim.tailEl === sim.hy1 ? '✨ Đắc 1 Hỷ Thần' : 'Tương hòa bản mệnh')}
              </div>
            </div>
          </div>

          <div style="margin-top:16px;background:#ffffff;border:1px solid var(--border-light);border-left:4px solid var(--brand-primary);border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
            <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
              🪙 Quẻ Kinh Dịch Mai Hoa Từ Dãy Số:
            </div>
            <div style="font-size:0.85rem;color:var(--text-body);line-height:1.65;display:flex;flex-direction:column;gap:4px">
              <div>• <strong>Quẻ Thượng (Ngoại quái):</strong> ${upperTrigFormatted} &nbsp;|&nbsp; <strong>Quẻ Hạ (Nội quái):</strong> ${lowerTrigFormatted}</div>
              <div>• <strong>Tên Quẻ:</strong> <strong style="color:var(--brand-primary);font-size:0.95rem">${sim.hexName}</strong> &nbsp;(<span class="chip active" style="font-size:0.72rem">${sim.hexOmen}</span>)</div>
              <div>• <strong>Lời Tượng Quẻ:</strong> ${sim.hexMsg}</div>
            </div>
          </div>

          ${sim.highlights.length > 0 ? `
            <div style="margin-top:12px;padding:12px 14px;background:#ecfdf5;border-radius:10px;font-size:0.83rem;border:1px solid #d1fae5">
              <strong style="color:#065f46">✦ Điểm sáng phong thủy:</strong>
              <div style="margin-top:4px;display:flex;flex-direction:column;gap:3px">${sim.highlights.map(h => `<div>${formatBold(h)}</div>`).join('')}</div>
            </div>
          ` : ''}

          ${sim.cautions.length > 0 ? `
            <div style="margin-top:10px;padding:12px 14px;background:#fef2f2;border-radius:10px;font-size:0.83rem;border:1px solid #fee2e2">
              <strong style="color:#991b1b">⚠️ Lưu ý cân nhắc:</strong>
              <div style="margin-top:4px;display:flex;flex-direction:column;gap:3px">${sim.cautions.map(c => `<div>${formatBold(c)}</div>`).join('')}</div>
            </div>
          ` : ''}

          <div style="margin-top:16px;background:#fdfcf9;border:1px solid var(--border-light);border-radius:12px;padding:16px;box-shadow:var(--shadow-sm)">
            <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
              💡 Gợi Ý Đuôi Số &amp; Biển Số Đại Cát Chuẩn 1 Dụng Thần &amp; 1 Hỷ Thần:
            </div>
            <div style="margin-bottom:10px">
              <div style="font-size:0.8rem;font-weight:800;color:#0f766e;margin-bottom:6px">
                🎯 Đắc 1 Dụng Thần (${sim.dung1}) — Kích Hoạt Vận Khí Tối Cao:
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                ${(sim.luckySuggestions || []).map(s => `
                  <span class="number-suggest-pill" onclick="App.updateSimPlate('0988${s.pattern.replace('...', '')}')">
                    ✦ ${s.pattern} <span style="font-size:0.72rem;opacity:0.8">(${s.meaning})</span>
                  </span>
                `).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:0.8rem;font-weight:800;color:#0284c7;margin-bottom:6px">
                ✨ Đắc 1 Hỷ Thần (${sim.hy1}) — Trợ Lực Tương Sinh Bình Hòa:
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                ${(sim.luckySuggestionsHy || []).map(s => `
                  <span class="number-suggest-pill" style="border-color:#bae6fd;color:#0284c7" onclick="App.updateSimPlate('0912${s.pattern.replace('...', '')}')">
                    ✦ ${s.pattern} <span style="font-size:0.72rem;opacity:0.8">(${s.meaning})</span>
                  </span>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-check-simplate')?.addEventListener('click', () => {
      const val = document.getElementById('inp-simplate-val')?.value.trim();
      if (val) {
        currentState.simPlateInput = val;
        renderSimPlateSubTool();
      }
    });
  }

  // 7.2. Gieo Quẻ Kinh Dịch Mai Hoa & 3 Đồng Xu Cổ Hỏi Việc Tức Thời
  function renderIChingSubTool() {
    const { bazi } = currentState;
    const icEl = document.getElementById('subtool-iching');
    if (!icEl || !bazi) return;

    const customNums = Array.isArray(currentState.ichingCustomNumbers) && currentState.ichingCustomNumbers.length === 3
      ? currentState.ichingCustomNumbers
      : [168, 389, 524];

    const res = AdvancedToolsEngine.castIChingHexagram(
      bazi,
      currentState.ichingQuestion,
      currentState.ichingTopic,
      currentState.ichingMethod,
      currentState.ichingSeedOffset,
      customNums
    );

    const renderYaoStack = (lines, movingLineNum = null) => `
      <div class="yao-stack">
        ${lines.map((val, idx) => {
          const lineNum = idx + 1;
          const isMov = movingLineNum === lineNum;
          return `
            <div class="yao-row ${isMov ? 'yao-moving' : ''}" title="Hào ${lineNum}${isMov ? ' (Hào Động)' : ''}">
              ${val === 1
                ? `<div class="yao-yang"></div>`
                : `<div class="yao-yin"><span></span><span></span></div>`}
            </div>
          `;
        }).join('')}
      </div>
    `;

    icEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🪙 Bốc Phệ Kinh Dịch (Đủ 64 Quẻ Chu Dịch): Mai Hoa Dịch Số • 3 Đồng Xu • Báo Số Động Tâm</h3>
            <div class="school-classic">Giải mã trọn vẹn Quẻ Chủ – Quẻ Hổ – Quẻ Biến, Hào Từ Động, Ứng Kỳ Mai Hoa (Thời điểm ứng nghiệm) &amp; Đối chiếu 1 Dụng Thần (${res.dungThan1})</div>
          </div>
          <span class="chip active">Điểm Quẻ: ${res.finalScore}/100đ</span>
        </div>

        <div class="form-grid" style="margin-top:0;padding-top:0;border-top:none;margin-bottom:10px">
          <div class="form-group" style="grid-column: span 2">
            <label for="ic-question">Nhập việc bạn đang muốn hỏi quẻ</label>
            <input type="text" id="ic-question" class="form-control" value="${res.question}" placeholder="VD: Đầu tư dự án này có thuận lợi không? Tháng này đổi việc có tốt không?..." />
          </div>
          <div class="form-group">
            <label for="ic-topic">Lĩnh vực hỏi</label>
            <select id="ic-topic" class="form-control">
              <option value="wealth" ${res.topic === 'wealth' ? 'selected' : ''}>💰 Cầu Tài • Đầu Tư • Kinh Doanh</option>
              <option value="career" ${res.topic === 'career' ? 'selected' : ''}>🏛️ Công Danh • Đổi Việc • Thi Cử</option>
              <option value="love" ${res.topic === 'love' ? 'selected' : ''}>💞 Tình Duyên • Gia Đạo • Hợp Tác</option>
              <option value="property" ${res.topic === 'property' ? 'selected' : ''}>🏠 Mua Bán Nhà Đất • Đi Xa</option>
              <option value="health" ${res.topic === 'health' ? 'selected' : ''}>🧘 Sức Khỏe • Bình An • Hóa Giải</option>
            </select>
          </div>
          <div class="form-group">
            <label>&nbsp;</label>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-primary" id="btn-cast-maihoa" style="flex:1;justify-content:center">🌸 Khởi Quẻ Mai Hoa</button>
              <button type="button" class="btn" id="btn-cast-coins" style="flex:1;justify-content:center">🪙 Gieo 3 Đồng Xu</button>
            </div>
          </div>
        </div>

        <!-- Khởi Quẻ Mai Hoa Bằng 3 Con Số Ngẫu Nhiên (Báo Số Khởi Quẻ) -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-gold);margin-bottom:14px">
          <div style="font-size:0.8rem;color:var(--text-body)">
            🔢 <strong>Khởi Quẻ Mai Hoa Bằng 3 Con Số Bất Kỳ (Báo Số Động Tâm):</strong> Nhập 3 số bạn vừa nghĩ tới (hoặc 3 số cuối tiền/điện thoại) để lập Thượng Quái – Hạ Quái – Hào Động:
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <input type="number" id="ic-num1" class="form-control" value="${customNums[0]}" min="1" max="9999" style="width:76px;padding:4px 8px;font-weight:800;font-size:0.84rem;text-align:center" title="Số thứ 1 (Lập Thượng Quái)">
            <input type="number" id="ic-num2" class="form-control" value="${customNums[1]}" min="1" max="9999" style="width:76px;padding:4px 8px;font-weight:800;font-size:0.84rem;text-align:center" title="Số thứ 2 (Lập Hạ Quái)">
            <input type="number" id="ic-num3" class="form-control" value="${customNums[2]}" min="1" max="9999" style="width:76px;padding:4px 8px;font-weight:800;font-size:0.84rem;text-align:center" title="Số thứ 3 (Tìm Hào Động)">
            <button type="button" class="btn btn-secondary" id="btn-cast-numbers" style="padding:5px 12px;font-size:0.78rem;font-weight:800">🔢 Lập Quẻ Từ 3 Số</button>
          </div>
        </div>

        <div class="easy-tip-box" style="margin-bottom:14px">
          <strong>🔮 Kết Luận Quẻ Cho Câu Hỏi "${res.question}":</strong> <span style="color:var(--brand-primary);font-weight:800">${res.verdict}</span> (Phương pháp: ${res.methodLabel} • Hào động: <strong>Hào ${res.movingLine}</strong>)
        </div>

        <div class="hexagram-card-grid">
          <div class="hexagram-visual-box">
            <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">1. QUẺ CHỦ (QUẺ SỐ ${res.mainHexInfo.num || 1}/64 CHU DỊCH)</div>
            <div style="font-size:1.05rem;font-weight:800;color:var(--brand-primary);margin-top:4px">${res.mainHexInfo.name}</div>
            <div style="font-size:0.78rem;color:#0f766e;font-weight:700">${res.mainHexInfo.omen}</div>
            ${renderYaoStack(res.mainLines, res.movingLine)}
            <div style="font-size:0.8rem;color:var(--text-body)">
              Thượng: <strong>${res.upperTrig.symbol} ${res.upperTrig.name} (${res.upperTrig.element})</strong> • Hạ: <strong>${res.lowerTrig.symbol} ${res.lowerTrig.name} (${res.lowerTrig.element})</strong>
            </div>
          </div>

          <div class="hexagram-visual-box">
            <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">2. QUẺ HỔ (QUẺ SỐ ${res.mutualHexInfo.num || 1}/64 — DIỄN BIẾN)</div>
            <div style="font-size:1.05rem;font-weight:800;color:#475569;margin-top:4px">${res.mutualHexInfo.name}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);font-weight:700">${res.mutualHexInfo.omen}</div>
            ${renderYaoStack([...res.mutualLowerTrig.lines, ...res.mutualUpperTrig.lines], null)}
            <div style="font-size:0.8rem;color:var(--text-body)">
              Thượng: <strong>${res.mutualUpperTrig.symbol} ${res.mutualUpperTrig.name} (${res.mutualUpperTrig.element})</strong> • Hạ: <strong>${res.mutualLowerTrig.symbol} ${res.mutualLowerTrig.name} (${res.mutualLowerTrig.element})</strong>
            </div>
          </div>

          <div class="hexagram-visual-box" style="border:2px solid #0f766e;background:#f0fdfa">
            <div style="font-size:0.75rem;color:#0f766e;font-weight:700">3. QUẺ BIẾN (QUẺ SỐ ${res.changedHexInfo.num || 1}/64 — KẾT CỤC)</div>
            <div style="font-size:1.05rem;font-weight:800;color:#0f766e;margin-top:4px">${res.changedHexInfo.name}</div>
            <div style="font-size:0.78rem;color:var(--brand-primary);font-weight:700">${res.changedHexInfo.omen}</div>
            ${renderYaoStack(res.changedLines, null)}
            <div style="font-size:0.8rem;color:var(--text-body)">
              Thượng: <strong>${res.changedUpperTrig.symbol} ${res.changedUpperTrig.name} (${res.changedUpperTrig.element})</strong> • Hạ: <strong>${res.changedLowerTrig.symbol} ${res.changedLowerTrig.name} (${res.changedLowerTrig.element})</strong>
            </div>
          </div>
        </div>

        <div class="deep-domains-grid">
          <div class="domain-box">
            <h4>📖 1. Lời Giải Thoán Từ Quẻ Chủ (${res.mainHexInfo.name}) &amp; Quẻ Biến (${res.changedHexInfo.name})</h4>
            <p>${formatBold(`• **Khởi sự (Quẻ ${res.mainHexInfo.name} — Quẻ số ${res.mainHexInfo.num || 1}/64):** ${res.mainHexInfo.msg}\n• **Diễn biến ngầm (Quẻ Hổ ${res.mutualHexInfo.name}):** ${res.mutualHexInfo.msg}\n• **Kết cục (Quẻ ${res.changedHexInfo.name} — Quẻ số ${res.changedHexInfo.num || 1}/64):** ${res.changedHexInfo.msg}`)}</p>
          </div>

          <div class="domain-box">
            <h4>⚖️ 2. Phân Tích Sinh Khắc Thể – Dụng &amp; Đối Chiếu 1 Dụng Thần (${res.dungThan1})</h4>
            <p>${formatBold(`• **Quẻ Thể (Bản thân bạn):** Quẻ **${res.theTrig.name} (${res.theTrig.element})** — *${res.theTrig.attr}*.\n• **Tương tác giai đoạn đầu (${res.relInitial.rank}):** ${res.relInitial.desc}\n• **Tương tác kết cục (${res.relFinal.rank}):** ${res.relFinal.desc}\n• **Đối chiếu Bát Tự:** ${res.isAlignedWithBaziDung ? `Ngũ hành của Quẻ tương hợp trực tiếp với **1 Dụng Thần (${res.dungThan1}) / 1 Hỷ Thần (${res.hyThan1})** của bạn, cát khí nhân đôi!` : `Khi thực hiện việc này, hãy chủ động dùng phương hướng, thời gian hoặc người hỗ trợ mang hành **1 Dụng Thần (${res.dungThan1})** để dẫn cát khí về phía mình.`}`)}</p>
          </div>

          <div class="domain-box" style="border-left:4px solid #b45309">
            <h4 style="color:#b45309">🎯 3. Giải Mã Hào Động (Hào ${res.movingLine}) &amp; Chiến Lược Theo Chủ Đề</h4>
            <p>${formatBold(`• **Ý nghĩa vị trí Hào động:** ${res.movingLineDetail || ''}\n• **Chiến lược hành động thực tế:** ${res.topicAdvice || ''}`)}</p>
          </div>

          <div class="domain-box" style="border-left:4px solid #0f766e">
            <h4 style="color:#0f766e">⏱️ 4. Dự Báo "Ứng Kỳ Mai Hoa" (Khi Nào Sự Việc Ứng Nghiệm?)</h4>
            <p>${res.ungKyPrediction
              ? formatBold(`• **Nhịp độ ứng nghiệm:** ${res.ungKyPrediction.fastSlow}\n• **Con số thời gian (Tiên Thiên Quái Số):** Khoảng **${res.ungKyPrediction.timingDays}**.\n• **Ngày / Tháng Địa Chi đắc lợi nhất:** **${res.ungKyPrediction.bestBranches}**`)
              : 'Sự việc ứng nghiệm mạnh nhất vào ngày hoặc tháng tương sinh cho Quẻ Thể.'}</p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-cast-maihoa')?.addEventListener('click', () => {
      currentState.ichingQuestion = document.getElementById('ic-question')?.value || '';
      currentState.ichingTopic = document.getElementById('ic-topic')?.value || 'wealth';
      currentState.ichingMethod = 'maihoa';
      currentState.ichingSeedOffset = (currentState.ichingSeedOffset + 1) % 64;
      renderIChingSubTool();
      showToast('🌸 Đã lập Quẻ Mai Hoa Dịch Số mới theo giờ động tâm!');
    });

    document.getElementById('btn-cast-coins')?.addEventListener('click', () => {
      currentState.ichingQuestion = document.getElementById('ic-question')?.value || '';
      currentState.ichingTopic = document.getElementById('ic-topic')?.value || 'wealth';
      currentState.ichingMethod = 'coins';
      currentState.ichingSeedOffset = (currentState.ichingSeedOffset + 3) % 64;
      renderIChingSubTool();
      showToast('🪙 Đã gieo 3 đồng xu cổ lập Quẻ Lục Hào mới!');
    });

    document.getElementById('btn-cast-numbers')?.addEventListener('click', () => {
      currentState.ichingQuestion = document.getElementById('ic-question')?.value || '';
      currentState.ichingTopic = document.getElementById('ic-topic')?.value || 'wealth';
      const n1 = parseInt(document.getElementById('ic-num1')?.value || '168', 10) || 168;
      const n2 = parseInt(document.getElementById('ic-num2')?.value || '389', 10) || 389;
      const n3 = parseInt(document.getElementById('ic-num3')?.value || '524', 10) || 524;
      currentState.ichingCustomNumbers = [n1, n2, n3];
      currentState.ichingMethod = 'numbers';
      renderIChingSubTool();
      showToast(`🔢 Đã khởi Quẻ Mai Hoa từ 3 số (${n1} • ${n2} • ${n3})!`);
    });
  }

  // 7.3. Tạo "Thẻ Hộ Mệnh Cá Nhân" (Personal Lucky Card - HTML5 Canvas + PNG Download)
  function renderLuckyCardSubTool() {
    const { bazi, tuvi } = currentState;
    const lcEl = document.getElementById('subtool-luckycard');
    if (!lcEl || !bazi || !tuvi) return;

    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;
    const theme = currentState.luckyCardTheme || 'gold';

    lcEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🪪 Thiết Kế "Thẻ Hộ Mệnh Cá Nhân" (Personal Lucky Card • Tải Ảnh PNG Nét Cao)</h3>
            <div class="school-classic">Lưu về điện thoại làm hình nền khóa màn hình hoặc chia sẻ cho người thân</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="chip ${theme === 'gold' ? 'active' : ''}" data-lctheme="gold">👑 Hoàng Kim Đế Vương</button>
            <button type="button" class="chip ${theme === 'jade' ? 'active' : ''}" data-lctheme="jade">🌿 Ngọc Bích Thanh Nhã</button>
            <button type="button" class="chip ${theme === 'cinnabar' ? 'active' : ''}" data-lctheme="cinnabar">🔥 Chu Sa Cát Tường</button>
            <button type="button" class="btn btn-primary" id="btn-download-luckycard">📥 Tải Ảnh Thẻ Hộ Mệnh (.PNG)</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--bg-subtle);padding:18px;border-radius:12px;border:1px solid var(--border-gold)">
          <canvas id="lucky-card-canvas" width="840" height="520" style="width:100%;max-width:720px;height:auto;border-radius:14px;box-shadow:0 10px 28px rgba(15,23,42,0.16)"></canvas>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:10px">
            ✨ Thẻ đã được chuẩn hóa theo đúng <strong>1 Dụng Thần (${dung1})</strong> &amp; <strong>1 Hỷ Thần (${hy1})</strong> của <strong>${bazi.input.name}</strong>
          </div>
        </div>
      </div>
    `;

    lcEl.querySelectorAll('[data-lctheme]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentState.luckyCardTheme = btn.dataset.lctheme;
        renderLuckyCardSubTool();
      });
    });

    document.getElementById('btn-download-luckycard')?.addEventListener('click', () => {
      const canvas = document.getElementById('lucky-card-canvas');
      if (!canvas) return;
      drawPersonalLuckyCardCanvas();
      const link = document.createElement('a');
      const safeName = (bazi.input.name || 'menh-chu').replace(/\s+/g, '-').toLowerCase();
      link.download = `the-ho-menh-${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('📥 Đã tải xuống ảnh Thẻ Hộ Mệnh Cá Nhân (.PNG)!');
    });

    drawPersonalLuckyCardCanvas();
  }

  function drawPersonalLuckyCardCanvas() {
    const canvas = document.getElementById('lucky-card-canvas');
    if (!canvas || !currentState.bazi || !currentState.tuvi) return;
    const ctx = canvas.getContext('2d');
    const { bazi, tuvi } = currentState;
    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;
    const remedyDung = KnowledgeBase.REMEDY_BY_ELEMENT[dung1];
    const menhP = tuvi.palaces[tuvi.menhChiIdx];
    const theme = currentState.luckyCardTheme || 'gold';

    const themes = {
      gold: { bg1: '#fffdf7', bg2: '#fef3c7', border: '#b45309', accent: '#92400e', badgeBg: '#b45309', sub: '#0f766e' },
      jade: { bg1: '#f0fdfa', bg2: '#ccfbf1', border: '#0f766e', accent: '#115e59', badgeBg: '#0f766e', sub: '#b45309' },
      cinnabar: { bg1: '#fff5f5', bg2: '#fee2e2', border: '#b91c1c', accent: '#991b1b', badgeBg: '#b91c1c', sub: '#b45309' }
    };
    const th = themes[theme] || themes.gold;

    const W = canvas.width, H = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Khung viền cổ điển sang trọng
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(22, 22, W - 44, H - 44);

    // Tiêu đề trên
    ctx.fillStyle = th.accent;
    ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☯ HUYỀN KHÔNG MỆNH LÝ • THẺ HỘ MỆNH KHAI VẬN CÁ NHÂN ☯', W / 2, 58);

    // Họ tên & Ngày sinh
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${bazi.input.name.toUpperCase()} (${bazi.input.gender === 'male' ? 'NAM MỆNH' : 'NỮ MỆNH'})`, W / 2, 100);

    ctx.fillStyle = '#475569';
    ctx.font = '600 16px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      `Dương lịch: ${String(bazi.input.day).padStart(2, '0')}/${String(bazi.input.month).padStart(2, '0')}/${bazi.input.year} (${String(bazi.input.hour).padStart(2, '0')}:${String(bazi.input.minute).padStart(2, '0')})  •  Âm lịch: ${tuvi.lunar.day}/${tuvi.lunar.month} năm ${tuvi.yearCan} ${tuvi.yearChi} (${tuvi.napAmYear.name})`,
      W / 2,
      128
    );

    // 4 Trụ Bát Tự Box
    const pKeys = ['year', 'month', 'day', 'hour'];
    const pTitles = ['TRỤ NĂM', 'TRỤ THÁNG', 'TRỤ NGÀY (NHẬT CHỦ)', 'TRỤ GIỜ'];
    const boxW = 175, boxH = 74, startX = 48, gapX = 18;
    pKeys.forEach((k, i) => {
      const p = bazi.pillars[k];
      const bx = startX + i * (boxW + gapX);
      const by = 146;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
      ctx.fillText(pTitles[i], bx + boxW / 2, by + 20);

      ctx.fillStyle = th.accent;
      ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
      ctx.fillText(`${p.can} ${p.chi}`, bx + boxW / 2, by + 46);

      ctx.fillStyle = '#334155';
      ctx.font = '600 12px "Segoe UI", Arial, sans-serif';
      ctx.fillText(`${p.canElement} - ${p.chiElement}`, bx + boxW / 2, by + 65);
    });

    // Dải nổi bật 1 Dụng Thần & 1 Hỷ Thần & Mệnh Tử Vi
    ctx.fillStyle = th.badgeBg;
    ctx.fillRect(48, 236, W - 96, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      `🎯 1 DỤNG THẦN: HÀNH ${dung1.toUpperCase()}   •   ✨ 1 HỶ THẦN: HÀNH ${hy1.toUpperCase()}   •   🌌 TỬ VI: MỆNH ${menhP.chi.toUpperCase()} (${menhP.chinhTinh.map(s => s.name).join(', ') || 'VCD'})`,
      W / 2,
      265
    );

    // 6 Ô Cẩm Nang Hộ Mệnh Bên Dưới
    ctx.textAlign = 'left';
    const items = [
      { label: '🎨 Màu sắc đại cát:', val: remedyDung.colors },
      { label: '🧭 Phương hướng kích tài:', val: remedyDung.directions },
      { label: '🔢 Con số Hà Đồ may mắn:', val: remedyDung.numbers },
      { label: '⏰ Mùa & Giờ vượng khí:', val: remedyDung.seasons },
      { label: '💼 Lĩnh vực đắc dụng:', val: remedyDung.careers },
      { label: '🌱 Tâm pháp dưỡng mệnh:', val: remedyDung.habits }
    ];

    items.forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = 48 + col * 380;
      const iy = 304 + row * 58;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix, iy, 364, 48);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(ix, iy, 364, 48);

      ctx.fillStyle = th.accent;
      ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
      ctx.fillText(it.label, ix + 12, iy + 19);

      ctx.fillStyle = '#1e293b';
      ctx.font = '600 12.5px "Segoe UI", Arial, sans-serif';
      const clipped = it.val.length > 48 ? it.val.slice(0, 48) + '...' : it.val;
      ctx.fillText(clipped, ix + 12, iy + 38);
    });

    // Chân trang
    ctx.textAlign = 'center';
    ctx.fillStyle = th.sub;
    ctx.font = 'italic bold 13.5px "Segoe UI", Arial, sans-serif';
    ctx.fillText('“Thuận Thiên thời • Đắc Địa lợi • Dưỡng Nhân hòa • Kích hoạt đúng Dụng Thần & Hỷ Thần”', W / 2, H - 30);
  }

  // 7.4. Đặt Tên Bổ Khuyết Dụng Thần & Danh Tính Học
  function renderNamingSubTool() {
    const { bazi } = currentState;
    const nmEl = document.getElementById('subtool-naming');
    if (!nmEl || !bazi) return;

    const nm = AdvancedToolsEngine.analyzeNameAndSuggestions(bazi);
    nmEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>👶 Pháp Quyết Đặt Tên Theo 1 Dụng Thần (${nm.dung1}) &amp; 1 Hỷ Thần (${nm.dung2})</h3>
            <div class="school-classic">Áp dụng cho Đặt Tên Con, Nghệ Danh Cá Nhân hoặc Tên Công Ty / Thương Hiệu</div>
          </div>
          <span class="chip active">Dụng Thần: ${nm.dung1} • Hỷ Thần: ${nm.dung2}</span>
        </div>

        <p style="font-size:0.9rem;color:var(--text-body);margin-bottom:16px">${formatBold(nm.namingPrinciple)}</p>

        <div class="deep-domains-grid">
          <div class="domain-box">
            <h4>👦 Gợi Ý Tên Nam Vượng Hành ${nm.dung1}</h4>
            <p>${formatBold(nm.primarySuggestions.male.map(x => `• **${x.name}** (${x.hanViet}): ${x.desc}`).join('\n'))}</p>
          </div>
          <div class="domain-box">
            <h4>👧 Gợi Ý Tên Nữ Vượng Hành ${nm.dung1}</h4>
            <p>${formatBold(nm.primarySuggestions.female.map(x => `• **${x.name}** (${x.hanViet}): ${x.desc}`).join('\n'))}</p>
          </div>
          <div class="domain-box" style="grid-column: 1 / -1">
            <h4>🏢 Gợi Ý Tên Công Ty / Thương Hiệu Hợp Bản Mệnh (Dụng Thần ${nm.dung1} × Hỷ Thần ${nm.dung2})</h4>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">
              ${[...nm.primarySuggestions.brand, ...nm.secondarySuggestions.brand].map(b => `
                <span class="chip" style="background:#ffffff;font-size:0.86rem">✦ ${b}</span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 7.5. Trắc Nghiệm 10 Tiêu Chí Cổ Truyền Xác Định Giờ Sinh Chuẩn & Đối Chiếu 3 Khung Giờ
  function renderRectifySubTool() {
    const { bazi } = currentState;
    const rectEl = document.getElementById('subtool-rectify');
    if (!rectEl || !bazi) return;

    if (!currentState.rectifyAnswers) currentState.rectifyAnswers = {};

    const scoredList = AdvancedToolsEngine.scoreBirthHourQuiz(bazi.input, currentState.rectifyAnswers || {});
    const bestCandidate = [...scoredList].sort((a, b) => b.matchScore - a.matchScore)[0];
    const totalAnswered = Object.keys(currentState.rectifyAnswers).length;

    const quizCriteria = [
      { key: 'face', title: '1. Dáng Khuôn Mặt & Thần Thái Ánh Mắt', desc: 'Quan sát tổng thể ngũ quan, hình dáng trán, mắt và khí sắc tự nhiên của bạn.' },
      { key: 'whorl', title: '2. Vị Trí & Số Lượng Xoáy Tóc Trên Đỉnh Đầu', desc: 'Kiểm tra xoáy tóc chính giữa đỉnh đầu, lệch trái, lệch phải hoặc có 2 xoáy.' },
      { key: 'sleep', title: '3. Tư Thế Nằm Ngủ Thuở Nhỏ Quen Thuộc', desc: 'Thói quen nằm ngửa, nằm nghiêng co chân, hay nằm sấp ôm gối thuở bé.' },
      { key: 'siblings', title: '4. Thứ Tự Sinh & Trách Nhiệm Với Gia Đình', desc: 'Là con trưởng, con thứ hay con út; vai trò gánh vác, tiếng nói trong nhà.' },
      { key: 'personality', title: '5. Khí Chất, Tính Cách & Phong Thái Làm Việc', desc: 'Bản tính tự nhiên khi đứng trước áp lực, phong thái tư duy và hành động.' },
      { key: 'health', title: '6. Tạng Phủ / Điểm Yếu Thể Chất Nhạy Cảm Nhất', desc: 'Cơ quan dễ phát sinh mệt mỏi, nhạy cảm khi thay đổi thời tiết hoặc thức khuya.' },
      { key: 'career', title: '7. Thiên Hướng Nghề Nghiệp & Dòng Tiền Tài Vận', desc: 'Lĩnh vực công việc phát huy sở trường tốt nhất và cách kiếm, tích lũy tiền của.' },
      { key: 'marriage', title: '8. Duyên Nợ Tình Cảm & Phong Cách Cuộc Sống Hôn Nhân', desc: 'Mẫu bạn đời tương tác, cách hai vợ chồng đồng hành và gìn giữ gia đạo.' },
      { key: 'parents', title: '9. Mối Quan Hệ Tương Tác Với Cha Mẹ & Quê Hương', desc: 'Mức độ gần gũi, sự độc lập tư tưởng với cha mẹ và xu hướng lập nghiệp xa quê.' },
      { key: 'event', title: '10. Điểm Rơi Năm Biến Cố & Đại Hạn Bước Ngoặt Cuộc Đời', desc: 'Năm xảy ra những biến chuyển lớn về công việc, tài lộc, tình cảm hoặc nhà cửa.' }
    ];

    rectEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header" style="flex-wrap:wrap;gap:12px;align-items:flex-start">
          <div style="flex:1;min-width:280px">
            <h3 style="margin-bottom:4px;display:flex;align-items:center;gap:8px">
              <span>🔮 Trắc Nghiệm 10 Tiêu Chí Cổ Truyền Xác Định Giờ Sinh Chuẩn</span>
            </h3>
            <div class="school-classic" style="line-height:1.5">
              Quy chuẩn Canh Giờ cổ truyền: Một ngày có 12 canh giờ (mỗi canh 2 tiếng), <strong>luôn bắt đầu từ giờ lẻ và kết thúc ở giờ lẻ</strong> (ví dụ: Giờ Thìn 07:00 – 09:00, Giờ Tỵ 09:00 – 11:00, Giờ Ngọ 11:00 – 13:00; chính giữa canh là giờ chẵn). Hãy đối chiếu 10 đặc điểm thực tế để tìm ra canh giờ chính xác nhất giữa 3 khung giờ liền kề.
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="chip ${totalAnswered >= 3 ? 'active' : ''}" style="font-weight:700">
              ${totalAnswered > 0 ? `Đã trả lời ${totalAnswered}/10 câu` : 'Chưa trả lời câu nào'}
            </span>
            <span class="chip active" style="background:#0f766e;color:#ffffff;font-weight:700">
              Khớp cao nhất: Giờ ${bestCandidate.hourChi} (${bestCandidate.matchScore}%)
            </span>
            ${totalAnswered > 0 ? `
              <button type="button" class="btn btn-secondary" onclick="App.resetRectifyQuiz()" style="font-size:0.75rem;padding:4px 8px" title="Xóa toàn bộ câu trả lời và làm lại từ đầu">
                🔄 Làm Lại
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 3 KHUNG GIỜ SO SÁNH -->
        <div style="margin-bottom:20px">
          <div style="font-size:0.9rem;font-weight:800;color:var(--text-primary);margin-bottom:10px;display:flex;align-items:center;gap:6px">
            <span>📊 Bảng Đối Chiếu 3 Canh Giờ Liền Kề (Chuẩn Giờ Lẻ Bắt Đầu – Kết Thúc Giờ Lẻ):</span>
            <span style="font-size:0.76rem;font-weight:400;color:var(--text-secondary)">(Dựa trên số câu bạn tích chọn bên dưới)</span>
          </div>
          <div class="deep-domains-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px">
            ${scoredList.map(r => {
              const isBest = r.hourChi === bestCandidate.hourChi && totalAnswered >= 2;
              const isCurrent = r.offsetHours === 0;
              const barColor = r.matchScore >= 75 ? '#059669' : r.matchScore >= 50 ? '#d97706' : '#64748b';
              return `
                <div class="domain-box" style="${isCurrent ? 'border:2px solid var(--brand-primary);background:#fcf9f2;' : ''}${isBest ? 'border:2px solid #0f766e;background:#f0fdfa;' : ''}border-radius:12px;padding:14px;box-shadow:0 2px 8px rgba(0,0,0,0.04);position:relative">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <div>
                      <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:${r.offsetHours === 0 ? 'var(--brand-primary)' : 'var(--text-secondary)'}">
                        ${r.label}
                      </span>
                      <h4 style="margin:2px 0 0 0;font-size:1.05rem;color:var(--text-primary)">
                        Giờ ${r.hourChi} (${r.timeRange})
                      </h4>
                    </div>
                    <div style="text-align:right">
                      <span class="chip ${isBest || isCurrent ? 'active' : ''}" style="font-size:0.85rem;font-weight:800;padding:4px 10px">
                        ${r.matchScore}%
                      </span>
                    </div>
                  </div>

                  <div class="el-bar-track" style="margin-bottom:10px;height:8px;border-radius:4px;background:#e2e8f0;overflow:hidden">
                    <div class="el-bar-fill" style="width:${r.matchScore}%;background:${barColor};height:100%;transition:width 0.3s ease"></div>
                  </div>

                  ${isBest ? `
                    <div style="background:#ccfbf1;color:#0f766e;font-size:0.75rem;font-weight:700;padding:4px 8px;border-radius:6px;margin-bottom:8px;display:inline-flex;align-items:center;gap:4px">
                      🌟 Khớp Cao Nhất Theo 10 Tiêu Chí
                    </div>
                  ` : ''}

                  <div style="font-size:0.8rem;line-height:1.55;color:var(--text-secondary);margin-bottom:12px">
                    <div><strong>• Trụ Giờ Bát Tự:</strong> <span style="color:var(--text-primary)">${r.baziHourPillar}</span> (${r.hourThapThan})</div>
                    <div><strong>• Dụng / Hỷ Thần:</strong> Dụng <strong style="color:#b45309">${r.dungThan}</strong> • Hỷ <strong style="color:#0f766e">${r.hyThan}</strong></div>
                    <div><strong>• Cung Mệnh Tử Vi:</strong> <span style="color:var(--text-primary)">${r.tuviMenh}</span></div>
                    <div><strong>• Cung Thân Tử Vi:</strong> <span style="color:var(--text-primary)">${r.tuviThan}</span></div>
                    <div><strong>• Cung Tài Bạch:</strong> <span style="color:var(--text-primary)">${r.tuviTai}</span></div>
                  </div>

                  <button type="button" class="btn ${isCurrent ? 'btn-primary' : 'btn-secondary'}" onclick="App.selectRectifiedHour('${r.applyTime}', '${r.hourChi}')" style="width:100%;justify-content:center;font-size:0.82rem;font-weight:700;padding:8px 12px;border-radius:8px">
                    ${isCurrent ? '✓ Đang Dùng Giờ Này Cho Lá Số' : `👉 Chọn Giờ ${r.hourChi} (${r.timeRange}) & Cập Nhật`}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 10 CÂU HỎI TRẮC NGHIỆM -->
        <div class="domain-box" style="background:#ffffff;border:1.5px solid var(--border-gold);border-radius:12px;padding:16px;box-shadow:0 4px 14px rgba(0,0,0,0.04)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px">
            <div>
              <h4 style="margin:0;font-size:1rem;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
                <span>📝 Trắc Nghiệm 10 Câu Hỏi Xác Định Giờ Sinh Chuẩn Xác:</span>
              </h4>
              <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:3px">
                Hãy đọc từng câu và bấm chọn 1 trong 3 phương án mô tả chân thực nhất về bản thân bạn:
              </div>
            </div>
            <div style="font-size:0.8rem;color:var(--brand-primary);font-weight:700">
              Tiến độ: ${totalAnswered}/10 tiêu chí
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px">
            ${quizCriteria.map((qc, qIdx) => {
              const pickedVal = currentState.rectifyAnswers[qc.key];
              const isAnswered = pickedVal !== undefined && pickedVal !== null;
              return `
                <div style="background:${isAnswered ? '#fcfbf8' : '#ffffff'};padding:12px 14px;border-radius:10px;border:1px solid ${isAnswered ? 'var(--border-gold)' : 'var(--border-light)'};box-shadow:0 1px 4px rgba(0,0,0,0.02)">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px">
                    <div>
                      <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
                        <span>${qc.title}</span>
                        ${isAnswered ? '<span style="color:#059669;font-size:0.8rem">✓ Đã chọn</span>' : '<span style="color:#94a3b8;font-size:0.75rem">(Chưa chọn)</span>'}
                      </div>
                      <div style="font-size:0.76rem;color:var(--text-secondary);margin-top:2px">${qc.desc}</div>
                    </div>
                  </div>

                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-top:8px">
                    ${scoredList.map(c => {
                      const isPicked = pickedVal === c.offsetHours;
                      return `
                        <button type="button" class="btn ${isPicked ? 'btn-primary' : 'btn-secondary'}" style="text-align:left;justify-content:flex-start;align-items:flex-start;font-size:0.79rem;padding:10px 12px;line-height:1.45;border-radius:8px;border:1.5px solid ${isPicked ? 'var(--brand-primary)' : '#e2e8f0'};background:${isPicked ? 'var(--brand-primary)' : '#ffffff'};color:${isPicked ? '#ffffff' : 'var(--text-primary)'};cursor:pointer;transition:all 0.15s ease" data-qkey="${qc.key}" data-qval="${c.offsetHours}">
                          <div>
                            <div style="font-weight:800;margin-bottom:3px;display:flex;align-items:center;gap:4px">
                              <span>${isPicked ? '● ' : '○ '}Giờ ${c.hourChi} (${c.timeRange}):</span>
                            </div>
                            <div style="font-weight:400;opacity:${isPicked ? '0.96' : '0.85'};font-size:0.78rem">
                              ${c.traits[qc.key]}
                            </div>
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div style="margin-top:16px;padding:12px 14px;background:#f0fdf4;border-radius:10px;border:1px solid #bbf7d0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
            <div style="font-size:0.82rem;color:#166534">
              💡 <strong>Lời khuyên nghiệm lý:</strong> Sau khi trả lời xong 10 câu, hãy bấm nút <strong>"Chọn Giờ ... & Cập Nhật"</strong> ở khung giờ có điểm số % cao nhất để hệ thống tính toán lại toàn bộ Bát Tự, Tử Vi, Kỳ Môn và Đại Vận theo giờ sinh chuẩn này.
            </div>
            <button type="button" class="btn btn-primary" onclick="App.selectRectifiedHour('${bestCandidate.applyTime}', '${bestCandidate.hourChi}')" style="font-size:0.82rem;font-weight:700;padding:8px 16px;white-space:nowrap">
              🌟 Áp Dụng Giờ ${bestCandidate.hourChi} (${bestCandidate.timeRange})
            </button>
          </div>
        </div>
      </div>
    `;

    rectEl.querySelectorAll('[data-qkey]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.qkey;
        const v = parseInt(btn.dataset.qval, 10);
        const curScroll = window.scrollY;
        currentState.rectifyAnswers[k] = v;
        renderRectifySubTool();
        window.scrollTo({ top: curScroll, behavior: 'instant' });
      });
    });
  }

  /**
   * 8. Render Mục 6.6: Hợp Tham Bát Tự × Tử Vi & Sóng Vận Mệnh Cuộc Đời
   */
  function renderSynthesisTab(bazi, tuvi, synthesis) {
    renderLifeKLineChart(bazi.luckPillars);

    const { remedy, forecast2026 } = synthesis;
    document.getElementById('synthesis-content').innerHTML = `
      <div class="section-card">
        <div class="section-header">
          <h2>☯ Tổng Kết Giao Thoa Bát Tự (Khí) × Tử Vi (Tinh Tượng)</h2>
        </div>
        <p style="font-size:0.95rem;color:var(--text-body);margin-bottom:16px">${formatBold(synthesis.crossSummary)}</p>

        <div class="deep-domains-grid">
          <div class="domain-box">
            <h4>🌟 Dự Đoán Chuyên Sâu Lưu Niên ${forecast2026.year}</h4>
            <p style="margin-bottom:8px"><strong>• Góc nhìn Bát Tự:</strong> ${formatBold(forecast2026.baziPerspective)}</p>
            <p><strong>• Góc nhìn Tử Vi:</strong> ${formatBold(forecast2026.tuviPerspective)}</p>
          </div>

          <div class="domain-box">
            <h4>🧭 Cẩm Nang Cải Vận Phong Thủy &amp; Ứng Dụng (Dụng Thần: ${synthesis.dungThanPrimary})</h4>
            <p><strong>• Màu sắc trợ vận:</strong> ${remedy.colors}
<strong>• Phương hướng đại lợi:</strong> ${remedy.directions}
<strong>• Con số Hà Đồ may mắn:</strong> ${remedy.numbers}
<strong>• Mùa &amp; Khung giờ vượng khí:</strong> ${remedy.seasons}
<strong>• Ngành nghề &amp; Lĩnh vực đắc dụng:</strong> ${remedy.careers}
<strong>• Thói quen dưỡng mệnh:</strong> ${remedy.habits}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderLifeKLineChart(lp) {
    const svg = document.getElementById('life-kline-svg');
    if (!svg) return;
    const W = 960, H = 260, padL = 50, padR = 30, padT = 32, padB = 45;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const dvs = lp.daiVanList;
    const pts = dvs.map((d, i) => {
      const x = padL + (i / (dvs.length - 1)) * plotW;
      const y = padT + plotH - ((d.score - 35) / 65) * plotH;
      return { x, y, d };
    });

    let html = '';
    [50, 70, 85].forEach(val => {
      const y = padT + plotH - ((val - 35) / 65) * plotH;
      html += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#cbd5e1" stroke-dasharray="4,4"/>`;
      html += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11" font-weight="600">${val}đ</text>`;
    });

    const areaPoints = `${pts[0].x},${padT + plotH} ` + pts.map(p => `${p.x},${p.y}`).join(' ') + ` ${pts[pts.length - 1].x},${padT + plotH}`;
    html += `<polygon points="${areaPoints}" fill="rgba(180, 83, 9, 0.14)" />`;

    const polyPoints = pts.map(p => `${p.x},${p.y}`).join(' ');
    html += `<polyline points="${polyPoints}" fill="none" stroke="#b45309" stroke-width="3"/>`;

    pts.forEach(p => {
      const color = p.d.score >= 78 ? '#15803d' : p.d.score >= 62 ? '#b45309' : '#dc2626';
      html += `
        <circle cx="${p.x}" cy="${p.y}" r="6" fill="${color}" stroke="#ffffff" stroke-width="2"/>
        <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="bold">${p.d.can} ${p.d.chi} (${p.d.score}đ)</text>
        <text x="${p.x}" y="${H - 15}" text-anchor="middle" fill="#475569" font-size="11" font-weight="600">${p.d.ageFrom}–${p.d.ageTo}t</text>
      `;
    });

    svg.innerHTML = html;
  }

  // 7.1F. Trạch Nhật Chọn Ngày Đại Cát Cá Nhân Hóa (Auspicious Date Picker)
  function renderAuspiciousDateSubTool() {
    const { bazi, tuvi } = currentState;
    const adEl = document.getElementById('subtool-auspiciousdate');
    if (!adEl || !bazi) return;

    const targetYear = currentState.auspiciousTargetYear || 2026;
    const targetMonth = currentState.auspiciousTargetMonth || 5;
    const eventKey = currentState.auspiciousEvent || 'opening';

    const data = AdvancedToolsEngine.calculatePersonalAuspiciousDates(bazi, tuvi, targetYear, targetMonth, eventKey);

    const events = [
      { id: 'opening', icon: '💰', label: 'Khai Trương / Mở Hàng' },
      { id: 'contract', icon: '🤝', label: 'Ký Hợp Đồng / Giao Dịch' },
      { id: 'asset', icon: '🏠', label: 'Mua Xe / Mua Nhà / Nhập Trạch' },
      { id: 'travel', icon: '✈️', label: 'Xuất Hành / Đi Xa' },
      { id: 'wedding', icon: '💍', label: 'Cưới Hỏi / Đính Hôn' }
    ];

    const quickMonths = [
      { y: 2026, m: 3, label: 'T3/2026' },
      { y: 2026, m: 4, label: 'T4/2026' },
      { y: 2026, m: 5, label: 'T5/2026' },
      { y: 2026, m: 6, label: 'T6/2026' },
      { y: 2026, m: 8, label: 'T8/2026' },
      { y: 2026, m: 10, label: 'T10/2026' },
      { y: 2026, m: 12, label: 'T12/2026' }
    ];

    const bg = data.bestGoldenDay;

    adEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>📅 Thông Thư Trạch Nhật Cá Nhân Hóa (Chọn Ngày Khởi Sự Đại Cát)</h3>
            <div class="school-classic">
              Tự động loại trừ ngày Thiên Khắc Địa Xung với Trụ Ngày (${bazi.pillars.day.can} ${bazi.pillars.day.chi}), ngày xung Thái Tuế, ưu tiên ngày đắc 1 Dụng Thần (${data.dung1}) &amp; 1 Hỷ Thần (${data.hy1})
            </div>
          </div>
          <span class="chip active">Tháng ${targetMonth}/${targetYear} Dương Lịch</span>
        </div>

        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:18px;margin-bottom:18px;box-shadow:var(--shadow-sm)">
          <!-- 1. Chọn việc lớn cần làm -->
          <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            🎯 1. Chọn Sự Kiện Trọng Đại Cần Khởi Sự:
          </div>
          <div class="auspicious-event-bar">
            ${events.map(ev => `
              <button type="button" class="auspicious-event-btn ${eventKey === ev.id ? 'active' : ''}" onclick="App.changeAuspiciousEvent('${ev.id}')">
                <span>${ev.icon}</span> ${ev.label}
              </button>
            `).join('')}
          </div>

          <!-- 2. Chọn Tháng & Năm -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:12px;border-top:1px solid var(--border-light)">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:0.85rem;font-weight:700">Tháng &amp; Năm:</span>
              <button type="button" class="btn" style="padding:4px 10px;font-size:0.8rem" onclick="App.changeAuspiciousMonth(-1)">◀ Tháng trước</button>
              <strong style="font-size:0.95rem;color:var(--brand-primary)">Tháng ${targetMonth} / ${targetYear}</strong>
              <button type="button" class="btn" style="padding:4px 10px;font-size:0.8rem" onclick="App.changeAuspiciousMonth(1)">Tháng sau ▶</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${quickMonths.map(qm => `
                <button type="button" class="btn ${qm.y === targetYear && qm.m === targetMonth ? 'btn-primary' : ''}" style="font-size:0.75rem;padding:3px 9px;border-radius:16px" onclick="App.setAuspiciousMonthYear(${qm.y}, ${qm.m})">
                  ${qm.label}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- 3. Ngày Hoàng Kim Đại Cát Nhất Tháng (Hero Card) -->
        ${bg ? `
          <div style="background:linear-gradient(135deg,#fffdfa,#fef6e9);border:1.5px solid var(--border-gold);border-radius:14px;padding:20px;margin-bottom:20px;box-shadow:var(--shadow-sm)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
              <span class="chip active" style="font-size:0.82rem;background:#b45309;color:#ffffff;border-color:#b45309">
                🌟 NGÀY HOÀNG KIM ĐẠI CÁT NHẤT THÁNG
              </span>
              <span style="font-size:1.3rem;font-weight:900;color:#b45309">${bg.score}/100 Điểm (${bg.badge})</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;align-items:center">
              <div>
                <div style="font-size:1.45rem;font-weight:900;color:var(--text-main);margin-bottom:4px">
                  ${bg.dateFormatted} Dương Lịch
                </div>
                <div style="font-size:0.92rem;color:var(--brand-primary);font-weight:700">
                  ${bg.lunarFormatted} • Ngày ${bg.canChiDay} (Trực ${bg.trucName})
                </div>
                <div style="font-size:0.84rem;color:var(--text-body);margin-top:8px;line-height:1.5">
                  ${bg.reasons.map(r => `<div>• ${r}</div>`).join('')}
                </div>
              </div>

              <div style="background:#ffffff;border-radius:10px;padding:12px 16px;border:1px solid var(--border-light)">
                <div style="font-size:0.8rem;font-weight:800;color:var(--brand-primary);margin-bottom:6px">
                  ⏰ Khung Giờ Hoàng Đạo Khuyên Dùng Khởi Sự:
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                  ${bg.goodHours.map(h => `
                    <span class="chip active" style="background:#fdfaf3;border-color:var(--border-gold);color:var(--brand-primary);font-size:0.78rem">
                      ✓ ${h}
                    </span>
                  `).join('')}
                </div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">
                  💡 Tiến hành việc chính (bấm nút, cúng lễ, ký tên, khởi hành) đúng trong các khung giờ này để đón cát khí tốt nhất.
                </div>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- 4. Danh sách các ngày Đại Cát khác trong tháng -->
        <h4 style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px">
          ✨ Các Ngày Đại Cát &amp; Cát Thuận Khác Trong Tháng (${data.auspiciousDays.length} Ngày Đạt Tiêu Chuẩn):
        </h4>
        <div class="date-results-grid">
          ${data.auspiciousDays.map(d => `
            <div class="${d.cardClass}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span style="font-size:1.1rem;font-weight:900;color:var(--text-main)">${d.dateFormatted}</span>
                <span class="chip active" style="font-size:0.74rem">${d.score}đ • ${d.badge.replace('🌟 ', '').replace('✨ ', '')}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--brand-primary);font-weight:700;margin-bottom:8px">
                ${d.lunarFormatted} • ${d.canChiDay} (Trực ${d.trucName})
              </div>
              <div style="font-size:0.8rem;color:var(--text-body);display:flex;flex-direction:column;gap:3px;margin-bottom:10px">
                ${d.reasons.map(r => `<div>• ${r}</div>`).join('')}
              </div>
              <div style="border-top:1px dashed var(--border-light);padding-top:8px">
                <div style="font-size:0.74rem;font-weight:700;color:var(--text-muted);margin-bottom:4px">Giờ Hoàng Đạo:</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px">
                  ${d.goodHours.slice(0, 3).map(h => `
                    <span style="font-size:0.72rem;background:#f8fafc;padding:2px 6px;border-radius:4px;border:1px solid #e2e8f0;color:var(--text-body)">${h}</span>
                  `).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- 5. Cảnh báo các ngày xung khắc cần tránh -->
        ${data.avoidDays.length > 0 ? `
          <div style="margin-top:20px;background:#fef2f2;border-radius:12px;padding:16px 18px;border:1px solid #fee2e2">
            <h4 style="margin:0 0 8px;font-size:0.92rem;color:#dc2626">
              ⚠️ Các Ngày Xung Khắc Nặng Trong Tháng Cần Tránh Khởi Sự (${data.avoidDays.length} Ngày):
            </h4>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
              ${data.avoidDays.map(d => `
                <div style="background:#ffffff;border-radius:8px;padding:8px 12px;border:1px solid #fecaca;font-size:0.8rem">
                  <strong style="color:#991b1b">${d.dateFormatted} (${d.lunarFormatted} • ${d.canChiDay}):</strong>
                  <div style="color:var(--text-muted);margin-top:2px">${d.warnings.join(' • ')}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // 7.1G. Bản Đồ Địa Lý & Vùng Đất Vượng Mệnh (Astro-Cartography)
  function renderAstroGeoSubTool() {
    const { bazi, tuvi } = currentState;
    const geoEl = document.getElementById('subtool-astrogeo');
    if (!geoEl || !bazi) return;

    const data = AdvancedToolsEngine.calculateAstroCartography(bazi, tuvi);
    const p = data.primeGeo;
    const s = data.supportGeo;
    const c = data.cautionGeo;

    currentState.astroGeoRegion = currentState.astroGeoRegion || 'goodonly';
    const activeRegion = currentState.astroGeoRegion;
    const displayProvinces = data.provincesByRegion[activeRegion] || data.provincesByRegion.all;

    // Tỉnh thành đang được chọn để thẩm định chi tiết
    currentState.astroGeoSelectedProv = currentState.astroGeoSelectedProv || data.topProvinces[0]?.id || 'hanoi';
    const activeProvObj = data.scoredProvinces.find(pr => pr.id === currentState.astroGeoSelectedProv) || data.topProvinces[0] || data.scoredProvinces[0];

    const regionTabs = [
      { id: 'goodonly', label: `⭐ Vượng Dụng & Hỷ Thần (${data.regionCounts.goodonly})` },
      { id: 'all', label: `🇻🇳 Tất Cả 63 Tỉnh Thành (${data.regionCounts.all})` },
      { id: 'bac', label: `🏔️ Miền Bắc (${data.regionCounts.bac})` },
      { id: 'trung', label: `🌊 Miền Trung (${data.regionCounts.trung})` },
      { id: 'taynguyen', label: `🌲 Tây Nguyên (${data.regionCounts.taynguyen})` },
      { id: 'dongnambo', label: `🏙️ Đông Nam Bộ (${data.regionCounts.dongnambo})` },
      { id: 'taynambo', label: `🌾 Tây Nam Bộ (${data.regionCounts.taynambo})` }
    ];

    geoEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🗺️ Bản Đồ Địa Lý &amp; Tọa Độ Vùng Đất Vượng Mệnh (Astro-Cartography)</h3>
            <div class="school-classic">
              Khám phá tọa độ 63 Tỉnh Thành Việt Nam và Quốc Gia toàn cầu có trường khí tương sinh nuôi dưỡng 1 Dụng Thần (${data.dung1}) &amp; 1 Hỷ Thần (${data.hy1}) của bản mệnh
            </div>
          </div>
          <span class="chip active">Dụng Thần: ${data.dung1} • Hỷ Thần: ${data.hy1}</span>
        </div>

        <!-- 1. Hero Card Tổng Quan Phương Vị Quốc Tế & Toàn Cục -->
        <div class="astrogeo-hero">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">
            <div style="background:#ffffff;border-radius:12px;padding:16px 18px;border:1px solid var(--border-light);border-left:4px solid ${p.elColor};box-shadow:var(--shadow-sm)">
              <div style="font-size:0.76rem;font-weight:800;color:${p.elColor};text-transform:uppercase;letter-spacing:0.04em">
                🎯 PHƯƠNG VỊ VƯỢNG MỆNH SỐ 1 (ĐẮC 1 DỤNG THẦN ${data.dung1})
              </div>
              <div style="font-size:1.25rem;font-weight:900;color:var(--text-main);margin:6px 0">
                ${p.direction}
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                ${p.vitality}
              </div>
            </div>

            <div style="background:#ffffff;border-radius:12px;padding:16px 18px;border:1px solid var(--border-light);border-left:4px solid ${s.elColor};box-shadow:var(--shadow-sm)">
              <div style="font-size:0.76rem;font-weight:800;color:${s.elColor};text-transform:uppercase;letter-spacing:0.04em">
                ✨ PHƯƠNG VỊ TRỢ LỰC SỐ 2 (ĐẮC 1 HỶ THẦN ${data.hy1})
              </div>
              <div style="font-size:1.25rem;font-weight:900;color:var(--text-main);margin:6px 0">
                ${s.direction}
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                ${s.vitality}
              </div>
            </div>
          </div>

          <div style="margin-top:14px;padding:10px 14px;background:#fef2f2;border-radius:8px;font-size:0.83rem;border:1px solid #fee2e2">
            <strong style="color:#dc2626">⚠️ Phương Vị Cần Thận Trọng (${c.direction}):</strong>
            <span style="color:var(--text-body)"> Mang hành Kỵ Thần (${data.ky1}), dễ tạo áp lực tâm lý hoặc hao tổn nếu đầu tư mạo hiểm mà không có kế hoạch phòng thủ kỹ lưỡng.</span>
          </div>
        </div>

        <!-- 2. TOP TỈNH THÀNH ĐẠI CÁT VƯỢNG MỆNH NHẤT VIỆT NAM CHO ĐƯƠNG SỐ -->
        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:20px;margin-bottom:20px;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
            <div>
              <span style="font-size:0.75rem;font-weight:800;color:#15803d;text-transform:uppercase;letter-spacing:0.06em">TOP TỌA ĐỘ VÀNG VIỆT NAM</span>
              <h3 style="margin:2px 0 0;font-size:1.15rem;color:var(--brand-primary)">
                🏆 Top Tỉnh Thành Đại Cát Vượng Mệnh Nhất Việt Nam
              </h3>
            </div>
            <span class="chip" style="background:#f0fdf4;color:#15803d;border-color:#bbf7d0">
              Đồng điệu trực tiếp Dụng Thần ${data.dung1} &amp; Hỷ Thần ${data.hy1}
            </span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px">
            ${data.topProvinces.slice(0, 6).map(prov => `
              <div class="prov-card ${prov.rank === 'prime' ? 'prov-card-prime' : 'prov-card-support'}" style="cursor:pointer" onclick="App.inspectProvince('${prov.id}')" title="Bấm để xem thẩm định chi tiết">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                    <span style="font-size:1.1rem;font-weight:900;color:var(--text-heading)">
                      ${prov.icon} ${prov.name}
                    </span>
                    <span class="chip ${prov.rank === 'prime' ? 'active' : ''}" style="font-size:0.75rem;font-weight:800">
                      ${prov.score} Điểm
                    </span>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
                    <span style="font-size:0.74rem;background:#f1f5f9;padding:2px 8px;border-radius:10px;color:var(--text-muted);font-weight:700">${prov.regionName}</span>
                    <span style="font-size:0.74rem;font-weight:800;color:${prov.color}">Hành ${prov.element} ${prov.subElement ? '• ' + prov.subElement : ''}</span>
                  </div>
                  <div class="prov-score-track">
                    <div class="prov-score-fill" style="width:${prov.score}%;background:${prov.color}"></div>
                  </div>
                  <div style="font-size:0.78rem;color:var(--text-muted);margin:6px 0 4px">
                    <strong>💼 Thế mạnh:</strong> ${prov.strengths}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:8px;border-top:1px dashed var(--border-light)">
                  <span style="font-size:0.73rem;font-weight:700;color:${prov.color}">${prov.matchTag.split(' (')[0]}</span>
                  <span style="font-size:0.74rem;color:var(--brand-primary);font-weight:700">Xem chi tiết ➤</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 3. KHUNG TRA CỨU & THẨM ĐỊNH CHI TIẾT TỪNG TỈNH THÀNH (INSPECTOR) -->
        <div class="prov-inspector-card" id="prov-inspector-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;border-bottom:1px solid rgba(217,119,6,0.25);padding-bottom:10px">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:1.3rem">🔍</span>
              <div>
                <strong style="font-size:0.95rem;color:var(--brand-primary)">Tra Cứu &amp; Thẩm Định Phong Thủy Địa Lý 63 Tỉnh Thành:</strong>
                <div style="font-size:0.78rem;color:var(--text-muted)">Chọn bất kỳ tỉnh thành nào dưới đây để xem mức độ tương sinh bản mệnh</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <label for="sel-astrogeo-prov" style="font-size:0.8rem;font-weight:700;color:var(--text-heading)">Chọn tỉnh thành:</label>
              <select id="sel-astrogeo-prov" class="form-control" style="padding:5px 12px;font-size:0.84rem;width:auto;min-width:200px" onchange="App.inspectProvince(this.value)">
                ${data.scoredProvinces.map(pr => `
                  <option value="${pr.id}" ${pr.id === activeProvObj.id ? 'selected' : ''}>
                    ${pr.icon} ${pr.name} — ${pr.score}đ (${pr.element})
                  </option>
                `).join('')}
              </select>
            </div>
          </div>

          <!-- Chi tiết tỉnh đang chọn -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:center">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <span style="font-size:2rem">${activeProvObj.icon}</span>
                <div>
                  <h3 style="margin:0;font-size:1.35rem;color:var(--text-heading)">
                    ${activeProvObj.name}
                  </h3>
                  <div style="font-size:0.8rem;color:var(--text-muted);font-weight:600">
                    Khu vực: <strong>${activeProvObj.regionName}</strong> • Ngũ Hành đất đai: <strong style="color:${activeProvObj.color}">${activeProvObj.element}</strong> (Bổ trợ: ${activeProvObj.subElement})
                  </div>
                </div>
              </div>

              <div style="background:#ffffff;padding:10px 14px;border-radius:10px;border:1px solid var(--border-light);margin-bottom:10px">
                <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:4px">
                  <span style="color:${activeProvObj.color}">${activeProvObj.matchTag}</span>
                  <span style="color:var(--brand-primary)">${activeProvObj.score}/100 Điểm</span>
                </div>
                <div class="prov-score-track" style="margin:0">
                  <div class="prov-score-fill" style="width:${activeProvObj.score}%;background:${activeProvObj.color}"></div>
                </div>
              </div>

              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
                ${activeProvObj.advice}
              </div>
            </div>

            <div style="background:#ffffff;border-radius:12px;padding:16px;border:1px solid var(--border-light);box-shadow:var(--shadow-sm);display:flex;flex-direction:column;gap:8px">
              <div style="font-size:0.84rem">
                <strong>🏭 Lĩnh vực &amp; Ngành nghề vượng khí:</strong>
                <div style="color:var(--text-main);margin-top:2px">${activeProvObj.strengths}</div>
              </div>
              <div style="font-size:0.84rem;padding-top:6px;border-top:1px dashed var(--border-light)">
                <strong>🧭 Định vị phong thủy khi đến ${activeProvObj.name}:</strong>
                <div style="color:var(--text-body);margin-top:2px">
                  Nên chọn phòng làm việc và hướng ban công / cửa sổ quay về hướng <strong>${p.shortDir}</strong> hoặc <strong>${s.shortDir}</strong> để đón sinh khí tương hợp.
                </div>
              </div>
              <div style="font-size:0.82rem;color:var(--text-muted);padding-top:6px;border-top:1px dashed var(--border-light)">
                ℹ️ ${activeProvObj.desc}
              </div>
            </div>
          </div>
        </div>

        <!-- 4. BỘ LỌC VÙNG MIỀN & DANH SÁCH 63 TỈNH THÀNH VIỆT NAM -->
        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:20px;margin-bottom:20px;box-shadow:var(--shadow-sm)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
            <h4 style="margin:0;font-size:1.05rem;font-weight:800;color:var(--brand-primary)">
              🇻🇳 Khám Phá Địa Khí Toàn Diện 63 Tỉnh Thành Việt Nam:
            </h4>
            <span style="font-size:0.78rem;color:var(--text-muted)">Bấm vào bất kỳ tỉnh nào để xem phân tích chi tiết</span>
          </div>

          <!-- Thanh nút lọc vùng miền -->
          <div class="province-filter-bar">
            ${regionTabs.map(rt => `
              <button type="button" class="province-filter-btn ${activeRegion === rt.id ? 'active' : ''}" onclick="App.changeAstroGeoRegion('${rt.id}')">
                ${rt.label}
              </button>
            `).join('')}
          </div>

          <!-- Lưới tỉnh thành theo bộ lọc -->
          <div class="province-grid-cards">
            ${displayProvinces.map(prov => {
              const isSelected = prov.id === activeProvObj.id;
              return `
                <div class="prov-card ${prov.rank === 'prime' ? 'prov-card-prime' : (prov.rank === 'support' ? 'prov-card-support' : (prov.rank === 'caution' ? 'prov-card-caution' : ''))}" style="${isSelected ? 'border-color:var(--brand-primary);box-shadow:0 0 0 2px rgba(180,83,9,0.25)' : ''};cursor:pointer" onclick="App.inspectProvince('${prov.id}')">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                      <strong style="font-size:0.95rem;color:var(--text-heading)">${prov.icon} ${prov.name}</strong>
                      <span class="chip ${prov.score >= 85 ? 'active' : ''}" style="font-size:0.72rem;padding:2px 6px">${prov.score}đ</span>
                    </div>
                    <div style="display:flex;gap:6px;font-size:0.72rem;margin-bottom:6px">
                      <span style="color:var(--text-muted)">${prov.regionName}</span>
                      <span style="font-weight:700;color:${prov.color}">• Hành ${prov.element}</span>
                    </div>
                    <div style="font-size:0.76rem;color:var(--text-body);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">
                      ${prov.strengths}
                    </div>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:6px;border-top:1px dashed var(--border-light)">
                    <span style="font-size:0.72rem;font-weight:700;color:${prov.color}">${prov.matchTag.split(' (')[0]}</span>
                    <span style="font-size:0.72rem;color:var(--brand-primary);font-weight:700">${isSelected ? '✓ Đang chọn' : 'Thẩm định ➤'}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 5. 4 PHÂN HỆ GỢI Ý THEO MỤC TIÊU CUỘC SỐNG (VIỆT NAM & THẾ GIỚI) -->
        <h4 style="font-size:1.05rem;font-weight:800;color:var(--brand-primary);margin-bottom:12px">
          🧭 Gợi Ý Tọa Độ Địa Lý Theo 4 Nhu Cầu Trọng Yếu:
        </h4>
        <div class="astrogeo-grid" style="margin-top:0;margin-bottom:20px">
          ${data.goals.map(g => `
            <div class="astrogeo-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span style="font-size:0.96rem;font-weight:900;color:var(--brand-primary)">${g.title}</span>
                <span class="chip active" style="font-size:0.72rem">${g.badge}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);margin-bottom:10px;line-height:1.55">
                ${g.advice}
              </div>
              <div style="margin-bottom:8px">
                <div style="font-size:0.76rem;font-weight:800;color:#15803d;margin-bottom:4px">🇻🇳 Tỉnh Thành Đắc Lợi Tại Việt Nam:</div>
                <div style="display:flex;flex-wrap:wrap">
                  ${g.citiesVN.split(', ').map(c => `<span class="astrogeo-tag-pill" style="border-color:#bbf7d0;background:#f0fdf4;color:#15803d;font-weight:800">${c}</span>`).join('')}
                </div>
              </div>
              <div>
                <div style="font-size:0.76rem;font-weight:800;color:#0284c7;margin-bottom:4px">🌐 Quốc Gia / Vùng Quốc Tế Đắc Lợi:</div>
                <div style="display:flex;flex-wrap:wrap">
                  ${g.countriesWorld.split(', ').map(w => `<span class="astrogeo-tag-pill" style="border-color:#bae6fd;background:#f0f9ff;color:#0284c7">${w}</span>`).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- 6. Hướng dẫn Kích Hoạt Khí Trường Khi Đến Vùng Đất Mới -->
        <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid var(--brand-primary);border-radius:12px;padding:18px 20px;box-shadow:var(--shadow-sm)">
          <div style="font-size:0.9rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            💡 Bí Quyết Tiếp Nạp Địa Khí Khi Đặt Chân Đến Thành Phố / Quốc Gia Mới:
          </div>
          <div style="font-size:0.85rem;color:var(--text-body);line-height:1.65;display:flex;flex-direction:column;gap:6px">
            <div>• <strong>Uống Nước &amp; Đi Chân Trần:</strong> Trong 24h đầu tiên, uống đủ nước khoáng tại địa phương và đi chân trần trên bãi cỏ hoặc bãi biển 15 phút để cơ thể đồng điệu từ trường đất.</div>
            <div>• <strong>Bài Trí Nơi Ở Tạm / Phòng Khách Sạn:</strong> Hướng giường ngủ quay về hướng <strong>${p.shortDir}</strong> hoặc <strong>${s.shortDir}</strong> để giấc ngủ sâu, hồi phục nguyên khí nhanh chóng.</div>
            <div>• <strong>Trang Phục Khởi Đầu:</strong> Ngày đầu tiên phỏng vấn hoặc ký kết hợp đồng tại vùng đất mới, mặc trang phục mang màu sắc hành <strong>1 Dụng Thần (${data.dung1})</strong> để kích hoạt sự tự tin và thiện cảm từ đối tác địa phương.</div>
          </div>
        </div>
      </div>
    `;
  }

  // 7.1H. Trợ Lý AI Vấn Đáp Mệnh Lý Thông Minh (In-App AI Metaphysics Advisor)
  function renderAIChatAdvisorSubTool() {
    const { bazi, tuvi } = currentState;
    const aiEl = document.getElementById('subtool-aiadvisor');
    if (!aiEl || !bazi) return;

    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';

    const quickPrompts = [
      '💰 Năm 2026 Bính Ngọ tôi có cơ hội tài chính nào lớn?',
      '💼 Lĩnh vực nghề nghiệp nào hợp nhất với Dụng Thần của tôi?',
      '💍 Tình duyên & hôn nhân của tôi cần lưu ý điều gì?',
      '🏠 Tôi có hợp mua nhà / đầu tư bất động sản không?',
      '🧘 Sức khỏe & tạng phủ của tôi cần dưỡng sinh ra sao?'
    ];

    aiEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>💬 Trợ Lý AI Vấn Đáp Mệnh Lý Thông Minh (AI Metaphysics Advisor)</h3>
            <div class="school-classic">
              Đàm thoại trực tiếp bằng ngôn ngữ tự nhiên, luận giải chuyên sâu dựa trên chính xác Bát Tự, Tử Vi, 1 Dụng Thần (${dung1}) &amp; Lưu Niên 2026 của bạn
            </div>
          </div>
          <span class="chip active">AI Cố Vấn 24/7</span>
        </div>

        <div class="ai-chat-card">
          <!-- Cấu hình API Key (Tùy chọn) -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 12px;background:#fdfaf3;border-radius:10px;border:1px solid var(--border-gold)">
            <span style="font-size:0.78rem;font-weight:700;color:var(--brand-primary)">
              🔑 Kết nối Gemini API Key (Tùy chọn - Mặc định hệ thống dùng Engine Chuyên Gia nội tại):
            </span>
            <div style="display:flex;gap:6px">
              <input type="password" id="inp-gemini-key" class="form-control" placeholder="Dán Gemini API Key (AIza...)" value="${currentState.geminiApiKey || ''}" style="max-width:230px;padding:4px 8px;font-size:0.78rem">
              <button type="button" class="btn" style="padding:4px 10px;font-size:0.78rem" onclick="App.setGeminiApiKey()">Lưu Key</button>
            </div>
          </div>

          <!-- Lịch sử Chat -->
          <div class="ai-chat-messages" id="ai-chat-messages">
            ${currentState.aiChatHistory.map(m => `
              <div class="ai-msg ${m.role === 'user' ? 'ai-msg-user' : 'ai-msg-assistant'}">
                ${m.role === 'assistant' ? formatBold(m.text) : m.text}
              </div>
            `).join('')}
          </div>

          <!-- Gợi ý câu hỏi nhanh -->
          <div>
            <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:6px">
              ⚡ Gợi ý câu hỏi trọng điểm:
            </div>
            <div class="ai-quick-prompts">
              ${quickPrompts.map(p => `
                <button type="button" class="ai-prompt-btn" onclick="App.askQuickAIPrompt('${p}')">
                  ${p}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Thanh nhập câu hỏi -->
          <div class="ai-input-row">
            <input type="text" id="inp-ai-chat" class="form-control" placeholder="Nhập câu hỏi mệnh lý của bạn (VD: Năm nay tôi có nên chuyển việc?)..." style="font-size:0.9rem" onkeypress="if(event.key==='Enter') App.sendAIMessage()">
            <button type="button" class="btn btn-primary" id="btn-ai-send" onclick="App.sendAIMessage()">
              Gửi Câu Hỏi ➤
            </button>
          </div>
        </div>
      </div>
    `;

    setTimeout(() => {
      const box = document.getElementById('ai-chat-messages');
      if (box) box.scrollTop = box.scrollHeight;
    }, 50);
  }

  // 7.1I. Thẩm Định Nhân Tướng Học Tương Hợp Mệnh Lý (Face & Physiognomy Synergy)
  function renderPhysiognomySubTool() {
    const { bazi, tuvi } = currentState;
    const physEl = document.getElementById('subtool-physiognomy');
    if (!physEl || !bazi) return;

    const shape = currentState.physioFaceShape || 'oval';
    const data = AdvancedToolsEngine.analyzePhysiognomySynergy(bazi, shape);

    physEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🧬 Thẩm Định Nhân Tướng Học Tương Hợp Mệnh Lý (Tướng Tùy Tâm Sinh)</h3>
            <div class="school-classic">
              Đối chiếu hình thái khuôn mặt Ngũ Hành và thần sắc 5 cung tài lộc với 1 Dụng Thần (${data.curFace.el}) để tu dưỡng phong thái tụ tài
            </div>
          </div>
          <span class="chip active">Điểm Tương Hợp: ${data.synergyScore}/100</span>
        </div>

        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:18px;margin-bottom:18px;box-shadow:var(--shadow-sm)">
          <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
            👤 1. Chọn Dáng Mặt Gần Nhất Với Bạn:
          </div>
          <div class="face-selector-grid">
            ${Object.entries(data.FACE_TYPES).map(([k, f]) => `
              <div class="face-card-btn ${shape === k ? 'active' : ''}" onclick="App.selectFaceShape('${k}')">
                <div style="font-size:1.6rem;margin-bottom:4px">${k === 'oval' ? '🥚' : (k === 'square' ? '🧱' : (k === 'round' ? '🌕' : (k === 'triangle' ? '📐' : '🏛️')))}</div>
                <div style="font-size:0.85rem;font-weight:800;color:var(--text-main)">${f.name.split(' (')[0]}</div>
                <div style="font-size:0.75rem;color:var(--brand-primary);font-weight:700">(${f.el})</div>
              </div>
            `).join('')}
          </div>

          <!-- Hero Tương Hợp -->
          <div style="background:#fdfaf3;border:1px solid var(--border-gold);border-radius:12px;padding:16px 18px;margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <span style="font-size:0.96rem;font-weight:900;color:var(--brand-primary)">
                ${data.curFace.name}
              </span>
              <span class="chip active">${data.synergyScore} Điểm Tương Sinh</span>
            </div>
            <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
              <div>• <strong>Đặc tính tướng pháp:</strong> ${data.curFace.desc}</div>
              <div style="margin-top:4px">${formatBold(data.synergyDesc)}</div>
              <div style="margin-top:4px">• <strong>Lời khuyên phong thái &amp; kiểu tóc:</strong> ${data.curFace.styleAdvice}</div>
            </div>
          </div>

          <!-- 5 Cung Vị Khí Sắc Tài Lộc -->
          <h4 style="font-size:0.92rem;font-weight:800;color:var(--brand-primary);margin-bottom:10px">
            🌟 2. Quan Sát Khí Sắc 5 Cung Trọng Điểm Trên Gương Mặt:
          </h4>
          <div class="face-zone-grid">
            ${data.zones.map(z => `
              <div class="face-zone-box">
                <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:4px">
                  ${z.name}
                </div>
                <div style="font-size:0.75rem;font-weight:700;color:#0f766e;margin-bottom:4px">
                  (${z.palace})
                </div>
                <div style="font-size:0.8rem;color:var(--text-body);line-height:1.5">
                  ${z.meaning}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 7.1J. Nhật Ký Nghiệm Lý & Đo Lường Vận Khí (Personal Luck Tracker & Backtesting)
  function renderLuckJournalSubTool() {
    const { bazi } = currentState;
    const jEl = document.getElementById('subtool-luckjournal');
    if (!jEl || !bazi) return;

    let entries = [];
    try {
      entries = JSON.parse(localStorage.getItem('hk_luck_journal_v1') || '[]');
    } catch (e) {}

    const curRating = currentState.luckJournalRating || 8;
    const todayStr = new Date().toISOString().slice(0, 10);

    const starsHtml = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => `
      <button type="button" class="journal-star-btn ${s <= curRating ? 'active' : ''}" onclick="App.setJournalRating(${s})" title="${s} điểm">
        ★
      </button>
    `).join('');

    jEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>📈 Nhật Ký Nghiệm Lý &amp; Đo Lường Vận Khí (Personal Luck Tracker)</h3>
            <div class="school-classic">
              Ghi chú &amp; chấm điểm trải nghiệm thực tế mỗi ngày để so khớp với dự báo thuật toán, đúc kết quy luật cá nhân
            </div>
          </div>
          <span class="chip active">${entries.length} Mục Đã Ghi Chép</span>
        </div>

        <div class="luck-journal-card">
          <!-- Khung Ghi Chép Hôm Nay -->
          <div style="background:#fdfcf9;border:1px solid var(--border-gold);border-radius:12px;padding:16px 18px;margin-bottom:18px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <span style="font-size:0.9rem;font-weight:800;color:var(--brand-primary)">
                📝 Chấm Điểm Mức Độ Thuận Lợi Hôm Nay (${todayStr}):
              </span>
              <strong style="font-size:1.1rem;color:var(--brand-primary)">${curRating} / 10 Điểm</strong>
            </div>
            <div style="margin-bottom:10px">${starsHtml}</div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <input type="text" id="inp-journal-note" class="form-control" placeholder="Ghi chú nhanh sự kiện hôm nay (VD: Ký được hợp đồng lớn, đàm phán thành công, tiền về...)" style="flex:1;min-width:240px;font-size:0.86rem">
              <button type="button" class="btn btn-primary" onclick="App.saveJournalEntry()">
                💾 Lưu Vào Nhật Ký
              </button>
            </div>
          </div>

          <!-- Danh sách Lịch Sử -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h4 style="margin:0;font-size:0.92rem;font-weight:800;color:var(--brand-primary)">
              📜 Lịch Sử Nghiệm Lý Đã Lưu:
            </h4>
            <span style="font-size:0.78rem;color:var(--text-muted)">Dữ liệu được lưu an toàn trên trình duyệt của bạn</span>
          </div>

          <div class="journal-history-list">
            ${entries.length > 0 ? entries.map((en, idx) => `
              <div class="journal-entry-card">
                <div>
                  <div style="font-size:0.82rem;font-weight:800;color:var(--text-main)">
                    📅 ${en.date} &nbsp;•&nbsp; <span style="color:#d97706">${'★'.repeat(en.rating)}</span> <span style="color:var(--text-muted)">(${en.rating}/10đ)</span>
                  </div>
                  <div style="font-size:0.84rem;color:var(--text-body);margin-top:2px">
                    ${en.note ? formatBold(en.note) : '<span style="color:var(--text-muted);font-style:italic">Không có ghi chú</span>'}
                  </div>
                </div>
                <button type="button" class="btn" style="padding:2px 8px;font-size:0.75rem;color:#dc2626;border-color:#fca5a5" onclick="App.deleteJournalEntry(${idx})">
                  ✕ Xóa
                </button>
              </div>
            `).join('') : '<div style="text-align:center;padding:24px;color:var(--text-muted);font-size:0.86rem">Chưa có bản ghi nào. Hãy chấm điểm cho ngày hôm nay ở ô bên trên!</div>'}
          </div>
        </div>
      </div>
    `;
  }

  // 7.1K. Áp Mặt Bằng Phong Thủy Căn Hộ & Nhà Ở (Floorplan Feng Shui Overlay)
  function renderFloorplanSubTool() {
    const { bazi, tuvi } = currentState;
    const fpEl = document.getElementById('subtool-floorplan');
    if (!fpEl || !bazi) return;

    const dir = currentState.floorplanDir || 'Nam';
    const data = AdvancedToolsEngine.calculateFloorplanFengShui(bazi, dir, tuvi);

    fpEl.innerHTML = `
      <div class="deep-school-block">
        <div class="deep-school-header">
          <div>
            <h3>🏠 Áp Mặt Bằng Phong Thủy Căn Hộ &amp; Nhà Ở (Floorplan Feng Shui Overlay)</h3>
            <div class="school-classic">
              Phân tích chuyên sâu theo từng hướng cửa chính Bát Trạch &amp; Cửu Tinh, chỉ rõ khí khẩu nạp khí, vị trí Bếp (Tọa Hung Hướng Cát), phòng ngủ, bàn làm việc và pháp cụ hóa giải
            </div>
          </div>
          <span class="chip active">${data.kuaName} • ${data.menhGroup}</span>
        </div>

        <div style="background:#ffffff;border:1px solid var(--border-light);border-radius:14px;padding:20px;margin-bottom:18px;box-shadow:var(--shadow-sm)">
          <!-- 1. BỘ CHỌN 8 HƯỚNG CỬA CHÍNH (ĐỘNG THEO BÁT TRẠCH) -->
          <div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border-light)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
              <div style="font-size:0.95rem;font-weight:800;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
                <span>🧭 Chọn Hướng Cửa Chính Căn Hộ / Nhà Bạn:</span>
                <span style="font-size:0.78rem;font-weight:600;color:var(--text-muted);background:#f8fafc;padding:2px 8px;border-radius:12px;border:1px solid var(--border-light)">
                  Cung Mệnh: <strong>${data.kuaName} (${data.menhGroup.split(' (')[0]})</strong>
                </span>
              </div>
              <span style="font-size:0.78rem;color:var(--text-muted)">Bấm vào bất kỳ hướng nào để xem luận giải riêng cho hướng đó</span>
            </div>

            <!-- Các nút 8 hướng -->
            <div class="floorplan-directions-grid" style="display:flex;gap:8px;flex-wrap:wrap">
              ${data.allDirectionsData.map(d => {
                const isSelected = dir === d.id;
                return `
                  <button type="button" class="btn ${isSelected ? 'btn-primary' : ''}" style="font-size:0.8rem;padding:6px 12px;border-radius:20px;display:inline-flex;align-items:center;gap:6px;border:1px solid ${isSelected ? 'var(--brand-primary)' : (d.isGood ? '#86efac' : '#fca5a5')};background:${isSelected ? 'var(--brand-primary)' : (d.isGood ? '#f0fdf4' : '#fff5f5')};color:${isSelected ? '#ffffff' : (d.isGood ? '#15803d' : '#b91c1c')};cursor:pointer;transition:all 0.15s ease" onclick="App.changeFloorplanDirection('${d.id}')">
                    <span>${d.icon} ${d.label}</span>
                    <span style="font-size:0.7rem;padding:1px 6px;border-radius:10px;background:${isSelected ? 'rgba(255,255,255,0.25)' : (d.isGood ? '#dcfce7' : '#fee2e2')};color:${isSelected ? '#ffffff' : (d.isGood ? '#166534' : '#991b1b')};font-weight:700">
                      ${d.star} ${d.isGood ? '✦' : '✖'}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 2. THẺ LUẬN GIẢI TỔNG QUAN KHÍ KHẨU CỬA CHÍNH ĐANG CHỌN (HERO CARD) -->
          <div style="background:${data.doorStar.isGood ? 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)' : 'linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)'};border:1.5px solid ${data.doorStar.isGood ? '#86efac' : '#fcd34d'};border-radius:14px;padding:20px;margin-bottom:20px;box-shadow:var(--shadow-sm)">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:12px">
              <div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                  <span style="font-size:1.6rem">${data.doorMeta.icon}</span>
                  <div>
                    <h4 style="margin:0;font-size:1.2rem;font-weight:900;color:var(--brand-primary)">
                      Cửa Chính Hướng ${data.doorMeta.name} (${data.doorMeta.trigram} — ${data.doorMeta.degrees})
                    </h4>
                    <div style="font-size:0.82rem;color:var(--text-muted);font-weight:600;margin-top:2px">
                      🛡️ Thế Nhà: <strong>${data.doorMeta.tọaHuong}</strong> &nbsp;•&nbsp; Ngũ Hành Khí Môn: <strong style="color:${data.doorMeta.color}">Hành ${data.doorMeta.element}</strong>
                    </div>
                  </div>
                </div>
                <div style="font-size:0.85rem;color:var(--text-body);margin-top:6px;line-height:1.55">
                  ${data.doorMeta.tọaHuongDesc}
                </div>
              </div>

              <div style="text-align:right">
                <span class="chip ${data.doorStar.isGood ? 'active' : ''}" style="font-size:0.82rem;padding:6px 12px;font-weight:800;background:${data.doorStar.isGood ? '#15803d' : '#b45309'};color:#ffffff">
                  ${data.doorStar.level.toUpperCase()} • ${data.doorStar.star.toUpperCase()}
                </span>
                <div style="font-size:0.8rem;font-weight:800;color:var(--brand-primary);margin-top:4px">
                  Chỉ Số Cát Khí: ${data.doorStar.score}/100đ
                </div>
              </div>
            </div>

            <!-- Tương quan Ngũ Hành Khí Cửa với 1 Dụng Thần & 1 Hỷ Thần -->
            <div style="background:#ffffff;border:1px solid var(--border-gold);border-radius:10px;padding:12px 14px;margin-top:12px">
              <div style="font-size:0.86rem;font-weight:800;color:var(--brand-primary);margin-bottom:4px">
                ${data.elRelTitle}
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                ${formatBold(data.elRelText)}
              </div>
            </div>
          </div>

          <!-- 3. BẢNG 4 TRỤ CỘT LUẬN GIẢI CHUYÊN SÂU THEO HƯỚNG CỬA -->
          <div style="margin-bottom:20px">
            <h4 style="margin:0 0 12px;font-size:1.05rem;font-weight:800;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
              <span>📊 Tác Động Của Hướng Cửa Này Lên 4 Trụ Cột Đời Sống:</span>
            </h4>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:12px">
              <!-- Tài Vận -->
              <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid #15803d;border-radius:10px;padding:14px">
                <div style="font-size:0.88rem;font-weight:800;color:#15803d;margin-bottom:6px">
                  💰 I. Tài Vận, Tiền Bạc &amp; Dòng Tiền:
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                  ${formatBold(data.interp.financial)}
                </div>
              </div>

              <!-- Quan Lộ -->
              <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid #0284c7;border-radius:10px;padding:14px">
                <div style="font-size:0.88rem;font-weight:800;color:#0284c7;margin-bottom:6px">
                  🚀 II. Quan Lộ, Sự Nghiệp &amp; Thăng Tiến:
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                  ${formatBold(data.interp.career)}
                </div>
              </div>

              <!-- Gia Đạo -->
              <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid #b45309;border-radius:10px;padding:14px">
                <div style="font-size:0.88rem;font-weight:800;color:#b45309;margin-bottom:6px">
                  🏡 III. Gia Đạo, Tình Duyên &amp; Hòa Thuận:
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                  ${formatBold(data.interp.family)}
                </div>
              </div>

              <!-- Sức Khỏe -->
              <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid #7c3aed;border-radius:10px;padding:14px">
                <div style="font-size:0.88rem;font-weight:800;color:#7c3aed;margin-bottom:6px">
                  🩺 IV. Sức Khỏe, Thần Khí &amp; Giấc Ngủ:
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                  ${formatBold(data.interp.health)}
                </div>
              </div>
            </div>
          </div>

          <!-- 4. LƯỚI 3X3 SƠ ĐỒ MẶT BẰNG ĐỘNG (ĐÁNH DẤU CHÍNH XÁC VỊ TRÍ CỬA & TỌA NHÀ) -->
          <div style="margin-bottom:20px;padding-top:14px;border-top:1px solid var(--border-light)">
            <div style="text-align:center;margin-bottom:12px">
              <div style="font-size:0.95rem;font-weight:800;color:var(--brand-primary)">
                🏛️ SƠ ĐỒ 9 CUNG BÁT TRẠCH PHÂN BỔ PHÒNG ỐC THEO HƯỚNG CỬA ĐANG CHỌN:
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">
                Ô viền vàng đậm là vị trí <strong>Cửa Chính</strong>; Ô viền nét đứt là vị trí <strong>Tọa Nhà (Lưng nhà)</strong>
              </div>
            </div>

            <div class="floorplan-grid-3x3">
              ${data.GRID_CELLS.map(c => {
                let cellClass = 'floorplan-cell';
                if (c.id === 'C') {
                  cellClass += ' cell-center';
                } else if (c.isDoor) {
                  cellClass += ' cell-door';
                } else if (c.isToa) {
                  cellClass += ' cell-toa';
                } else if (c.isGood) {
                  cellClass += ' cell-good';
                } else {
                  cellClass += ' cell-bad';
                }

                return `
                  <div class="${cellClass}">
                    ${c.badge ? `
                      <div style="font-size:0.68rem;font-weight:800;padding:1px 6px;border-radius:8px;margin-bottom:4px;display:inline-block;background:${c.isDoor ? '#b45309' : (c.isToa ? '#475569' : (c.isGood ? '#0f766e' : '#dc2626'))};color:#ffffff">
                        ${c.badge}
                      </div>
                    ` : ''}
                    <div style="font-size:0.75rem;font-weight:800;color:${c.isGood ? '#0f766e' : '#dc2626'}">
                      ${c.isGood ? '✦ ' + c.star : '✖ ' + c.star}
                    </div>
                    <div style="font-size:0.9rem;font-weight:900;color:var(--text-main);margin:2px 0">
                      ${c.name.split(' (')[0]}
                    </div>
                    <div style="font-size:0.74rem;color:var(--text-muted);line-height:1.35;margin-top:4px">
                      ${c.usage}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 4.5. CẨM NANG AN VỊ DƯƠNG TRẠCH TAM YẾU & TÂM LINH CÁ NHÂN HÓA -->
          ${Array.isArray(data.sacredPlacements) && data.sacredPlacements.length > 0 ? `
            <div style="margin-top:20px;padding:18px;border-radius:14px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 100%);border:2px solid var(--border-gold);box-shadow:var(--shadow-sm)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
                <div>
                  <h4 style="margin:0;font-size:1.02rem;font-weight:900;color:var(--brand-primary)">
                    🙏 Cẩm Nang An Vị "Dương Trạch Tam Yếu &amp; Tâm Linh" Theo Tuổi Gia Chủ (Can Năm ${bazi.pillars.year.can} • Cung ${data.kuaName})
                  </h4>
                  <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px">
                    Chỉ rõ vị trí đặt và hướng nhìn chuẩn cho <strong>Bàn Thờ Gia Tiên, Bàn Thờ Thần Tài – Thổ Địa, Bếp Nấu</strong> và <strong>Giường Ngủ / Bàn Làm Việc</strong>
                  </div>
                </div>
                <span class="chip active" style="font-size:0.75rem">Bát Trạch: ${data.kuaName} • 1 Dụng Thần: ${data.dung1}</span>
              </div>

              <div class="deep-domains-grid">
                ${data.sacredPlacements.map(sp => `
                  <div class="domain-box" style="border-left:4px solid ${sp.color};background:#ffffff">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                      <h4 style="color:${sp.color};margin:0;font-size:0.9rem">${sp.icon} ${sp.title}</h4>
                      <span class="chip" style="background:${sp.color};color:#fff;font-size:0.7rem;padding:2px 8px">${sp.badge}</span>
                    </div>
                    <p style="font-size:0.82rem;margin:0 0 6px;line-height:1.55">${formatBold(sp.bestPositions)}</p>
                    <div style="font-size:0.78rem;color:#0f766e;background:#f0fdfa;padding:6px 8px;border-radius:6px;line-height:1.45">${formatBold(sp.rules)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- 5. PHÁP CỤ & GIẢI PHÁP PHONG THỦY CÁ NHÂN HÓA CHO HƯỚNG CỬA NÀY -->
          <div style="margin-top:22px;padding:18px 20px;background:#fdfcf9;border:1px solid var(--border-gold);border-radius:12px;box-shadow:var(--shadow-sm)">
            <h4 style="margin:0 0 12px;font-size:0.98rem;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
              <span>💡 Kế Sách Bố Trí Phong Thủy Tối Ưu Cho Cửa Hướng ${data.doorMeta.name}:</span>
            </h4>
            <div style="display:flex;flex-direction:column;gap:10px">
              <!-- Thảm Cửa -->
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6;padding-bottom:8px;border-bottom:1px dashed var(--border-light)">
                🚪 <strong>Màu Sắc Thảm Đón Khí Cửa Chính:</strong> Nên trải thảm màu <strong>${data.rugAdvice.color}</strong>. Lý do ngũ hành: ${data.rugAdvice.rationale}
              </div>

              <!-- Bếp Nấu -->
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6;padding-bottom:8px;border-bottom:1px dashed var(--border-light)">
                🍳 <strong>Nguyên Tắc Bếp Nấu Chế Sát (Bát Trạch Bí Pháp):</strong> ${formatBold(data.interp.kitchenAdvice)}
              </div>

              <!-- Tiền Sảnh / Huyền Quan -->
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6;padding-bottom:8px;border-bottom:1px dashed var(--border-light)">
                🏺 <strong>Bài Trí Huyền Quan &amp; Tiền Sảnh:</strong> ${formatBold(data.interp.remedyAction)}
              </div>

              <!-- Căn Hộ Chung Cư vs Nhà Phố -->
              <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
                🏢 <strong>Lưu Ý Theo Loại Hình Nhà Ở:</strong>
                <ul style="margin:4px 0 0 18px;padding:0">
                  <li><strong>Đối với Căn Hộ Chung Cư:</strong> Cửa chính là nơi nạp nhân khí và quản lý dòng người ra vào, còn ban công phòng khách là Minh Đường nạp thiên khí. Cần giữ cả hai khu vực luôn thông thoáng, sạch sẽ, không phơi quần áo chắn tầm nhìn ban công.</li>
                  <li><strong>Đối với Nhà Phố / Biệt Thự:</strong> Tuyệt đối tránh để cổng chính và cửa nhà thẳng tắp thông một đường ra cửa sau (thế Xuyên Tâm Sát hao tài). Hãy bố trí bậc tam cấp hoặc bình phong nhẹ để luồng khí đi theo đường lượn sóng chữ S tụ tài.</li>
                </ul>
              </div>
            </div>

            <!-- Khẩu Quyết Phong Thủy -->
            <div style="margin-top:14px;padding:10px 14px;background:#fffbeb;border-radius:8px;border-left:3px solid var(--brand-primary);font-size:0.86rem;font-weight:700;color:var(--brand-primary);font-style:italic;text-align:center">
              ${data.interp.proverb}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 7.1L. Toàn Thư Vận Mệnh Bản In Thượng Lưu (Executive Dossier Modal)
  function renderExecutiveDossierModal() {
    const { bazi, tuvi, synthesis } = currentState;
    const box = document.getElementById('dossier-modal-content');
    if (!box || !bazi || !tuvi) return;

    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';

    box.innerHTML = `
      <div class="dossier-cover">
        <div style="font-size:0.85rem;letter-spacing:3px;color:var(--brand-primary);font-weight:800;text-transform:uppercase">
          HUYỀN KHÔNG MỆNH LÝ TOÀN THƯ
        </div>
        <h1 style="font-size:2rem;color:var(--text-main);margin:8px 0 4px">
          ${bazi.input.name}
        </h1>
        <div style="font-size:0.95rem;color:var(--text-body);margin-bottom:12px">
          ${bazi.input.gender === 'male' ? 'Càn Tạo (Nam Mệnh)' : 'Khôn Tạo (Nữ Mệnh)'} &nbsp;•&nbsp; Sinh ngày ${bazi.input.day}/${bazi.input.month}/${bazi.input.year} (${bazi.input.hour}:${bazi.input.minute})
        </div>
        <div style="font-size:1.05rem;font-weight:800;color:var(--brand-primary)">
          Bát Tự: ${bazi.pillars.year.can} ${bazi.pillars.year.chi} • ${bazi.pillars.month.can} ${bazi.pillars.month.chi} • ${bazi.pillars.day.can} ${bazi.pillars.day.chi} • ${bazi.pillars.hour.can} ${bazi.pillars.hour.chi}
        </div>
        <div class="dossier-seal">
          ĐẠI CÁT<br>AN KHANG
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px">
        <!-- Phần 1 -->
        <div style="background:#fdfcf9;border:1px solid var(--border-light);border-left:4px solid var(--brand-primary);border-radius:10px;padding:16px 18px">
          <h4 style="margin:0 0 8px;font-size:1rem;color:var(--brand-primary)">I. TỔNG QUAN CHÂN MỆNH &amp; 1 DỤNG THẦN CỐT LÕI</h4>
          <div style="font-size:0.88rem;color:var(--text-body);line-height:1.65">
            <div>• <strong>Bản Mệnh Nạp Âm:</strong> ${bazi.pillars.year.napAm.name} (${bazi.pillars.year.napAm.element})</div>
            <div>• <strong>Nhật Chủ (Chân Thân):</strong> <strong class="text-${bazi.pillars.day.canElement}">${bazi.pillars.day.can} ${bazi.pillars.day.chi}</strong> — Trạng thái: <strong>${bazi.strengthAnalysis.state}</strong></div>
            <div>• <strong>🎯 1 Dụng Thần Bổ Khuyết Cốt Lõi:</strong> <strong class="text-${dung1}" style="font-size:1.05rem">${dung1}</strong></div>
            <div>• <strong>✨ 1 Hỷ Thần Trợ Lực Tương Sinh:</strong> <strong class="text-${hy1}" style="font-size:1.05rem">${hy1}</strong></div>
          </div>
        </div>

        <!-- Phần 2 -->
        <div style="background:#ffffff;border:1px solid var(--border-light);border-left:4px solid #0f766e;border-radius:10px;padding:16px 18px">
          <h4 style="margin:0 0 8px;font-size:1rem;color:#0f766e">II. DỰ BÁO LƯU NIÊN 2026 BÍNH NGỌ</h4>
          <div style="font-size:0.88rem;color:var(--text-body);line-height:1.65">
            Năm 2026 Bính Ngọ mang hỏa khí thịnh vượng. Đương số cần bám sát nguyên tắc kích hoạt hành <strong>${dung1}</strong> để đón đầu thời cơ bứt phá công danh, bảo toàn vốn đầu tư và duy trì hòa khí gia đình.
          </div>
        </div>

        <!-- Phần 3 -->
        <div style="background:#ffffff;border:1px solid var(--border-light);border-left:4px solid #2563eb;border-radius:10px;padding:16px 18px">
          <h4 style="margin:0 0 8px;font-size:1rem;color:#2563eb">III. CẨM NANG PHONG THỦY CẢI VẬN 360 ĐỘ</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;font-size:0.84rem;color:var(--text-body)">
            <div>• <strong>Màu sắc tương sinh:</strong> Hành ${dung1} &amp; ${hy1}</div>
            <div>• <strong>Phương vị đại lợi:</strong> Hướng của hành ${dung1}</div>
            <div>• <strong>Con số may mắn:</strong> 1 Dụng Thần (${dung1})</div>
            <div>• <strong>Vật phẩm hộ mệnh:</strong> Đá quý, trang sức mang hành ${dung1}</div>
          </div>
        </div>

        <!-- Phần 4: Bảng Giao Thoa 4 Hệ Thống Đông – Tây (Tứ Trụ × Tử Vi × Bản Đồ Sao × Thần Số Học) -->
        ${(() => {
          const w = currentState.western;
          const numObj = AdvancedToolsEngine.calculateNumerologySynergy(bazi, tuvi, bazi.input.name, bazi.input.day, bazi.input.month, bazi.input.year);
          const menhPalace = tuvi.palaces[tuvi.menhChiIdx];
          const menhStars = menhPalace?.chinhTinh?.length ? menhPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') : 'Vô Chính Diệu (Linh hoạt)';
          const sunP = w?.planets?.find(p => p.id === 'sun');
          const moonP = w?.planets?.find(p => p.id === 'moon');
          const ascP = w?.planets?.find(p => p.id === 'asc');
          return `
            <div style="background:#fffdf7;border:1.5px solid var(--border-gold);border-radius:10px;padding:16px 18px">
              <h4 style="margin:0 0 10px;font-size:1rem;color:var(--brand-primary)">IV. BẢNG GIAO THOA 4 HỆ THỐNG ĐÔNG – TÂY (TỨ TRỤ × TỬ VI × BẢN ĐỒ SAO × THẦN SỐ HỌC)</h4>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;font-size:0.83rem;line-height:1.55">
                <div style="padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);border-top:3px solid #b45309">
                  <strong style="color:#b45309">🏛️ 1. Tứ Trụ Bát Tự</strong>
                  <div>• Nhật chủ: <strong>${bazi.pillars.day.can} (${bazi.pillars.day.canElement})</strong></div>
                  <div>• Cách cục: <strong>${bazi.schools?.cachCuc?.name || ''}</strong></div>
                  <div>• Dụng / Hỷ Thần: <strong>${dung1} / ${hy1}</strong></div>
                </div>
                <div style="padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);border-top:3px solid #0f766e">
                  <strong style="color:#0f766e">🌌 2. Tử Vi Đẩu Số</strong>
                  <div>• Cung Mệnh tại <strong>${menhPalace?.chi || ''}</strong>: <strong>${menhStars}</strong></div>
                  <div>• Cục: <strong>${tuvi.cucInfo?.cucName || ''}</strong></div>
                  <div>• Thân cư: <strong>${tuvi.palaces[tuvi.thanChiIdx]?.name || ''}</strong></div>
                </div>
                <div style="padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);border-top:3px solid #0284c7">
                  <strong style="color:#0284c7">♈ 3. Bản Đồ Sao Tây Phương</strong>
                  <div>• Mặt Trời: <strong>${sunP ? `${sunP.sign.symbol} ${sunP.sign.name}` : 'Đang tính'}</strong></div>
                  <div>• Mặt Trăng: <strong>${moonP ? `${moonP.sign.symbol} ${moonP.sign.name}` : 'Đang tính'}</strong></div>
                  <div>• Cung Mọc: <strong>${ascP ? `${ascP.sign.symbol} ${ascP.sign.name}` : 'Đang tính'}</strong></div>
                </div>
                <div style="padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid var(--border-light);border-top:3px solid #7e22ce">
                  <strong style="color:#7e22ce">🔢 4. Thần Số Học Pythagoras</strong>
                  <div>• Số Chủ Đạo: <strong>Số ${numObj.lifePathNumber}</strong> (${numObj.lifePathRole.split('(')[0].trim()})</div>
                  <div>• Số Sứ Mệnh: <strong>Số ${numObj.destinyNumber}</strong> • Linh Hồn: <strong>Số ${numObj.soulNumber}</strong></div>
                  <div>• Năm Cá Nhân 2026: <strong>Năm Số ${numObj.personalYear2026}</strong></div>
                </div>
              </div>
            </div>
          `;
        })()}
      </div>
    `;
  }

  /**
   * ============================================================================
   * 7. RENDER MỤC 7: CHIÊM TINH HỌC PHƯƠNG TÂY (BẢN ĐỒ SAO NATAL CHART CHUYÊN SÂU)
   * ============================================================================
   */
  function buildWesternNatalWheelSVG(western, selectedPlanetId = 'sun', aspectFilter = 'all') {
    const cx = 250, cy = 250;
    const R_outer = 232;
    const R_signInner = 192;
    const R_houseInner = 142;
    const R_aspect = 112;
    const ascLon = western.angles.asc;

    // Quy đổi Kinh độ Hoàng đạo (lon) -> Góc SVG (rad):
    // Chuẩn Bản Đồ Sao Quốc Tế: ASC nằm ở hướng 9 giờ (180°), MC nằm ở đỉnh 12 giờ (-90° / 270°)
    const lonToSvgRad = (lon) => {
      const deg = 180 - ((lon - ascLon + 360) % 360);
      return deg * (Math.PI / 180);
    };
    const polarToXY = (r, lon) => {
      const rad = lonToSvgRad(lon);
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };

    const elFillMap = {
      'Lửa': '#fff1f2',
      'Đất': '#fefce8',
      'Khí': '#f0f9ff',
      'Nước': '#f5f3ff'
    };
    const elColorMap = {
      'Lửa': '#dc2626',
      'Đất': '#b45309',
      'Khí': '#0284c7',
      'Nước': '#7e22ce'
    };

    // 1. Vẽ vành 12 Cung Hoàng Đạo (Outer Ring)
    const signSectorsSvg = WesternAstrologyEngine.ZODIAC_SIGNS.map((sign, i) => {
      const startLon = i * 30;
      const endLon = (i + 1) * 30;
      const midLon = startLon + 15;

      const p1Out = polarToXY(R_outer, startLon);
      const p2Out = polarToXY(R_outer, endLon);
      const p2In = polarToXY(R_signInner, endLon);
      const p1In = polarToXY(R_signInner, startLon);
      const midPt = polarToXY((R_outer + R_signInner) / 2, midLon);

      // Vì góc lon tăng ngược chiều kim đồng hồ trên SVG (sweep-flag = 0 từ startLon -> endLon)
      const pathD = [
        `M ${p1Out.x.toFixed(1)} ${p1Out.y.toFixed(1)}`,
        `A ${R_outer} ${R_outer} 0 0 0 ${p2Out.x.toFixed(1)} ${p2Out.y.toFixed(1)}`,
        `L ${p2In.x.toFixed(1)} ${p2In.y.toFixed(1)}`,
        `A ${R_signInner} ${R_signInner} 0 0 1 ${p1In.x.toFixed(1)} ${p1In.y.toFixed(1)}`,
        'Z'
      ].join(' ');

      return `
        <g>
          <path d="${pathD}" fill="${elFillMap[sign.element]}" stroke="#cbd5e1" stroke-width="1"/>
          <text x="${midPt.x.toFixed(1)}" y="${(midPt.y + 4).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="${elColorMap[sign.element]}">
            <title>${sign.symbol} ${sign.name} (Nguyên tố ${sign.element} • ${sign.modality})</title>
            ${sign.symbol}
          </text>
        </g>
      `;
    }).join('');

    // 2. Vẽ vạch chia 12 Nhà Chiêm Tinh (Middle Ring) & 4 Trục Góc (ASC - DSC, MC - IC)
    const houseLinesSvg = western.houses.map((h, i) => {
      const startLon = h.cuspLongitude;
      const nextLon = western.houses[(i + 1) % 12].cuspLongitude;
      const span = ((nextLon - startLon + 360) % 360);
      const midLon = (startLon + span / 2) % 360;

      const pOut = polarToXY(R_signInner, startLon);
      const pIn = polarToXY(R_aspect, startLon);
      const labelPt = polarToXY((R_houseInner + R_aspect) / 2, midLon);

      const isAxis = i === 0 || i === 3 || i === 6 || i === 9;
      const strokeColor = isAxis ? '#b45309' : '#94a3b8';
      const strokeW = isAxis ? '2.2' : '1';

      return `
        <g>
          <line x1="${pOut.x.toFixed(1)}" y1="${pOut.y.toFixed(1)}" x2="${pIn.x.toFixed(1)}" y2="${pIn.y.toFixed(1)}" stroke="${strokeColor}" stroke-width="${strokeW}" ${isAxis ? '' : 'stroke-dasharray="3,2"'}/>
          <text x="${labelPt.x.toFixed(1)}" y="${(labelPt.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${isAxis ? '#b45309' : '#64748b'}">
            <title>${h.name}: ${h.lifeDomain}</title>
            N${h.house}
          </text>
        </g>
      `;
    }).join('');

    // Nhãn 4 trục góc (ASC, DSC, MC, IC) trên vành ngoài
    const axisLabels = [
      { label: 'ASC (Mọc)', lon: western.angles.asc, color: '#b45309' },
      { label: 'DSC (Lặn)', lon: western.angles.dsc, color: '#64748b' },
      { label: 'MC (Đỉnh)', lon: western.angles.mc, color: '#0f766e' },
      { label: 'IC (Đế)', lon: western.angles.ic, color: '#64748b' }
    ].map(ax => {
      const pt = polarToXY(R_outer + 12, ax.lon);
      return `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="900" fill="${ax.color}">${ax.label}</text>`;
    }).join('');

    // 3. Vẽ các đường Góc Chiếu (Aspects) trong vòng tâm
    const filteredAspects = western.aspects.filter(a => {
      if (aspectFilter === 'harmonious') return a.nature === 'harmonious' || a.nature === 'power';
      if (aspectFilter === 'challenging') return a.nature === 'challenging';
      return true;
    });

    const aspectLinesSvg = filteredAspects.map(a => {
      const p1 = polarToXY(R_aspect - 4, a.p1Lon);
      const p2 = polarToXY(R_aspect - 4, a.p2Lon);
      const isHighlight = a.p1Id === selectedPlanetId || a.p2Id === selectedPlanetId;
      const opacity = isHighlight ? '0.95' : '0.45';
      const sw = isHighlight ? '2.2' : '1.2';
      const dash = a.nature === 'challenging' ? 'stroke-dasharray="4,3"' : '';
      return `
        <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
              stroke="${a.color}" stroke-width="${sw}" stroke-opacity="${opacity}" ${dash}>
          <title>${a.p1Name} ${a.symbol} ${a.name} ${a.p2Name} (Sai số ${a.orb}°)</title>
        </line>
      `;
    }).join('');

    // 4. Vẽ các Hành Tinh (Planets) với thuật toán chống đè chữ (Anti-collision)
    const drawablePlanets = western.planets.filter(p => p.id !== 'asc' && p.id !== 'mc');
    const sortedByLon = [...drawablePlanets].sort((a, b) => a.longitude - b.longitude);
    const displayLons = sortedByLon.map(p => p.longitude);

    // Đẩy nhẹ góc hiển thị nếu 2 hành tinh đứng quá sát nhau (< 7 độ)
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < displayLons.length; i++) {
        const j = (i + 1) % displayLons.length;
        let diff = (displayLons[j] - displayLons[i] + 360) % 360;
        if (diff < 7.5 && diff > 0) {
          displayLons[i] = (displayLons[i] - 1.8 + 360) % 360;
          displayLons[j] = (displayLons[j] + 1.8) % 360;
        }
      }
    }

    const planetNodesSvg = sortedByLon.map((p, idx) => {
      const dispLon = displayLons[idx];
      const rNode = idx % 2 === 0 ? 168 : 155;
      const pt = polarToXY(rNode, dispLon);
      const tickPt = polarToXY(R_signInner, p.longitude);
      const isSel = p.id === selectedPlanetId;
      const elColor = elColorMap[p.sign.element] || '#b45309';

      return `
        <g style="cursor:pointer" onclick="App.selectWesternPlanet('${p.id}')">
          <line x1="${tickPt.x.toFixed(1)}" y1="${tickPt.y.toFixed(1)}" x2="${pt.x.toFixed(1)}" y2="${pt.y.toFixed(1)}" stroke="${isSel ? '#d97706' : '#cbd5e1'}" stroke-width="${isSel ? '1.8' : '1'}"/>
          ${isSel ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="15.5" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3,2"/>` : ''}
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="12" fill="${isSel ? '#fef3c7' : '#ffffff'}" stroke="${isSel ? '#d97706' : elColor}" stroke-width="${isSel ? '2.5' : '1.6'}"/>
          <text x="${pt.x.toFixed(1)}" y="${(pt.y + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="${elColor}">
            <title>${p.name}: ${p.fullLabel} • Nhà ${p.house}${p.isRetrograde ? ' (Nghịch hành ℞)' : ''}</title>
            ${p.glyph}
          </text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 500 500" style="width:100%;max-width:440px;height:auto;user-select:none">
        <circle cx="${cx}" cy="${cy}" r="${R_outer}" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
        ${signSectorsSvg}
        <circle cx="${cx}" cy="${cy}" r="${R_signInner}" fill="#fdfcf9" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="${R_houseInner}" fill="none" stroke="#e2e8f0" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="${R_aspect}" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
        ${houseLinesSvg}
        ${aspectLinesSvg}
        ${planetNodesSvg}
        ${axisLabels}
        <circle cx="${cx}" cy="${cy}" r="22" fill="#fffdf7" stroke="#b45309" stroke-width="1.5"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">🌍</text>
      </svg>
    `;
  }

  /**
   * Vẽ Bánh Xe Đôi Tương Hợp 360° (Bi-Wheel Synastry Chart SVG: Vòng Trong = Bạn, Vòng Ngoài = Người Ấy)
   */
  function buildWesternSynastryBiWheelSVG(westernA, synData) {
    const size = 340;
    const cx = size / 2;
    const cy = size / 2;
    const rOuterSign = 154;
    const rPartnerRing = 126;
    const rInnerRing = 96;
    const rCore = 62;
    const ascLon = westernA.angles.asc || 0;
    const toAngleRad = (lon) => (180 - (lon - ascLon)) * (Math.PI / 180);
    const pt = (r, lon) => {
      const a = toAngleRad(lon);
      return { x: (cx + r * Math.cos(a)).toFixed(1), y: (cy + r * Math.sin(a)).toFixed(1) };
    };

    const elColors = { 'Lửa': '#fee2e2', 'Đất': '#fef3c7', 'Khí': '#e0f2fe', 'Nước': '#f3e8ff' };
    const elTextColors = { 'Lửa': '#dc2626', 'Đất': '#b45309', 'Khí': '#0284c7', 'Nước': '#7e22ce' };

    let signsSvg = '';
    WesternAstrologyEngine.ZODIAC_SIGNS.forEach((s, i) => {
      const lon1 = i * 30;
      const lonMid = lon1 + 15;
      const p1 = pt(rOuterSign, lon1);
      const p2 = pt(rPartnerRing, lon1);
      const pm = pt((rOuterSign + rPartnerRing) / 2, lonMid);
      signsSvg += `
        <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#cbd5e1" stroke-width="1"/>
        <text x="${pm.x}" y="${Number(pm.y) + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${elTextColors[s.element]}">${s.symbol}</text>
      `;
    });

    // Vẽ đường góc chiếu chéo giữa sao của Bạn (rInnerRing) và sao của Người Ấy (rPartnerRing)
    let crossLinesSvg = '';
    (synData.crossAspects || []).slice(0, 8).forEach(ca => {
      const pA = pt(rCore + 10, ca.pALon);
      const pB = pt(rInnerRing + 10, ca.pBLon);
      crossLinesSvg += `<line x1="${pA.x}" y1="${pA.y}" x2="${pB.x}" y2="${pB.y}" stroke="${ca.color}" stroke-width="1.4" stroke-dasharray="${ca.symbol === '□' || ca.symbol === '☍' ? '3,2' : 'none'}" opacity="0.8"/>`;
    });

    // Sao của Bạn (Vòng Trong - Màu Xanh Đậm)
    const coreAIds = ['sun', 'moon', 'asc', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'juno'];
    let planetsASvg = '';
    westernA.planets.filter(p => coreAIds.includes(p.id)).forEach((p, idx) => {
      const pos = pt(rCore + 14 + (idx % 2) * 8, p.longitude);
      planetsASvg += `
        <g>
          <circle cx="${pos.x}" cy="${pos.y}" r="9" fill="#eff6ff" stroke="#0284c7" stroke-width="1.3"/>
          <text x="${pos.x}" y="${Number(pos.y) + 3.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">${p.symbol}</text>
        </g>
      `;
    });

    // Sao của Người Ấy (Vòng Ngoài - Màu Hồng Đậm)
    let planetsBSvg = '';
    (synData.partnerPlanets || []).forEach((p, idx) => {
      const pos = pt(rInnerRing + 13 + (idx % 2) * 8, p.longitude);
      planetsBSvg += `
        <g>
          <circle cx="${pos.x}" cy="${pos.y}" r="9" fill="#fdf2f8" stroke="#db2777" stroke-width="1.3"/>
          <text x="${pos.x}" y="${Number(pos.y) + 3.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#be185d">${p.symbol}</text>
        </g>
      `;
    });

    return `
      <svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:330px;height:auto;display:block;margin:0 auto">
        <circle cx="${cx}" cy="${cy}" r="${rOuterSign}" fill="#fffdf9" stroke="#d97706" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="${rPartnerRing}" fill="#fdf2f8" fill-opacity="0.35" stroke="#f472b6" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="${rInnerRing}" fill="#eff6ff" fill-opacity="0.4" stroke="#38bdf8" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="${rCore}" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
        ${signsSvg}
        ${crossLinesSvg}
        ${planetsASvg}
        ${planetsBSvg}
        <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="10" font-weight="900" fill="#be185d">💞 ${synData.totalScore}đ</text>
        <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569">Độ Hợp Đôi</text>
      </svg>
    `;
  }

  function renderWesternAstrologyTab() {
    const western = currentState.western;
    if (!western) return;

    const masterZone = currentState.westernMasterZone || 'all';
    const selectedPlanetId = currentState.selectedWesternPlanetId || 'sun';
    const aspectFilter = currentState.westernAspectFilter || 'all';
    const planetGroupFilter = currentState.westernPlanetGroup || 'all';
    const houseGroupFilter = currentState.westernHouseGroup || 'all';

    // Điều khiển ẩn/hiện các phân khu theo Chế Độ Hiển Thị Thông Minh (5 Phân Khu)
    const zoneMap = {
      'western-summary-card': ['all', 'core'],
      'western-step-1': ['all', 'core'],
      'western-step-forecast': ['all', 'forecast'],
      'western-step-advanced-suite': ['all', 'tools'],
      'western-step-2': ['all', 'deep'],
      'western-step-3': ['all', 'deep'],
      'western-step-4': ['all', 'deep'],
      'western-step-5': ['all', 'cycles'],
      'western-step-6': ['all', 'cycles']
    };
    Object.keys(zoneMap).forEach(secId => {
      const el = document.getElementById(secId);
      if (el) {
        el.style.display = zoneMap[secId].includes(masterZone) ? '' : 'none';
      }
    });
    document.querySelectorAll('#western-master-view-bar [data-wzone]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-wzone') === masterZone);
    });

    const sunP = western.planets.find(p => p.id === 'sun');
    const moonP = western.planets.find(p => p.id === 'moon');
    const ascP = western.planets.find(p => p.id === 'asc');
    const mcP = western.planets.find(p => p.id === 'mc');
    const jupP = western.planets.find(p => p.id === 'jupiter');
    const junoP = western.planets.find(p => p.id === 'juno');
    const lilithP = western.planets.find(p => p.id === 'lilith');
    const vertexP = western.planets.find(p => p.id === 'vertex');
    const selP = western.planets.find(p => p.id === selectedPlanetId) || sunP;
    const crs = western.chartRulerAndSect;

    // 0. Render Tóm Tắt "Big Three" 1 Phút + Chủ Tinh Mệnh + Hành Tinh Tối Cao + Thể Ngày/Đêm (#western-big3-summary)
    const big3El = document.getElementById('western-big3-summary');
    if (big3El) {
      big3El.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:14px">
          <!-- Mặt Trời -->
          <div class="domain-box" style="border-top:4px solid #d97706;background:var(--bg-surface)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:0.78rem;font-weight:800;color:#b45309;text-transform:uppercase">☀️ 1. Cung Mặt Trời (Bản Ngã Cốt Lõi)</span>
              <span class="chip active">${sunP.sign.element} • Nhà ${sunP.house}</span>
            </div>
            <div style="font-size:1.2rem;font-weight:900;color:var(--brand-primary);margin-bottom:4px">
              ${sunP.sign.symbol} ${sunP.sign.name} (${sunP.degFormatted})
            </div>
            <div style="font-size:0.8rem;font-weight:700;color:#0f766e;margin-bottom:6px">
              "${sunP.sign.archetype}"
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
              💡 <strong>Hiểu đơn giản:</strong> ${sunP.sign.shortTrait} Đóng tại <strong>Nhà ${sunP.house}</strong> nên bạn dành nhiều tâm huyết nhất cho <strong>${WesternAstrologyEngine.HOUSES_INFO[sunP.house - 1].shortName}</strong>.
            </div>
          </div>

          <!-- Mặt Trăng -->
          <div class="domain-box" style="border-top:4px solid #7e22ce;background:var(--bg-surface)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:0.78rem;font-weight:800;color:#7e22ce;text-transform:uppercase">🌙 2. Cung Mặt Trăng (Trái Tim &amp; Nội Tâm)</span>
              <span class="chip" style="color:#7e22ce;border-color:#d8b4fe">${moonP.sign.element} • Nhà ${moonP.house}</span>
            </div>
            <div style="font-size:1.2rem;font-weight:900;color:#6b21a8;margin-bottom:4px">
              ${moonP.sign.symbol} ${moonP.sign.name} (${moonP.degFormatted})
            </div>
            <div style="font-size:0.8rem;font-weight:700;color:#7e22ce;margin-bottom:6px">
              "Thế Giới Cảm Xúc &amp; Nhu Cầu Bình Yên"
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
              💡 <strong>Hiểu đơn giản:</strong> Bên trong nội tâm và tình cảm gia đình, bạn mang trái tim của <strong>${moonP.sign.name}</strong> (${moonP.sign.keywords.slice(0, 3).join(', ').toLowerCase()}). Trong tình yêu: ${moonP.sign.loveStyle}
            </div>
          </div>

          <!-- Cung Mọc -->
          <div class="domain-box" style="border-top:4px solid #0284c7;background:var(--bg-surface)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:0.78rem;font-weight:800;color:#0284c7;text-transform:uppercase">⬆️ 3. Cung Mọc (Diện Mạo &amp; Khí Chất)</span>
              <span class="chip" style="color:#0284c7;border-color:#bae6fd">Chủ tinh: ${ascP.sign.rulerName}</span>
            </div>
            <div style="font-size:1.2rem;font-weight:900;color:#0369a1;margin-bottom:4px">
              ${ascP.sign.symbol} ${ascP.sign.name} (${ascP.degFormatted})
            </div>
            <div style="font-size:0.8rem;font-weight:700;color:#0284c7;margin-bottom:6px">
              "Ấn Tượng Đầu Tiên &amp; Phong Thái Xã Hội"
            </div>
            <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
              💡 <strong>Hiểu đơn giản:</strong> Khi tiếp xúc ngoài xã hội, bạn toát lên vẻ <strong>${ascP.sign.keywords.slice(0, 3).join(', ').toLowerCase()}</strong> của ${ascP.sign.name}. Hành tinh dẫn dắt toàn bộ lá số của bạn là <strong>${ascP.sign.rulerName}</strong>.
            </div>
          </div>
        </div>

        <!-- Dòng tóm tắt Sự Nghiệp (MC), Điểm May Mắn Nhất (Jupiter) & Sao Hôn Nhân Juno -->
        <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">
          <div style="padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0f766e;font-size:0.83rem">
            👑 <strong>Đỉnh Cao Sự Nghiệp (MC tại ${mcP.sign.symbol} ${mcP.sign.name}):</strong> Hợp nhất với <strong>${mcP.sign.careerFit}</strong>
          </div>
          <div style="padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #15803d;font-size:0.83rem">
            🎁 <strong>Khu Vực Đại Cát (Sao Mộc tại ${jupP.sign.symbol} ${jupP.sign.name} • Nhà ${jupP.house}):</strong> Phát tài &amp; gặp quý nhân mạnh nhất qua <strong>${WesternAstrologyEngine.HOUSES_INFO[jupP.house - 1].shortName}</strong>!
          </div>
          ${junoP ? `
          <div style="padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #db2777;font-size:0.83rem">
            💍 <strong>Mẫu Bạn Đời Chính Thức (Juno ⚵ tại ${junoP.sign.symbol} ${junoP.sign.name} • Nhà ${junoP.house}):</strong> Hôn nhân bền chặt với người mang phẩm chất <strong>${junoP.sign.keywords.slice(0, 2).join(', ').toLowerCase()}</strong>.
          </div>
          ` : ''}
        </div>

        <!-- KIM TỰ THÁP QUYỀN LỰC TINH Diệu: CHART RULER • FINAL DISPOSITOR • HELLENISTIC SECT -->
        ${crs ? `
        <div style="margin-top:14px;padding:14px 16px;border-radius:12px;background:linear-gradient(180deg,rgba(217,119,6,0.06) 0%,var(--bg-surface) 100%);border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary)">
              🏛️ Kim Tự Tháp Quyền Lực Tinh曜: Ai Đang "Cầm Trịch" Toàn Bộ Bản Đồ Sao Của Bạn?
            </div>
            <span class="chip active" style="background:${crs.sect.color};color:#fff;font-size:0.75rem">${crs.sect.badge}</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px;font-size:0.83rem;line-height:1.55">
            <div style="padding:10px 12px;border-radius:9px;background:var(--bg-surface);border:1px solid var(--border-light);border-left:4px solid #0284c7">
              <div style="font-weight:800;color:#0369a1;margin-bottom:3px">${crs.chartRuler.headline}</div>
              <div style="color:var(--text-body)">${formatBold(crs.chartRuler.summary)}</div>
            </div>

            <div style="padding:10px 12px;border-radius:9px;background:var(--bg-surface);border:1px solid var(--border-light);border-left:4px solid #d97706">
              <div style="font-weight:800;color:#b45309;margin-bottom:3px">${crs.dispositor.headline}</div>
              <div style="color:var(--text-body)">${formatBold(crs.dispositor.summary)}</div>
            </div>

            <div style="padding:10px 12px;border-radius:9px;background:var(--bg-surface);border:1px solid var(--border-light);border-left:4px solid ${crs.sect.color}">
              <div style="font-weight:800;color:${crs.sect.color};margin-bottom:3px">${crs.sect.type}</div>
              <div style="color:var(--text-body)">
                ${formatBold(crs.sect.summary)}<br>
                <span style="font-size:0.78rem;color:#15803d;font-weight:700">✓ Cát tinh chủ lực: ${crs.sect.beneficOfSect}</span> •
                <span style="font-size:0.78rem;color:#dc2626;font-weight:700">⚠️ Sao cần kiềm chế: ${crs.sect.contraryMalefic}</span>
              </div>
            </div>
          </div>

          <!-- Sơ đồ chuỗi cai quản 10 hành tinh (Dispositor Chain) dễ nhìn -->
          <div style="margin-top:10px;padding:8px 12px;border-radius:8px;background:var(--bg-subtle);font-size:0.78rem;display:flex;flex-wrap:wrap;gap:6px;align-items:center">
            <strong style="color:var(--brand-primary)">🔗 Chuỗi Cai Quản Cung ( Sao ➔ Chủ Tinh ):</strong>
            ${crs.dispositor.links.map(lk => `
              <span class="chip" style="font-size:0.73rem;background:${lk.isSelfRuling ? 'rgba(21,128,61,0.12)' : 'var(--bg-surface)'};border-color:${lk.isSelfRuling ? '#15803d' : 'var(--border-light)'}">
                ${lk.fromLabel} ${lk.isSelfRuling ? '👑 <strong>Tự làm chủ</strong>' : `➔ <strong>${lk.toLabel}</strong>`}
              </span>
            `).join('')}
          </div>
        </div>
        ` : ''}
      `;
    }

    // 0.5. Render Dự Báo Ngày, Tuần (7 Ngày), 12 Tháng, Vận Năm, Ra-Đa Nghịch Hành & Thế Giới (#western-personal-forecasts)
    const forecastEl = document.getElementById('western-personal-forecasts');
    if (forecastEl) {
      const fMode = currentState.westernForecastMode || 'daily';
      const fYear = currentState.westernForecastYear || 2026;
      const fMonth = currentState.westernForecastMonth || 'all';
      const pf = WesternAstrologyEngine.calculatePersonalForecasts(
        western,
        currentState.westernForecastDateStr || null,
        fYear
      );
      const dInfo = pf.daily;
      const wInfo = pf.weekly;
      const mInfo = pf.monthly;
      const yInfo = pf.yearlyPersonal;
      const wmInfo = pf.worldMundane;
      const reInfo = pf.retrogradesAndEclipses;
      const yearOptions = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

      const visibleMonths = fMonth === 'all'
        ? mInfo.months
        : mInfo.months.filter(m => m.month === Number(fMonth));

      const dailySectionHtml = `
        <div class="domain-box" style="background:var(--bg-surface);border-top:4px solid ${dInfo.ratingColor};margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:var(--brand-primary);text-transform:uppercase">
                ☀️ I. DỰ BÁO CHI TIẾT TRONG NGÀY (${dInfo.dowName} • ${dInfo.dateFormatted})
              </div>
              <h3 style="margin:3px 0 0;font-size:1.1rem;color:var(--text-main)">
                🎯 Chủ Đề Ngày: ${dInfo.theme}
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <button type="button" class="chip" style="cursor:pointer" onclick="App.shiftWesternForecastDate(-1)">◀ Hôm qua</button>
              <button type="button" class="chip active" style="cursor:pointer" onclick="App.changeWesternForecastDate('')">☀️ Hôm nay</button>
              <button type="button" class="chip" style="cursor:pointer" onclick="App.shiftWesternForecastDate(1)">Ngày mai ▶</button>
              <input type="date" class="form-control" style="width:auto;padding:4px 10px;font-size:0.82rem" value="${dInfo.isoDate}" onchange="App.changeWesternForecastDate(this.value)" />
            </div>
          </div>

          <!-- Bảng Điểm Tổng Quan & Pha Mặt Trăng Hôm Nay -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid ${dInfo.ratingColor}">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">ĐIỂM NĂNG LƯỢNG NGÀY</div>
              <div style="font-size:1.35rem;font-weight:900;color:${dInfo.ratingColor};margin:2px 0">${dInfo.score}/100 điểm</div>
              <div style="font-size:0.78rem;font-weight:800;color:${dInfo.ratingColor}">${dInfo.ratingBadge}</div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #7e22ce">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">🌙 MẶT TRĂNG HÔM NAY</div>
              <div style="font-size:1rem;font-weight:900;color:#6b21a8;margin:2px 0">
                ${dInfo.moonSign.symbol} ${dInfo.moonSign.name} (${dInfo.moonDegFormatted})
              </div>
              <div style="font-size:0.79rem;font-weight:700;color:var(--text-body)">
                Đi qua <strong>${dInfo.moonHouseName}</strong> của bạn
              </div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0284c7">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">${dInfo.lunarPhase.icon} PHA MẶT TRĂNG &amp; SAO THỦY</div>
              <div style="font-size:0.9rem;font-weight:800;color:#0369a1;margin:2px 0">${dInfo.lunarPhase.name}</div>
              <div style="font-size:0.77rem;color:var(--text-body)">
                ${dInfo.isMercuryRetro ? '⚠️ <strong>Sao Thủy Nghịch Hành (℞):</strong> Cẩn trọng giấy tờ' : '✅ <strong>Sao Thủy Thuận Hành:</strong> Giao tiếp thông suốt'}
              </div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #b45309">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">🍀 TRỢ LỰC TRONG NGÀY</div>
              <div style="font-size:0.8rem;color:var(--text-body);margin-top:2px">
                • <strong>Màu hợp:</strong> ${dInfo.luckyInfo.colorName}<br>
                • <strong>Giờ tốt:</strong> ${dInfo.luckyInfo.hours}
              </div>
            </div>
          </div>

          <!-- 4 Thanh Chỉ Số Trong Ngày -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:14px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle)">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:3px">
                <span>💼 Công việc &amp; Đàm phán</span><span>${dInfo.careerScore}%</span>
              </div>
              <div class="el-bar-track" style="height:7px"><div class="el-bar-fill" style="width:${dInfo.careerScore}%;background:#0284c7"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:3px">
                <span>💰 Tài chính &amp; Lộc ngày</span><span>${dInfo.wealthScore}%</span>
              </div>
              <div class="el-bar-track" style="height:7px"><div class="el-bar-fill" style="width:${dInfo.wealthScore}%;background:#15803d"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:3px">
                <span>💞 Tình cảm &amp; Nhân duyên</span><span>${dInfo.loveScore}%</span>
              </div>
              <div class="el-bar-track" style="height:7px"><div class="el-bar-fill" style="width:${dInfo.loveScore}%;background:#db2777"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:3px">
                <span>🧘 Sức khỏe &amp; Tinh thần</span><span>${dInfo.healthScore}%</span>
              </div>
              <div class="el-bar-track" style="height:7px"><div class="el-bar-fill" style="width:${dInfo.healthScore}%;background:#d97706"></div></div>
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Hiểu đơn giản hôm nay:</strong> ${formatBold(dInfo.easySummary)}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;font-size:0.84rem;line-height:1.58">
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg-subtle)">
              <div>💼 <strong>Công việc:</strong> ${formatBold(dInfo.workDesc)}</div>
              <div style="margin-top:6px">💰 <strong>Tiền bạc:</strong> ${formatBold(dInfo.moneyDesc)}</div>
              <div style="margin-top:6px">💞 <strong>Tình cảm:</strong> ${formatBold(dInfo.loveDesc)}</div>
            </div>

            <div style="padding:10px 12px;border-radius:8px;background:var(--bg-subtle)">
              <div style="color:#15803d;font-weight:800;margin-bottom:4px">✅ Việc Nên Ưu Tiên Hôm Nay:</div>
              ${dInfo.doList.map(item => `<div>• ${item}</div>`).join('')}
              <div style="color:#dc2626;font-weight:800;margin:8px 0 4px">⚠️ Điều Nên Tránh / Lưu Ý:</div>
              ${dInfo.avoidList.map(item => `<div>• ${item}</div>`).join('')}
            </div>
          </div>

          ${dInfo.activeTransits.length > 0 ? `
            <div style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-light)">
              <div style="font-size:0.82rem;font-weight:800;color:var(--brand-primary);margin-bottom:6px">
                🔭 Tương Tác Giữa Bầu Trời Hôm Nay Với Các Sao Gốc Của Bạn:
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;font-size:0.82rem">
                ${dInfo.activeTransits.map(at => `
                  <div style="padding:7px 10px;border-radius:8px;background:${at.type === 'good' ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)'};border-left:3px solid ${at.type === 'good' ? '#15803d' : '#d97706'}">
                    <strong>${at.badge}:</strong> ${formatBold(at.text)}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;

      const weeklySectionHtml = `
        <div class="domain-box" style="background:var(--bg-surface);border-top:4px solid #0284c7;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#0284c7;text-transform:uppercase">
                🗓️ II. LỊCH TRÌNH VẬN KHÍ 7 NGÀY TRONG TUẦN (${wInfo.overview.rangeLabel})
              </div>
              <h3 style="margin:2px 0 0;font-size:1.05rem;color:var(--text-main)">
                Bức Tranh Toàn Cảnh 7 Ngày Tới &amp; Ngày Vàng Hành Động (Bấm vào ngày bất kỳ để xem chi tiết)
              </h3>
            </div>
            <span class="chip active">Điểm TB Tuần: ${wInfo.overview.avgScore}/100</span>
          </div>

          <div class="easy-tip-box" style="margin-bottom:12px">
            💡 <strong>Tổng quan tuần này:</strong> ${formatBold(wInfo.overview.summary)}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px">
            ${wInfo.days.map(wd => {
              const isBest = wd.isoDate === wInfo.overview.bestDay.isoDate;
              const isSelDay = wd.isoDate === dInfo.isoDate;
              return `
                <div style="padding:11px 13px;border-radius:10px;background:${isSelDay ? 'rgba(217,119,6,0.08)' : 'var(--bg-subtle)'};border:${isSelDay ? '2px solid #d97706' : '1px solid var(--border-light)'};border-left:4px solid ${wd.ratingColor};cursor:pointer" onclick="App.changeWesternForecastDate('${wd.isoDate}')">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                    <strong style="font-size:0.86rem;color:var(--brand-primary)">${wd.dowName} (${wd.dateFormatted.slice(0, 5)})</strong>
                    <span class="chip" style="font-size:0.72rem;color:${wd.ratingColor};font-weight:800">${wd.score}đ ${isBest ? '🏆 Đỉnh tuần' : ''}</span>
                  </div>
                  <div style="font-size:0.78rem;font-weight:700;color:#6b21a8;margin-bottom:4px">
                    🌙 Trăng ${wd.moonSign.symbol} ${wd.moonSign.name} • ${wd.moonHouseName}
                  </div>
                  <div style="font-size:0.8rem;color:var(--text-body);line-height:1.48">
                    <strong>Trọng tâm:</strong> ${wd.theme}.<br>
                    <span style="color:#15803d;font-weight:700">✓ Nên:</span> ${wd.doList[0]}.
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const monthlySectionHtml = `
        <div class="domain-box" style="background:var(--bg-surface);border-top:4px solid #7e22ce">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#7e22ce;text-transform:uppercase">
                🌙 III. BIỂU ĐỒ SÓNG NĂNG LƯỢNG &amp; DỰ BÁO CHI TIẾT 12 THÁNG TRONG NĂM ${mInfo.year}
              </div>
              <h3 style="margin:2px 0 0;font-size:1.05rem;color:var(--text-main)">
                Nhìn Nhanh Tháng Đỉnh Cao / Tháng Cần Phòng Thủ &amp; Ngày Đẹp Nhất Từng Tháng
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">Chọn Năm:</span>
              ${yearOptions.map(yr => `
                <button type="button" class="chip ${mInfo.year === yr ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastYear(${yr})">${yr}</button>
              `).join('')}
            </div>
          </div>

          <!-- BIỂU ĐỒ CỘT SÓNG NĂNG LƯỢNG 12 THÁNG TRỰC QUAN -->
          <div style="margin-bottom:16px;padding:14px 14px 10px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:0.8rem">
              <strong style="color:var(--brand-primary)">📊 Biểu Đồ Sóng Năng Lượng 12 Tháng Năm ${mInfo.year} (Bấm vào cột tháng bất kỳ để lọc nhanh):</strong>
              <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:0.75rem">
                <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#15803d"></span> Đại Cát (&ge;85đ)</span>
                <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#0284c7"></span> Thuận Lợi (77–84đ)</span>
                <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#d97706"></span> Củng Cố (&lt;77đ)</span>
                <span><strong style="color:#dc2626">☿℞</strong> Có Sao Thủy Nghịch Hành</span>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(12,minmax(36px,1fr));gap:6px;align-items:end;height:125px;padding-top:16px;border-bottom:1.5px solid var(--border-light)">
              ${mInfo.months.map(m => {
                const barCol = m.score >= 85 ? '#15803d' : (m.score >= 77 ? '#0284c7' : '#d97706');
                const barH = Math.max(25, Math.round((m.score - 50) * 1.8));
                const isSelM = Number(fMonth) === m.month;
                return `
                  <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;opacity:${fMonth === 'all' || isSelM ? '1' : '0.45'}" onclick="App.setWesternForecastMonth(${isSelM ? "'all'" : m.month})" title="Tháng ${m.month}/${mInfo.year}: ${m.score} điểm (${m.theme})">
                    <div style="font-size:0.68rem;font-weight:800;color:${barCol};margin-bottom:2px">
                      ${m.score}${m.isMercuryRetro ? '<span style="color:#dc2626">℞</span>' : ''}
                    </div>
                    <div style="width:100%;max-width:28px;height:${barH}px;background:${barCol};border-radius:5px 5px 0 0;transition:height 0.2s;border:${isSelM ? '2px solid #1e293b' : 'none'}"></div>
                  </div>
                `;
              }).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(12,minmax(36px,1fr));gap:6px;margin-top:5px;text-align:center">
              ${mInfo.months.map(m => `
                <div style="font-size:0.73rem;font-weight:800;color:${Number(fMonth) === m.month ? 'var(--brand-primary)' : 'var(--text-muted)'};cursor:pointer" onclick="App.setWesternForecastMonth(${Number(fMonth) === m.month ? "'all'" : m.month})">
                  T${m.month}<div style="font-size:0.68rem;font-weight:400">${m.sunSign.symbol}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Thanh chọn nhanh từng tháng -->
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:14px">
            <button type="button" class="chip ${fMonth === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastMonth('all')">
              📚 Xem Tất Cả 12 Tháng
            </button>
            ${mInfo.months.map(m => `
              <button type="button" class="chip ${Number(fMonth) === m.month ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastMonth(${m.month})">
                Tháng ${m.month} (${m.score}đ)
              </button>
            `).join('')}
          </div>

          <div class="deep-domains-grid">
            ${visibleMonths.map(m => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid ${m.score >= 85 ? '#15803d' : (m.score >= 77 ? '#0284c7' : '#d97706')}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                  <h4 style="margin:0;font-size:0.96rem;color:var(--brand-primary)">
                    🗓️ ${m.title} — ${m.sunSign.symbol} Mùa ${m.sunSign.name}
                  </h4>
                  <span class="chip active" style="font-size:0.73rem">${m.score}/100đ • ${m.badge}</span>
                </div>

                <div style="font-size:0.79rem;font-weight:700;color:#0f766e;margin-bottom:6px">
                  ☀️ Mặt Trời tại ${m.sunHouseName} • ♀ Sao Kim tại ${m.venusHouseName} ${m.isMercuryRetro ? '• ⚠️ Có Sao Thủy Nghịch Hành ℞' : ''}
                </div>

                <!-- 3 chỉ số nhanh của tháng -->
                <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.75rem;margin-bottom:6px">
                  <span class="chip" style="color:#0284c7">💼 Sự nghiệp: ${m.careerScore}%</span>
                  <span class="chip" style="color:#15803d">💰 Tài chính: ${m.wealthScore}%</span>
                  <span class="chip" style="color:#db2777">💞 Tình cảm: ${m.loveScore}%</span>
                </div>

                <div class="easy-tip-box" style="margin-bottom:6px">
                  💡 <strong>Hiểu đơn giản:</strong> ${formatBold(m.easySummary)}
                </div>

                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.56;display:flex;flex-direction:column;gap:5px">
                  <div>💼 ${formatBold(m.careerWealth)}</div>
                  <div>💞 ${formatBold(m.loveHealth)}</div>
                  <div style="margin-top:4px;padding:6px 10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light)">
                    🌟 <strong>Ngày Vượng Khí Nhất Tháng ${m.month}:</strong> <strong style="color:#15803d">${m.luckyDays.join(' • ')}</strong>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const yearlyPersonalSectionHtml = `
        <div class="domain-box" style="background:var(--bg-surface);border-top:4px solid #b45309;margin-top:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#b45309;text-transform:uppercase">
                👑 IV. DỰ BÁO TỔNG QUAN VẬN NĂM CÁ NHÂN ${yInfo.year} (KỸ THUẬT NIÊN HẠN ANNUAL PROFECTION &amp; TRANSITS)
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                🎯 Trọng Tâm Cả Năm ${yInfo.year} (Tuổi ${yInfo.age}): ${yInfo.theme}
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">Chọn Năm:</span>
              ${yearOptions.map(yr => `
                <button type="button" class="chip ${yInfo.year === yr ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastYear(${yr})">${yr}</button>
              `).join('')}
            </div>
          </div>

          <!-- 4 Thẻ Chỉ Báo Cốt Lõi Của Năm Cá Nhân -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #15803d">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">ĐIỂM VẬN KHÍ TRUNG BÌNH NĂM</div>
              <div style="font-size:1.3rem;font-weight:900;color:#15803d;margin:2px 0">${yInfo.score}/100 điểm</div>
              <div style="font-size:0.79rem;font-weight:800;color:#15803d">${yInfo.badge}</div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #b45309">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">🏠 NHÀ CHỦ QUẢN TUỔI ${yInfo.age}</div>
              <div style="font-size:1rem;font-weight:900;color:#b45309;margin:2px 0">${yInfo.profectionHouseName}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Đỉnh Nhà tại <strong>${yInfo.profectionSign.symbol} ${yInfo.profectionSign.name}</strong></div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #7e22ce">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">🪐 CHỦ TINH DẪN DẮT NĂM (TIME LORD)</div>
              <div style="font-size:1rem;font-weight:900;color:#6b21a8;margin:2px 0">${yInfo.timeLord.symbol} ${yInfo.timeLord.name}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Đóng tại <strong>${yInfo.timeLord.sign.name} (Nhà ${yInfo.timeLord.house})</strong></div>
            </div>

            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0284c7">
              <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700">🏆 3 THÁNG HOÀNG KIM TRONG NĂM</div>
              <div style="font-size:0.86rem;font-weight:900;color:#0369a1;margin:4px 0">${yInfo.topMonthsLabel}</div>
              <div style="font-size:0.76rem;color:var(--text-body)">Thời điểm vàng để ký kết &amp; bứt phá</div>
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Bức tranh toàn cảnh năm ${yInfo.year} của riêng bạn:</strong> ${formatBold(yInfo.easySummary)}
          </div>

          <div class="deep-domains-grid">
            ${yInfo.pillars.map(pil => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid var(--brand-primary)">
                <h4 style="margin:0 0 8px;font-size:0.96rem;color:var(--brand-primary);display:flex;align-items:center;gap:6px">
                  <span>${pil.icon}</span> ${pil.title}
                </h4>
                <div style="font-size:0.84rem;color:var(--text-body);line-height:1.62">
                  ${formatBold(pil.content).replace(/\n/g, '<br>')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const worldMundaneSectionHtml = `
        <div class="domain-box" style="background:linear-gradient(180deg,#fffdf5 0%,var(--bg-surface) 100%);border:1.5px solid var(--border-gold);border-top:5px solid #0f766e;margin-top:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-gold);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#0f766e;text-transform:uppercase">
                🌍 V. VẬN ĐOÁN THẾ GIỚI TRONG NĂM ${wmInfo.year} (CHIÊM TINH HỌC THẾ GIỚI — MUNDANE ASTROLOGY)
              </div>
              <h3 style="margin:3px 0 0;font-size:1.1rem;color:var(--brand-primary)">
                ${wmInfo.headline}
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">Xem Năm:</span>
              ${yearOptions.map(yr => `
                <button type="button" class="chip ${wmInfo.year === yr ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastYear(${yr})">${yr}</button>
              `).join('')}
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px;background:rgba(15,118,110,0.07);border-left:4px solid #0f766e">
            🌍 <strong>Hiểu đơn giản cục diện thế giới năm ${wmInfo.year}:</strong> ${formatBold(wmInfo.easyOverview)}
          </div>

          <!-- Bảng Tọa Độ 5 Đại Hành Tinh Kiến Tạo Thời Cuộc -->
          <div style="margin-bottom:16px">
            <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
              🪐 Vị Trí 5 Đại Hành Tinh Định Hình Vận Khí Thế Giới Năm ${wmInfo.year}:
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
              ${wmInfo.outerPositions.map(op => `
                <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);border-top:3px solid #0f766e">
                  <div style="font-size:0.77rem;font-weight:800;color:var(--text-muted)">${op.planet}</div>
                  <div style="font-size:0.98rem;font-weight:900;color:var(--brand-primary);margin:3px 0">
                    ${op.sign} <span style="font-size:0.75rem;color:#0f766e">(${op.element})</span>
                  </div>
                  <div style="font-size:0.77rem;color:var(--text-body)">🎯 ${op.role}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 6 Trụ Cột Dự Báo Thế Giới & Chiến Lược Đón Sóng Cho Bạn -->
          <div class="deep-domains-grid">
            ${wmInfo.domains.map((dom, idx) => `
              <div class="domain-box" style="background:${idx === 5 ? 'rgba(217,119,6,0.07)' : 'var(--bg-subtle)'};border-left:4px solid ${idx === 5 ? '#d97706' : '#0f766e'}">
                <h4 style="margin:0 0 8px;font-size:0.96rem;color:${idx === 5 ? '#b45309' : '#0f766e'};display:flex;align-items:center;gap:6px">
                  <span>${dom.icon}</span> ${dom.title}
                </h4>
                <div class="easy-tip-box" style="margin-bottom:8px">
                  ${formatBold(dom.summary)}
                </div>
                <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6;display:flex;flex-direction:column;gap:6px">
                  ${dom.details.map(line => `<div>${formatBold(line)}</div>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const retroEclipseSectionHtml = reInfo ? `
        <div class="domain-box" style="background:var(--bg-surface);border-top:4px solid #dc2626;margin-top:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#dc2626;text-transform:uppercase">
                🔭 VI. RA-ĐA THIÊN VĂN NĂM ${reInfo.year}: LỊCH SAO THỦY NGHỊCH HÀNH &amp; TRỤC NHẬT – NGUYỆT THỰC CÁ NHÂN HÓA
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Khi Nào Sao Thủy Nghịch Hành (☿℞)? Các Kỳ Nhật Thực • Nguyệt Thực Năm ${reInfo.year} Rơi Vào Nhà Số Mấy Của Bạn?
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted)">Chọn Năm:</span>
              ${yearOptions.map(yr => `
                <button type="button" class="chip ${reInfo.year === yr ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastYear(${yr})">${yr}</button>
              `).join('')}
            </div>
          </div>

          <!-- Tóm tắt nhanh các đợt Sao Thủy Nghịch Hành trong năm -->
          <div class="easy-tip-box" style="margin-bottom:14px;border-left:4px solid #d97706">
            ☿℞ <strong>Tóm tắt ${reInfo.mercuryCount} đợt Sao Thủy Nghịch Hành (Mercury Retrograde) năm ${reInfo.year}:</strong> ${formatBold(reInfo.mercurySummary)}. Trong các khung ngày này, bạn nên kiểm tra kỹ hợp đồng, sao lưu dữ liệu và xác nhận rõ lịch hẹn trước khi xuất hành!
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px">
            <!-- Cột 1: Các kỳ Nhật Thực & Nguyệt Thực -->
            <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary);margin-bottom:10px">
                🌑🌕 1. Lịch Các Kỳ Nhật Thực &amp; Nguyệt Thực Năm ${reInfo.year} (Điểm Kích Hoạt Bước Ngoặt 6 Tháng)
              </div>
              <div style="display:flex;flex-direction:column;gap:10px">
                ${reInfo.eclipses.map(ec => `
                  <div style="padding:10px 12px;border-radius:9px;background:var(--bg-surface);border-left:4px solid ${ec.color}">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
                      <strong style="font-size:0.88rem;color:${ec.color}">${ec.type} • Ngày ${ec.dateFormatted}</strong>
                      <span class="chip active" style="font-size:0.72rem">${ec.sign.symbol} ${ec.sign.name} (${ec.degFormatted})</span>
                    </div>
                    <div style="font-size:0.78rem;font-weight:700;color:#0f766e;margin-bottom:4px">
                      📍 Chiếu vào: ${ec.houseName} • (${ec.subType})
                    </div>
                    <div style="font-size:0.82rem;color:var(--text-body);line-height:1.52">
                      ${formatBold(ec.meaning)}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Cột 2: Lịch Nghịch Hành của các Hành Tinh -->
            <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary);margin-bottom:10px">
                ℞ 2. Lịch Chi Tiết Các Đợt Hành Tinh Nghịch Hành (Thủy • Kim • Hỏa • Mộc • Thổ) Năm ${reInfo.year}
              </div>
              <div style="display:flex;flex-direction:column;gap:9px;max-height:540px;overflow-y:auto;padding-right:4px">
                ${reInfo.retrogradePeriods.map(rp => `
                  <div style="padding:9px 12px;border-radius:9px;background:var(--bg-surface);border-left:4px solid ${rp.color}">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:3px">
                      <strong style="font-size:0.85rem;color:${rp.color}">${rp.planetName}</strong>
                      <span class="chip" style="font-size:0.73rem;font-weight:800;color:${rp.color}">🗓️ ${rp.dateRange}</span>
                    </div>
                    <div style="font-size:0.81rem;color:var(--text-body);line-height:1.5">
                      • ${formatBold(rp.personalImpact)}<br>
                      • <span style="color:#15803d;font-weight:700">✓ Lời khuyên:</span> ${rp.advice}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      ` : '';

      forecastEl.innerHTML = `
        <div class="school-selector-bar" style="margin-bottom:14px">
          <button type="button" class="school-tab-btn ${fMode === 'daily' ? 'active' : ''}" onclick="App.setWesternForecastMode('daily')">
            ☀️ 1. Hôm Nay (${dInfo.dateFormatted})
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'weekly' ? 'active' : ''}" onclick="App.setWesternForecastMode('weekly')">
            🗓️ 2. Tuần (7 Ngày)
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'monthly' ? 'active' : ''}" onclick="App.setWesternForecastMode('monthly')">
            📊 3. Sóng 12 Tháng (${mInfo.year})
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'yearly' ? 'active' : ''}" onclick="App.setWesternForecastMode('yearly')">
            👑 4. Vận Năm Cá Nhân (${yInfo.year})
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'retro' ? 'active' : ''}" onclick="App.setWesternForecastMode('retro')">
            🔭 5. Lịch Nghịch Hành &amp; Nhật/Nguyệt Thực (${yInfo.year})
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'world' ? 'active' : ''}" onclick="App.setWesternForecastMode('world')">
            🌍 6. Vận Đoán Thế Giới (${wmInfo.year})
          </button>
          <button type="button" class="school-tab-btn ${fMode === 'all' ? 'active' : ''}" onclick="App.setWesternForecastMode('all')">
            🌟 Xem Tất Cả 6 Phần
          </button>
        </div>

        ${(fMode === 'all' || fMode === 'daily') ? dailySectionHtml : ''}
        ${(fMode === 'all' || fMode === 'weekly') ? weeklySectionHtml : ''}
        ${(fMode === 'all' || fMode === 'monthly') ? monthlySectionHtml : ''}
        ${(fMode === 'all' || fMode === 'yearly') ? yearlyPersonalSectionHtml : ''}
        ${(fMode === 'all' || fMode === 'retro') ? retroEclipseSectionHtml : ''}
        ${(fMode === 'all' || fMode === 'world') ? worldMundaneSectionHtml : ''}
      `;
    }

    // 0.8. Render Trung Tâm 6 Chuyên Đề Ứng Dụng Chiêm Tinh Nâng Cao (#western-advanced-suite-container)
    const advSuiteEl = document.getElementById('western-advanced-suite-container');
    if (advSuiteEl) {
      const advMode = currentState.westernAdvToolMode || 'synastry';
      const fYear = currentState.westernForecastYear || 2026;
      const geoRegionFilter = currentState.westernAstroGeoFilter || 'all';
      const hourPeriodFilter = currentState.westernHourFilter || 'all';
      const yearOptions = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

      // Chuẩn bị dữ liệu 6 Chuyên đề
      const partnerCfg = currentState.westernSynastryPartner || {
        name: document.getElementById('syn-name')?.value || 'Người Thương / Đối Tác',
        dateStr: document.getElementById('syn-date')?.value || '1994-05-12',
        timeStr: document.getElementById('syn-time')?.value || '14:20',
        relationType: 'love'
      };
      const relType = partnerCfg.relationType || 'love';
      const [pY, pM, pD] = (partnerCfg.dateStr || '1994-05-12').split('-').map(Number);
      const [pH, pMin] = (partnerCfg.timeStr || '14:20').split(':').map(Number);

      const synData = WesternAstrologyEngine.calculateWesternSynastry(western, {
        name: partnerCfg.name,
        year: pY || 1994,
        month: pM || 5,
        day: pD || 12,
        hour: isNaN(pH) ? 14 : pH,
        minute: isNaN(pMin) ? 20 : pMin,
        relationType: relType
      });

      const vaultProfiles = typeof getVaultList === 'function' ? getVaultList() : [];
      const biWheelSvg = buildWesternSynastryBiWheelSVG(western, synData);

      const geoData = western.astrocartography || WesternAstrologyEngine.calculateAstrocartography(western);
      const srData = WesternAstrologyEngine.calculateSolarReturnChart(western, fYear);
      const progData = WesternAstrologyEngine.calculateSecondaryProgressions(western, fYear);
      const vocData = western.vocationalWealth || WesternAstrologyEngine.calculateVocationalWealthProfile(western);
      const pHoursData = WesternAstrologyEngine.calculatePlanetaryHoursAndVOC(western, currentState.westernForecastDateStr || null);

      // 1. HTML Chuyên đề 1: Độ Hợp Cặp Đôi & Đối Tác (Synastry & Composite)
      const synastryToolHtml = `
        <div class="domain-box" id="western-adv-synastry" style="background:var(--bg-surface);border-top:4px solid #db2777;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#db2777;text-transform:uppercase">
                💞 CHUYÊN ĐỀ 1: ĐỘ HỢP CẶP ĐÔI &amp; ĐỐI TÁC PHƯƠNG TÂY (BÁNH XE ĐÔI SYNASTRY &amp; COMPOSITE CHART)
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Đọ Bản Đồ Sao Giữa Bạn &amp; ${synData.partnerName} (${synData.partnerDateFormatted})
              </h3>
            </div>
            <span class="chip active" style="background:#db2777;color:#ffffff;font-size:0.8rem">${synData.totalScore}/100đ • ${synData.badge}</span>
          </div>

          <!-- Bộ chọn Mối Quan Hệ & Nạp Nhanh Từ Tủ Hồ Sơ / Mẫu -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <span style="font-size:0.78rem;font-weight:800;color:var(--brand-primary)">🎯 Chế độ chấm điểm:</span>
              <button type="button" class="chip ${relType === 'love' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternSynastryRelationType('love')">💞 Tình Yêu &amp; Hẹn Hò</button>
              <button type="button" class="chip ${relType === 'marriage' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternSynastryRelationType('marriage')">💍 Vợ Chồng Hôn Nhân (Có Juno ⚵)</button>
              <button type="button" class="chip ${relType === 'business' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternSynastryRelationType('business')">🤝 Đối Tác Kinh Doanh</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <span style="font-size:0.76rem;font-weight:700;color:var(--text-muted)">⚡ Nạp nhanh:</span>
              ${vaultProfiles.length > 0 ? `
                <select class="form-control" style="width:auto;padding:4px 8px;font-size:0.78rem" onchange="if(this.value!=='')App.loadWesternSynastryFromVault(this.value)">
                  <option value="">🗂️ Chọn từ Tủ Hồ Sơ (${vaultProfiles.length})...</option>
                  ${vaultProfiles.map((vp, idx) => `<option value="${idx}">${vp.name} (${vp.date})</option>`).join('')}
                </select>
              ` : ''}
              <button type="button" class="chip" style="cursor:pointer;font-size:0.74rem" onclick="App.loadWesternSynastrySample('fromSynTab')">🔄 Lấy từ Tab Hợp Hôn</button>
              <button type="button" class="chip" style="cursor:pointer;font-size:0.74rem" onclick="App.loadWesternSynastrySample('marriage')">💍 Mẫu Vợ/Chồng</button>
              <button type="button" class="chip" style="cursor:pointer;font-size:0.74rem" onclick="App.loadWesternSynastrySample('business')">💼 Mẫu Đối Tác</button>
            </div>
          </div>

          <!-- Form nhập nhanh thông tin người thứ 2 ngay tại chỗ -->
          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:14px">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;align-items:end">
              <div>
                <label style="font-size:0.75rem;font-weight:700;color:var(--text-muted)">Họ tên / Cách gọi</label>
                <input type="text" id="wsyn-name" class="form-control" style="padding:6px 10px;font-size:0.83rem" value="${partnerCfg.name}" />
              </div>
              <div>
                <label style="font-size:0.75rem;font-weight:700;color:var(--text-muted)">Ngày sinh Dương lịch</label>
                <input type="date" id="wsyn-date" class="form-control" style="padding:6px 10px;font-size:0.83rem" value="${partnerCfg.dateStr}" />
              </div>
              <div>
                <label style="font-size:0.75rem;font-weight:700;color:var(--text-muted)">Giờ sinh</label>
                <input type="time" id="wsyn-time" class="form-control" style="padding:6px 10px;font-size:0.83rem" value="${partnerCfg.timeStr}" />
              </div>
              <div>
                <button type="button" class="btn btn-primary" style="width:100%;padding:7px 12px;font-size:0.83rem" onclick="App.updateWesternSynastryPartner()">
                  💞 Chấm Điểm Độ Hợp Ngay
                </button>
              </div>
            </div>
          </div>

          <!-- So sánh nhanh Big 3 + Sao Kim + Sao Juno của 2 người -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0284c7">
              <div style="font-size:0.76rem;font-weight:800;color:#0284c7">👤 BẢN ĐỒ SAO CỦA BẠN (VÒNG TRONG MÀU XANH)</div>
              <div style="font-size:0.83rem;color:var(--text-body);margin-top:4px;line-height:1.55">
                ☀️ Mặt Trời: <strong>${sunP.sign.symbol} ${sunP.sign.name}</strong> • 🌙 Mặt Trăng: <strong>${moonP.sign.symbol} ${moonP.sign.name}</strong><br>
                ⬆️ Cung Mọc: <strong>${ascP.sign.symbol} ${ascP.sign.name}</strong> • ♀ Sao Kim: <strong>${western.planets.find(p => p.id === 'venus').sign.name}</strong> • ⚵ Juno: <strong>${junoP ? junoP.sign.name : ''}</strong>
              </div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #db2777">
              <div style="font-size:0.76rem;font-weight:800;color:#db2777">💞 BẢN ĐỒ SAO CỦA ${synData.partnerName.toUpperCase()} (VÒNG NGOÀI MÀU HỒNG)</div>
              <div style="font-size:0.83rem;color:var(--text-body);margin-top:4px;line-height:1.55">
                ☀️ Mặt Trời: <strong>${synData.partnerBig3.sun.symbol} ${synData.partnerBig3.sun.name}</strong> • 🌙 Mặt Trăng: <strong>${synData.partnerBig3.moon.symbol} ${synData.partnerBig3.moon.name}</strong><br>
                ⬆️ Cung Mọc: <strong>${synData.partnerBig3.asc.symbol} ${synData.partnerBig3.asc.name}</strong> • ♀ Sao Kim: <strong>${synData.partnerBig3.venus.name}</strong> • ⚵ Juno: <strong>${synData.partnerBig3.juno ? synData.partnerBig3.juno.name : ''}</strong>
              </div>
            </div>
          </div>

          <!-- BÁNH XE ĐÔI TƯƠNG HỢP 360° (BI-WHEEL SVG) & BẢNG GÓC CHIẾU CHÉO (CROSS-ASPECTS) -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:14px;align-items:start">
            <div style="padding:12px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);text-align:center">
              <div style="font-size:0.82rem;font-weight:800;color:var(--brand-primary);margin-bottom:6px">
                🎡 Bánh Xe Đôi Tương Hợp (Bi-Wheel Synastry Chart)
              </div>
              ${biWheelSvg}
              <div style="font-size:0.74rem;color:var(--text-muted);margin-top:6px">
                <span style="color:#0284c7;font-weight:700">● Vòng trong (Xanh):</span> Sao của Bạn • <span style="color:#db2777;font-weight:700">● Vòng ngoài (Hồng):</span> Sao của ${synData.partnerName}
              </div>
            </div>

            <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
                📐 Top Góc Chiếu Chéo Giữa Sao Của Bạn &amp; Sao Của ${synData.partnerName} (Cross-Aspects):
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;max-height:330px;overflow-y:auto;padding-right:4px">
                ${(synData.crossAspects || []).map(ca => `
                  <div style="padding:8px 10px;border-radius:8px;background:var(--bg-surface);border-left:3.5px solid ${ca.color};font-size:0.8rem">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;margin-bottom:2px">
                      <strong>${ca.pAName} <span style="color:${ca.color};font-weight:900">${ca.symbol}</span> ${ca.pBName}</strong>
                      <span class="chip" style="font-size:0.7rem;color:${ca.color};font-weight:800">${ca.badge} • ${ca.orb}°</span>
                    </div>
                    <div style="color:var(--text-body);line-height:1.45">${ca.meaning}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Bản Đồ Sao Chung (Composite Chart):</strong> ${formatBold(synData.compositeSummary)}
          </div>

          <div class="deep-domains-grid">
            ${synData.pillars.map(pil => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid ${pil.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                  <h4 style="margin:0;font-size:0.95rem;color:var(--brand-primary)">${pil.icon} ${pil.title}</h4>
                  <span class="chip active" style="font-size:0.74rem;background:${pil.color};color:#fff">${pil.score}/100đ</span>
                </div>
                <div class="easy-tip-box" style="margin-bottom:6px">
                  💡 <strong>Hiểu đơn giản:</strong> ${formatBold(pil.easySummary)}
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.58">
                  ${formatBold(pil.detail)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // 2. HTML Chuyên đề 2: Bản Đồ Địa Lý "Đất Lành Chim Đậu" (Astrocartography)
      const visibleLocations = geoRegionFilter === 'all'
        ? geoData.locations
        : geoData.locations.filter(l => l.group === geoRegionFilter);

      const astroGeoToolHtml = `
        <div class="domain-box" id="western-adv-astrogeo" style="background:var(--bg-surface);border-top:4px solid #15803d;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#15803d;text-transform:uppercase">
                🗺️ CHUYÊN ĐỀ 2: BẢN ĐỒ ĐỊA LÝ CHIÊM TINH "ĐẤT LÀNH CHIM ĐẬU" (ASTROCARTOGRAPHY &amp; RELOCATION)
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Bạn Hợp Lập Nghiệp, Mua Nhà, Du Học Hay Nghỉ Dưỡng Ở Tỉnh Thành &amp; Quốc Gia Nào Nhất?
              </h3>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="chip ${geoRegionFilter === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAstroGeoFilter('all')">🌏 Tất Cả (16 Vùng)</button>
              <button type="button" class="chip ${geoRegionFilter === 'vn' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAstroGeoFilter('vn')">🇻🇳 Tại Việt Nam (8 Vùng)</button>
              <button type="button" class="chip ${geoRegionFilter === 'world' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAstroGeoFilter('world')">✈️ Quốc Tế (8 Vùng)</button>
            </div>
          </div>

          <!-- Tóm tắt phương vị & Vùng đất Quán Quân -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #15803d">
              <div style="font-size:0.76rem;font-weight:800;color:#15803d">🇻🇳 ĐẤT LÀNH SỐ 1 TẠI VIỆT NAM</div>
              <div style="font-size:1rem;font-weight:900;color:var(--brand-primary);margin:3px 0">${geoData.topVN.name} (${geoData.topVN.score}đ)</div>
              <div style="font-size:0.79rem;color:var(--text-body)">Kích hoạt: <strong>${geoData.topVN.line.name}</strong></div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0284c7">
              <div style="font-size:0.76rem;font-weight:800;color:#0284c7">✈️ ĐẤT LÀNH SỐ 1 QUỐC TẾ</div>
              <div style="font-size:1rem;font-weight:900;color:var(--brand-primary);margin:3px 0">${geoData.topWorld.name} (${geoData.topWorld.score}đ)</div>
              <div style="font-size:0.79rem;color:var(--text-body)">Kích hoạt: <strong>${geoData.topWorld.line.name}</strong></div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #d97706">
              <div style="font-size:0.76rem;font-weight:800;color:#b45309">🧭 PHƯƠNG VỊ ĐẠI CÁT CỦA BẠN</div>
              <div style="font-size:0.82rem;color:var(--text-body);margin-top:3px">
                • <strong>Cầu Tài:</strong> ${geoData.bestDirectionCareer}<br>
                • <strong>Nhân Duyên &amp; An Cư:</strong> ${geoData.bestDirectionLove}
              </div>
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Hiểu đơn giản về Địa Lý Chiêm Tinh:</strong> ${formatBold(geoData.summaryAdvice)}
          </div>

          <div class="deep-domains-grid">
            ${visibleLocations.map(loc => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid ${loc.line.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                  <h4 style="margin:0;font-size:0.95rem;color:var(--brand-primary)">
                    ${loc.group === 'vn' ? '🇻🇳' : '✈️'} ${loc.name}
                  </h4>
                  <span class="chip active" style="font-size:0.73rem;background:${loc.line.color};color:#fff">${loc.score}/100đ • ${loc.line.badge}</span>
                </div>
                <div style="font-size:0.79rem;font-weight:700;color:#0f766e;margin-bottom:6px">
                  📍 Cung Mọc tại đây: ${loc.relocatedAsc} • Thiên Đỉnh: ${loc.relocatedMc}
                </div>
                <div style="font-size:0.83rem;color:var(--text-body);line-height:1.56">
                  <div>${formatBold(loc.plainMeaning)}</div>
                  <div style="margin-top:5px;padding:6px 10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light)">
                    🎯 <strong>Hợp nhất để:</strong> <span style="color:#15803d;font-weight:700">${loc.line.bestFor}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // 3. HTML Chuyên đề 3: Lá Số Sinh Nhật Hàng Năm (Solar Return Chart)
      const solarReturnToolHtml = `
        <div class="domain-box" id="western-adv-solarreturn" style="background:var(--bg-surface);border-top:4px solid #d97706;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#d97706;text-transform:uppercase">
                🎂 CHUYÊN ĐỀ 3: LÁ SỐ SINH NHẬT HÀNG NĂM (SOLAR RETURN CHART — KỊCH BẢN NĂM TUỔI ${srData.year})
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Khoảnh Khắc Mặt Trời Trở Lại Độ Sinh: ${srData.exactReturnMoment} (Tuổi ${srData.age})
              </h3>
            </div>
            <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
              <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted)">Chọn Năm Sinh Nhật:</span>
              ${yearOptions.map(yr => `
                <button type="button" class="chip ${srData.year === yr ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternForecastYear(${yr})">${yr}</button>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #d97706">
              <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">⬆️ CUNG MỌC SINH NHẬT (SR ASC)</div>
              <div style="font-size:1rem;font-weight:900;color:#b45309;margin:2px 0">${srData.srAscendant.sign.symbol} ${srData.srAscendant.sign.name}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Rơi vào <strong>${srData.srAscendant.natalHouseName}</strong> gốc</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #15803d">
              <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">☀️ MẶT TRỜI SINH NHẬT</div>
              <div style="font-size:1rem;font-weight:900;color:#15803d;margin:2px 0">Tại ${srData.srSun.houseName}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Sân khấu chính của cả năm tuổi</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #7e22ce">
              <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">🌙 MẶT TRĂNG SINH NHẬT</div>
              <div style="font-size:1rem;font-weight:900;color:#6b21a8;margin:2px 0">${srData.srMoon.sign.symbol} ${srData.srMoon.sign.name}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Đóng tại <strong>${srData.srMoon.houseName}</strong></div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0284c7">
              <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700">♃ SAO MỘC LỘC NĂM TUỔI</div>
              <div style="font-size:1rem;font-weight:900;color:#0369a1;margin:2px 0">${srData.srJupiter.sign.symbol} ${srData.srJupiter.sign.name}</div>
              <div style="font-size:0.78rem;color:var(--text-body)">Đóng tại <strong>${srData.srJupiter.houseName}</strong></div>
            </div>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Tổng quan Lá Số Sinh Nhật năm ${srData.year}:</strong> ${formatBold(srData.easyOverview)}
          </div>

          <div class="deep-domains-grid">
            ${srData.highlights.map(hl => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid #d97706">
                <h4 style="margin:0 0 8px;font-size:0.95rem;color:var(--brand-primary)">${hl.icon} ${hl.title}</h4>
                <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                  ${formatBold(hl.content)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // 4. HTML Chuyên đề 4: Đồng Hồ Trưởng Thành Nội Tâm (Secondary Progressions)
      const progressionsToolHtml = `
        <div class="domain-box" id="western-adv-progressions" style="background:var(--bg-surface);border-top:4px solid #7e22ce;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#7e22ce;text-transform:uppercase">
                ⏳ CHUYÊN ĐỀ 4: ĐỒNG HỒ TRƯỞNG THÀNH NỘI TÂM (SECONDARY PROGRESSIONS — TIẾN TINH 1 NGÀY = 1 NĂM)
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Sự Chuyển Hóa Tính Cách &amp; Trái Tim Của Bạn Ở Tuổi ${progData.age} (Năm ${progData.targetYear})
              </h3>
            </div>
            <span class="chip active" style="background:#7e22ce;color:#fff">${progData.progressedPhase.icon} ${progData.progressedPhase.name}</span>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Vì sao càng lớn bạn càng thay đổi?</strong> ${formatBold(progData.easyOverview)}
          </div>

          <div class="deep-domains-grid">
            ${progData.cards.map(c => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid #7e22ce">
                <h4 style="margin:0 0 8px;font-size:0.95rem;color:var(--brand-primary)">${c.icon} ${c.title}</h4>
                <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                  ${formatBold(c.content)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // 5. HTML Chuyên đề 5: Bản Đồ Kiếm Tiền, Định Hướng Nghề Nghiệp & Thương Hiệu Cá Nhân
      const vocationalToolHtml = `
        <div class="domain-box" id="western-adv-vocational" style="background:var(--bg-surface);border-top:4px solid #0284c7;margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#0284c7;text-transform:uppercase">
                💎 CHUYÊN ĐỀ 5: BẢN ĐỒ KIẾM TIỀN, ĐỊNH HƯỚNG NGHỀ NGHIỆP &amp; THƯƠNG HIỆU CÁ NHÂN
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Giải Mã Tam Giác Vàng Tiền Tài (Nhà 2 • Nhà 6 • Nhà 10) &amp; Điểm Phúc Lộc (⊗)
              </h3>
            </div>
            <span class="chip active" style="background:#0284c7;color:#fff">🏆 Hợp nhất: ${vocData.bestModel.score}%</span>
          </div>

          <div class="easy-tip-box" style="margin-bottom:14px">
            💡 <strong>Định hướng làm giàu hợp mệnh nhất:</strong> ${formatBold(vocData.careerFitSummary)}
          </div>

          <!-- Bảng chấm điểm 4 mô hình sự nghiệp -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:16px">
            ${vocData.models.map(m => `
              <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);border-top:3.5px solid ${m.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.83rem;color:var(--text-main)">${m.name}</strong>
                  <span style="font-size:0.9rem;font-weight:900;color:${m.color}">${m.score}%</span>
                </div>
                <div class="el-bar-track" style="height:7px;margin-bottom:6px">
                  <div class="el-bar-fill" style="width:${m.score}%;background:${m.color}"></div>
                </div>
                <div style="font-size:0.77rem;color:var(--text-muted);line-height:1.45">${m.desc}</div>
              </div>
            `).join('')}
          </div>

          <div class="deep-domains-grid">
            ${vocData.sections.map(sec => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid #0284c7">
                <h4 style="margin:0 0 8px;font-size:0.95rem;color:var(--brand-primary)">${sec.icon} ${sec.title}</h4>
                <div style="font-size:0.84rem;color:var(--text-body);line-height:1.6">
                  ${formatBold(sec.content)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // 6. HTML Chuyên đề 6: Lịch 24 Giờ Hành Tinh & Cảnh Báo Giờ "Trăng Rỗng" (Planetary Hours & VOC Moon)
      const visibleHours = hourPeriodFilter === 'all'
        ? pHoursData.hours
        : (hourPeriodFilter === 'golden'
          ? pHoursData.hours.filter(h => h.score >= 86)
          : pHoursData.hours.filter(h => (hourPeriodFilter === 'day' ? h.index <= 12 : h.index > 12)));

      const planetaryHoursToolHtml = `
        <div class="domain-box" id="western-adv-planetaryhours" style="background:var(--bg-surface);border-top:4px solid #0f766e">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-light);margin-bottom:14px">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:#0f766e;text-transform:uppercase">
                🕰️ CHUYÊN ĐỀ 6: LỊCH 24 GIỜ HÀNH TINH &amp; CẢNH BÁO GIỜ "TRĂNG RỖNG" (NGÀY ${pHoursData.dateFormatted})
              </div>
              <h3 style="margin:3px 0 0;font-size:1.08rem;color:var(--text-main)">
                Chọn Khung Giờ Hoàng Đạo Phương Tây Để Ký Hợp Đồng • Mở Hàng • Đàm Phán &amp; Hẹn Hò
              </h3>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <input type="date" class="form-control" style="width:auto;padding:4px 10px;font-size:0.82rem" value="${pHoursData.isoDate}" onchange="App.changeWesternForecastDate(this.value)" />
              <button type="button" class="chip ${hourPeriodFilter === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternHourFilter('all')">🕰️ Cả 24 Giờ</button>
              <button type="button" class="chip ${hourPeriodFilter === 'golden' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternHourFilter('golden')">🌟 Chỉ Giờ Đẹp Nhất</button>
              <button type="button" class="chip ${hourPeriodFilter === 'day' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternHourFilter('day')">☀️ 12 Giờ Ngày</button>
              <button type="button" class="chip ${hourPeriodFilter === 'night' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternHourFilter('night')">🌙 12 Giờ Đêm</button>
            </div>
          </div>

          <!-- Hộp Trạng thái Mặt Trăng Không Vong (Void of Course) & Khung Giờ Vàng -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:14px">
            <div style="padding:11px 14px;border-radius:10px;background:${pHoursData.vocInfo.hasVOC ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.09)'};border-left:4px solid ${pHoursData.vocInfo.hasVOC ? '#d97706' : '#15803d'};font-size:0.83rem;line-height:1.55">
              ${formatBold(pHoursData.vocInfo.desc)}
            </div>
            <div style="padding:11px 14px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid #0f766e;font-size:0.83rem;line-height:1.55">
              <div>🪐 <strong>Chủ tinh của ngày (${pHoursData.dateFormatted}):</strong> <strong style="color:${pHoursData.dayRuler.color}">${pHoursData.dayRuler.symbol} ${pHoursData.dayRuler.name.replace('Giờ ', '')}</strong> (Mặt Trời mọc: ${pHoursData.sunriseFormatted} • Lặn: ${pHoursData.sunsetFormatted})</div>
              <div style="margin-top:4px">🏆 <strong>Khung Giờ Hoàng Kim Ban Ngày:</strong> <span style="color:#15803d;font-weight:700">${pHoursData.goldenHoursSummary}</span></div>
            </div>
          </div>

          <!-- Lưới 24 Giờ Hành Tinh -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">
            ${visibleHours.map(h => `
              <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);border-left:4px solid ${h.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:0.88rem;color:var(--brand-primary)">⏰ ${h.timeRange}</strong>
                  <span class="chip" style="font-size:0.72rem;color:${h.color};font-weight:800">${h.rating}</span>
                </div>
                <div style="font-size:0.83rem;font-weight:800;color:${h.color};margin-bottom:4px">
                  ${h.symbol} ${h.name} <span style="font-weight:500;color:var(--text-muted);font-size:0.75rem">(${h.period})</span>
                </div>
                <div style="font-size:0.79rem;color:var(--text-body);line-height:1.48">
                  <span style="color:#15803d;font-weight:700">✓ Nên làm:</span> ${h.bestFor}.<br>
                  <span style="color:#b45309;font-weight:700">• Lưu ý:</span> ${h.avoid}.
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      advSuiteEl.innerHTML = `
        <div class="school-selector-bar" style="margin-bottom:16px">
          <button type="button" class="school-tab-btn ${advMode === 'all' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('all')">
            🌟 Xem Tất Cả 6 Chuyên Đề
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'synastry' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('synastry')">
            💞 1. Độ Hợp Cặp Đôi &amp; Đối Tác
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'astrogeo' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('astrogeo')">
            🗺️ 2. Bản Đồ Địa Lý Đất Lành
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'solarReturn' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('solarReturn')">
            🎂 3. Lá Số Sinh Nhật (${srData.year})
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'progressions' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('progressions')">
            ⏳ 4. Đồng Hồ Tiến Tinh Nội Tâm
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'vocational' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('vocational')">
            💎 5. Kiếm Tiền &amp; Nghề Nghiệp
          </button>
          <button type="button" class="school-tab-btn ${advMode === 'planetaryHours' ? 'active' : ''}" onclick="App.setWesternAdvToolMode('planetaryHours')">
            🕰️ 6. Lịch 24 Giờ Hành Tinh
          </button>
        </div>

        ${(advMode === 'all' || advMode === 'synastry') ? synastryToolHtml : ''}
        ${(advMode === 'all' || advMode === 'astrogeo') ? astroGeoToolHtml : ''}
        ${(advMode === 'all' || advMode === 'solarReturn') ? solarReturnToolHtml : ''}
        ${(advMode === 'all' || advMode === 'progressions') ? progressionsToolHtml : ''}
        ${(advMode === 'all' || advMode === 'vocational') ? vocationalToolHtml : ''}
        ${(advMode === 'all' || advMode === 'planetaryHours') ? planetaryHoursToolHtml : ''}
      `;
    }

    // 1. Render Bước 1: Bánh Xe 360° + Cân Bằng 4 Nguyên Tố & Bảng Tọa Độ (#western-wheel-and-elements)
    const step1El = document.getElementById('western-wheel-and-elements');
    if (step1El) {
      const wheelSvg = buildWesternNatalWheelSVG(western, selectedPlanetId, aspectFilter);
      const eb = western.elementBalance;

      step1El.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;align-items:start">
          <!-- Cột Trái: Bánh Xe Bản Đồ Sao 360° -->
          <div style="display:flex;flex-direction:column;align-items:center;background:var(--bg-subtle);border-radius:14px;padding:16px;border:1px solid var(--border-light)">
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">
              <button type="button" class="chip ${aspectFilter === 'all' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAspectFilter('all')">
                📐 Tất Cả Góc Chiếu (${western.aspects.length})
              </button>
              <button type="button" class="chip ${aspectFilter === 'harmonious' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAspectFilter('harmonious')">
                🍀 Góc Thuận &amp; Hội Tụ △✶☌
              </button>
              <button type="button" class="chip ${aspectFilter === 'challenging' ? 'active' : ''}" style="cursor:pointer" onclick="App.setWesternAspectFilter('challenging')">
                ⚡ Góc Động Lực □☍
              </button>
            </div>

            ${wheelSvg}

            <div style="font-size:0.77rem;color:var(--text-muted);text-align:center;margin-top:8px">
              📍 Tọa độ tính theo nơi sinh: <strong>${western.input.locationName}</strong> (${western.input.latitude}°B, ${western.input.longitude}°Đ) • Sinh ${western.input.isDayBirth ? 'Ban Ngày ☀️' : 'Ban Đêm 🌙'}
            </div>

            <!-- Khung giải nghĩa nhanh Hành Tinh đang chọn trên vòng tròn -->
            <div style="width:100%;margin-top:12px;padding:12px 14px;border-radius:10px;background:var(--bg-surface);border:1.5px solid var(--brand-primary)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <strong style="color:var(--brand-primary);font-size:0.9rem">
                  🔍 Đang chọn: ${selP.symbol} ${selP.name} tại ${selP.fullLabel}
                </strong>
                <span class="chip active">Nhà ${selP.house} • ${selP.dignity.badge}</span>
              </div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.55">
                ${formatBold(selP.interp.easySummary)}
              </div>
            </div>
          </div>

          <!-- Cột Phải: Cân Bằng 4 Nguyên Tố, 3 Phẩm Chất & Hình Thái Đặc Biệt -->
          <div style="display:flex;flex-direction:column;gap:14px">
            <div class="domain-box" style="background:var(--bg-surface)">
              <h3 style="margin:0 0 10px;font-size:0.98rem;color:var(--brand-primary)">
                🔥🌍💨💧 Cân Bằng 4 Nguyên Tố (Lửa • Đất • Khí • Nước)
              </h3>
              <div style="display:flex;flex-direction:column;gap:10px">
                ${eb.elements.map(el => `
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.83rem;font-weight:700;margin-bottom:4px">
                      <span>${el.icon} <strong>Nguyên tố ${el.name}</strong> <span style="font-weight:400;color:var(--text-muted)">(${el.signs})</span></span>
                      <span style="color:${el.color};font-weight:800">${el.pct}%</span>
                    </div>
                    <div class="el-bar-track" style="height:9px">
                      <div class="el-bar-fill" style="width:${Math.max(4, el.pct)}%;background:${el.color}"></div>
                    </div>
                    <div style="font-size:0.77rem;color:var(--text-muted);margin-top:2px">${el.meaning}</div>
                  </div>
                `).join('')}
              </div>
              <div style="margin-top:12px;padding:10px 12px;border-radius:8px;background:var(--bg-subtle);border-left:3.5px solid var(--brand-primary);font-size:0.83rem;line-height:1.55">
                💡 ${formatBold(eb.balanceAdvice)}
              </div>
            </div>

            <div class="domain-box" style="background:var(--bg-surface)">
              <h3 style="margin:0 0 8px;font-size:0.95rem;color:var(--brand-primary)">
                ⚡🛡️🌊 3 Phẩm Chất Hành Động (Modalities)
              </h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">
                ${eb.modalities.map(m => `
                  <div style="padding:8px 10px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--border-light)">
                    <div style="font-weight:800;font-size:0.84rem;color:var(--brand-primary)">${m.icon} ${m.name}: ${m.pct}%</div>
                    <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px">${m.desc}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="domain-box" style="background:var(--bg-surface)">
              <h3 style="margin:0 0 8px;font-size:0.95rem;color:var(--brand-primary)">
                🌟 Hình Thái Năng Lượng Đặc Biệt Trên Bản Đồ Sao
              </h3>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${western.specialPatterns.map(pt => `
                  <div style="padding:9px 12px;border-radius:8px;background:var(--bg-subtle);border-left:3.5px solid #d97706">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px">
                      <strong style="font-size:0.85rem;color:var(--brand-primary)">${pt.title}</strong>
                      <span class="chip active" style="font-size:0.72rem">${pt.badge}</span>
                    </div>
                    <div style="font-size:0.82rem;color:var(--text-body);line-height:1.5">${formatBold(pt.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Bảng Tọa Độ Tổng Hợp 16 Hành Tinh & Điểm Nhạy Cảm -->
        <div style="margin-top:18px;overflow-x:auto">
          <table class="adv-clean-table">
            <thead>
              <tr>
                <th>Hành Tinh / Điểm</th>
                <th>Ý Nghĩa Đời Sống Dễ Hiểu</th>
                <th>Cung Hoàng Đạo &amp; Tọa Độ</th>
                <th>Nhà Chiêm Tinh</th>
                <th>Trạng Thái Năng Lượng</th>
              </tr>
            </thead>
            <tbody>
              ${western.planets.map(p => `
                <tr style="cursor:pointer;${p.id === selectedPlanetId ? 'background:rgba(217,119,6,0.08)' : ''}" onclick="App.selectWesternPlanet('${p.id}')">
                  <td>
                    <strong style="color:var(--brand-primary)">${p.symbol} ${p.name}</strong>
                    ${p.isRetrograde ? '<span class="chip" style="font-size:0.7rem;color:#b45309;border-color:#fcd34d;margin-left:4px" title="Hành tinh Nghịch hành (Retrograde) lúc sinh: Năng lượng hướng vào chiều sâu nội tâm">℞ Nghịch hành</span>' : ''}
                  </td>
                  <td style="font-size:0.82rem;color:var(--text-muted)">${p.roleTitle}</td>
                  <td>
                    <strong>${p.sign.symbol} ${p.sign.name}</strong>
                    <span style="font-size:0.8rem;color:var(--text-muted)">(${p.degFormatted} • Decan ${p.decan})</span>
                  </td>
                  <td><strong>${p.houseName}</strong></td>
                  <td><span class="chip" style="font-size:0.74rem;color:${p.dignity.color}">${p.dignity.badge}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // 2. Render Bước 2: Giải Mã Chuyên Sâu 19 Hành Tinh & Điểm Nhạy Cảm (#western-planet-filter & #western-planets-detail)
    const pFilterEl = document.getElementById('western-planet-filter');
    const pDetailEl = document.getElementById('western-planets-detail');
    if (pFilterEl && pDetailEl) {
      const groups = [
        { id: 'all', label: `🌟 Xem Tất Cả (${western.planets.length} Điểm)` },
        { id: 'big3', label: '👑 Bộ Ba Quyền Lực (Big 3)' },
        { id: 'personal', label: '🪐 Hành Tinh Cá Nhân &amp; Hôn Nhân (Thủy • Kim • Hỏa • Juno ⚵ • MC)' },
        { id: 'social', label: '🏛️ Hành Tinh Xã Hội (Mộc • Thổ)' },
        { id: 'outer', label: '🌌 Hành Tinh Thế Hệ (Thiên Vương • Hải Vương • Diêm Vương)' },
        { id: 'karmic', label: '🧭 Nghiệp Quả &amp; Định Mệnh (La Hầu • Kế Đô • Chiron • Lilith ⚸ • Vertex Vx • Phúc Lộc)' }
      ];

      pFilterEl.innerHTML = groups.map(g => `
        <button type="button" class="school-tab-btn ${planetGroupFilter === g.id ? 'active' : ''}" onclick="App.setWesternPlanetGroup('${g.id}')">
          ${g.label}
        </button>
      `).join('');

      const visiblePlanets = planetGroupFilter === 'all'
        ? western.planets
        : western.planets.filter(p => p.group === planetGroupFilter);

      pDetailEl.innerHTML = `
        <div class="deep-domains-grid">
          ${visiblePlanets.map(p => `
            <div class="domain-box" id="western-planet-card-${p.id}" style="background:var(--bg-surface);border-left:4px solid var(--brand-primary)">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px">
                <div>
                  <h4 style="margin:0;font-size:1rem;color:var(--brand-primary)">
                    ${p.symbol} ${p.name} — Tại ${p.sign.symbol} ${p.sign.name} (${p.degFormatted})
                  </h4>
                  <div style="font-size:0.78rem;color:#0f766e;font-weight:700;margin-top:2px">
                    ${p.roleTitle} • Tọa thủ tại ${p.houseName}
                  </div>
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap">
                  <span class="chip active" style="font-size:0.73rem">${p.sign.element} • ${p.sign.modality}</span>
                  <span class="chip" style="font-size:0.73rem;color:${p.dignity.color}">${p.dignity.badge}</span>
                </div>
              </div>

              <div class="school-body" style="font-size:0.85rem;line-height:1.6">
                <div class="easy-tip-box">💡 <strong>Hiểu đơn giản:</strong> ${formatBold(p.interp.easySummary)}</div>
                <div style="margin-top:6px">• ${formatBold(p.interp.signMeaning)}</div>
                <div style="margin-top:6px">• ${formatBold(p.interp.houseMeaning)}</div>
                <div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:var(--bg-subtle);border-left:3px solid #15803d">
                  🎯 <strong>Lời khuyên ứng dụng:</strong> ${formatBold(p.interp.actionAdvice)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 3. Render Bước 3: Thước Đo Sức Mạnh & Giải Mã 12 Nhà Chiêm Tinh (#western-houses-detail)
    const housesEl = document.getElementById('western-houses-detail');
    if (housesEl) {
      const hGroups = [
        { id: 'all', label: '🏠 Tất Cả 12 Nhà' },
        { id: 'wealth_career', label: '💰 Tiền Bạc &amp; Sự Nghiệp (Nhà 2, 6, 8, 10)', list: [2, 6, 8, 10] },
        { id: 'love_family', label: '💞 Tình Yêu, Gia Đình &amp; Quan Hệ (Nhà 4, 5, 7, 11)', list: [4, 5, 7, 11] },
        { id: 'self_mind', label: '🧠 Bản Thân, Trí Tuệ &amp; Tâm Linh (Nhà 1, 3, 9, 12)', list: [1, 3, 9, 12] }
      ];
      const activeHGroup = hGroups.find(g => g.id === houseGroupFilter) || hGroups[0];
      const visibleHouses = activeHGroup.list
        ? western.houses.filter(h => activeHGroup.list.includes(h.house))
        : western.houses;
      const top3H = crs?.top3Houses || [...western.houses].sort((a, b) => (b.powerScore || 75) - (a.powerScore || 75)).slice(0, 3);

      housesEl.innerHTML = `
        <!-- THƯỚC ĐO SỨC MẠNH 12 NHÀ (12-HOUSE POWER SCORECARD) -->
        <div style="margin-bottom:16px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary)">
              🏆 Bảng Chấm Điểm Độ Vượng &amp; Sôi Động Của 12 Lĩnh Vực Đời Sống (12-House Scorecard)
            </div>
            <span class="chip active" style="background:#15803d;color:#fff;font-size:0.75rem">
              Top 3 Vượng Nhất: ${top3H.map(h => `Nhà ${h.house} (${h.powerScore}đ)`).join(' • ')}
            </span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:8px">
            ${western.houses.map(h => `
              <div style="padding:8px 10px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-light);border-left:3.5px solid ${h.activityColor || '#0284c7'}">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.79rem;font-weight:800;margin-bottom:3px">
                  <span style="color:var(--brand-primary)">${h.shortName}</span>
                  <span style="color:${h.activityColor || '#0284c7'}">${h.powerScore || 75}đ</span>
                </div>
                <div class="el-bar-track" style="height:6px;margin-bottom:4px">
                  <div class="el-bar-fill" style="width:${h.powerScore || 75}%;background:${h.activityColor || '#0284c7'}"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted)">
                  ${h.cuspSign.symbol} ${h.cuspSign.name} • ${h.planetsInHouse.length > 0 ? `<strong>${h.planetsInHouse.map(p => p.symbol).join(' ')} (${h.planetsInHouse.length} sao)</strong>` : `Chủ tinh: ${h.cuspSign.rulerName.split(' (')[0]}`}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="school-selector-bar" style="margin-bottom:14px">
          ${hGroups.map(g => `
            <button type="button" class="school-tab-btn ${houseGroupFilter === g.id ? 'active' : ''}" onclick="App.setWesternHouseGroup('${g.id}')">
              ${g.label}
            </button>
          `).join('')}
        </div>

        <div class="deep-domains-grid">
          ${visibleHouses.map(h => `
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid ${h.activityColor || (h.planetsInHouse.length > 0 ? '#d97706' : '#64748b')}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                <h4 style="margin:0;color:var(--brand-primary)">${h.name}</h4>
                <div style="display:flex;gap:4px;flex-wrap:wrap">
                  <span class="chip active" style="font-size:0.72rem;background:${h.activityColor || '#0284c7'};color:#fff">${h.powerScore || 75}/100đ • ${h.activityBadge || ''}</span>
                  <span class="chip" style="font-size:0.72rem">
                    Đỉnh Nhà: ${h.cuspSign.symbol} ${h.cuspSign.name} (${h.cuspDegFormatted})
                  </span>
                </div>
              </div>
              <div style="font-size:0.79rem;font-weight:700;color:#0f766e;margin-bottom:8px">
                📌 Lĩnh vực: ${h.lifeDomain}
              </div>
              <div style="font-size:0.84rem;line-height:1.58;color:var(--text-body)">
                ${formatBold(h.plainInterpretation)}
                <div style="margin-top:6px">
                  • <strong>Phong cách vận hành:</strong> Vì đỉnh Nhà ${h.house} nằm ở cung <strong>${h.cuspSign.name}</strong>, bạn tiếp cận chuyện ${h.lifeDomain.toLowerCase()} với thái độ <em>${h.cuspSign.shortTrait.toLowerCase()}</em>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 4. Render Bước 4: Ma Trận Lưới Góc Chiếu Tam Giác (Aspect Grid Matrix) & Chi Tiết Góc Chiếu (#western-aspects-detail)
    const aspectsEl = document.getElementById('western-aspects-detail');
    if (aspectsEl) {
      const harmCount = western.aspects.filter(a => a.nature === 'harmonious' || a.nature === 'power').length;
      const chalCount = western.aspects.filter(a => a.nature === 'challenging').length;
      const karmicCount = western.aspects.filter(a => a.nature === 'karmic').length;
      const step4Filter = currentState.westernStep4AspectFilter || 'all';
      const selectedPairKey = currentState.westernSelectedAspectPair || '';

      // 12 điểm chính tạo Ma Trận Góc Chiếu Tam Giác chuẩn quốc tế
      const gridIds = ['sun', 'moon', 'asc', 'mc', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
      const gridPlanets = gridIds.map(id => western.planets.find(p => p.id === id)).filter(Boolean);
      const aspectLookup = {};
      western.aspects.forEach(a => {
        aspectLookup[`${a.p1Id}_${a.p2Id}`] = a;
        aspectLookup[`${a.p2Id}_${a.p1Id}`] = a;
      });

      const selectedAspectObj = selectedPairKey ? aspectLookup[selectedPairKey] : western.aspects[0];

      const filteredStep4Aspects = western.aspects.filter(a => {
        if (step4Filter === 'harmonious') return a.nature === 'harmonious';
        if (step4Filter === 'power') return a.nature === 'power';
        if (step4Filter === 'challenging') return a.nature === 'challenging';
        if (step4Filter === 'karmic') return a.nature === 'karmic';
        return true;
      });

      aspectsEl.innerHTML = `
        <div style="margin-bottom:14px;padding:12px 16px;border-radius:10px;background:var(--bg-subtle);border-left:4px solid var(--brand-primary);font-size:0.85rem;line-height:1.6">
          💡 <strong>Cách hiểu Góc Chiếu thật đơn giản:</strong> Bản đồ sao của bạn có <strong>${harmCount} góc thuận/hội tụ</strong> (giúp mọi việc trôi chảy tự nhiên), <strong>${chalCount} góc động lực</strong> (tạo sức bật vượt khó) và <strong>${karmicCount} góc tinh chỉnh định mệnh (150°)</strong>. Sai số (Orb) càng nhỏ (gần <code>0°</code>) thì ảnh hưởng càng mạnh!
        </div>

        <!-- MA TRẬN LƯỚI GÓC CHIẾU TAM GIÁC 12x12 TƯƠNG TÁC -->
        <div style="margin-bottom:16px;padding:14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);overflow-x:auto">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong style="font-size:0.88rem;color:var(--brand-primary)">
              📐 Ma Trận Góc Chiếu Tam Giác Chuẩn Quốc Tế (Bấm vào ô có ký hiệu màu bất kỳ để đọc luận giải ngay):
            </strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.75rem">
              <span style="color:#d97706;font-weight:800">☌ Trùng tụ 0°</span>
              <span style="color:#15803d;font-weight:800">△ Tam hợp 120°</span>
              <span style="color:#0284c7;font-weight:800">✶ Lục hợp 60°</span>
              <span style="color:#dc2626;font-weight:800">□ Vuông góc 90°</span>
              <span style="color:#7e22ce;font-weight:800">☍ Đối đỉnh 180°</span>
              <span style="color:#0f766e;font-weight:800">⚻ Định mệnh 150°</span>
            </div>
          </div>

          <table style="border-collapse:collapse;width:100%;min-width:540px;font-size:0.78rem;text-align:center">
            <tbody>
              ${gridPlanets.map((rowP, rIdx) => `
                <tr>
                  ${gridPlanets.slice(0, rIdx + 1).map((colP, cIdx) => {
                    if (cIdx === rIdx) {
                      return `<td style="padding:6px 4px;background:rgba(217,119,6,0.12);border:1px solid var(--border-light);font-weight:900;color:var(--brand-primary)" title="${rowP.name} (${rowP.fullLabel})">${rowP.symbol} <span style="font-size:0.7rem">${rowP.name.split(' (')[0]}</span></td>`;
                    }
                    const asp = aspectLookup[`${rowP.id}_${colP.id}`];
                    const pairK = `${rowP.id}_${colP.id}`;
                    const isSelCell = selectedPairKey === pairK || selectedPairKey === `${colP.id}_${rowP.id}`;
                    if (!asp) {
                      return `<td style="padding:5px 3px;background:var(--bg-surface);border:1px solid var(--border-light);color:#cbd5e1">·</td>`;
                    }
                    return `
                      <td style="padding:5px 3px;background:${isSelCell ? 'rgba(217,119,6,0.18)' : 'var(--bg-surface)'};border:${isSelCell ? '2px solid #d97706' : '1px solid var(--border-light)'};cursor:pointer" onclick="App.selectWesternAspectPair('${pairK}')" title="${asp.p1Name} ${asp.symbol} ${asp.p2Name} (Sai số ${asp.orb}°)">
                        <div style="font-size:0.95rem;font-weight:900;color:${asp.color};line-height:1">${asp.symbol}</div>
                        <div style="font-size:0.65rem;color:var(--text-muted)">${asp.orb}°</div>
                      </td>
                    `;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${selectedAspectObj ? `
            <div style="margin-top:12px;padding:11px 14px;border-radius:10px;background:var(--bg-surface);border:1.5px solid ${selectedAspectObj.color}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
                <strong style="font-size:0.9rem;color:var(--brand-primary)">
                  🔍 Đang xem góc chiếu: ${selectedAspectObj.p1Symbol} ${selectedAspectObj.p1Name} <span style="color:${selectedAspectObj.color};font-weight:900">${selectedAspectObj.symbol}</span> ${selectedAspectObj.p2Symbol} ${selectedAspectObj.p2Name}
                </strong>
                <span class="chip active" style="background:${selectedAspectObj.color};color:#fff;font-size:0.73rem">${selectedAspectObj.badge} • Sai số ${selectedAspectObj.orb}°</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                ${formatBold(selectedAspectObj.plainDesc)}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Bộ lọc danh sách Góc Chiếu -->
        <div class="school-selector-bar" style="margin-bottom:14px">
          <button type="button" class="school-tab-btn ${step4Filter === 'all' ? 'active' : ''}" onclick="App.setWesternStep4AspectFilter('all')">
            🌟 Tất Cả (${western.aspects.length})
          </button>
          <button type="button" class="school-tab-btn ${step4Filter === 'harmonious' ? 'active' : ''}" onclick="App.setWesternStep4AspectFilter('harmonious')">
            🍀 Tam Hợp &amp; Lục Hợp (120° / 60°)
          </button>
          <button type="button" class="school-tab-btn ${step4Filter === 'power' ? 'active' : ''}" onclick="App.setWesternStep4AspectFilter('power')">
            🔥 Trùng Tụ Hội Tụ (0°)
          </button>
          <button type="button" class="school-tab-btn ${step4Filter === 'challenging' ? 'active' : ''}" onclick="App.setWesternStep4AspectFilter('challenging')">
            ⚡ Vuông Góc &amp; Đối Đỉnh (90° / 180°)
          </button>
          <button type="button" class="school-tab-btn ${step4Filter === 'karmic' ? 'active' : ''}" onclick="App.setWesternStep4AspectFilter('karmic')">
            🔮 Định Mệnh Quincunx (150°)
          </button>
        </div>

        <div class="deep-domains-grid">
          ${filteredStep4Aspects.map(a => `
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid ${a.color}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                <h4 style="margin:0;font-size:0.94rem;color:var(--text-main)">
                  ${a.p1Symbol} ${a.p1Name} <span style="color:${a.color};font-weight:900;padding:0 4px">${a.symbol}</span> ${a.p2Symbol} ${a.p2Name}
                </h4>
                <span class="chip" style="font-size:0.73rem;color:${a.color};font-weight:800">${a.badge} • Sai số ${a.orb}°</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                ${formatBold(a.plainDesc)}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 5. Render Bước 5: Dự Báo Vận Hạn Transit & Bản Đồ 7 Cột Mốc Vận Hạn Đời Người (#western-transits-detail)
    const transitsEl = document.getElementById('western-transits-detail');
    if (transitsEl) {
      const tc = western.transitsAndCycles;
      transitsEl.innerHTML = `
        <div class="deep-domains-grid" style="margin-bottom:16px">
          ${tc.transits.map(t => `
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid ${t.color}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                <h4 style="margin:0;color:var(--brand-primary)">${t.planet}</h4>
                <span class="chip active" style="font-size:0.73rem">${t.badge}</span>
              </div>
              <div style="font-size:0.8rem;font-weight:800;color:${t.color};margin-bottom:6px">
                📍 Vị trí năm ${tc.viewYear}: ${t.placement}
              </div>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.55">
                <div style="margin-bottom:4px">💡 ${formatBold(t.summary)}</div>
                <div>• ${formatBold(t.detail)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- BẢN ĐỒ 7 CỘT MỐC VẬN HẠN LỚN ĐỜI NGƯỜI (18 -> 60+ TUỔI) -->
        ${tc.lifeMilestones ? `
        <div class="domain-box" style="background:var(--bg-surface);border:1.5px solid var(--border-gold);margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <div>
              <h3 style="margin:0;font-size:1.02rem;color:var(--brand-primary)">
                ⏳ Bản Đồ 7 Cột Mốc Vận Hạn Lớn Đời Người (Chu Kỳ Sao Mộc 12 Năm • La Hầu 18.6 Năm • Sao Thổ 29.5 Năm • Thiên Vương 40t • Chiron 50t)
              </h3>
              <span style="font-size:0.79rem;color:var(--text-muted)">
                Tự động đối chiếu theo tuổi năm ${tc.viewYear} của bạn (<strong>${tc.currentAge} tuổi</strong>)
              </span>
            </div>
            <span class="chip active">Tuổi hiện tại: ${tc.currentAge} tuổi</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:10px">
            ${tc.lifeMilestones.map(ms => `
              <div style="padding:11px 13px;border-radius:10px;background:${ms.isCurrent ? 'rgba(217,119,6,0.1)' : 'var(--bg-subtle)'};border:${ms.isCurrent ? '2px solid #d97706' : '1px solid var(--border-light)'};border-left:4px solid ${ms.color}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;margin-bottom:4px">
                  <span style="font-size:0.76rem;font-weight:800;color:${ms.color}">${ms.icon} ${ms.ageRange} (${ms.yearRange})</span>
                  <span class="chip ${ms.isCurrent ? 'active' : ''}" style="font-size:0.7rem">${ms.statusLabel}</span>
                </div>
                <div style="font-size:0.9rem;font-weight:900;color:var(--brand-primary);margin-bottom:4px">${ms.title}</div>
                <div style="font-size:0.82rem;color:var(--text-body);line-height:1.52">${formatBold(ms.summary)}</div>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}

        <div class="domain-box" style="background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h3 style="margin:0;font-size:1rem;color:var(--brand-primary)">
              🪐 Chuyên Sâu Chu Kỳ Sao Thổ Trở Lại (Saturn Return — Kỳ Thi Trưởng Thành Tuổi 30 &amp; 60)
            </h3>
            <span class="chip active">Chu kỳ 29.5 Năm</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:10px;font-size:0.84rem">
            <div style="padding:8px 12px;border-radius:8px;background:var(--bg-surface);border-left:3.5px solid #d97706">
              <strong>🔥 Lần 1 (Bước ngoặt tuổi 30):</strong> ${tc.saturnReturn.firstPeriod}
            </div>
            <div style="padding:8px 12px;border-radius:8px;background:var(--bg-surface);border-left:3.5px solid #0f766e">
              <strong>🌳 Lần 2 (Viên mãn tuổi 60):</strong> ${tc.saturnReturn.secondPeriod}
            </div>
          </div>
          <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6">
            ${formatBold(tc.saturnReturn.meaning)}
          </div>
        </div>
      `;
    }

    // 6. Render Bước 6: Giao Thoa Đông - Tây (#western-eastwest-detail)
    const ewEl = document.getElementById('western-eastwest-detail');
    if (ewEl && western.eastWestSynthesis) {
      const ew = western.eastWestSynthesis;
      ewEl.innerHTML = `
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold);margin-bottom:16px">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;font-size:0.85rem;margin-bottom:10px">
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg-surface);border-left:4px solid #b45309">
              <strong style="color:var(--brand-primary)">🏮 Cốt Lõi Huyền Học Phương Đông:</strong>
              <div style="margin-top:4px">${formatBold(ew.eastCore)}</div>
            </div>
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg-surface);border-left:4px solid #0284c7">
              <strong style="color:#0284c7">♈ Cốt Lõi Chiêm Tinh Phương Tây:</strong>
              <div style="margin-top:4px">${formatBold(ew.westCore)}</div>
            </div>
          </div>
          <div style="font-size:0.85rem;color:var(--text-body);line-height:1.55">
            ☯️ <strong>Tổng hòa Nguyên Tố Đông – Tây:</strong> ${formatBold(ew.dominantElementCompare)}
          </div>
        </div>

        <div class="deep-domains-grid">
          ${ew.pillarsComparison.map(item => `
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid var(--brand-primary)">
              <h4 style="margin:0 0 8px;color:var(--brand-primary)">${item.aspect}</h4>
              <div style="font-size:0.84rem;color:var(--text-body);line-height:1.58;display:flex;flex-direction:column;gap:6px">
                <div>🏮 ${formatBold(item.eastView)}</div>
                <div>♈ ${formatBold(item.westView)}</div>
                <div style="margin-top:4px;padding:8px 10px;border-radius:8px;background:var(--bg-subtle)">
                  ${formatBold(item.harmony)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  /**
   * ============================================================================
   * 8. RENDER MỤC 8 RIÊNG BIỆT: XEM CHỈ TAY & THỦ TƯỚNG HỌC PHƯƠNG ĐÔNG CHUYÊN SÂU
   * ============================================================================
   */
  function buildPalmFeatureMiniSVG(key) {
    const svgMap = {
      mas_m: `<path d="M 15,28 Q 65,26 115,32" stroke="#e11d48" stroke-width="3" fill="none"/><path d="M 22,38 Q 68,48 112,62" stroke="#2563eb" stroke-width="3" fill="none"/><path d="M 22,38 Q 52,55 48,80" stroke="#16a34a" stroke-width="3" fill="none"/><path d="M 66,78 L 65,24" stroke="#7c3aed" stroke-width="3" fill="none"/><text x="65" y="16" font-size="9" font-weight="900" fill="#be185d" text-anchor="middle">Vân Chữ M</text>`,
      mat_phuong: `<path d="M 22,48 Q 65,22 108,48 Q 65,74 22,48 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><circle cx="65" cy="48" r="5" fill="#b45309"/><text x="65" y="16" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">Phượng Nhãn Văn</text>`,
      thoi_vang: `<polygon points="32,34 98,34 82,68 48,68" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><text x="65" y="55" font-size="10" font-weight="900" fill="#b45309" text-anchor="middle">💰 Nguyên Bảo</text><text x="65" y="16" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">Vân Thỏi Vàng</text>`,
      tam_xien: `<path d="M 65,80 L 65,22 M 65,50 L 35,24 M 65,50 L 95,24" stroke="#7c3aed" stroke-width="3" fill="none" stroke-linecap="round"/><text x="65" y="15" font-size="9" font-weight="900" fill="#6d28d9" text-anchor="middle">Bá Vương Tam Xiên</text>`,
      chu_nhat: `<line x1="12" y1="48" x2="118" y2="48" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/><text x="65" y="34" font-size="9" font-weight="900" fill="#dc2626" text-anchor="middle">Đoạn Chưởng Chữ Nhất</text>`,
      van_ca: `<path d="M 25,48 Q 55,24 85,48 Q 102,60 112,34 M 85,48 Q 102,36 112,62 M 25,48 Q 55,72 85,48" fill="rgba(2,132,199,0.12)" stroke="#0284c7" stroke-width="2.5"/><circle cx="40" cy="46" r="2.5" fill="#0284c7"/><text x="65" y="16" font-size="9" font-weight="900" fill="#0369a1" text-anchor="middle">Ngư Văn (Con Cá)</text>`,
      van_dien: `<rect x="38" y="26" width="54" height="46" fill="#ecfdf5" stroke="#15803d" stroke-width="2.5"/><line x1="65" y1="26" x2="65" y2="72" stroke="#15803d" stroke-width="2"/><line x1="38" y1="49" x2="92" y2="49" stroke="#15803d" stroke-width="2"/><text x="65" y="16" font-size="9" font-weight="900" fill="#15803d" text-anchor="middle">Điền Tự Văn (田)</text>`,
      ngoi_sao: `<line x1="65" y1="22" x2="65" y2="74" stroke="#7c3aed" stroke-width="2.4"/><line x1="39" y1="48" x2="91" y2="48" stroke="#7c3aed" stroke-width="2.4"/><line x1="46" y1="29" x2="84" y2="67" stroke="#d97706" stroke-width="2"/><line x1="84" y1="29" x2="46" y2="67" stroke="#d97706" stroke-width="2"/><text x="65" y="15" font-size="9" font-weight="900" fill="#6d28d9" text-anchor="middle">Ngôi Sao / Chữ Thập</text>`,
      chu_tinh: `<line x1="52" y1="22" x2="52" y2="76" stroke="#15803d" stroke-width="2.5"/><line x1="78" y1="22" x2="78" y2="76" stroke="#15803d" stroke-width="2.5"/><line x1="34" y1="38" x2="96" y2="38" stroke="#15803d" stroke-width="2.5"/><line x1="34" y1="60" x2="96" y2="60" stroke="#15803d" stroke-width="2.5"/><text x="65" y="15" font-size="9" font-weight="900" fill="#15803d" text-anchor="middle">Tỉnh Tự Văn (#)</text>`,
      tam_giac: `<polygon points="65,24 98,70 32,70" fill="rgba(15,118,110,0.12)" stroke="#0f766e" stroke-width="2.6"/><text x="65" y="15" font-size="9" font-weight="900" fill="#0f766e" text-anchor="middle">Tam Giác Văn (△)</text>`,
      duoi_phuong: `<path d="M 18,52 Q 55,52 78,48 M 78,48 L 110,28 M 78,48 L 112,48 M 78,48 L 110,68" stroke="#e11d48" stroke-width="2.6" fill="none" stroke-linecap="round"/><text x="65" y="16" font-size="9" font-weight="900" fill="#be185d" text-anchor="middle">Phượng Vĩ Văn (3 Nhánh)</text>`,
      thang_ngoc: `<line x1="46" y1="22" x2="46" y2="78" stroke="#b45309" stroke-width="2.2"/><line x1="84" y1="22" x2="84" y2="78" stroke="#b45309" stroke-width="2.2"/><line x1="46" y1="34" x2="84" y2="34" stroke="#d97706" stroke-width="2.2"/><line x1="46" y1="50" x2="84" y2="50" stroke="#d97706" stroke-width="2.2"/><line x1="46" y1="66" x2="84" y2="66" stroke="#d97706" stroke-width="2.2"/><text x="65" y="15" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">Thang Ngọc Văn</text>`,
      // 5 Dấu vân cảnh báo
      island: `<line x1="12" y1="48" x2="42" y2="48" stroke="#dc2626" stroke-width="3"/><ellipse cx="65" cy="48" rx="23" ry="11" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><line x1="88" y1="48" x2="118" y2="48" stroke="#dc2626" stroke-width="3"/><text x="65" y="18" font-size="9" font-weight="900" fill="#dc2626" text-anchor="middle">Vân Đảo / Cù Lao (⊶)</text>`,
      chain: `<ellipse cx="32" cy="48" rx="13" ry="7" fill="none" stroke="#d97706" stroke-width="2.2"/><ellipse cx="54" cy="48" rx="13" ry="7" fill="none" stroke="#d97706" stroke-width="2.2"/><ellipse cx="76" cy="48" rx="13" ry="7" fill="none" stroke="#d97706" stroke-width="2.2"/><ellipse cx="98" cy="48" rx="13" ry="7" fill="none" stroke="#d97706" stroke-width="2.2"/><text x="65" y="18" font-size="9" font-weight="900" fill="#b45309" text-anchor="middle">Vân Mắt Xích (⛓)</text>`,
      grille: `<path d="M 30,28 L 100,32 M 28,44 L 102,42 M 32,58 L 98,62 M 35,70 L 95,68 M 42,24 L 38,74 M 58,22 L 62,76 M 74,24 L 70,74 M 90,26 L 86,74" stroke="#64748b" stroke-width="1.6" fill="none"/><text x="65" y="16" font-size="9" font-weight="900" fill="#475569" text-anchor="middle">Vân Lưới Rối (🕸)</text>`,
      cross_cut: `<line x1="65" y1="20" x2="65" y2="78" stroke="#7c3aed" stroke-width="3"/><line x1="38" y1="38" x2="92" y2="38" stroke="#dc2626" stroke-width="2.5"/><line x1="38" y1="58" x2="92" y2="58" stroke="#dc2626" stroke-width="2.5"/><text x="65" y="15" font-size="9" font-weight="900" fill="#dc2626" text-anchor="middle">Vạch Ngang Cắt Phá</text>`,
      broken_line: `<line x1="16" y1="54" x2="62" y2="54" stroke="#16a34a" stroke-width="3.2"/><line x1="68" y1="42" x2="114" y2="42" stroke="#16a34a" stroke-width="3.2"/><rect x="52" y="34" width="26" height="28" fill="none" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="3,2"/><text x="65" y="18" font-size="9" font-weight="900" fill="#0369a1" text-anchor="middle">Đứt Đoạn Gối Nhau</text>`
    };
    return `
      <svg viewBox="0 0 130 86" style="width:125px;height:82px;flex-shrink:0;background:#fffdf9;border:1.5px solid var(--border-gold);border-radius:10px">
        ${svgMap[key] || svgMap.mas_m}
      </svg>
    `;
  }

  function buildInteractivePalmSVG(selectedZoneId = 'line_heart', handSide = 'left', activeAgeObj = null) {
    const isSel = (id) => selectedZoneId === id;
    const strokeCol = (id, defCol) => isSel(id) ? '#be185d' : defCol;
    const strokeW = (id, defW) => isSel(id) ? defW + 3 : defW;
    const isRight = handSide === 'right';
    const mx = (x) => isRight ? (480 - x) : x;

    const mounts = [
      { id: 'mount_jupiter', cx: 182, cy: 230, r: 26, label: 'Mộc Tinh', sub: 'Cung Tốn (Tài/Quyền)' },
      { id: 'mount_saturn', cx: 245, cy: 218, r: 24, label: 'Thổ Tinh', sub: 'Cung Khảm (Đất/Trí)' },
      { id: 'mount_apollo', cx: 306, cy: 226, r: 24, label: 'Thái Dương', sub: 'Cung Ly (Danh/Lộc)' },
      { id: 'mount_mercury', cx: 362, cy: 250, r: 23, label: 'Thủy Tinh', sub: 'Cung Khôn (Buôn Bán)' },
      { id: 'mount_venus', cx: 158, cy: 378, r: 38, label: 'Gò Kim Tinh', sub: 'Cung Cấn (Điền/Phúc)' },
      { id: 'mount_luna', cx: 348, cy: 392, r: 34, label: 'Gò Thái Âm', sub: 'Cung Càn (Đi Xa)' },
      { id: 'mount_mars', cx: 162, cy: 292, r: 22, label: 'Hỏa Tinh', sub: 'Cung Chấn (Bản Lĩnh)' },
      { id: 'mount_plain', cx: 256, cy: 320, r: 28, label: 'Minh Đường', sub: 'Kho Tụ Thủy/Tiền' }
    ];

    const fingerTargets = [
      { id: 'finger_thumb',  cx: 74,  cy: 268, r: 24, label: 'Ngón Cái (Mộc)',   sub: '2 Đốt: Ý Chí & Lý Trí', lx: 65,  ly: 346 },
      { id: 'finger_index',  cx: 170, cy: 128, r: 22, label: 'Ngón Trỏ (Hỏa)',   sub: '3 Đốt Tam Đình',        lx: 170, ly: 64 },
      { id: 'finger_middle', cx: 235, cy: 108, r: 22, label: 'Ngón Giữa (Thổ)',  sub: '3 Đốt Tam Đình',        lx: 235, ly: 30 },
      { id: 'finger_ring',   cx: 300, cy: 124, r: 22, label: 'Áp Út (Kim)',      sub: '3 Đốt Tam Đình',        lx: 302, ly: 48 },
      { id: 'finger_pinky',  cx: 364, cy: 168, r: 20, label: 'Ngón Út (Thủy)',   sub: 'Quá Tam Quan',          lx: 372, ly: 96 }
    ];

    return `
      <svg viewBox="0 0 480 540" style="width:100%;max-width:430px;height:auto;user-select:none">
        <defs>
          <linearGradient id="palmSkinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff7ed"/>
            <stop offset="60%" stop-color="#ffedd5"/>
            <stop offset="100%" stop-color="#fed7aa"/>
          </linearGradient>
          <filter id="palmGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#be185d" flood-opacity="0.45"/>
          </filter>
        </defs>

        <!-- Nền khung tròn Bát Quái Chưởng -->
        <circle cx="240" cy="285" r="235" fill="#fffdf9" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5,4"/>
        <text x="240" y="532" text-anchor="middle" font-size="10.5" font-weight="900" fill="#be185d">
          ${isRight ? '✋ SƠ ĐỒ LÒNG BÀN TAY PHẢI (Ngón Cái Bên Phải)' : '🤚 SƠ ĐỒ LÒNG BÀN TAY TRÁI (Ngón Cái Bên Trái)'}
        </text>

        <!-- Nhóm Hình Bàn Tay & Các Đường Chỉ Tay (Tự động lật gương khi chọn Tay Phải) -->
        <g ${isRight ? 'transform="translate(480,0) scale(-1,1)"' : ''}>
          <path d="
            M 162,485
            L 155,438
            C 115,412 86,368 62,318
            C 44,282 40,248 56,236
            C 72,226 94,248 112,282
            L 132,312
            C 138,290 144,245 148,185
            L 152,96
            C 153,70 185,70 187,96
            L 193,190
            L 208,190
            L 215,62
            C 217,35 252,35 254,62
            L 258,188
            L 273,188
            L 282,78
            C 285,52 318,54 318,80
            L 318,198
            L 334,205
            L 348,125
            C 352,102 382,106 380,130
            L 374,235
            C 394,275 402,340 388,398
            C 378,435 352,456 338,485
            Z"
            fill="url(#palmSkinGrad)" stroke="#d97706" stroke-width="2.5" stroke-linejoin="round"
          />

          <!-- Vạch chia Tam Đình 15 đốt ngón tay (Thượng - Trung - Hạ Đình) -->
          <line x1="151" y1="125" x2="188" y2="125" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="149" y1="158" x2="191" y2="158" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="216" y1="100" x2="254" y2="100" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="215" y1="142" x2="256" y2="142" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="283" y1="115" x2="318" y2="115" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="282" y1="154" x2="318" y2="154" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="349" y1="154" x2="378" y2="156" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>
          <line x1="345" y1="186" x2="376" y2="188" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,2"/>

          <!-- Vân Mắt Phượng trên đốt ngón cái -->
          <ellipse cx="88" cy="276" rx="14" ry="6" transform="rotate(-32 88 276)" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>
          <circle cx="88" cy="276" r="2.2" fill="#b45309"/>

          <!-- 1. ĐƯỜNG TÂM ĐẠO (line_heart) -->
          <g onclick="App.selectPalmSvgZone('line_heart')" style="cursor:pointer" ${isSel('line_heart') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 384,274 Q 290,272 204,242" fill="none" stroke="${strokeCol('line_heart', '#e11d48')}" stroke-width="${strokeW('line_heart', 4)}" stroke-linecap="round"/>
          </g>

          <!-- 2. ĐƯỜNG TRÍ ĐẠO (line_head) -->
          <g onclick="App.selectPalmSvgZone('line_head')" style="cursor:pointer" ${isSel('line_head') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 142,276 Q 248,296 346,342" fill="none" stroke="${strokeCol('line_head', '#2563eb')}" stroke-width="${strokeW('line_head', 4)}" stroke-linecap="round"/>
          </g>

          <!-- 3. ĐƯỜNG SINH ĐẠO (line_life) + CÁC MỐC TUỔI -->
          <g onclick="App.selectPalmSvgZone('line_life')" style="cursor:pointer" ${isSel('line_life') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 142,276 Q 225,335 212,448" fill="none" stroke="${strokeCol('line_life', '#16a34a')}" stroke-width="${strokeW('line_life', 4.2)}" stroke-linecap="round"/>
            <circle cx="172" cy="300" r="3" fill="#15803d"/>
            <circle cx="204" cy="348" r="3" fill="#15803d"/>
            <circle cx="214" cy="404" r="3" fill="#15803d"/>
          </g>

          <!-- 4. ĐƯỜNG SỰ NGHIỆP / NGỌC TRỤ VĂN (line_fate) -->
          <g onclick="App.selectPalmSvgZone('line_fate')" style="cursor:pointer" ${isSel('line_fate') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 250,446 Q 252,340 245,232" fill="none" stroke="${strokeCol('line_fate', '#7c3aed')}" stroke-width="${strokeW('line_fate', 3.5)}" stroke-linecap="round"/>
            <circle cx="250" cy="306" r="3.5" fill="#7c3aed"/>
          </g>

          <!-- 5. ĐƯỜNG TÀI VẬN / THÁI DƯƠNG TUYẾN (line_sun) -->
          <g onclick="App.selectPalmSvgZone('line_sun')" style="cursor:pointer" ${isSel('line_sun') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 304,315 L 306,242" fill="none" stroke="${strokeCol('line_sun', '#d97706')}" stroke-width="${strokeW('line_sun', 3)}" stroke-linecap="round"/>
          </g>

          <!-- 6. ĐƯỜNG HÔN NHÂN (line_marriage) -->
          <g onclick="App.selectPalmSvgZone('line_marriage')" style="cursor:pointer" ${isSel('line_marriage') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 385,256 L 352,258" fill="none" stroke="${strokeCol('line_marriage', '#db2777')}" stroke-width="${strokeW('line_marriage', 3.2)}" stroke-linecap="round"/>
          </g>

          <!-- 7. ĐƯỜNG QUÝ NHÂN / ÂM ĐỨC TUYẾN (line_mars) -->
          <g onclick="App.selectPalmSvgZone('line_mars')" style="cursor:pointer" ${isSel('line_mars') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 145,296 Q 204,344 195,425" fill="none" stroke="${strokeCol('line_mars', '#0d9488')}" stroke-width="${strokeW('line_mars', 2.8)}" stroke-dasharray="4,2" stroke-linecap="round"/>
          </g>

          <!-- 8. VÒNG CỔ TAY CÀN KHÔN (line_bracelet) -->
          <g onclick="App.selectPalmSvgZone('line_bracelet')" style="cursor:pointer" ${isSel('line_bracelet') ? 'filter="url(#palmGlow)"' : ''}>
            <path d="M 164,458 Q 248,468 334,458" fill="none" stroke="${strokeCol('line_bracelet', '#b45309')}" stroke-width="${strokeW('line_bracelet', 2.8)}" stroke-linecap="round"/>
            <path d="M 166,469 Q 248,479 332,469" fill="none" stroke="${strokeCol('line_bracelet', '#b45309')}" stroke-width="${strokeW('line_bracelet', 2.6)}" stroke-linecap="round"/>
            <path d="M 168,480 Q 248,490 330,480" fill="none" stroke="${strokeCol('line_bracelet', '#b45309')}" stroke-width="${strokeW('line_bracelet', 2.4)}" stroke-linecap="round"/>
          </g>
        </g>

        <!-- 5 VÙNG BẤM NGÓN TAY TAM ĐÌNH (Khung chữ xuôi chiều dễ đọc trên cả 2 tay) -->
        ${fingerTargets.map(f => {
          const active = isSel(f.id);
          const fcx = mx(f.cx);
          const flx = mx(f.lx);
          return `
            <g onclick="App.selectPalmSvgZone('${f.id}')" style="cursor:pointer">
              <circle cx="${fcx}" cy="${f.cy}" r="${f.r}"
                fill="${active ? 'rgba(15,118,110,0.22)' : 'rgba(15,118,110,0.08)'}"
                stroke="${active ? '#0f766e' : '#0d9488'}"
                stroke-width="${active ? '2.4' : '1.1'}"
                stroke-dasharray="${active ? 'none' : '2,2'}"
              />
              <text x="${fcx}" y="${f.cy + 3}" text-anchor="middle" font-size="8" font-weight="800" fill="${active ? '#0f766e' : '#115e59'}">3 Đốt</text>
              <text x="${flx}" y="${f.ly}" font-size="10" font-weight="900" fill="${active ? '#0f766e' : '#78350f'}" text-anchor="middle">${f.label}</text>
            </g>
          `;
        }).join('')}

        <!-- 8 GÒ BÀN TAY & KHO TIỀN MINH ĐƯỜNG (Bấm trực tiếp - Chữ luôn xuôi chiều) -->
        ${mounts.map(m => {
          const active = isSel(m.id);
          const mcx = mx(m.cx);
          return `
            <g onclick="App.selectPalmSvgZone('${m.id}')" style="cursor:pointer">
              <circle cx="${mcx}" cy="${m.cy}" r="${m.r}"
                fill="${active ? 'rgba(190,24,93,0.22)' : 'rgba(245,158,11,0.12)'}"
                stroke="${active ? '#be185d' : '#d97706'}"
                stroke-width="${active ? '2.5' : '1.2'}"
                stroke-dasharray="${active ? 'none' : '3,2'}"
              />
              <text x="${mcx}" y="${m.cy - 2}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${active ? '#be185d' : '#78350f'}">${m.label}</text>
              <text x="${mcx}" y="${m.cy + 10}" text-anchor="middle" font-size="7.5" font-weight="600" fill="${active ? '#9d174d' : '#92400e'}">${m.sub}</text>
            </g>
          `;
        }).join('')}

        <!-- Nhãn các đường chỉ tay (Tự động đổi tọa độ X khi lật gương để chữ không bị ngược) -->
        <text x="${mx(64)}" y="220" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">👁️ Vân Mắt Phượng</text>
        <text x="${mx(330)}" y="264" text-anchor="middle" font-size="10" font-weight="900" fill="#be185d" onclick="App.selectPalmSvgZone('line_heart')" style="cursor:pointer">❤️ Tâm Đạo</text>
        <text x="${mx(308)}" y="324" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8" onclick="App.selectPalmSvgZone('line_head')" style="cursor:pointer">🧠 Trí Đạo</text>
        <text x="${mx(182)}" y="438" text-anchor="middle" font-size="10" font-weight="900" fill="#15803d" onclick="App.selectPalmSvgZone('line_life')" style="cursor:pointer">🌱 Sinh Đạo</text>
        <text x="${mx(258)}" y="424" text-anchor="middle" font-size="9.5" font-weight="900" fill="#6d28d9" onclick="App.selectPalmSvgZone('line_fate')" style="cursor:pointer">👑 Sự Nghiệp</text>
        <text x="${mx(316)}" y="294" text-anchor="middle" font-size="8.5" font-weight="800" fill="#b45309" onclick="App.selectPalmSvgZone('line_sun')" style="cursor:pointer">☀️ Tài Vận</text>
        <text x="${mx(418)}" y="260" text-anchor="middle" font-size="9" font-weight="800" fill="#be185d" onclick="App.selectPalmSvgZone('line_marriage')" style="cursor:pointer">💍 Hôn Nhân</text>
        <text x="${mx(240)}" y="505" text-anchor="middle" font-size="9.5" font-weight="900" fill="#92400e" onclick="App.selectPalmSvgZone('line_bracelet')" style="cursor:pointer">📿 3 Vòng Cổ Tay Càn Khôn (Phúc • Lộc • Thọ)</text>

        <!-- Điểm Định Vị Tuổi Lưu Niên Động (Nếu có activeAgeObj) -->
        ${activeAgeObj ? `
          <g>
            <circle cx="${mx(activeAgeObj.lifeX)}" cy="${activeAgeObj.lifeY}" r="6.5" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
            <text x="${mx(activeAgeObj.lifeX)}" y="${activeAgeObj.lifeY - 9}" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">🎯${activeAgeObj.inspectAge}t</text>
            <circle cx="${mx(activeAgeObj.fateX)}" cy="${activeAgeObj.fateY}" r="6.5" fill="#7c3aed" stroke="#ffffff" stroke-width="2"/>
            <text x="${mx(activeAgeObj.fateX)}" y="${activeAgeObj.fateY - 9}" text-anchor="middle" font-size="9" font-weight="900" fill="#7c3aed">👑${activeAgeObj.inspectAge}t</text>
          </g>
        ` : ''}
      </svg>
    `;
  }

  function renderPalmistryMasterTab() {
    const { bazi, tuvi } = currentState;
    const container = document.getElementById('palmistry-master-container');
    if (!container || !bazi || !tuvi) return;

    const stepView = currentState.palmStepView || 'all';
    document.querySelectorAll('#palm-master-view-bar [data-pstep]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-pstep') === stepView);
    });
    const showStep = (sKey) => (stepView === 'all' || stepView === sKey) ? '' : 'display:none;';

    const palmData = AdvancedToolsEngine.analyzePalmistryHand(
      bazi,
      tuvi,
      currentState.palmHandEl || null,
      currentState.palmFeature || 'mas_m',
      {
        zoneId: currentState.palmZoneId || 'line_heart',
        handSide: currentState.palmHandSide || 'left',
        handComparisonKey: currentState.palmHandComparisonKey || 'right_better',
        warningMarkKey: currentState.palmWarningMarkKey || 'island',
        tcmColorKey: currentState.palmTcmColorKey || 'pink_healthy',
        inspectAge: currentState.palmInspectAge,
        hoaTayCount: currentState.palmHoaTayCount !== undefined ? currentState.palmHoaTayCount : 6,
        fingerWhorlMap: currentState.palmFingerWhorlMap || null,
        molePos: currentState.palmMolePos || 'palm_center',
        moleType: currentState.palmMoleType || 'red',
        quiz: currentState.palmQuizState || {}
      }
    );

    const lineZones = palmData.svgZones.filter(z => z.type === 'line');
    const mountZones = palmData.svgZones.filter(z => z.type === 'mount');
    const fingerZones = palmData.svgZones.filter(z => z.type === 'finger');
    const zCur = palmData.selectedZoneObj;
    const aa = palmData.activeAgeAnalysis;

    container.innerHTML = `
      <!-- BANNER MỞ ĐẦU & CÔNG CỤ SONG CHƯỞNG ĐỐI CHIẾU (SO SÁNH TAY TRÁI TIÊN THIÊN & TAY PHẢI HẬU THIÊN) -->
      <div class="section-card" style="border:2px solid #be185d;background:linear-gradient(180deg,#fff1f2 0%,var(--bg-surface) 100%);margin-bottom:20px">
        <div class="section-header" style="border-bottom:1px solid rgba(190,24,93,0.2);padding-bottom:12px;margin-bottom:14px">
          <div>
            <h2 style="font-size:1.18rem;color:#be185d;display:flex;align-items:center;gap:8px;margin:0">
              <span>✋</span> Trung Tâm Thủ Tướng Học &amp; Xem Chỉ Tay Phương Đông Cá Nhân Hóa
            </h2>
            <span style="font-size:0.83rem;color:var(--text-muted)">
              Kết hợp trực tiếp <strong>21 Vùng Bàn Tay • Tam Đình 15 Đốt Ngón • 10 Ngón Đẩu/Ký • 12 Quý Văn • Đông Y Thủ Chẩn</strong> với <strong>Nhật Chủ ${palmData.dmCan} (${palmData.dmEl}) &amp; Dụng Thần ${palmData.dungThan}</strong>
            </span>
          </div>
          <span class="chip active" style="background:#be185d;border-color:#be185d;color:#fff;font-size:0.8rem">
            Nhật Chủ: ${palmData.dmCan} ${palmData.dmEl} • Dụng Thần: ${palmData.dungThan}
          </span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;font-size:0.84rem;line-height:1.55;margin-bottom:14px">
          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #be185d">
            <strong style="color:#be185d">1️⃣ Nguyên Tắc Vàng: Xem Tay Trái Hay Tay Phải?</strong>
            <div style="margin-top:4px;color:var(--text-body)">
              • <strong>Tay Không Thuận (Thường là Tay Trái — Tiên Thiên):</strong> Là "Bản Thiết Kế Gốc" lúc mới sinh (30% định mệnh &amp; vận trình trước 30 tuổi).<br>
              • <strong>Tay Thuận (Thường là Tay Phải — Hậu Thiên):</strong> Là "Thành Quả Thực Tế" do nỗ lực, trí tuệ và phúc đức bạn tạo dựng (70% quyết định tài sản &amp; sự nghiệp từ sau tuổi 30)!
            </div>
          </div>
          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #0f766e">
            <strong style="color:#0f766e">2️⃣ Khẩu Quyết Tự Xem Chỉ Tay Trong 10 Giây:</strong>
            <div style="margin-top:4px;color:var(--text-body)">
              • <strong>"Chỉ tay là Sông, Gò tay là Núi":</strong> Đường chỉ sâu rõ như sông dẫn nước; 8 gò thịt xung quanh nổi đầy hồng hào như núi giữ tiền.<br>
              • <strong>"Chưởng nhuyễn như Miên, Chưởng tâm tàng Thủy":</strong> Da tay mềm ấm như bông và giữa lòng bàn tay trũng sâu giữ được nước là tướng đại phú quý!
            </div>
          </div>
        </div>

        <!-- HỘP TƯƠNG TÁC: SONG CHƯỞNG ĐỐI CHIẾU (SO SÁNH 2 BÀN TAY TRÁI & PHẢI CỦA BẠN) -->
        <div style="padding:12px 14px;border-radius:12px;background:var(--bg-surface);border:1.5px solid var(--border-gold)">
          <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            🤲 Song Chưởng Đối Chiếu: Hãy đặt ngửa cả 2 bàn tay Trái &amp; Phải của bạn cạnh nhau, hai bàn tay bạn thuộc trường hợp nào?
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${palmData.allHandComparisons.map(hc => `
              <button type="button" class="btn ${palmData.handComparisonKey === hc.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.77rem;font-weight:700" onclick="App.setPalmHandComparison('${hc.key}')">
                ${hc.badge}
              </button>
            `).join('')}
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg-subtle);border-left:4px solid #be185d;font-size:0.83rem;line-height:1.56">
            <div style="font-weight:800;color:#be185d;margin-bottom:3px">${palmData.curHandComparison.title}</div>
            <div>${formatBold(palmData.curHandComparison.desc)}</div>
          </div>
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 1: SƠ ĐỒ BÀN TAY TƯƠNG TÁC SVG (21 VÙNG + LẬT GƯƠNG TRÁI/PHẢI)  -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-1" style="border:1.5px solid var(--border-gold);margin-bottom:20px;${showStep('step1')}">
        <div class="section-header">
          <div>
            <h2 style="color:var(--brand-primary)">🖐️ Bước 1: Sơ Đồ Bàn Tay Tương Tác SVG 21 Vùng (8 Đường Chỉ • 8 Gò Bát Quái • 5 Ngón Tam Đình)</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              👉 <strong>Cách dùng cực dễ:</strong> Chọn <strong>Tay Trái</strong> hoặc <strong>Tay Phải</strong> để hình vẽ xoay đúng chiều bàn tay bạn đang xòe ra, rồi bấm vào bất kỳ <strong>Đường chỉ, Gò hoặc Ngón tay</strong> nào!
            </span>
          </div>
          <span class="chip active">Đang chọn: ${zCur.shortLabel}</span>
        </div>

        <div class="two-col-grid" style="align-items:flex-start;gap:20px">
          <!-- Cột Trái: Hình vẽ Bàn Tay SVG Tương Tác + Nút Lật Gương Trái/Phải -->
          <div style="display:flex;flex-direction:column;align-items:center;padding:14px;border-radius:14px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;width:100%">
              <button type="button" class="btn ${palmData.handSide === 'left' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 14px;font-size:0.8rem;font-weight:800" onclick="App.setPalmHandSide('left')">
                🤚 Soi Lòng Bàn Tay Trái (Tiên Thiên)
              </button>
              <button type="button" class="btn ${palmData.handSide === 'right' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 14px;font-size:0.8rem;font-weight:800" onclick="App.setPalmHandSide('right')">
                ✋ Soi Lòng Bàn Tay Phải (Hậu Thiên)
              </button>
            </div>

            ${buildInteractivePalmSVG(palmData.selectedZoneId, palmData.handSide, aa)}

            <div style="font-size:0.77rem;color:var(--text-muted);text-align:center;margin-top:6px">
              💡 Chạm/bấm vào từng đường chỉ, từng vòng tròn Gò hoặc 5 Ngón Tay trên hình để xem giải mã chi tiết (Chấm đỏ/tím là điểm tuổi ${aa.inspectAge}t của bạn)
            </div>
          </div>

          <!-- Cột Phải: Bộ nút chọn nhanh 21 vùng + Hộp Giải Mã Chi Tiết Vùng Đang Chọn -->
          <div style="display:flex;flex-direction:column;gap:14px">
            <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
              <div style="font-size:0.79rem;font-weight:800;color:#be185d;margin-bottom:6px">📏 1. Chọn Nhanh 8 Đường Chỉ Tay Quan Trọng:</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                ${lineZones.map(z => `
                  <button type="button" class="btn ${palmData.selectedZoneId === z.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem;font-weight:700" onclick="App.selectPalmSvgZone('${z.id}')">
                    ${z.shortLabel}
                  </button>
                `).join('')}
              </div>

              <div style="font-size:0.79rem;font-weight:800;color:var(--brand-primary);margin-bottom:6px">⛰️ 2. Chọn Nhanh 8 Gò Bát Quái &amp; Kho Tiền Minh Đường:</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                ${mountZones.map(z => `
                  <button type="button" class="btn ${palmData.selectedZoneId === z.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem;font-weight:700" onclick="App.selectPalmSvgZone('${z.id}')">
                    ${z.shortLabel}
                  </button>
                `).join('')}
              </div>

              <div style="font-size:0.79rem;font-weight:800;color:#0f766e;margin-bottom:6px">🖐️ 3. Chọn Nhanh 5 Ngón Tay &amp; Tam Đình 15 Đốt Ngón Tay (Thượng • Trung • Hạ Đình):</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${fingerZones.map(z => `
                  <button type="button" class="btn ${palmData.selectedZoneId === z.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem;font-weight:700" onclick="App.selectPalmSvgZone('${z.id}')">
                    ${z.shortLabel}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Hộp Giải Nghĩa Sâu Vùng Đang Chọn -->
            <div style="padding:16px 18px;border-radius:14px;background:var(--bg-surface);border:2px solid #be185d;box-shadow:var(--shadow-sm)">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
                <h3 style="margin:0;font-size:1.05rem;color:#be185d">${zCur.label}</h3>
                <span class="chip active" style="font-size:0.74rem">${zCur.type === 'line' ? 'Đường Chỉ Tay' : (zCur.type === 'finger' ? 'Ngũ Chỉ Tam Đình' : 'Gò Bát Quái Chưởng')}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;font-size:0.85rem;line-height:1.6;color:var(--text-body)">
                <div style="padding:8px 12px;border-radius:8px;background:var(--bg-subtle);border-left:3.5px solid var(--brand-primary)">
                  📍 <strong>Vị trí trên bàn tay bạn:</strong> ${zCur.location}
                </div>
                <div style="padding:8px 12px;border-radius:8px;background:rgba(16,185,129,0.08);border-left:3.5px solid #15803d">
                  🌟 <strong>Dấu hiệu Đắc Cách (Tướng Tốt):</strong> ${zCur.goodSigns}<br>
                  👉 <strong>Ý nghĩa chuyên sâu:</strong><br>${formatBold(zCur.meaningGood).replace(/\n/g, '<br>')}
                </div>
                <div style="padding:8px 12px;border-radius:8px;background:rgba(245,158,11,0.1);border-left:3.5px solid #d97706">
                  🔍 <strong>Lưu ý &amp; Giải tỏa hiểu lầm:</strong> ${formatBold(zCur.cautionSigns)}
                </div>
                <div style="padding:8px 12px;border-radius:8px;background:#fff1f2;border-left:3.5px solid #be185d">
                  🧭 <strong>Mẹo kích hoạt hợp Dụng Thần (${palmData.dungThan}):</strong> ${formatBold(zCur.remedy)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 2: BỘ CHẨN ĐOÁN CHUYÊN SÂU "TỰ KHÁM BÀN TAY CỦA BẠN" (12 TIÊU CHÍ & 5 MẪU NHANH) -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-2" style="border:2px solid #0f766e;margin-bottom:20px;${showStep('step2')}">
        <div class="section-header">
          <div>
            <h2 style="color:#0f766e">🔍 Bước 2: Tự Khám Bàn Tay Của Bạn Trong 1 Phút (12 Tiêu Chí Thực Tế &amp; 5 Mẫu Tướng Tay Điển Hình)</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              Hãy xòe bàn tay của bạn ra, đối chiếu <strong>12 đặc điểm thực tế</strong> hoặc bấm chọn <strong>5 Mẫu Bàn Tay Điển Hình</strong> bên dưới để hệ thống tự động chấm điểm <strong>6 Chỉ Số Thủ Tướng</strong>!
            </span>
          </div>
          <span class="chip active" style="background:#0f766e;border-color:#0f766e;color:#fff;font-size:0.82rem">🎯 Tổng Điểm Tướng Tay: ${palmData.quizScores.overall}/100đ</span>
        </div>

        <!-- THANH NẠP NHANH 5 MẪU TƯỚNG TAY ĐIỂN HÌNH (1-CLICK PRESETS) -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;padding:10px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-gold)">
          <span style="font-size:0.8rem;font-weight:800;color:var(--brand-primary)">⚡ Chọn nhanh Mẫu Tướng Tay gần giống tay bạn nhất:</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${Object.entries(palmData.palmQuizPresets).map(([pKey, pObj]) => `
              <button type="button" class="chip" style="cursor:pointer;font-weight:700" onclick="App.loadPalmQuizPreset('${pKey}')">${pObj.label}</button>
            `).join('')}
            <button type="button" class="chip" style="cursor:pointer" onclick="App.resetPalmQuiz()">🔄 Đặt Lại Mặc Định</button>
          </div>
        </div>

        <!-- Bảng Điểm 6 Chỉ Số Thủ Tướng Cá Nhân -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:16px">
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:var(--brand-primary)">💰 1. Tụ Tài &amp; Giữ Tiền</div>
            <div style="font-size:1.25rem;font-weight:900;color:#15803d;margin:3px 0">${palmData.quizScores.wealth}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.wealth}%;background:#15803d"></div></div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:#0284c7">🌟 2. Quý Nhân &amp; Phúc Lộc</div>
            <div style="font-size:1.25rem;font-weight:900;color:#0284c7;margin:3px 0">${palmData.quizScores.luck}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.luck}%;background:#0284c7"></div></div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:#7c3aed">👑 3. Lãnh Đạo &amp; Sự Nghiệp</div>
            <div style="font-size:1.25rem;font-weight:900;color:#7c3aed;margin:3px 0">${palmData.quizScores.career}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.career}%;background:#7c3aed"></div></div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:#be185d">❤️ 4. Sinh Lực &amp; Khí Huyết</div>
            <div style="font-size:1.25rem;font-weight:900;color:#be185d;margin:3px 0">${palmData.quizScores.health}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.health}%;background:#be185d"></div></div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:#d97706">🧠 5. Trí Tuệ &amp; Sáng Tạo</div>
            <div style="font-size:1.25rem;font-weight:900;color:#d97706;margin:3px 0">${palmData.quizScores.wisdom}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.wisdom}%;background:#d97706"></div></div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-gold)">
            <div style="font-size:0.75rem;font-weight:800;color:#e11d48">💞 6. Nhân Duyên &amp; Hôn Nhân</div>
            <div style="font-size:1.25rem;font-weight:900;color:#e11d48;margin:3px 0">${palmData.quizScores.love}/100đ</div>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${palmData.quizScores.love}%;background:#e11d48"></div></div>
          </div>
        </div>

        <!-- BẢN HỒ SƠ CHẨN ĐOÁN TỔNG HỢP TỰ ĐỘNG TỪ 12 TIÊU CHÍ ĐÃ CHỌN -->
        <div style="padding:14px 16px;border-radius:12px;background:linear-gradient(135deg,#f0fdfa,#ccfbf1);border:1.5px solid #14b8a6;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <h4 style="margin:0;font-size:1rem;color:#0f766e">📜 Hồ Sơ Tổng Hợp Tướng Tay Của Bạn: ${palmData.quizSynthesisReport.archetypeTitle}</h4>
            <span class="chip" style="background:#0f766e;color:#fff;font-size:0.74rem;font-weight:800">Tự động cập nhật khi bạn bấm chọn bên dưới</span>
          </div>
          <div class="deep-domains-grid">
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #15803d">
              <h4 style="margin:0 0 4px;font-size:0.86rem;color:#15803d">💰 1. Khả Năng Kiếm Tiền &amp; Giữ Kho Tài Sản</h4>
              <p style="font-size:0.81rem;margin:0;line-height:1.5">${formatBold(palmData.quizSynthesisReport.wealthSummary)}</p>
            </div>
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #7c3aed">
              <h4 style="margin:0 0 4px;font-size:0.86rem;color:#7c3aed">🏛️ 2. Định Hướng Sự Nghiệp &amp; Phong Cách Làm Việc</h4>
              <p style="font-size:0.81rem;margin:0;line-height:1.5">${formatBold(palmData.quizSynthesisReport.careerSummary)}</p>
            </div>
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #e11d48">
              <h4 style="margin:0 0 4px;font-size:0.86rem;color:#e11d48">💞 3. Tình Duyên Hôn Nhân &amp; Phúc Lộc Con Cái</h4>
              <p style="font-size:0.81rem;margin:0;line-height:1.5">${formatBold(palmData.quizSynthesisReport.loveFamilySummary)}</p>
            </div>
            <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #0284c7">
              <h4 style="margin:0 0 4px;font-size:0.86rem;color:#0284c7">🩺 4. Chẩn Đoán Khí Huyết Đông Y Qua Bàn Tay &amp; Móng Tay</h4>
              <p style="font-size:0.81rem;margin:0;line-height:1.5">${formatBold(palmData.quizSynthesisReport.vitalityMedicalSummary)}</p>
            </div>
          </div>
        </div>

        <!-- Thanh lọc 3 Nhóm Câu Hỏi Khám Tay -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light)">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${[
              { id: 'all', label: '🌟 Xem Đủ 12 Tiêu Chí Khám Tay' },
              { id: 'fingers', label: '🖐️ Nhóm 1: 5 Ngón Tay & Khung Xương (Câu 1–4)' },
              { id: 'lines', label: '〰️ Nhóm 2: Đường Chỉ Chuyên Sâu (Câu 5–8)' },
              { id: 'vitality', label: '🌡️ Nhóm 3: Kho Tiền, Khí Sắc & Móng Tay (Câu 9–12)' }
            ].map(g => {
              const curG = currentState.palmQuizGroupFilter || 'all';
              return `
                <button type="button" class="btn ${curG === g.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px;font-size:0.77rem;font-weight:700;${curG === g.id ? 'background:#0f766e;border-color:#0f766e;color:#fff' : ''}" onclick="App.setPalmQuizGroupFilter('${g.id}')">
                  ${g.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 12 Câu Hỏi Chọn Đặc Điểm Thực Tế Trên Tay -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px">
          ${palmData.quizQuestions
            .filter(q => !currentState.palmQuizGroupFilter || currentState.palmQuizGroupFilter === 'all' || q.group === currentState.palmQuizGroupFilter)
            .map(q => {
              const curVal = palmData.quizState[q.key];
              const curOpt = q.options.find(o => o.val === curVal) || q.options[0];
              return `
                <div style="padding:14px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid var(--border-light);display:flex;flex-direction:column;gap:8px">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                    <span style="font-size:0.7rem;font-weight:800;color:#0f766e;text-transform:uppercase">${q.groupTitle}</span>
                    <span class="chip" style="background:#0f766e;color:#fff;font-size:0.68rem;padding:2px 8px">${curOpt.badge || 'Đã chọn'}</span>
                  </div>
                  <strong style="font-size:0.87rem;color:var(--text-main);line-height:1.4">${q.title}</strong>
                  <div style="font-size:0.75rem;color:var(--text-muted);background:var(--bg-surface);padding:5px 8px;border-radius:6px;border:1px dashed var(--border-light)">
                    👀 <strong>Cách tự nhìn tay:</strong> ${q.howToLook}
                  </div>
                  <div style="display:flex;flex-direction:column;gap:6px">
                    ${q.options.map(opt => `
                      <button type="button" class="btn ${curVal === opt.val ? 'btn-primary' : 'btn-secondary'}" style="text-align:left;justify-content:flex-start;padding:7px 10px;font-size:0.78rem;line-height:1.4;font-weight:${curVal === opt.val ? '800' : '600'}" onclick="App.setPalmQuizOption('${q.key}', '${opt.val}')">
                        ${curVal === opt.val ? '✓ ' : '○ '}${opt.label}
                      </button>
                    `).join('')}
                  </div>
                  <div style="margin-top:2px;padding:8px 10px;border-radius:8px;background:var(--bg-surface);border-left:3.5px solid #0f766e;font-size:0.8rem;color:var(--text-body);line-height:1.52">
                    💡 <strong>Giải mã chi tiết:</strong> ${curOpt.note}
                  </div>
                </div>
              `;
            }).join('')}
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 3: BÓI SỐ HOA TAY & BÀN PHÍM 10 ĐẦU NGÓN TAY TƯƠNG TÁC (ĐẨU/KÝ) -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-3" style="border:1.5px solid #7c3aed;margin-bottom:20px;${showStep('step3')}">
        <div class="section-header">
          <div>
            <h2 style="color:#7c3aed">🌀 Bước 3: Bói Số Hoa Tay (0–10 Hoa) &amp; Bàn Phím 10 Đầu Ngón Tay Đẩu – Ký Chuyên Sâu</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              💡 <strong>Cách dùng 2 trong 1:</strong> Bạn có thể bấm chọn nhanh tổng số hoa tay (0–10), <strong>HOẶC bấm trực tiếp vào từng đầu ngón tay bên dưới</strong> để chọn đúng ngón nào là <strong>🌀 Hoa Tay (Đẩu)</strong>, ngón nào là <strong>🌊 Vân Xếp (Ký)</strong>!
            </span>
          </div>
          <span class="chip active" style="background:#7c3aed;border-color:#7c3aed;color:#fff">Tổng: ${palmData.hoaTayCount} Đẩu (Hoa) • ${10 - palmData.hoaTayCount} Ký</span>
        </div>

        <!-- Chọn nhanh tổng số 0..10 Hoa Tay -->
        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px">
          ${palmData.allHoaTay.map(h => `
            <button type="button" class="btn ${palmData.hoaTayCount === h.count ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px;font-size:0.8rem;font-weight:800" onclick="App.setPalmHoaTayCount(${h.count})">
              🌀 ${h.count} Hoa Tay
            </button>
          `).join('')}
        </div>

        <!-- BÀN PHÍM 10 ĐẦU NGÓN TAY TƯƠNG TÁC (5 NGÓN TAY TRÁI + 5 NGÓN TAY PHẢI) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:16px">
          <!-- 5 Ngón Tay Trái -->
          <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <strong style="font-size:0.84rem;color:#7c3aed">🤚 5 Ngón Tay Trái (Bấm vào từng ngón để đổi 🌀/🌊):</strong>
              <span class="chip" style="font-size:0.72rem;font-weight:800;color:#7c3aed">${palmData.customWhorlAnalysis.leftWhorlCount} Hoa tay</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">
              ${palmData.fingerWhorlList.slice(0, 5).map(fw => `
                <div onclick="App.togglePalmFingerWhorl(${fw.idx})" style="cursor:pointer;padding:8px 4px;border-radius:10px;text-align:center;background:${fw.isWhorl ? 'rgba(124,58,237,0.12)' : 'var(--bg-surface)'};border:${fw.isWhorl ? '2px solid #7c3aed' : '1px solid var(--border-light)'};transition:all 0.15s">
                  <div style="font-size:1.25rem;line-height:1">${fw.isWhorl ? '🌀' : '🌊'}</div>
                  <div style="font-size:0.72rem;font-weight:800;color:${fw.isWhorl ? '#6d28d9' : 'var(--text-main)'};margin-top:4px">${fw.shortName.replace(' Trái', '')}</div>
                  <div style="font-size:0.65rem;color:${fw.isWhorl ? '#7c3aed' : 'var(--text-muted)'};font-weight:700">${fw.isWhorl ? 'Hoa Tay' : 'Vân Xếp'}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 5 Ngón Tay Phải -->
          <div style="padding:12px 14px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <strong style="font-size:0.84rem;color:#be185d">✋ 5 Ngón Tay Phải (Bấm vào từng ngón để đổi 🌀/🌊):</strong>
              <span class="chip" style="font-size:0.72rem;font-weight:800;color:#be185d">${palmData.customWhorlAnalysis.rightWhorlCount} Hoa tay</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">
              ${palmData.fingerWhorlList.slice(5, 10).map(fw => `
                <div onclick="App.togglePalmFingerWhorl(${fw.idx})" style="cursor:pointer;padding:8px 4px;border-radius:10px;text-align:center;background:${fw.isWhorl ? 'rgba(190,24,93,0.12)' : 'var(--bg-surface)'};border:${fw.isWhorl ? '2px solid #be185d' : '1px solid var(--border-light)'};transition:all 0.15s">
                  <div style="font-size:1.25rem;line-height:1">${fw.isWhorl ? '🌀' : '🌊'}</div>
                  <div style="font-size:0.72rem;font-weight:800;color:${fw.isWhorl ? '#be185d' : 'var(--text-main)'};margin-top:4px">${fw.shortName.replace(' Phải', '')}</div>
                  <div style="font-size:0.65rem;color:${fw.isWhorl ? '#be185d' : 'var(--text-muted)'};font-weight:700">${fw.isWhorl ? 'Hoa Tay' : 'Vân Xếp'}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Luận giải Tổng Số Hoa Tay & Tổ Hợp Vị Trí Ngón Có Hoa Tay -->
        <div style="padding:16px 18px;border-radius:12px;background:rgba(124,58,237,0.06);border-left:4px solid #7c3aed;margin-bottom:12px">
          <div style="font-size:0.98rem;font-weight:900;color:#7c3aed;margin-bottom:4px">
            ${palmData.curHoaTay.title} (${palmData.hoaTayCount} Đẩu • ${10 - palmData.hoaTayCount} Ký)
          </div>
          <div style="font-size:0.85rem;font-style:italic;font-weight:700;color:var(--brand-primary);margin-bottom:8px">
            📜 Ca quyết cổ truyền: ${palmData.curHoaTay.verse}
          </div>
          <div style="font-size:0.85rem;color:var(--text-body);line-height:1.6;margin-bottom:10px">
            ${palmData.curHoaTay.desc}
          </div>

          <div style="padding-top:10px;border-top:1px dashed rgba(124,58,237,0.3);font-size:0.83rem;line-height:1.58">
            <div style="font-weight:800;color:#6d28d9;margin-bottom:4px">🔍 Giải Mã Theo Đúng Vị Trí Các Ngón Đang Có Hoa Tay Của Bạn:</div>
            ${palmData.customWhorlAnalysis.positionHighlights.map(ph => `<div style="margin-bottom:4px">• ${formatBold(ph)}</div>`).join('')}
            ${palmData.customWhorlAnalysis.activeWhorlFingers.length > 0 ? `
              <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">
                ${palmData.customWhorlAnalysis.activeWhorlFingers.map(af => `
                  <div style="padding:7px 10px;border-radius:8px;background:var(--bg-surface);border-left:3px solid #7c3aed;font-size:0.79rem">
                    <strong>🌀 ${af.name}:</strong> ${af.whorlMeaning}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 4: 5 DÁNG TAY • 12 QUÝ VĂN (CÓ HÌNH MINI-SVG) • 5 VÂN CẢNH BÁO • 6 TIỂU VĂN -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-4" style="border:1.5px solid var(--border-gold);margin-bottom:20px;${showStep('step4')}">
        <div class="section-header">
          <div>
            <h2 style="color:var(--brand-primary)">🌟 Bước 4: 5 Dáng Bàn Tay Ngũ Hành • 12 Quý Văn (Kèm Hình Vẽ Cận Cảnh) • 5 Vân Cảnh Báo &amp; 6 Đường Tiểu Văn</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              Mỗi dấu vân đều có <strong>Hình Vẽ Minh Họa Cận Cảnh SVG</strong> để bạn nhìn phát nhận ra ngay trên lòng bàn tay mình!
            </span>
          </div>
          <span class="chip active">Tay Hành ${palmData.handEl}</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:14px;margin-bottom:16px">
          <!-- Cột 1: 5 Dáng Bàn Tay Ngũ Hành -->
          <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
              1️⃣ Chọn Dáng Bàn Tay Ngũ Hành Của Bạn:
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              ${palmData.allHandTypes.map(h => `
                <button type="button" class="btn ${palmData.handEl === h.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.78rem" onclick="App.setPalmistryConfig('${h.key}', null)">
                  ${h.icon} Tay Hành ${h.key}
                </button>
              `).join('')}
            </div>
            <div style="font-size:0.92rem;font-weight:800;color:var(--text-main);margin-bottom:6px">${palmData.curHand.icon} ${palmData.curHand.name}</div>
            <div style="font-size:0.83rem;color:var(--text-body);line-height:1.58;display:flex;flex-direction:column;gap:4px">
              <div>• <strong>Đặc điểm nhận diện:</strong> ${palmData.curHand.traits}</div>
              <div>• <strong>Thế mạnh thiên bẩm:</strong> ${palmData.curHand.strengths}</div>
              <div>• <strong>Phong cách làm giàu:</strong> ${palmData.curHand.wealthStyle}</div>
            </div>
          </div>

          <!-- Cột 2: 12 Dấu Ấn Quý Văn Phú Quý (Có Hình Vẽ Cận Cảnh Mini-SVG) -->
          <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light)">
            <div style="font-size:0.84rem;font-weight:800;color:#be185d;margin-bottom:8px">
              2️⃣ Tra Cứu 12 Dấu Ấn Quý Văn Đại Phú Quý (Bấm để xem hình vẽ cận cảnh):
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px">
              ${palmData.allFeatures.map(f => `
                <button type="button" class="btn ${palmData.selectedPalmFeature === f.key ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px;font-size:0.74rem" onclick="App.setPalmistryConfig(null, '${f.key}')">
                  ${f.name.split(' (')[0]}
                </button>
              `).join('')}
            </div>
            <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-gold)">
              ${buildPalmFeatureMiniSVG(palmData.selectedPalmFeature)}
              <div style="flex:1;min-width:180px">
                <div style="font-size:0.92rem;font-weight:900;color:#be185d;margin-bottom:3px">${palmData.curFeature.name}</div>
                <div style="font-size:0.76rem;font-weight:700;color:#0f766e;margin-bottom:4px">📍 Nơi tìm trên tay: ${palmData.curFeature.whereToFind || 'Giữa lòng bàn tay'}</div>
                <div style="font-size:0.82rem;color:var(--text-body);line-height:1.54">${palmData.curFeature.desc}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mục 3: Nhận diện & Hóa giải 5 Dấu Vân Cảnh Báo (Đảo Văn, Xích Văn, Lưới Văn...) -->
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:16px">
          <div style="font-size:0.86rem;font-weight:800;color:#d97706;margin-bottom:8px">
            3️⃣ Cẩm Nang Phân Biệt &amp; Hóa Giải 5 Dấu Vân Cảnh Báo Trên Đường Chỉ Tay (Bấm để xem hình vẽ):
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${palmData.allWarningMarks.map(wm => `
              <button type="button" class="btn ${palmData.warningMarkKey === wm.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.75rem" onclick="App.setPalmWarningMark('${wm.key}')">
                ${wm.name.split(' (')[0]}
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #d97706">
            ${buildPalmFeatureMiniSVG(palmData.warningMarkKey)}
            <div style="flex:1;min-width:200px;font-size:0.83rem;line-height:1.56">
              <div style="font-weight:900;color:#b45309;font-size:0.9rem;margin-bottom:2px">${palmData.curWarningMark.name}</div>
              <div style="font-size:0.77rem;font-weight:700;color:var(--text-muted);margin-bottom:4px">📍 Thường xuất hiện tại: ${palmData.curWarningMark.location}</div>
              <div style="margin-bottom:4px">• <strong>Ý nghĩa:</strong> ${palmData.curWarningMark.meaning}</div>
              <div style="color:#15803d">• ${formatBold(palmData.curWarningMark.remedy)}</div>
            </div>
          </div>
        </div>

        <!-- Mục 4: Giải Mã 6 Đường Tiểu Văn Đặc Biệt (Tài Khố • Con Cái • Xuất Ngoại • Trực Giác • Sức Khỏe • Đào Hoa) -->
        <div style="margin-bottom:14px">
          <div style="font-size:0.88rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            4️⃣ Giải Mã 6 Đường Tiểu Văn Thực Tế Được Hỏi Nhiều Nhất (Tài Khố • Vạch Con Cái • Xuất Ngoại • Trực Giác):
          </div>
          <div class="deep-domains-grid">
            ${palmData.minorLinesGuide.map(ml => `
              <div class="domain-box" style="background:var(--bg-subtle);border-left:4px solid #0f766e">
                <h4 style="margin:0 0 5px;font-size:0.9rem;color:#0f766e">${ml.icon} ${ml.title}</h4>
                <div style="font-size:0.77rem;font-weight:700;color:var(--brand-primary);margin-bottom:4px">📍 Vị trí: ${ml.where}</div>
                <div style="font-size:0.82rem;color:var(--text-body);line-height:1.54">${formatBold(ml.meaning)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 5: THƯỚC ĐO ĐỘ TUỔI ỨNG NGHIỆM TRÊN CHỈ TAY ("LƯU NIÊN CHƯỞNG": 18 – 75 TUỔI) -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-5" style="border:1.5px solid #0284c7;margin-bottom:20px;${showStep('step5')}">
        <div class="section-header">
          <div>
            <h2 style="color:#0284c7">⏳ Bước 5: Thước Đo Độ Tuổi Ứng Nghiệm Trên Chỉ Tay ("Lưu Niên Chưởng Pháp": 18 – 75 Tuổi)</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              Kéo thanh trượt hoặc bấm chọn tuổi bên dưới để định vị chính xác điểm tuổi đó nằm ở đâu trên <strong>Đường Sinh Đạo &amp; Đường Sự Nghiệp</strong>, đồng bộ với <strong>Đại Vận Bát Tự</strong>!
            </span>
          </div>
          <span class="chip active" style="background:#0284c7;border-color:#0284c7;color:#fff">Đang soi: ${aa.inspectAge} Tuổi (Năm ${aa.targetYear})</span>
        </div>

        <!-- BỘ CHỌN & THANH TRƯỢT ĐỘ TUỔI LƯU NIÊN TƯƠNG TÁC -->
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #0284c7;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <strong style="font-size:0.88rem;color:#0369a1">🎯 Chọn Độ Tuổi Cần Soi Trên Đường Chỉ Tay (18 – 75 Tuổi):</strong>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              ${[22, 28, 32, 35, 40, 45, 50, 55, 60, 68].map(ageBtn => `
                <button type="button" class="chip ${aa.inspectAge === ageBtn ? 'active' : ''}" style="cursor:pointer;font-size:0.75rem" onclick="App.setPalmInspectAge(${ageBtn})">${ageBtn} tuổi</button>
              `).join('')}
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
            <span style="font-size:0.78rem;font-weight:800;color:var(--text-muted)">18t</span>
            <input type="range" min="18" max="75" value="${aa.inspectAge}" style="flex:1;cursor:pointer;accent-color:#0284c7" onchange="App.setPalmInspectAge(this.value)" />
            <span style="font-size:0.78rem;font-weight:800;color:var(--text-muted)">75t</span>
          </div>

          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #0284c7;font-size:0.84rem;line-height:1.6">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <strong style="font-size:0.95rem;color:#0369a1">🕰️ ${aa.ageStageTitle}</strong>
              <span class="chip active" style="font-size:0.75rem;background:#0284c7;color:#fff">${aa.baziDaiVan}</span>
            </div>
            <div style="margin-bottom:6px">📍 <strong>Cách nhìn điểm ${aa.inspectAge} tuổi trên tay bạn:</strong> ${formatBold(aa.agePalmCheck)}</div>
            <div style="color:#15803d">🧭 ${formatBold(aa.remedyAdvice)}</div>
          </div>
        </div>

        <div class="deep-domains-grid">
          ${palmData.palmAgeMilestones.map(m => `
            <div class="domain-box" style="border-left:4px solid #0284c7;cursor:pointer" onclick="App.setPalmInspectAge(${m.sampleAge || 35})">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <h4 style="margin:0;color:#0284c7">🕰️ Giai Đoạn ${m.ageRange}</h4>
                <span class="chip" style="font-size:0.73rem;background:#e0f2fe;color:#0369a1;font-weight:700">${m.baziLink}</span>
              </div>
              <div style="font-size:0.83rem;color:var(--text-body);line-height:1.58;display:flex;flex-direction:column;gap:5px">
                <div>📍 <strong>Vị trí tương ứng trên tay:</strong> ${m.palmPos}</div>
                <div>🔎 <strong>Dấu hiệu phát vận cần tìm:</strong> ${m.whatToLook}</div>
                <div style="padding:6px 10px;border-radius:8px;background:var(--bg-subtle);color:var(--brand-primary)">
                  🎯 <strong>Chiến lược hành động:</strong> ${formatBold(m.actionTip)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- ==================================================================== -->
      <!-- BƯỚC 6: NỐT RUỒI BÀN TAY • ĐEO NHẪN PHONG THỦY • ĐÔNG Y THỦ CHẨN & 4 ĐẠI HUYỆT ĐẠO -->
      <!-- ==================================================================== -->
      <div class="section-card" id="palm-step-6" style="border:1.5px solid var(--border-gold);margin-bottom:10px;${showStep('step6')}">
        <div class="section-header">
          <div>
            <h2 style="color:var(--brand-primary)">💍 Bước 6: Nốt Ruồi Bàn Tay • Đeo Nhẫn Phong Thủy 5 Ngón • Đông Y Thủ Chẩn &amp; 4 Huyệt Đạo Kích Tài</h2>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              Tra cứu ý nghĩa nốt ruồi ("Chưởng Trung Bão Ngọc"), chọn ngón đeo nhẫn hợp <strong>Dụng Thần ${palmData.dungThan}</strong> và tự khám khí sắc lòng bàn tay theo Đông Y!
            </span>
          </div>
          <span class="chip active">Khóa Kho Tiền &amp; Dưỡng Sinh Khí Huyết</span>
        </div>

        <!-- Phần A: Giải mã Nốt Ruồi trên Bàn Tay -->
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-light);margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <strong style="font-size:0.9rem;color:var(--brand-primary)">📍 A. Bạn có Nốt Ruồi ở vị trí nào trên bàn tay? (Bấm chọn để giải mã):</strong>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn ${palmData.moleTypeKey === 'red' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px;font-size:0.76rem" onclick="App.setPalmMoleConfig(null, 'red')">🔴 Nốt Ruồi Son (Đỏ)</button>
              <button type="button" class="btn ${palmData.moleTypeKey === 'black' ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px;font-size:0.76rem" onclick="App.setPalmMoleConfig(null, 'black')">⚫ Nốt Ruồi Đen / Nâu Sáng</button>
            </div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${palmData.allMolePositions.map(mp => `
              <button type="button" class="btn ${palmData.molePosKey === mp.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.76rem" onclick="App.setPalmMoleConfig('${mp.key}', null)">
                ${mp.name.split(' (')[0]}
              </button>
            `).join('')}
          </div>

          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #be185d;font-size:0.84rem;line-height:1.58">
            <div style="font-weight:800;color:#be185d;margin-bottom:4px">${palmData.curMole.name}</div>
            <div style="margin-bottom:6px">${palmData.curMole.desc}</div>
            <div style="color:var(--text-muted)">${formatBold(palmData.moleTypeAdvice)}</div>
          </div>
        </div>

        <!-- Phần B: Bảng Tư Vấn Đeo Nhẫn Phong Thủy Theo 5 Ngón Tay -->
        <div style="margin-bottom:18px">
          <div style="font-size:0.9rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            💍 B. Bảng Tư Vấn Đeo Nhẫn Phong Thủy 5 Ngón Tay Hợp Dụng Thần (${palmData.dungThan}) &amp; Hỷ Thần (${palmData.hyThan}):
          </div>
          <div style="overflow-x:auto">
            <table class="adv-clean-table">
              <thead>
                <tr>
                  <th>Ngón Tay &amp; Ngũ Hành</th>
                  <th>Độ Hợp Với Mệnh Của Bạn</th>
                  <th>Tác Dụng Kích Hoạt Phong Thủy</th>
                  <th>Lời Khuyên Thực Tế Khi Đeo</th>
                </tr>
              </thead>
              <tbody>
                ${palmData.fingerRingGuide.map(fg => `
                  <tr style="${fg.isBestForUser ? 'background:rgba(16,185,129,0.07)' : ''}">
                    <td><strong>${fg.finger}</strong></td>
                    <td>
                      ${fg.isBestForUser
                        ? '<span class="chip active" style="background:#15803d;border-color:#15803d;color:#fff;font-size:0.73rem">🌟 ĐẠI LỢI HỢP DỤNG/HỶ THẦN</span>'
                        : '<span class="chip" style="font-size:0.73rem">Đeo theo mục đích</span>'}
                    </td>
                    <td style="font-size:0.83rem">${formatBold(fg.purpose)}</td>
                    <td style="font-size:0.82rem;color:var(--text-muted)">${fg.advice}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Phần C: ĐÔNG Y THỦ CHẨN (5 SẮC DA BÀN TAY) & 4 ĐẠI HUYỆT ĐẠO KÍCH HOẠT TÀI KHÍ -->
        <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1.5px solid #0f766e">
          <div style="font-size:0.9rem;font-weight:800;color:#0f766e;margin-bottom:8px">
            🩺 C. Đông Y Thủ Chẩn (Khám Khí Sắc Lòng Bàn Tay Theo Ngũ Tạng) &amp; 4 Đại Huyệt Đạo Dưỡng Sinh – Kích Tài:
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${palmData.allTcmColors.map(tc => `
              <button type="button" class="btn ${palmData.tcmColorKey === tc.key ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:0.75rem" onclick="App.setPalmTcmColor('${tc.key}')">
                ${tc.name.split(' (')[0]}
              </button>
            `).join('')}
          </div>

          <div style="padding:12px 14px;border-radius:10px;background:var(--bg-surface);border-left:4px solid #0f766e;font-size:0.84rem;line-height:1.58;margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
              <strong style="color:#0f766e;font-size:0.92rem">${palmData.curTcmDiag.name}</strong>
              <span class="chip active" style="font-size:0.72rem;background:#0f766e;color:#fff">${palmData.curTcmDiag.badge}</span>
            </div>
            <div style="font-size:0.78rem;font-weight:700;color:var(--brand-primary);margin-bottom:4px">🫁 Tạng phủ liên kết: ${palmData.curTcmDiag.organLink}</div>
            <div style="margin-bottom:4px">• ${formatBold(palmData.curTcmDiag.meaning)}</div>
            <div style="color:#15803d">• <strong>Phương pháp dưỡng sinh:</strong> ${formatBold(palmData.curTcmDiag.careTip)}</div>
          </div>

          <div style="font-size:0.84rem;font-weight:800;color:var(--brand-primary);margin-bottom:8px">
            ✋ 4 Đại Huyệt Đạo Trên Bàn Tay Giúp Bổ Khí Huyết, An Thần &amp; Làm Hồng Ấm Kho Tiền Minh Đường:
          </div>
          <div class="deep-domains-grid">
            ${palmData.palmAcupoints.map(ap => `
              <div class="domain-box" style="background:var(--bg-surface);border-left:4px solid #be185d">
                <h4 style="margin:0 0 4px;font-size:0.88rem;color:#be185d">${ap.name}</h4>
                <div style="font-size:0.8rem;color:var(--text-body);line-height:1.52">
                  <div>📍 <strong>Vị trí dễ tìm:</strong> ${ap.pos}</div>
                  <div style="margin-top:3px">🌟 <strong>Công năng:</strong> ${formatBold(ap.effect)}</div>
                  <div style="margin-top:3px;color:#0f766e">👉 <strong>Cách bấm huyệt:</strong> ${ap.howToPress}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function openDossierModal() {
    renderExecutiveDossierModal();
    document.getElementById('dossier-modal')?.classList.add('open');
  }

  function closeDossierModal() {
    document.getElementById('dossier-modal')?.classList.remove('open');
  }

  function formatBold(str) {
    if (!str) return '';
    const withBold = str.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--brand-primary)">$1</strong>');
    return withBold
      .split('\n')
      .map(line => {
        const trimmed = line.trim();
        if (!trimmed) return '';
        if (trimmed.startsWith('💡')) {
          return `<span class="easy-tip-box">${trimmed}</span>`;
        }
        if (trimmed.startsWith('•') || trimmed.startsWith('✦') || trimmed.startsWith('✓')) {
          return `<span class="bullet-line">${trimmed}</span>`;
        }
        return `<span class="bullet-line">${trimmed}</span>`;
      })
      .filter(Boolean)
      .join('');
  }

  function togglePalaceLayers(chiIdx) {
    const el = document.getElementById(`palace-layers-${chiIdx}`);
    const btn = document.getElementById(`btn-toggle-layers-${chiIdx}`);
    if (!el) return;
    if (el.style.display === 'none' || el.style.display === '') {
      el.style.display = 'block';
      if (btn) btn.innerHTML = `<span>▲</span> Thu Gọn 6 Tầng Học Thuật Chuyên Sâu ▲`;
    } else {
      el.style.display = 'none';
      if (btn) btn.innerHTML = `<span>📜</span> Xem Chi Tiết 6 Tầng Học Thuật Chuyên Sâu (Tinh Đẩu • Phi Tinh • Thái Tuế • Đại Vận) ▼`;
    }
  }

  function toggleBaziSchoolSections(schoolId) {
    const el = document.getElementById(`bazi-school-sections-${schoolId}`);
    const btn = document.getElementById(`btn-toggle-bazi-school-${schoolId}`);
    if (!el) return;
    if (el.style.display === 'none' || el.style.display === '') {
      el.style.display = 'block';
      if (btn) btn.innerHTML = `<span>▲</span> Thu Gọn 6 Mục Học Thuật Chuyên Sâu ▲`;
    } else {
      el.style.display = 'none';
      if (btn) btn.innerHTML = `<span>📜</span> Xem Chi Tiết 6 Mục Học Thuật Chuyên Sâu ▼`;
    }
  }

  return {
    init,
    lookup: openDictModal,
    togglePalaceLayers,
    toggleBaziSchoolSections,
    quickJump,
    showNote: (title, desc) => {
      document.getElementById('modal-category').textContent = 'Thần Sát Cổ Truyền';
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = `<p>${desc}</p>`;
      document.getElementById('dict-modal').classList.add('open');
    },
    setOverlayMode: (mode) => {
      currentState.svgOverlayMode = mode;
      renderTuViTab(currentState.tuvi, currentState.synthesis);
    },
    selectRectifiedHour: (timeVal, chiName = '') => {
      const timeInp = document.getElementById('inp-time');
      if (timeInp) {
        let finalTime = typeof timeVal === 'string' && timeVal.includes(':')
          ? timeVal
          : `${String(timeVal).padStart(2, '0')}:00`;
        timeInp.value = finalTime;
        runAnalysis();
        const chiStr = chiName ? `Giờ ${chiName} ` : '';
        showToast(`🔮 Đã chuyển sang ${chiStr}(${finalTime}) và cập nhật lại toàn bộ lá số!`);
      }
    },
    resetRectifyQuiz: () => {
      currentState.rectifyAnswers = {};
      renderRectifySubTool();
      showToast('🔄 Đã làm mới 10 câu trắc nghiệm định giờ sinh!');
    },
    jumpToMilestoneYear: (targetYear) => {
      if (!currentState.bazi) return;
      const lp = currentState.bazi.luckPillars;
      const foundDV = lp.daiVanList.find(d => (d.luuNien || []).some(ln => ln.year === targetYear));
      if (foundDV) {
        currentState.selectedDaiVanIndex = foundDV.index;
        currentState.selectedLuuNienYear = targetYear;
        renderLuckPillars(lp);
        activateTabAndScroll('tab-bazi', 'daivan-deep-analysis');
      }
    },
    updateSimPlate: (val) => {
      currentState.simPlateInput = val;
      const inp = document.getElementById('inp-simplate-val');
      if (inp) inp.value = val;
      renderSimPlateSubTool();
      showToast(`📱 Đã thẩm định số: ${val}`);
    },
    changeQiMenPurpose: (p) => {
      currentState.qimenPurpose = p;
      renderQiMenSubTool();
    },
    addTeamMember: () => {
      const name = document.getElementById('new-team-name')?.value.trim();
      const gender = document.getElementById('new-team-gender')?.value || 'male';
      const date = document.getElementById('new-team-date')?.value;
      const time = document.getElementById('new-team-time')?.value || '09:30';
      if (!name || !date) {
        showToast('⚠️ Vui lòng nhập họ tên và ngày sinh của thành viên!');
        return;
      }
      currentState.teamMembers.push({ name, gender, date, time });
      renderTeamSynergyUI();
      showToast(`👥 Đã thêm thành viên "${name}" vào đội ngũ!`);
    },
    removeTeamMember: (idx) => {
      if (currentState.teamMembers.length <= 2) {
        showToast('⚠️ Cần giữ tối thiểu 2 thành viên để phân tích đội ngũ!');
        return;
      }
      const removed = currentState.teamMembers.splice(idx, 1);
      renderTeamSynergyUI();
      showToast(`✕ Đã xóa "${removed[0]?.name}" khỏi đội ngũ.`);
    },
    showChiStarsModal: (chi) => {
      if (!currentState.bazi) return;
      currentState.selectedStarRadarChi = chi;
      renderStarConstellationRadarUI();

      const starMap = AdvancedToolsEngine.calculateStarConstellationMap(currentState.bazi);
      const match = starMap.find(m => m.chi === chi);
      if (!match) return;
      const catList = match.stars.filter(s => s.type === 'cat');
      const hungList = match.stars.filter(s => s.type === 'hung');

      document.getElementById('modal-category').textContent = `Thần Sát Cung Địa Chi ${chi}`;
      document.getElementById('modal-title').textContent = `Địa Chi ${chi} — ${match.hasPillar ? `Đóng tại Trụ ${match.pillarLabels} (Có sẵn trong Mệnh)` : `Cung Lưu Động (Kích hoạt khi gặp năm/đại vận ${chi})`}`;
      document.getElementById('modal-body').innerHTML = `
        <div style="margin-bottom:10px;padding:8px 12px;border-radius:8px;background:var(--bg-subtle);border-left:3.5px solid var(--brand-primary);font-size:0.84rem">
          ${match.hasPillar
            ? `💡 <strong>Hiểu đơn giản:</strong> Địa Chi <strong>${chi}</strong> nằm ngay tại <strong>Trụ ${match.pillarLabels}</strong> trong 4 trụ sinh của bạn, nên các sao dưới đây đi theo bạn suốt cuộc đời tại lĩnh vực của trụ đó.`
            : `💡 <strong>Hiểu đơn giản:</strong> Địa Chi <strong>${chi}</strong> chưa nằm sẵn trong 4 trụ lúc sinh, nhưng mỗi khi bạn bước vào <strong>Đại Vận 10 năm hoặc Năm Lưu Niên mang con giáp ${chi}</strong>, các sao dưới đây sẽ được "đánh thức" và phát huy tác dụng!`}
        </div>
        <div style="margin-bottom:12px">
          <h4 style="color:#15803d;margin-bottom:6px">✦ Sao Tốt / Quý Nhân (${catList.length} Sao):</h4>
          ${catList.length > 0 ? catList.map(s => `
            <div style="margin-bottom:8px;padding:8px 10px;background:rgba(16,185,129,0.08);border-radius:8px;border:1px solid rgba(16,185,129,0.3)">
              <strong>${s.badge || '✦'} ${s.name}:</strong> ${s.desc}
            </div>
          `).join('') : '<div style="font-size:0.85rem;color:var(--text-muted)">Không có Cát Thần đóng tại cung này.</div>'}
        </div>
        <div>
          <h4 style="color:#dc2626;margin-bottom:6px">✖ Sao Cần Lưu Ý / Quyền Sát (${hungList.length} Sao):</h4>
          ${hungList.length > 0 ? hungList.map(s => `
            <div style="margin-bottom:8px;padding:8px 10px;background:rgba(239,68,68,0.08);border-radius:8px;border:1px solid rgba(239,68,68,0.3)">
              <strong>${s.badge || '✖'} ${s.name}:</strong> ${s.desc}
            </div>
          `).join('') : '<div style="font-size:0.85rem;color:var(--text-muted)">Không có Hung Sát đáng ngại tại cung này.</div>'}
        </div>
      `;
      document.getElementById('dict-modal').classList.add('open');
    },
    scrollToQiMenCard: (shortDir) => {
      const clean = shortDir.replace('Chính ', '');
      const el = document.getElementById(`qimen-card-${clean}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.remove('search-highlight-pulse');
        void el.offsetWidth;
        el.classList.add('search-highlight-pulse');
      }
    },
    loadSampleTeam: (type) => {
      if (type === 'startup') {
        currentState.teamMembers = [
          { name: 'Hoàng Minh Quân (Sáng Lập / Tech)', gender: 'male', date: '1990-10-24', time: '10:30' },
          { name: 'Nguyễn Thúy Vy (Tài Chính / Vốn)', gender: 'female', date: '1993-08-16', time: '14:20' },
          { name: 'Đặng Tuấn Anh (Tăng Trưởng / CMO)', gender: 'male', date: '1995-04-12', time: '08:00' },
          { name: 'Lê Bảo Trâm (Vận Hành / Gắn Kết)', gender: 'female', date: '1991-11-28', time: '16:45' }
        ];
        showToast('🚀 Đã nạp Đội Ngũ Startup Công Nghệ mẫu!');
      } else {
        currentState.teamMembers = [
          { name: 'Trần Văn Hưng (Chủ Tịch Đầu Tư)', gender: 'male', date: '1982-06-18', time: '09:15' },
          { name: 'Phạm Thị Mai (Kiểm Soát Ngân Khố)', gender: 'female', date: '1987-12-05', time: '11:30' },
          { name: 'Vũ Quốc Đạt (Giám Đốc Dự Án)', gender: 'male', date: '1989-03-22', time: '15:10' },
          { name: 'Bùi Thanh Hà (Đối Ngoại / Pháp Lý)', gender: 'female', date: '1994-09-09', time: '18:00' }
        ];
        showToast('💼 Đã nạp Đội Ngũ Kinh Doanh & Bất Động Sản mẫu!');
      }
      renderTeamSynergyUI();
    },
    changeAuspiciousEvent: (evKey) => {
      currentState.auspiciousEvent = evKey;
      renderAuspiciousDateSubTool();
    },
    changeAuspiciousMonth: (delta) => {
      let m = (currentState.auspiciousTargetMonth || 5) + delta;
      let y = currentState.auspiciousTargetYear || 2026;
      if (m > 12) { m = 1; y += 1; }
      else if (m < 1) { m = 12; y -= 1; }
      currentState.auspiciousTargetMonth = m;
      currentState.auspiciousTargetYear = y;
      renderAuspiciousDateSubTool();
    },
    setAuspiciousMonthYear: (y, m) => {
      currentState.auspiciousTargetYear = y;
      currentState.auspiciousTargetMonth = m;
      renderAuspiciousDateSubTool();
    },
    sendAIMessage: async (customText) => {
      const inp = document.getElementById('inp-ai-chat');
      const text = (customText || inp?.value || '').trim();
      if (!text || !currentState.bazi || !currentState.tuvi) return;
      if (inp) inp.value = '';

      currentState.aiChatHistory.push({ role: 'user', text });
      currentState.aiChatHistory.push({ role: 'assistant', text: '⏳ Đang liên kết Bát Tự &amp; Tử Vi để phân tích chuyên sâu cho bạn...' });
      renderAIChatAdvisorSubTool();

      try {
        const reply = await AdvancedToolsEngine.generateAIMetaphysicsAnswer(
          currentState.bazi,
          currentState.tuvi,
          text,
          currentState.geminiApiKey
        );
        currentState.aiChatHistory[currentState.aiChatHistory.length - 1].text = reply;
      } catch (err) {
        currentState.aiChatHistory[currentState.aiChatHistory.length - 1].text = '⚠️ Có lỗi xảy ra trong quá trình luận giải. Vui lòng thử lại!';
      }
      renderAIChatAdvisorSubTool();
    },
    askQuickAIPrompt: (promptText) => {
      App.sendAIMessage(promptText);
    },
    setGeminiApiKey: () => {
      const key = document.getElementById('inp-gemini-key')?.value.trim();
      currentState.geminiApiKey = key || '';
      showToast(key ? '🔑 Đã lưu Gemini API Key!' : 'ℹ️ Đã xóa API Key, dùng Engine Nội Tại.');
    },
    selectFaceShape: (shape) => {
      currentState.physioFaceShape = shape;
      renderPhysiognomySubTool();
    },
    setJournalRating: (stars) => {
      currentState.luckJournalRating = stars;
      renderLuckJournalSubTool();
    },
    saveJournalEntry: () => {
      const note = document.getElementById('inp-journal-note')?.value.trim() || '';
      const date = new Date().toISOString().slice(0, 10);
      const rating = currentState.luckJournalRating || 8;
      let entries = [];
      try {
        entries = JSON.parse(localStorage.getItem('hk_luck_journal_v1') || '[]');
      } catch (e) {}
      entries.unshift({ date, rating, note });
      entries = entries.slice(0, 60);
      try {
        localStorage.setItem('hk_luck_journal_v1', JSON.stringify(entries));
      } catch (e) {}
      renderLuckJournalSubTool();
      showToast('💾 Đã lưu nghiệm lý ngày hôm nay vào nhật ký!');
    },
    deleteJournalEntry: (idx) => {
      let entries = [];
      try {
        entries = JSON.parse(localStorage.getItem('hk_luck_journal_v1') || '[]');
      } catch (e) {}
      entries.splice(idx, 1);
      try {
        localStorage.setItem('hk_luck_journal_v1', JSON.stringify(entries));
      } catch (e) {}
      renderLuckJournalSubTool();
      showToast('✕ Đã xóa mục nhật ký.');
    },
    changeFloorplanDirection: (dir) => {
      currentState.floorplanDir = dir;
      renderFloorplanSubTool();
    },
    changeAstroGeoRegion: (reg) => {
      currentState.astroGeoRegion = reg;
      renderAstroGeoSubTool();
    },
    inspectProvince: (provId) => {
      currentState.astroGeoSelectedProv = provId;
      renderAstroGeoSubTool();
      const box = document.getElementById('prov-inspector-box');
      if (box) {
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    setWesternMasterZone: (zoneKey) => {
      currentState.westernMasterZone = zoneKey || 'all';
      renderWesternAstrologyTab();
    },
    selectWesternPlanet: (planetId) => {
      currentState.selectedWesternPlanetId = planetId;
      renderWesternAstrologyTab();
    },
    setWesternAspectFilter: (filterKey) => {
      currentState.westernAspectFilter = filterKey;
      renderWesternAstrologyTab();
    },
    setWesternStep4AspectFilter: (filterKey) => {
      currentState.westernStep4AspectFilter = filterKey || 'all';
      renderWesternAstrologyTab();
    },
    selectWesternAspectPair: (pairKey) => {
      currentState.westernSelectedAspectPair = pairKey || '';
      renderWesternAstrologyTab();
    },
    setWesternPlanetGroup: (groupKey) => {
      currentState.westernPlanetGroup = groupKey;
      renderWesternAstrologyTab();
    },
    setWesternHouseGroup: (groupKey) => {
      currentState.westernHouseGroup = groupKey;
      renderWesternAstrologyTab();
    },
    setWesternForecastMode: (mode) => {
      currentState.westernForecastMode = mode;
      renderWesternAstrologyTab();
    },
    changeWesternForecastDate: (dateStr) => {
      currentState.westernForecastDateStr = dateStr || null;
      renderWesternAstrologyTab();
    },
    shiftWesternForecastDate: (deltaDays) => {
      const baseStr = currentState.westernForecastDateStr;
      let dt = baseStr && /^\d{4}-\d{2}-\d{2}$/.test(baseStr)
        ? new Date(baseStr + 'T12:00:00')
        : new Date();
      dt = new Date(dt.getTime() + deltaDays * 86400000);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      currentState.westernForecastDateStr = `${y}-${m}-${d}`;
      renderWesternAstrologyTab();
    },
    setWesternForecastMonth: (m) => {
      currentState.westernForecastMonth = m;
      renderWesternAstrologyTab();
    },
    setWesternForecastYear: (yr) => {
      currentState.westernForecastYear = Number(yr) || 2026;
      renderWesternAstrologyTab();
    },
    setWesternAdvToolMode: (mode) => {
      currentState.westernAdvToolMode = mode || 'all';
      renderWesternAstrologyTab();
    },
    updateWesternSynastryPartner: () => {
      const nameVal = document.getElementById('wsyn-name')?.value?.trim() || 'Người Thương / Đối Tác';
      const dateVal = document.getElementById('wsyn-date')?.value || '1994-05-12';
      const timeVal = document.getElementById('wsyn-time')?.value || '14:20';
      const prevRel = currentState.westernSynastryPartner?.relationType || 'love';
      currentState.westernSynastryPartner = {
        name: nameVal,
        dateStr: dateVal,
        timeStr: timeVal,
        relationType: prevRel
      };
      renderWesternAstrologyTab();
      showToast(`💞 Đã cập nhật độ hợp Bản Đồ Sao với ${nameVal}!`);
    },
    setWesternSynastryRelationType: (relType) => {
      const nameVal = document.getElementById('wsyn-name')?.value?.trim() || currentState.westernSynastryPartner?.name || 'Người Thương / Đối Tác';
      const dateVal = document.getElementById('wsyn-date')?.value || currentState.westernSynastryPartner?.dateStr || '1994-05-12';
      const timeVal = document.getElementById('wsyn-time')?.value || currentState.westernSynastryPartner?.timeStr || '14:20';
      currentState.westernSynastryPartner = {
        name: nameVal,
        dateStr: dateVal,
        timeStr: timeVal,
        relationType: relType || 'love'
      };
      renderWesternAstrologyTab();
      const labelMap = { love: '💞 Tình Yêu & Hẹn Hò', marriage: '💍 Vợ Chồng Hôn Nhân (Sao Juno)', business: '🤝 Đối Tác Kinh Doanh' };
      showToast(`🎯 Đã chuyển chế độ đọ Bản Đồ Sao sang: ${labelMap[relType] || ''}!`);
    },
    loadWesternSynastrySample: (type) => {
      if (type === 'fromSynTab') {
        const synName = document.getElementById('syn-name')?.value?.trim() || 'Đối Tác Tab Hợp Hôn';
        const synDate = document.getElementById('syn-date')?.value || '1992-08-16';
        const synTime = document.getElementById('syn-time')?.value || '15:30';
        const synMode = document.getElementById('syn-mode')?.value || 'marriage';
        currentState.westernSynastryPartner = {
          name: synName,
          dateStr: synDate,
          timeStr: synTime,
          relationType: synMode === 'business' ? 'business' : 'marriage'
        };
        renderWesternAstrologyTab();
        showToast(`🔄 Đã đồng bộ thông tin của "${synName}" từ Tab Hợp Hôn!`);
      } else if (type === 'business') {
        currentState.westernSynastryPartner = {
          name: 'Lê Hoàng Minh (Cổ Đông Chiến Lược)',
          dateStr: '1989-11-18',
          timeStr: '09:30',
          relationType: 'business'
        };
        renderWesternAstrologyTab();
        showToast('💼 Đã nạp mẫu Đối Tác Kinh Doanh để đọ Bản Đồ Sao!');
      } else {
        currentState.westernSynastryPartner = {
          name: 'Trần Ngọc Lan (Bạn Đời)',
          dateStr: '1992-08-16',
          timeStr: '15:30',
          relationType: 'marriage'
        };
        renderWesternAstrologyTab();
        showToast('💍 Đã nạp mẫu Vợ/Chồng để đọ Bản Đồ Sao!');
      }
    },
    loadWesternSynastryFromVault: (vaultIdx) => {
      const vList = typeof getVaultList === 'function' ? getVaultList() : [];
      const vp = vList[Number(vaultIdx)];
      if (!vp) return;
      currentState.westernSynastryPartner = {
        name: vp.name || 'Hồ Sơ Đã Lưu',
        dateStr: vp.date || '1992-08-16',
        timeStr: vp.time || '12:00',
        relationType: currentState.westernSynastryPartner?.relationType || 'love'
      };
      renderWesternAstrologyTab();
      showToast(`🗂️ Đã nạp hồ sơ "${vp.name}" từ Tủ Hồ Sơ vào Bánh Xe Đôi!`);
    },
    setWesternAstroGeoFilter: (region) => {
      currentState.westernAstroGeoFilter = region || 'all';
      renderWesternAstrologyTab();
    },
    setWesternHourFilter: (period) => {
      currentState.westernHourFilter = period || 'all';
      renderWesternAstrologyTab();
    },
    setBaziStepView: (stepKey) => {
      currentState.baziStepView = stepKey || 'all';
      applyBaziStepView();
    },
    setBaziSchoolsStepView: (viewKey) => {
      currentState.baziSchoolsStepView = viewKey || 'all';
      applyBaziSchoolsStepView();
    },
    setTuViStepView: (stepKey) => {
      currentState.tuviStepView = stepKey || 'all';
      applyTuViStepView();
      if (stepKey === 'all' || stepKey === 'step1') {
        setTimeout(() => drawTuViSvgOverlay(), 40);
      }
    },
    setSynthesisMasterView: (viewKey) => {
      currentState.synthesisMasterView = viewKey || 'all';
      applySynthesisMasterView();
    },
    setCuuDieuYear: (yr) => {
      currentState.cuuDieuYear = Number(yr) || 2026;
      renderEasternMasterSuite();
      showToast(`🕯️ Đã cập nhật Sao Cửu Diệu, Hạn Niên & Tuổi Xông Đất sang năm ${currentState.cuuDieuYear}!`);
    },
    filterSubToolsByCategory: (catKey, btnEl) => {
      const cat = catKey || 'all';
      document.querySelectorAll('#subtool-category-filter button').forEach(btn => {
        const isAct = (btn.dataset.catfilter && btn.dataset.catfilter === cat) || (btnEl && btn === btnEl);
        btn.classList.toggle('active', isAct);
      });
      const subBtns = Array.from(document.querySelectorAll('#tools-subtab-bar [data-subtool]'));
      let firstVisibleBtn = null;
      let activeStillVisible = false;
      subBtns.forEach(btn => {
        const match = cat === 'all' || btn.dataset.cat === cat;
        btn.style.display = match ? '' : 'none';
        if (match && !firstVisibleBtn) firstVisibleBtn = btn;
        if (match && btn.classList.contains('active')) activeStillVisible = true;
      });
      if (!activeStillVisible && firstVisibleBtn) {
        firstVisibleBtn.click();
      }
    },
    setEasternMasterToolMode: (mode) => {
      currentState.easternMasterMode = mode || 'luban';
      renderEasternMasterSuite();
    },
    setLoanDauCatFilter: (catKey) => {
      currentState.loanDauCatFilter = catKey || 'all';
      renderEasternMasterSuite();
    },
    setQiMenDateTime: (dateStr, hourVal) => {
      if (dateStr) currentState.qimenTargetDate = dateStr;
      if (hourVal !== null && hourVal !== undefined && hourVal !== '') {
        currentState.qimenTargetHour = parseInt(hourVal, 10);
      }
      renderQiMenSubTool();
      showToast('⛩️ Đã cập nhật Bàn Kỳ Môn Độn Giáp theo Thời Gian bạn chọn!');
    },
    resetQiMenToNow: () => {
      currentState.qimenTargetDate = null;
      currentState.qimenTargetHour = null;
      renderQiMenSubTool();
      showToast('⚡ Đã đưa Bàn Kỳ Môn Độn Giáp về Ngày & Giờ hiện tại!');
    },
    setLuBanLength: (mm) => {
      currentState.lubanLengthMm = Math.max(10, Number(mm) || 810);
      renderEasternMasterSuite();
      showToast(`📏 Đã tra Thước Lỗ Ban cho kích thước ${currentState.lubanLengthMm}mm (${(currentState.lubanLengthMm / 10).toFixed(1)}cm)!`);
    },
    setBuildHouseYear: (yr) => {
      currentState.buildHouseYear = Number(yr) || 2026;
      renderEasternMasterSuite();
      showToast(`🏡 Đã kiểm tra tuổi xây nhà năm ${currentState.buildHouseYear}!`);
    },
    setXuanKongConfig: (period, dirKey) => {
      if (period) currentState.xkPeriod = Number(period);
      if (dirKey) {
        currentState.xkDirKey = dirKey;
        if (currentState.xkExtraOpts) {
          delete currentState.xkExtraOpts.mountainKey;
          delete currentState.xkExtraOpts.compassDeg;
        }
      }
      renderEasternMasterSuite();
    },
    setXuanKongSubMode: (subMode) => {
      currentState.xkSubMode = subMode || 'all';
      renderEasternMasterSuite();
    },
    setXuanKongMountain: (mountainKey) => {
      if (!currentState.xkExtraOpts) currentState.xkExtraOpts = {};
      currentState.xkExtraOpts.mountainKey = mountainKey;
      delete currentState.xkExtraOpts.compassDeg;
      renderEasternMasterSuite();
      showToast(`🧭 Đã lập bàn Huyền Không Vi Tinh cho Sơn Hướng: ${mountainKey}!`);
    },
    setXuanKongDegree: (degVal) => {
      if (!currentState.xkExtraOpts) currentState.xkExtraOpts = {};
      const num = parseFloat(degVal);
      if (!isNaN(num)) {
        currentState.xkExtraOpts.compassDeg = ((num % 360) + 360) % 360;
      }
      renderEasternMasterSuite();
      showToast(`📐 Đã phân tích Huyền Không Vi Tinh tại độ số ${currentState.xkExtraOpts.compassDeg || 180}°!`);
    },
    setXuanKongTimeTransit: (yr, lunarM) => {
      if (!currentState.xkExtraOpts) currentState.xkExtraOpts = {};
      if (yr) currentState.xkExtraOpts.transitYear = parseInt(yr, 10);
      if (lunarM) currentState.xkExtraOpts.transitLunarMonth = parseInt(lunarM, 10);
      renderEasternMasterSuite();
    },
    setXuanKongRoomPlacement: (roomKey, dirVal) => {
      if (!currentState.xkExtraOpts) currentState.xkExtraOpts = {};
      if (!currentState.xkExtraOpts.roomPlacements) currentState.xkExtraOpts.roomPlacements = {};
      currentState.xkExtraOpts.roomPlacements[roomKey] = dirVal;
      renderEasternMasterSuite();
      showToast(`🛋️ Đã cập nhật chẩn đoán vị trí phòng tại cung ${dirVal}!`);
    },
    toggleLoanDauItem: (itemId) => {
      const cur = Array.isArray(currentState.loanDauSelectedIds)
        ? [...currentState.loanDauSelectedIds]
        : ['no_hau', 'xuyen_tam', 'xa_ngang'];
      const idx = cur.indexOf(itemId);
      if (idx >= 0) {
        if (cur.length > 1) cur.splice(idx, 1);
      } else {
        cur.push(itemId);
      }
      currentState.loanDauSelectedIds = cur;
      renderEasternMasterSuite();
    },
    setTamHopWaterDir: (dir) => {
      currentState.waterHouseDir = dir || 'Nam';
      renderEasternMasterSuite();
    },
    castNewLucHao: (topic) => {
      if (topic) currentState.lucHaoTopic = topic;
      currentState.lucHaoSeed = (currentState.lucHaoSeed || 108) + 17;
      renderEasternMasterSuite();
      showToast('🪙 Đã gieo quẻ Lục Hào Văn Vương mới!');
    },
    setPalmistryConfig: (handEl, palmFeat) => {
      if (handEl) currentState.palmHandEl = handEl;
      if (palmFeat) currentState.palmFeature = palmFeat;
      renderEasternMasterSuite();
      renderPalmistryMasterTab();
    },
    setPalmStepView: (stepKey) => {
      currentState.palmStepView = stepKey || 'all';
      renderPalmistryMasterTab();
    },
    setPalmHandSide: (side) => {
      currentState.palmHandSide = side === 'right' ? 'right' : 'left';
      renderPalmistryMasterTab();
      showToast(currentState.palmHandSide === 'right'
        ? '✋ Đã chuyển sang đồ hình Lòng Bàn Tay Phải (Hậu Thiên — Thực Tế & Hiện Tại)!'
        : '🤚 Đã chuyển sang đồ hình Lòng Bàn Tay Trái (Tiên Thiên — Thiên Phú & Gốc Mệnh)!');
    },
    setPalmHandComparison: (compKey) => {
      currentState.palmHandComparisonKey = compKey || 'right_better';
      renderPalmistryMasterTab();
      showToast('⚖️ Đã cập nhật luận giải Song Chưởng Đối Chiếu (Tiên Thiên vs Hậu Thiên)!');
    },
    selectPalmSvgZone: (zoneId) => {
      currentState.palmZoneId = zoneId || 'line_heart';
      renderPalmistryMasterTab();
    },
    setPalmQuizOption: (qKey, val) => {
      if (!currentState.palmQuizState) currentState.palmQuizState = {};
      currentState.palmQuizState[qKey] = val;
      renderPalmistryMasterTab();
    },
    loadPalmQuizPreset: (presetKey) => {
      if (presetKey === 'default_balanced') {
        currentState.palmQuizState = {};
        currentState.palmQuizGroupFilter = 'all';
        renderPalmistryMasterTab();
        showToast('🔄 Đã đặt lại bộ 12 tiêu chí khám bàn tay về mặc định!');
        return;
      }
      if (typeof AdvancedToolsEngine !== 'undefined' && AdvancedToolsEngine.analyzePalmistryHand && currentState.bazi) {
        const tmp = AdvancedToolsEngine.analyzePalmistryHand(currentState.bazi, currentState.tuvi, currentState.palmHandEl || 'Mộc', currentState.palmFeature || 'm_palm', {});
        const pObj = tmp && tmp.palmQuizPresets && tmp.palmQuizPresets[presetKey];
        if (pObj && pObj.quiz) {
          currentState.palmQuizState = { ...pObj.quiz };
          renderPalmistryMasterTab();
          showToast(`${pObj.icon || '✨'} Đã nạp mẫu tướng tay: ${pObj.label}!`);
          return;
        }
      }
      renderPalmistryMasterTab();
    },
    setPalmQuizGroupFilter: (groupId) => {
      currentState.palmQuizGroupFilter = groupId || 'all';
      renderPalmistryMasterTab();
    },
    resetPalmQuiz: () => {
      currentState.palmQuizState = {};
      currentState.palmQuizGroupFilter = 'all';
      renderPalmistryMasterTab();
      showToast('🔄 Đã đặt lại bộ 12 tiêu chí khám bàn tay về mặc định!');
    },
    setPalmHoaTayCount: (count) => {
      currentState.palmHoaTayCount = Number(count);
      currentState.palmFingerWhorlMap = null;
      renderPalmistryMasterTab();
      showToast(`🌀 Đã luận giải tướng số cho người có ${count} Hoa Tay!`);
    },
    togglePalmFingerWhorl: (idx) => {
      const i = Number(idx);
      if (isNaN(i) || i < 0 || i > 9) return;
      if (!Array.isArray(currentState.palmFingerWhorlMap) || currentState.palmFingerWhorlMap.length !== 10) {
        const curCount = currentState.palmHoaTayCount !== undefined ? Number(currentState.palmHoaTayCount) : 5;
        currentState.palmFingerWhorlMap = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => k < curCount);
      }
      currentState.palmFingerWhorlMap[i] = !currentState.palmFingerWhorlMap[i];
      currentState.palmHoaTayCount = currentState.palmFingerWhorlMap.filter(Boolean).length;
      renderPalmistryMasterTab();
      showToast(`🖐️ Đã cập nhật Đẩu • Ký 10 Ngón Tay (Tổng: ${currentState.palmHoaTayCount} Hoa Tay)!`);
    },
    setPalmWarningMark: (wKey) => {
      currentState.palmWarningMarkKey = wKey || 'island';
      renderPalmistryMasterTab();
    },
    setPalmInspectAge: (ageVal) => {
      currentState.palmInspectAge = Math.max(18, Math.min(75, Number(ageVal) || 35));
      renderPalmistryMasterTab();
    },
    setPalmTcmColor: (cKey) => {
      currentState.palmTcmColorKey = cKey || 'pink_healthy';
      renderPalmistryMasterTab();
    },
    setPalmMoleConfig: (posKey, typeKey) => {
      if (posKey) currentState.palmMolePos = posKey;
      if (typeKey) currentState.palmMoleType = typeKey;
      renderPalmistryMasterTab();
    },
    setNumerologySectionMode: (mode) => {
      currentState.numerologySectionMode = mode || 'all';
      renderNumerologySubTool();
    },
    updateNumerologyExtraOpts: (key, val) => {
      if (!currentState.numerologyExtraOpts) currentState.numerologyExtraOpts = {};
      currentState.numerologyExtraOpts[key] = val;
      renderNumerologySubTool();
    },
    updateNumerologyPartner: () => {
      if (!currentState.numerologyExtraOpts) currentState.numerologyExtraOpts = {};
      const pNameEl = document.getElementById('num-partner-name');
      const pDateEl = document.getElementById('num-partner-date');
      if (pNameEl) currentState.numerologyExtraOpts.partnerName = pNameEl.value.trim() || 'Người thương / Đối tác';
      if (pDateEl && pDateEl.value) {
        const parts = pDateEl.value.split('-');
        if (parts.length === 3) {
          currentState.numerologyExtraOpts.partnerYear = parseInt(parts[0], 10);
          currentState.numerologyExtraOpts.partnerMonth = parseInt(parts[1], 10);
          currentState.numerologyExtraOpts.partnerDay = parseInt(parts[2], 10);
        }
      }
      renderNumerologySubTool();
      showToast('💞 Đã cập nhật phân tích Độ Hợp Thần Số Học Đôi Lứa & Đối Tác!');
    },
    updateNumerologyHouseBank: () => {
      if (!currentState.numerologyExtraOpts) currentState.numerologyExtraOpts = {};
      const hEl = document.getElementById('num-house-addr');
      const bEl = document.getElementById('num-bank-acc');
      if (hEl && hEl.value.trim()) currentState.numerologyExtraOpts.houseNumber = hEl.value.trim();
      if (bEl && bEl.value.trim()) currentState.numerologyExtraOpts.bankNumber = bEl.value.trim();
      renderNumerologySubTool();
      showToast('🏠 Đã chấm điểm năng lượng Số Nhà & Số Tài Khoản Ngân Hàng!');
    },
    setDynamicBaziDaiVan: (dvIdx) => {
      if (!currentState.bazi || !currentState.bazi.luckPillars) return;
      currentState.selectedDaiVanIndex = Number(dvIdx);
      const targetDV = currentState.bazi.luckPillars.daiVanList.find(d => d.index === currentState.selectedDaiVanIndex);
      if (targetDV) {
        currentState.selectedLuuNienYear = targetDV.luuNien.some(l => l.year === 2026) ? 2026 : targetDV.luuNien[0].year;
      }
      renderLuckPillars(currentState.bazi.luckPillars);
      renderBaziDynamicAndExtraInfoUI(currentState.bazi);
      showToast(`🌊 Đã đồng bộ sang Đại Vận ${targetDV ? `${targetDV.can} ${targetDV.chi} (${targetDV.ageFrom}–${targetDV.ageTo}t)` : ''}!`);
    },
    setDynamicBaziYear: (yr) => {
      if (!currentState.bazi || !currentState.bazi.luckPillars) return;
      const numYr = Number(yr);
      const matchDV = currentState.bazi.luckPillars.daiVanList.find(d => d.luuNien.some(l => l.year === numYr));
      if (matchDV) {
        currentState.selectedDaiVanIndex = matchDV.index;
      }
      currentState.selectedLuuNienYear = numYr;
      renderLuckPillars(currentState.bazi.luckPillars);
      renderBaziDynamicAndExtraInfoUI(currentState.bazi);
      showToast(`📅 Đã đồng bộ sang Năm Lưu Niên ${numYr}!`);
    },
    toggleFiveGodsEncycCollapse: () => {
      currentState.isFiveGodsEncycExpanded = !currentState.isFiveGodsEncycExpanded;
      renderFiveGodsEncyclopediaUI(currentState.bazi);
    },
    toggleGiaoVanBox: () => {
      currentState.isGiaoVanExpanded = !currentState.isGiaoVanExpanded;
      if (currentState.bazi?.luckPillars) {
        renderLuckPillars(currentState.bazi.luckPillars);
      }
    },
    selectBaziSchoolFromMatrix: (schoolId) => {
      currentState.selectedBaziSchoolId = schoolId || 'all';
      renderSixBaziSchools();
      document.getElementById('bazi-schools-filter-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('📚 Đã chuyển tới trường phái Bát Tự bạn chọn!');
    },
    toggleAllBaziSchoolsSections: () => {
      currentState.allBaziSchoolSectionsExpanded = !currentState.allBaziSchoolSectionsExpanded;
      renderSixBaziSchools();
      showToast(currentState.allBaziSchoolSectionsExpanded
        ? '📖 Đã mở rộng toàn bộ 6 mục chi tiết của các trường phái!'
        : '🔼 Đã thu gọn bớt các mục chi tiết!');
    },
    setTuViActiveDaiHan: (chiIdx) => {
      if (!currentState.tuvi) return;
      currentState.tuviActiveDaiHanChi = Number(chiIdx);
      currentState.selectedPalaceChiIdx = Number(chiIdx);
      renderTuViTab(currentState.tuvi, currentState.synthesis);
      const dhP = currentState.tuvi.palaces[Number(chiIdx)];
      showToast(`🌊 Đã chọn Đại Hạn ${dhP ? `${dhP.daiHan}–${dhP.daiHan + 9} tuổi tại Cung ${dhP.name} (${dhP.can} ${dhP.chi})` : ''}!`);
    },
    setTuViActiveYear: (yr) => {
      if (!currentState.tuvi) return;
      currentState.tuviActiveYear = Number(yr);
      currentState.selectedLuuNienYear = Number(yr);
      renderTuViTab(currentState.tuvi, currentState.synthesis);
      showToast(`🎯 Đã đồng bộ Bàn Tử Vi & 17 Chuyên Đề sang Năm Lưu Niên ${yr}!`);
    },
    selectAndScrollToPalace: (chiIdx) => {
      if (!currentState.tuvi) return;
      currentState.selectedPalaceChiIdx = Number(chiIdx);
      currentState.selectedPalaceFilter = 'selected';
      if (currentState.tuviStepView && currentState.tuviStepView !== 'all' && currentState.tuviStepView !== 'step2') {
        currentState.tuviStepView = 'all';
      }
      renderTuViTab(currentState.tuvi, currentState.synthesis);
      setTimeout(() => {
        const targetEl = document.getElementById(`palace-card-anchor-${chiIdx}`) || document.getElementById('tuvi-12palaces-detail');
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
      const p = currentState.tuvi.palaces[Number(chiIdx)];
      if (p) showToast(`🏛️ Đã mở chi tiết Cung ${p.name} (${p.can} ${p.chi})!`);
    },
    toggleAllPalaceLayers: () => {
      currentState.allPalaceLayersExpanded = !currentState.allPalaceLayersExpanded;
      renderDeep12Palaces();
      showToast(currentState.allPalaceLayersExpanded
        ? '📂 Đã bung toàn bộ 6 tầng học thuật chuyên sâu!'
        : '🔼 Đã thu gọn 6 tầng học thuật!');
    },
    selectTuViSchoolFromMatrix: (schoolId) => {
      currentState.selectedTuViSchoolId = schoolId || 'all';
      currentState.allTuViSchoolSectionsExpanded = true;
      renderDeepTuViSchools();
      document.getElementById('tuvi-school-filter')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('🏛️ Đã chuyển tới trường phái Tử Vi bạn chọn!');
    },
    toggleAllTuViSchoolsSections: () => {
      currentState.allTuViSchoolSectionsExpanded = currentState.allTuViSchoolSectionsExpanded === false ? true : false;
      renderDeepTuViSchools();
      showToast(currentState.allTuViSchoolSectionsExpanded
        ? '📂 Đã mở rộng chi tiết 5 trường phái Tử Vi!'
        : '🔼 Đã thu gọn chi tiết 5 trường phái Tử Vi (chỉ giữ Sơ đồ trực quan)!');
    },
    setSynastrySectionFilter: (secId) => {
      currentState.synastrySectionFilter = secId || 'all';
      renderSynastryTab();
    },
    swapSynastryRoles: () => {
      const inpName1 = document.getElementById('inp-name');
      const inpGender1 = document.getElementById('inp-gender');
      const inpDate1 = document.getElementById('inp-date');
      const inpTime1 = document.getElementById('inp-time');

      const synName2 = document.getElementById('syn-name');
      const synGender2 = document.getElementById('syn-gender');
      const synDate2 = document.getElementById('syn-date');
      const synTime2 = document.getElementById('syn-time');

      if (!inpName1 || !synName2) return;

      const tmpName = inpName1.value;
      const tmpGender = inpGender1 ? inpGender1.value : 'male';
      const tmpDate = inpDate1 ? inpDate1.value : '1988-06-15';
      const tmpTime = inpTime1 ? inpTime1.value : '09:30';

      inpName1.value = synName2.value || 'Người Thứ 2';
      if (inpGender1 && synGender2) inpGender1.value = synGender2.value;
      if (inpDate1 && synDate2) inpDate1.value = synDate2.value;
      if (inpTime1 && synTime2) inpTime1.value = synTime2.value;

      synName2.value = tmpName || 'Người Thứ 1';
      if (synGender2) synGender2.value = tmpGender;
      if (synDate2) synDate2.value = tmpDate;
      if (synTime2) synTime2.value = tmpTime;

      runAnalysis();
      showToast('🔄 Đã đổi chiều Người 1 ↔ Người 2 và cập nhật toàn bộ luận giải!');
    },
    loadSynastrySample: (sampleType) => {
      const synName = document.getElementById('syn-name');
      const synGender = document.getElementById('syn-gender');
      const synDate = document.getElementById('syn-date');
      const synTime = document.getElementById('syn-time');
      const synMode = document.getElementById('syn-mode');

      if (sampleType === 'business') {
        if (synName) synName.value = 'Lê Hoàng Minh (Cổ Đông Chiến Lược)';
        if (synGender) synGender.value = 'male';
        if (synDate) synDate.value = '1989-11-18';
        if (synTime) synTime.value = '09:30';
        if (synMode) synMode.value = 'business';
        document.querySelectorAll('#synastry-subtab-bar .school-tab-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.synmode === 'business');
        });
      } else {
        if (synName) synName.value = 'Trần Ngọc Lan (Phối Ngẫu)';
        if (synGender) synGender.value = 'female';
        if (synDate) synDate.value = '1992-08-16';
        if (synTime) synTime.value = '15:30';
        if (synMode) synMode.value = 'marriage';
        document.querySelectorAll('#synastry-subtab-bar .school-tab-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.synmode === 'marriage');
        });
      }
      renderSynastryTab();
      showToast(sampleType === 'business'
        ? '💼 Đã nạp mẫu Đọ Lá Số Đối Tác Kinh Doanh!'
        : '💍 Đã nạp mẫu Đọ Lá Số Hợp Hôn Vợ Chồng!');
    },
    addFamilyMember: () => {
      const nameEl = document.getElementById('fam-add-name');
      const roleEl = document.getElementById('fam-add-role');
      const genderEl = document.getElementById('fam-add-gender');
      const dateEl = document.getElementById('fam-add-date');
      const timeEl = document.getElementById('fam-add-time');

      const name = nameEl ? nameEl.value.trim() : '';
      if (!name) {
        showToast('⚠️ Vui lòng nhập Họ tên thành viên gia đình cần thêm!');
        return;
      }
      const role = roleEl ? roleEl.value : '👶 Con cái';
      const gender = genderEl ? genderEl.value : 'female';
      const date = dateEl && dateEl.value ? dateEl.value : '2018-06-15';
      const time = timeEl && timeEl.value ? timeEl.value : '08:30';

      let list = [];
      try {
        list = JSON.parse(localStorage.getItem('hk_family_members_v1') || '[]');
        if (!Array.isArray(list)) list = [];
      } catch (e) { list = []; }

      if (list.length === 0) {
        const vList = getVaultList();
        if (vList.length > 1) {
          list = vList.map((vp, idx) => ({
            name: vp.name,
            role: idx === 0 ? '💍 Vợ / Chồng' : '👶 Con cái / Người thân',
            gender: vp.gender || 'female',
            date: vp.date || '1990-01-01',
            time: vp.time || '12:00'
          }));
        } else {
          list = [
            { name: 'Trần Ngọc Lan', role: '💍 Vợ / Chồng', gender: 'female', date: '1988-08-16', time: '15:30' },
            { name: 'Nguyễn Minh Khôi', role: '👦 Con trai', gender: 'male', date: '2016-04-12', time: '09:15' }
          ];
        }
      }

      list.push({ name, role, gender, date, time });
      try {
        localStorage.setItem('hk_family_members_v1', JSON.stringify(list));
      } catch (e) {}

      if (nameEl) nameEl.value = '';
      renderFamilyHarmonyMatrixUI();
      showToast(`👨‍👩‍👧‍👦 Đã thêm "${name}" (${role}) vào Ma Trận Gia Đình!`);
    },
    removeFamilyMember: (idx) => {
      let list = [];
      try {
        list = JSON.parse(localStorage.getItem('hk_family_members_v1') || '[]');
        if (!Array.isArray(list)) list = [];
      } catch (e) { list = []; }

      if (list.length === 0) {
        list = [
          { name: 'Trần Ngọc Lan', role: '💍 Vợ / Chồng', gender: 'female', date: '1988-08-16', time: '15:30' },
          { name: 'Nguyễn Minh Khôi', role: '👦 Con trai', gender: 'male', date: '2016-04-12', time: '09:15' }
        ];
      }

      if (idx >= 0 && idx < list.length) {
        const removed = list.splice(idx, 1)[0];
        try {
          localStorage.setItem('hk_family_members_v1', JSON.stringify(list));
        } catch (e) {}
        renderFamilyHarmonyMatrixUI();
        showToast(`🗑️ Đã xóa "${removed.name}" khỏi Ma Trận Gia Đình.`);
      }
    },
    loadSampleFamily: (preset) => {
      let list = [];
      if (preset === 'threeGen') {
        list = [
          { name: 'Nguyễn Văn Phúc (Ông Nội)', role: '👴👵 Bố / Mẹ', gender: 'male', date: '1962-03-18', time: '07:30' },
          { name: 'Trần Ngọc Lan (Vợ)', role: '💍 Vợ / Chồng', gender: 'female', date: '1990-08-16', time: '15:30' },
          { name: 'Nguyễn Minh Khôi (Con trai lớn)', role: '👦 Con trai', gender: 'male', date: '2016-04-12', time: '09:15' },
          { name: 'Nguyễn Bảo Ngọc (Con gái út)', role: '👧 Con gái', gender: 'female', date: '2020-10-25', time: '14:20' }
        ];
      } else if (preset === 'vault') {
        try { localStorage.removeItem('hk_family_members_v1'); } catch (e) {}
        renderFamilyHarmonyMatrixUI();
        showToast('🗂️ Đã đồng bộ danh sách gia đình trực tiếp từ Tủ Hồ Sơ!');
        return;
      } else {
        list = [
          { name: 'Trần Ngọc Lan (Vợ)', role: '💍 Vợ / Chồng', gender: 'female', date: '1990-08-16', time: '15:30' },
          { name: 'Nguyễn Minh Khôi (Con trai đầu)', role: '👦 Con trai', gender: 'male', date: '2016-04-12', time: '09:15' },
          { name: 'Nguyễn Minh Châu (Con gái út)', role: '👧 Con gái', gender: 'female', date: '2019-11-08', time: '10:30' }
        ];
      }
      try {
        localStorage.setItem('hk_family_members_v1', JSON.stringify(list));
      } catch (e) {}
      renderFamilyHarmonyMatrixUI();
      showToast('👨‍👩‍👧‍👦 Đã nạp bộ dữ liệu Ma Trận Gia Đình mẫu!');
    },
    setCalendarViewSection: (secKey) => {
      currentState.calendarSectionFilter = secKey || 'all';
      renderCalendarTab();
    },
    selectCalendarMonthUnified: (monthOrder) => {
      const mOrd = Math.max(1, Math.min(12, Number(monthOrder) || 9));
      currentState.selectedBaziMonthOrder = mOrd;
      currentState.selectedTuViMonthOrder = mOrd;
      currentState.selectedCalendarSolarMonth = (mOrd % 12) + 1;
      renderCalendarTab();
      showToast(`🗓️ Đã đồng bộ Lịch & Trạch Nhật sang Tháng ${mOrd} (Tương ứng Tháng ${currentState.selectedCalendarSolarMonth} Dương Lịch)!`);
    },
    selectCalendarSolarMonth: (solarMonth) => {
      const sm = Math.max(1, Math.min(12, Number(solarMonth) || 10));
      currentState.selectedCalendarSolarMonth = sm;
      const mOrd = sm === 1 ? 12 : sm - 1;
      currentState.selectedBaziMonthOrder = mOrd;
      currentState.selectedTuViMonthOrder = mOrd;
      renderCalendarTab();
      showToast(`📅 Đã chuyển Tờ Lịch 30 Ngày & Trạch Nhật sang Tháng ${sm} Dương Lịch!`);
    },
    inspectSpecificCalendarDate: (isoDateStr) => {
      if (!isoDateStr) return;
      currentState.calendarInspectDateStr = isoDateStr;
      const parts = isoDateStr.split('-').map(Number);
      if (parts[1]) {
        currentState.selectedCalendarSolarMonth = parts[1];
      }
      if (currentState.calendarSectionFilter && currentState.calendarSectionFilter !== 'all' && currentState.calendarSectionFilter !== 'sec-grid-inspector') {
        currentState.calendarSectionFilter = 'all';
      }
      renderCalendarTab();
      document.getElementById('cal-inspect-date')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast(`🔍 Đã mở thẩm định chi tiết cho ngày ${isoDateStr.split('-').reverse().join('/')}!`);
    },
    runCustomDateInspector: () => {
      const dEl = document.getElementById('cal-inspect-date');
      const hEl = document.getElementById('cal-inspect-hour');
      if (dEl && dEl.value) {
        currentState.calendarInspectDateStr = dEl.value;
        const parts = dEl.value.split('-').map(Number);
        if (parts[0] && document.getElementById('cal-target-year')) {
          document.getElementById('cal-target-year').value = String(parts[0]);
        }
        if (parts[1]) {
          currentState.selectedCalendarSolarMonth = parts[1];
        }
      }
      if (hEl && hEl.value !== undefined) {
        currentState.calendarInspectHour = Number(hEl.value);
      }
      renderCalendarTab();
      showToast('🎯 Đã chấm điểm chi tiết Ngày & Giờ bạn chọn trên cả 3 tầng Bát Tự • Tử Vi • 12 Trực!');
    },
    jumpToCurrentCalendarMonth: () => {
      const now = new Date();
      const curSolarMonth = now.getMonth() + 1;
      const curMonthOrder = curSolarMonth === 1 ? 12 : curSolarMonth - 1;
      currentState.selectedCalendarSolarMonth = curSolarMonth;
      currentState.selectedBaziMonthOrder = curMonthOrder;
      currentState.selectedTuViMonthOrder = curMonthOrder;
      renderCalendarTab();
      showToast(`📍 Đã nhảy tới Tháng ${curSolarMonth} Dương Lịch (Tháng ${curMonthOrder} Tiết Khí)!`);
    },
    setDailyLuckDate: (isoDateStr) => {
      if (!isoDateStr) return;
      currentState.dailyCustomDate = isoDateStr;
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
      showToast(`☀️ Đã chuyển Bản Tin Vận Khí sang ngày ${isoDateStr.split('-').reverse().join('/')}!`);
    },
    shiftDailyLuckDate: (deltaDays) => {
      const baseStr = currentState.dailyCustomDate;
      let dt = baseStr && /^\d{4}-\d{2}-\d{2}$/.test(baseStr)
        ? new Date(baseStr + 'T12:00:00')
        : new Date();
      dt = new Date(dt.getTime() + (Number(deltaDays) || 0) * 86400000);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      currentState.dailyCustomDate = `${y}-${m}-${d}`;
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
      showToast(`☀️ Đã xem Vận Khí ngày ${d}/${m}/${y}!`);
    },
    resetDailyLuckToToday: () => {
      currentState.dailyCustomDate = null;
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
      showToast('📍 Đã đưa Bản Tin Vận Khí về ngày Hôm Nay!');
    },
    selectDailyHour: (chiIdx) => {
      currentState.dailySelectedHourChiIdx = Number(chiIdx);
      currentState.isDailyExpanded = true;
      renderDailyPersonalBanner();
    },
    toggleDaily7DaysStrip: () => {
      currentState.isDaily7DaysOpen = currentState.isDaily7DaysOpen === false ? true : false;
      renderDailyPersonalBanner();
    },
    openDossierModal,
    closeDossierModal,
    openChartLibrary,
    closeChartLibrary,
    loadProfileAndCloseLibrary,
    deleteFromLibrary,
    openSearchModal,
    closeSearchModal,
    selectSearchResult,
    toggleTheme,
    changeFontSize,
    switchTab: (tabId) => {
      const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
      if (btn) {
        btn.click();
        document.querySelector('.main-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };
})();

document.addEventListener('DOMContentLoaded', App.init);

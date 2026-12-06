// =========================================================================
// VOCAFLOW 03-AUTH.JS (v1.0-4 Build 363)
// Authentication, Cloud Sync, Community, Profiles & Social Network
// =========================================================================

    // =========================================================================
    // AVATAR CROPPER & FRAMING ENGINE (v0.10.9-44)
    // =========================================================================
    let avatarCropperState = {
      image: null,
      zoom: 1.0,
      panX: 0,
      panY: 0,
      rotation: 0,
      isDragging: false,
      startX: 0,
      startY: 0,
      canvasSize: 280,
      cropRadius: 115
    };

    function handleAvatarFileUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WebP, GIF)!');
        return;
      }

      const reader = new FileReader();
      reader.onload = function(evt) {
        openAvatarCropperModal(evt.target.result);
      };
      reader.readAsDataURL(file);
      event.target.value = '';
    }

    function openAvatarCropperModal(imageDataUrl) {
      const img = new Image();
      img.onload = function() {
        avatarCropperState.image = img;
        avatarCropperState.zoom = 1.0;
        avatarCropperState.panX = 0;
        avatarCropperState.panY = 0;
        avatarCropperState.rotation = 0;
        avatarCropperState.isDragging = false;

        const slider = document.getElementById('avatar-crop-zoom-slider');
        if (slider) slider.value = '1.0';
        const label = document.getElementById('avatar-crop-zoom-label');
        if (label) label.textContent = '1.0x';

        initAvatarCropperEvents();
        openModal('modal-avatar-cropper');
        setTimeout(() => {
          drawAvatarCropCanvas();
        }, 50);
      };
      img.src = imageDataUrl;
    }

    let avatarCropperEventsBound = false;
    function initAvatarCropperEvents() {
      if (avatarCropperEventsBound) return;
      const canvas = document.getElementById('avatar-cropper-canvas');
      if (!canvas) return;

      avatarCropperEventsBound = true;

      // Mouse events
      canvas.addEventListener('mousedown', (e) => {
        avatarCropperState.isDragging = true;
        avatarCropperState.startX = e.clientX - avatarCropperState.panX;
        avatarCropperState.startY = e.clientY - avatarCropperState.panY;
        canvas.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', (e) => {
        if (!avatarCropperState.isDragging) return;
        avatarCropperState.panX = e.clientX - avatarCropperState.startX;
        avatarCropperState.panY = e.clientY - avatarCropperState.startY;
        drawAvatarCropCanvas();
      });

      window.addEventListener('mouseup', () => {
        if (avatarCropperState.isDragging) {
          avatarCropperState.isDragging = false;
          const canvas = document.getElementById('avatar-cropper-canvas');
          if (canvas) canvas.style.cursor = 'grab';
        }
      });

      // Touch events
      canvas.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
          avatarCropperState.isDragging = true;
          avatarCropperState.startX = e.touches[0].clientX - avatarCropperState.panX;
          avatarCropperState.startY = e.touches[0].clientY - avatarCropperState.panY;
        }
      }, { passive: true });

      canvas.addEventListener('touchmove', (e) => {
        if (!avatarCropperState.isDragging || !e.touches || e.touches.length !== 1) return;
        avatarCropperState.panX = e.touches[0].clientX - avatarCropperState.startX;
        avatarCropperState.panY = e.touches[0].clientY - avatarCropperState.startY;
        drawAvatarCropCanvas();
      }, { passive: true });

      canvas.addEventListener('touchend', () => {
        avatarCropperState.isDragging = false;
      });

      // Mouse Wheel Zoom
      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        adjustAvatarCropZoom(delta);
      }, { passive: false });
    }

    function onAvatarCropZoomInput(val) {
      avatarCropperState.zoom = Math.max(0.8, Math.min(3.5, parseFloat(val) || 1.0));
      const label = document.getElementById('avatar-crop-zoom-label');
      if (label) label.textContent = avatarCropperState.zoom.toFixed(1) + 'x';
      drawAvatarCropCanvas();
    }

    function adjustAvatarCropZoom(delta) {
      avatarCropperState.zoom = Math.max(0.8, Math.min(3.5, Math.round((avatarCropperState.zoom + delta) * 20) / 20));
      const slider = document.getElementById('avatar-crop-zoom-slider');
      if (slider) slider.value = avatarCropperState.zoom.toString();
      const label = document.getElementById('avatar-crop-zoom-label');
      if (label) label.textContent = avatarCropperState.zoom.toFixed(1) + 'x';
      drawAvatarCropCanvas();
    }

    function rotateAvatarCrop(degrees = 90) {
      avatarCropperState.rotation = (avatarCropperState.rotation + degrees) % 360;
      drawAvatarCropCanvas();
    }

    function resetAvatarCrop() {
      avatarCropperState.zoom = 1.0;
      avatarCropperState.panX = 0;
      avatarCropperState.panY = 0;
      avatarCropperState.rotation = 0;
      const slider = document.getElementById('avatar-crop-zoom-slider');
      if (slider) slider.value = '1.0';
      const label = document.getElementById('avatar-crop-zoom-label');
      if (label) label.textContent = '1.0x';
      drawAvatarCropCanvas();
    }

    function drawAvatarCropCanvas() {
      const canvas = document.getElementById('avatar-cropper-canvas');
      if (!canvas || !avatarCropperState.image) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const r = avatarCropperState.cropRadius || 115;

      ctx.clearRect(0, 0, w, h);

      // 1. Draw Image with Transformations
      ctx.save();
      ctx.translate(cx + avatarCropperState.panX, cy + avatarCropperState.panY);
      ctx.rotate((avatarCropperState.rotation * Math.PI) / 180);
      ctx.scale(avatarCropperState.zoom, avatarCropperState.zoom);

      const img = avatarCropperState.image;
      const minDim = Math.min(img.width, img.height);
      const baseScale = (r * 2) / minDim;
      const drawW = img.width * baseScale;
      const drawH = img.height * baseScale;

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // 2. Draw Dark Semi-transparent Overlay Outside the Crop Circle
      ctx.save();
      ctx.fillStyle = 'rgba(9, 13, 22, 0.76)';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.fill();

      // 3. Draw Crop Ring Guide
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Crosshair / Grid hints
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.restore();

      // 4. Update live thumbnail preview
      updateAvatarCropperThumb();
    }

    function updateAvatarCropperThumb() {
      const thumb = document.getElementById('avatar-cropper-preview-thumb');
      if (!thumb || !avatarCropperState.image) return;
      const tCtx = thumb.getContext('2d');
      const tw = thumb.width;
      const th = thumb.height;
      const tcx = tw / 2;
      const tcy = th / 2;
      const tr = tw / 2;

      tCtx.clearRect(0, 0, tw, th);
      tCtx.save();
      tCtx.beginPath();
      tCtx.arc(tcx, tcy, tr, 0, Math.PI * 2);
      tCtx.clip();

      const scaleRatio = tw / (avatarCropperState.cropRadius * 2);
      tCtx.translate(tcx + avatarCropperState.panX * scaleRatio, tcy + avatarCropperState.panY * scaleRatio);
      tCtx.rotate((avatarCropperState.rotation * Math.PI) / 180);
      tCtx.scale(avatarCropperState.zoom * scaleRatio, avatarCropperState.zoom * scaleRatio);

      const img = avatarCropperState.image;
      const minDim = Math.min(img.width, img.height);
      const baseScale = (avatarCropperState.cropRadius * 2) / minDim;
      const drawW = img.width * baseScale;
      const drawH = img.height * baseScale;

      tCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      tCtx.restore();
    }

    function confirmAndApplyCroppedAvatar() {
      if (!avatarCropperState.image) return;
      const exportCanvas = document.createElement('canvas');
      const outSize = 256;
      exportCanvas.width = outSize;
      exportCanvas.height = outSize;
      const ctx = exportCanvas.getContext('2d');

      const cx = outSize / 2;
      const cy = outSize / 2;
      const scaleRatio = outSize / (avatarCropperState.cropRadius * 2);

      ctx.translate(cx + avatarCropperState.panX * scaleRatio, cy + avatarCropperState.panY * scaleRatio);
      ctx.rotate((avatarCropperState.rotation * Math.PI) / 180);
      ctx.scale(avatarCropperState.zoom * scaleRatio, avatarCropperState.zoom * scaleRatio);

      const img = avatarCropperState.image;
      const minDim = Math.min(img.width, img.height);
      const baseScale = (avatarCropperState.cropRadius * 2) / minDim;
      const drawW = img.width * baseScale;
      const drawH = img.height * baseScale;

      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

      const finalDataUrl = exportCanvas.toDataURL('image/jpeg', 0.88);
      setUserAvatarImage(finalDataUrl);
      closeModal('modal-avatar-cropper');
      showToast('🎉 Đã cắt & cập nhật ảnh đại diện chuẩn hóa thành công!');
    }

    function removeUserAvatar() {
      setUserAvatarImage('');
      showToast('🗑️ Đã xóa ảnh đại diện!');
    }

    function setUserAvatarImage(avatarDataUrl) {
      const avatarTime = Date.now();
      if (avatarDataUrl) {
        localStorage.setItem('vocaflow_user_avatar', avatarDataUrl);
        localStorage.setItem('vocaflow_avatar_time', avatarTime.toString());
      } else {
        localStorage.removeItem('vocaflow_user_avatar');
        localStorage.setItem('vocaflow_avatar_time', avatarTime.toString());
      }

      if (!currentUser) {
        currentUser = { displayName: 'Khách', email: '', avatar: avatarDataUrl, avatarTime: avatarTime };
      } else {
        currentUser.avatar = avatarDataUrl;
        currentUser.avatarTime = avatarTime;
      }
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
      updateAuthUI();

      // Direct real-time cloud write to replace old avatar
      if (currentUser && currentUser.uid) {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/avatar.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(avatarDataUrl || '')
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/avatar.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(avatarDataUrl || '')
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/avatarTime.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(avatarTime)
        }).catch(() => {});

        // Cascade update avatar in publicLibraryDecks (v0.10.6c)
        if (Array.isArray(cloudLibraryDecks)) {
          cloudLibraryDecks.forEach(d => {
            if (isDeckAuthor(d) && !d.isAnonymous) {
              d.authorAvatar = avatarDataUrl || '';
              fetch(rtdbUrl + '/publicLibraryDecks/' + d.id + '/authorAvatar.json' + authParam, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(avatarDataUrl || '')
              }).catch(() => {});
            }
          });
        }

        // Cascade update avatar in communityPosts (v0.10.9-52)
        if (Array.isArray(communityPosts)) {
          communityPosts.forEach(p => {
            if (p && p.authorUid === currentUser.uid) {
              p.authorAvatar = avatarDataUrl || '';
              fetch(rtdbUrl + '/community_posts/' + p.id + '/authorAvatar.json' + authParam, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(avatarDataUrl || '')
              }).catch(() => {});
            }
          });
          localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
        }

        pushCurrentDatabaseToCloud();
      }
    }

    // BEAUTIFUL ADJUST WALLET MODAL FUNCTIONS (v0.0.9.2)
    function adjustStudentWalletOnCloud(uid, displayName) {
      const student = adminStudentsData.find(s => s.uid === uid);
      if (!student) return;

      editingStudentUid = uid;
      const avEl = document.getElementById('adjust-wallet-avatar');
      const infoEl = document.getElementById('adjust-wallet-student-info');
      const ptsInput = document.getElementById('adjust-wallet-points-input');
      const htsInput = document.getElementById('adjust-wallet-hints-input');
      const sksInput = document.getElementById('adjust-wallet-skips-input');
      const ptsBadge = document.getElementById('adjust-current-points-badge');
      const htsBadge = document.getElementById('adjust-current-hints-badge');
      const sksBadge = document.getElementById('adjust-current-skips-badge');

      if (avEl) avEl.innerHTML = renderAvatarHtml(student.avatar || (displayName ? displayName[0] : 'U'), 40, 18);
      if (infoEl) infoEl.textContent = displayName + ' • ✉️ ' + student.email;
      if (ptsInput) ptsInput.value = student.points;
      if (htsInput) htsInput.value = student.hints;
      if (sksInput) sksInput.value = student.skips || 0;
      if (ptsBadge) ptsBadge.textContent = 'Hiện có: ' + student.points + ' VoCoin';
      if (htsBadge) htsBadge.textContent = 'Hiện có: ' + student.hints + ' VocaHint';
      if (sksBadge) sksBadge.textContent = 'Hiện có: ' + (student.skips || 0) + ' VocaSkip';
      const spsInput = document.getElementById('adjust-wallet-spins-input');
      const spsBadge = document.getElementById('adjust-current-spins-badge');
      if (spsInput) spsInput.value = student.luckySpins || student.spins || 0;
      if (spsBadge) spsBadge.textContent = 'Hiện có: ' + (student.luckySpins || student.spins || 0) + ' lượt';

      const frzInput = document.getElementById('adjust-wallet-freezes-input');
      const frzBadge = document.getElementById('adjust-current-freezes-badge');
      if (frzInput) frzInput.value = student.flowFreezes || 0;
      if (frzBadge) frzBadge.textContent = 'Hiện có: ' + (student.flowFreezes || 0) + ' FlowFreeze';

      const vipSelect = document.getElementById('adjust-wallet-vip-select');
      const vipBadge = document.getElementById('adjust-current-vip-badge');
      const customContainer = document.getElementById('adjust-wallet-vip-custom-days-container');
      const customDaysInput = document.getElementById('adjust-wallet-vip-custom-days-input');

      if (student.isVip && student.vipTier === 'try') {
        if (vipSelect) vipSelect.value = 'custom_try';
        if (customContainer) customContainer.style.display = 'block';
        const remainingDays = student.vipExpiresAt ? Math.max(1, Math.ceil((student.vipExpiresAt - Date.now()) / 86400000)) : 7;
        if (customDaysInput) customDaysInput.value = remainingDays;
        if (vipBadge) vipBadge.textContent = '✨ VocaVIP TRY (' + remainingDays + ' ngày)';
      } else {
        if (vipSelect) vipSelect.value = (student.isVip && student.vipTier) ? student.vipTier : 'none';
        if (customContainer) customContainer.style.display = 'none';
        if (vipBadge) vipBadge.textContent = student.isVip ? ('VocaVIP ' + (student.vipTier || '').toUpperCase()) : 'Chưa có VocaVIP';
      }

      openModal('modal-admin-adjust-wallet');
    }

    function handleAdjustWalletVipSelectChange(val) {
      const customContainer = document.getElementById('adjust-wallet-vip-custom-days-container');
      if (customContainer) {
        customContainer.style.display = val === 'custom_try' ? 'block' : 'none';
      }
    }
    window.handleAdjustWalletVipSelectChange = handleAdjustWalletVipSelectChange;

    function addAdjustPoints(amount) {
      const input = document.getElementById('adjust-wallet-points-input');
      if (input) input.value = (parseInt(input.value, 10) || 0) + amount;
    }
    function setAdjustPoints(val) {
      const input = document.getElementById('adjust-wallet-points-input');
      if (input) input.value = val;
    }
    function addAdjustHints(amount) {
      const input = document.getElementById('adjust-wallet-hints-input');
      if (input) input.value = (parseInt(input.value, 10) || 0) + amount;
    }
    function setAdjustHints(val) {
      const input = document.getElementById('adjust-wallet-hints-input');
      if (input) input.value = val;
    }
    function addAdjustSkips(amount) {
      const input = document.getElementById('adjust-wallet-skips-input');
      if (input) input.value = (parseInt(input.value, 10) || 0) + amount;
    }
    function setAdjustSkips(val) {
      const input = document.getElementById('adjust-wallet-skips-input');
      if (input) input.value = val;
    }
    function addAdjustSpins(amount) {
      const input = document.getElementById('adjust-wallet-spins-input');
      if (input) input.value = (parseInt(input.value, 10) || 0) + amount;
    }
    function setAdjustSpins(val) {
      const input = document.getElementById('adjust-wallet-spins-input');
      if (input) input.value = val;
    }
    function addAdjustFreezes(amount) {
      const input = document.getElementById('adjust-wallet-freezes-input');
      if (input) input.value = (parseInt(input.value, 10) || 0) + amount;
    }
    function setAdjustFreezes(val) {
      const input = document.getElementById('adjust-wallet-freezes-input');
      if (input) input.value = val;
    }

    async function saveAdjustStudentWalletCloud() {
      if (!editingStudentUid) return;
      const student = adminStudentsData.find(s => s.uid === editingStudentUid);
      if (!student) return;

      const ptsInput = document.getElementById('adjust-wallet-points-input');
      const htsInput = document.getElementById('adjust-wallet-hints-input');
      const sksInput = document.getElementById('adjust-wallet-skips-input');
      const spsInput = document.getElementById('adjust-wallet-spins-input');
      const frzInput = document.getElementById('adjust-wallet-freezes-input');

      const newPoints = parseInt(ptsInput ? ptsInput.value : '0', 10) || 0;
      const newHints = parseInt(htsInput ? htsInput.value : '0', 10) || 0;
      const newSkips = parseInt(sksInput ? sksInput.value : '0', 10) || 0;
      const newSpins = parseInt(spsInput ? spsInput.value : '0', 10) || 0;
      const newFreezes = parseInt(frzInput ? frzInput.value : '0', 10) || 0;

      const vipSelect = document.getElementById('adjust-wallet-vip-select');
      const rawSelectedVipTier = vipSelect ? vipSelect.value : 'none';
      let selectedVipTier = rawSelectedVipTier;
      let durationDays = 0;

      if (rawSelectedVipTier === 'custom_try') {
        selectedVipTier = 'try';
        const customDaysInput = document.getElementById('adjust-wallet-vip-custom-days-input');
        durationDays = Math.max(1, parseInt(customDaysInput ? customDaysInput.value : '7', 10) || 7);
      } else if (rawSelectedVipTier === 'monthly') {
        durationDays = 30;
      } else if (rawSelectedVipTier === 'yearly') {
        durationDays = 365;
      }

      const isVipGranted = (rawSelectedVipTier !== 'none');
      let newVipExpiresAt = 0;
      if (isVipGranted) {
        if (selectedVipTier === 'lifetime') {
          newVipExpiresAt = 0;
        } else if (selectedVipTier !== 'try' && student.isVip && student.vipTier === selectedVipTier && student.vipExpiresAt > Date.now()) {
          newVipExpiresAt = student.vipExpiresAt;
        } else if (durationDays > 0) {
          newVipExpiresAt = Date.now() + durationDays * 86400000;
        }
      }

      const btn = document.getElementById('btn-save-adjust-wallet');
      if (btn) btn.textContent = '⏳ Đang lưu lên Cloud...';

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

      try {
        const payload = {
          points: newPoints,
          hints: newHints,
          skips: newSkips,
          luckySpins: newSpins,
          flowFreezes: newFreezes,
          streakFreezes: newFreezes,
          updatedAt: new Date().toISOString(),
          updatedBy: 'Admin (Publisher Portal)'
        };

        const res = await fetch(rtdbUrl + '/users/' + editingStudentUid + '/economy.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          student.points = newPoints;
          student.hints = newHints;
          student.skips = newSkips;
          student.spins = newSpins;
          student.luckySpins = newSpins;
          student.flowFreezes = newFreezes;
          student.isVip = isVipGranted;
          student.vipTier = selectedVipTier;
          student.vipExpiresAt = newVipExpiresAt;

          // Save VIP to user's profile, root node, and vip_users_index on Cloud
          const vipProfilePayload = {
            isVip: isVipGranted,
            vipTier: selectedVipTier,
            vipExpiresAt: newVipExpiresAt
          };
          await Promise.allSettled([
            fetch(rtdbUrl + '/users/' + editingStudentUid + '/profile.json' + authParam, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(vipProfilePayload)
            }),
            fetch(rtdbUrl + '/users/' + editingStudentUid + '.json' + authParam, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(vipProfilePayload)
            }),
            isVipGranted
              ? fetch(rtdbUrl + '/vip_users_index/' + editingStudentUid + '.json' + authParam, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    displayName: student.displayName || '',
                    isVip: true,
                    vipTier: selectedVipTier,
                    vipExpiresAt: newVipExpiresAt,
                    updatedAt: Date.now()
                  })
                })
              : fetch(rtdbUrl + '/vip_users_index/' + editingStudentUid + '.json' + authParam, {
                  method: 'DELETE'
                })
          ]);

          if (isVipGranted && typeof registerAuthorToVipRegistry === 'function') {
            registerAuthorToVipRegistry(editingStudentUid, student.displayName || '', selectedVipTier, newVipExpiresAt);
          } else if (!isVipGranted && typeof globalVipRegistry === 'object' && globalVipRegistry) {
            delete globalVipRegistry[editingStudentUid];
          }

          // Also sync to root keys & flow subnodes for backwards-compatibility
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/points.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newPoints)
          }).catch(() => {});
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/hints.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newHints)
          }).catch(() => {});
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/skips.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSkips)
          }).catch(() => {});
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/flowFreezes.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newFreezes)
          }).catch(() => {});
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/streakFreezes.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newFreezes)
          }).catch(() => {});
          fetch(rtdbUrl + '/users/' + editingStudentUid + '/flow/freezes.json' + authParam, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newFreezes)
          }).catch(() => {});

          // If updating currently logged in user, apply immediately locally
          if (currentUser && currentUser.uid === editingStudentUid) {
            userIsVip = isVipGranted;
            userVipTier = selectedVipTier;
            userVipExpiresAt = newVipExpiresAt;
            currentUser.isVip = isVipGranted;
            currentUser.vipTier = selectedVipTier;
            currentUser.vipExpiresAt = newVipExpiresAt;
            localStorage.setItem('vocaflow_user_is_vip', isVipGranted ? 'true' : 'false');
            localStorage.setItem('vocaflow_user_vip_tier', selectedVipTier);
            localStorage.setItem('vocaflow_user_vip_expires_at', newVipExpiresAt.toString());
            localStorage.setItem('vocaflow_flow_freezes', newFreezes.toString());
            localStorage.setItem('vocaflow_streak_freezes', newFreezes.toString());
            localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
            userFlowFreezes = newFreezes;
            if (typeof updateFlowUI === 'function') updateFlowUI();
            updateAuthUI();
          }

          // Refresh VIP / Free pill counters
          const totalStudents = adminStudentsData.length;
          const vipCount = adminStudentsData.filter(s => s.isVip).length;
          const freeCount = totalStudents - vipCount;
          const pillAll = document.getElementById('admin-pill-count-all');
          const pillVip = document.getElementById('admin-pill-count-vip');
          const pillFree = document.getElementById('admin-pill-count-free');
          if (pillAll) pillAll.textContent = totalStudents;
          if (pillVip) pillVip.textContent = vipCount;
          if (pillFree) pillFree.textContent = freeCount;

          renderAdminStudentsTable();
          closeModal('modal-admin-adjust-wallet');
          showToast('🎉 Đã cập nhật ví, VocaVIP và FlowFreeze cho Flower "' + student.displayName + '" thành công!');
        } else {
          alert('Không thể lưu lên Cloud! Vui lòng thử lại.');
        }
      } catch (err) {
        alert('Lỗi cập nhật: ' + err.message);
      } finally {
        if (btn) btn.textContent = '🚀 Lưu Lên Cloud Ngay';
      }
    }

    function openPublisherModal(defaultTab = 'students') {
      openModal('modal-publisher');
      switchPublisherTab(defaultTab);
      refreshAdminPublisherWalletUI();
      fetchAdminBugReportsList();
      if (defaultTab === 'students') {
        fetchAdminStudentsList();
      }
    }
    window.openPublisherModal = openPublisherModal;

    function openGodMode() {
      openPublisherModal('wallet');
    }
    window.openGodMode = openGodMode;

    function openPublisherPortal(defaultTab = 'students') {
      openPublisherModal(defaultTab);
    }
    window.openPublisherPortal = openPublisherPortal;

    // v0.10.9-45: Removed 5-click easter egg for Admin Portal (accessible via Settings if configured)
    function handleVersionBadgeMultiClick(e) {}
    window.handleVersionBadgeMultiClick = handleVersionBadgeMultiClick;

    // =========================================================================
    // VIP GATEWAY & MACRO RECONCILIATION ENGINE (v0.10.8-alpha-10.6 - AI RECONCILER)
    // =========================================================================
    let adminBankTransactions = [];

    function toggleMacroGuideDetails() {
      const box = document.getElementById('macro-guide-details-box');
      const icon = document.getElementById('macro-guide-toggle-icon');
      if (box) {
        const isHidden = (box.style.display === 'none' || !box.style.display);
        box.style.display = isHidden ? 'block' : 'none';
        if (icon) icon.textContent = isHidden ? '▲' : '▼';
      }
    }
    window.toggleMacroGuideDetails = toggleMacroGuideDetails;

    // =========================================================================
    // UNIVERSAL GUEST FEATURE LOCK MODAL HANDLER
    // =========================================================================
    function openGuestFeatureLockModal(featureName, featureDesc, icon = '💼 🔒', subtitle = '') {
      const modal = document.getElementById('modal-feature-guest-lock');
      if (!modal) return;
      
      const iconEl = document.getElementById('guest-lock-icon');
      const titleEl = document.getElementById('guest-lock-feature-title');
      const descEl = document.getElementById('guest-lock-desc');

      if (iconEl) iconEl.textContent = icon;
      if (titleEl) titleEl.textContent = subtitle || 'Tính Năng Độc Quyền Cho Thành Viên';
      if (descEl) {
        descEl.innerHTML = `Bạn đang sử dụng ở chế độ <strong>Khách (Guest)</strong>. Hãy đăng ký hoặc đăng nhập tài khoản để mở khóa <strong>${featureDesc}</strong>!`;
      }
      openModal('modal-feature-guest-lock');
    }
    window.openGuestFeatureLockModal = openGuestFeatureLockModal;

    // =========================================================================
    // MULTI-IMAGE OCR & BANKING BILL RECONCILER (v0.10.8-released-debug-0.4)
    // =========================================================================
    let adminMultiBillImages = []; // [{ id, name, sizeStr, fullDataUrl, base64, mimeType, status, result, error }]

    function handleAdminMultiBillFilesSelected(e) {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      addAdminMultiBillFiles(Array.from(files));
      e.target.value = '';
    }
    window.handleAdminMultiBillFilesSelected = handleAdminMultiBillFilesSelected;

    function handleAdminMultiBillFilesDropped(e) {
      if (e.dataTransfer && e.dataTransfer.files) {
        const files = Array.from(e.dataTransfer.files).filter(f => f.type && f.type.startsWith('image/'));
        if (files.length > 0) {
          addAdminMultiBillFiles(files);
        }
      }
    }
    window.handleAdminMultiBillFilesDropped = handleAdminMultiBillFilesDropped;

    async function pasteAdminMultiBillFromClipboard() {
      try {
        if (navigator.clipboard && navigator.clipboard.read) {
          const items = await navigator.clipboard.read();
          const imageBlobs = [];
          for (const item of items) {
            for (const type of item.types) {
              if (type.startsWith('image/')) {
                const blob = await item.getType(type);
                imageBlobs.push(blob);
              }
            }
          }
          if (imageBlobs.length > 0) {
            addAdminMultiBillFiles(imageBlobs);
            return;
          }
        }
        showToast('💡 Bấm phím Ctrl + V khi đang mở tab để dán ảnh bill trực tiếp từ clipboard!');
      } catch (err) {
        showToast('💡 Bấm phím Ctrl + V để dán ảnh bill trực tiếp!');
      }
    }
    window.pasteAdminMultiBillFromClipboard = pasteAdminMultiBillFromClipboard;

    function handleAdminBankingImagePaste(e) {
      const clipboardData = e.clipboardData || window.clipboardData;
      if (!clipboardData || !clipboardData.items) return;
      const blobs = [];
      for (const item of clipboardData.items) {
        if (item.type && item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) blobs.push(blob);
        }
      }
      if (blobs.length > 0) {
        e.preventDefault();
        addAdminMultiBillFiles(blobs);
      }
    }
    window.handleAdminBankingImagePaste = handleAdminBankingImagePaste;

    // Listen on global window paste when publisher modal is open
    window.addEventListener('paste', (e) => {
      const pubModal = document.getElementById('modal-publisher');
      if (pubModal && pubModal.classList.contains('active')) {
        const vipTab = document.getElementById('pub-tab-content-vip-gateway');
        if (vipTab && vipTab.style.display !== 'none') {
          handleAdminBankingImagePaste(e);
        }
      }
    });

    function addAdminMultiBillFiles(fileList) {
      if (!fileList || fileList.length === 0) return;
      const MAX_IMAGES = 5;
      const remainingSlots = MAX_IMAGES - adminMultiBillImages.length;
      if (remainingSlots <= 0) {
        showToast(`⚠️ Đã đạt giới hạn tối đa ${MAX_IMAGES} ảnh cùng lúc! Vui lòng xóa bớt hoặc quét ảnh hiện tại.`);
        return;
      }

      const accepted = fileList.slice(0, remainingSlots);
      let loadedCount = 0;

      accepted.forEach((file, idx) => {
        const reader = new FileReader();
        reader.onload = function(evt) {
          const fullDataUrl = evt.target.result;
          const mimeType = (file.type || 'image/png').toLowerCase();
          const base64 = fullDataUrl.split(',')[1];
          const sizeKb = Math.round((file.size || (base64.length * 0.75)) / 1024);
          const sizeStr = sizeKb >= 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB';

          adminMultiBillImages.push({
            id: 'bill_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4) + '_' + idx,
            name: file.name || `Ảnh biên lai ${adminMultiBillImages.length + 1}`,
            sizeStr: sizeStr,
            fullDataUrl: fullDataUrl,
            base64: base64,
            mimeType: mimeType,
            status: 'pending', // 'pending' | 'processing' | 'completed' | 'error'
            result: null,
            error: null
          });

          loadedCount++;
          if (loadedCount === accepted.length) {
            renderAdminMultiBillThumbnails();
            showToast(`📷 Đã nạp thêm ${accepted.length} ảnh bill (Tổng: ${adminMultiBillImages.length}/5 ảnh)!`);
          }
        };
        reader.readAsDataURL(file);
      });

      if (fileList.length > remainingSlots) {
        showToast(`⚠️ Chỉ thêm được ${remainingSlots} ảnh do giới hạn tối đa 5 ảnh 1 lần.`);
      }
    }
    window.addAdminMultiBillFiles = addAdminMultiBillFiles;

    function removeAdminMultiBillImage(index) {
      if (index >= 0 && index < adminMultiBillImages.length) {
        adminMultiBillImages.splice(index, 1);
        renderAdminMultiBillThumbnails();
        renderAdminMultiBillResultsUI();
        showToast('🗑️ Đã xóa 1 ảnh khỏi danh sách.');
      }
    }
    window.removeAdminMultiBillImage = removeAdminMultiBillImage;

    function clearAllAdminMultiBillImages() {
      adminMultiBillImages = [];
      renderAdminMultiBillThumbnails();
      const resultsBox = document.getElementById('admin-multi-bill-results');
      if (resultsBox) {
        resultsBox.style.display = 'none';
        resultsBox.innerHTML = '';
      }
      showToast('🗑️ Đã xóa toàn bộ ảnh bill.');
    }
    window.clearAllAdminMultiBillImages = clearAllAdminMultiBillImages;

    function renderAdminMultiBillThumbnails() {
      const galleryCont = document.getElementById('admin-multi-bill-gallery-container');
      const countLabel = document.getElementById('admin-multi-bill-count-label');
      const thumbsGrid = document.getElementById('admin-multi-bill-thumbnails');
      const dropzone = document.getElementById('admin-multi-bill-dropzone');

      if (!galleryCont || !thumbsGrid) return;

      if (adminMultiBillImages.length === 0) {
        galleryCont.style.display = 'none';
        thumbsGrid.innerHTML = '';
        if (dropzone) dropzone.style.display = 'block';
        return;
      }

      galleryCont.style.display = 'block';
      if (countLabel) {
        countLabel.textContent = `Danh sách ảnh đã nạp (${adminMultiBillImages.length}/5 ảnh)`;
      }

      let html = '';
      adminMultiBillImages.forEach((img, idx) => {
        let statusBadge = '<span class="badge" style="background: rgba(100,116,139,0.2); color: #94a3b8; font-size: 9.5px;">Chờ quét</span>';
        if (img.status === 'processing') {
          statusBadge = '<span class="badge" style="background: rgba(245,158,11,0.2); color: #fbbf24; font-size: 9.5px;">⏳ Đang quét...</span>';
        } else if (img.status === 'completed') {
          statusBadge = img.result && img.result.matchedStudent ? '<span class="badge" style="background: rgba(16,185,129,0.2); color: #34d399; font-size: 9.5px;">✅ Khớp</span>' : '<span class="badge" style="background: rgba(245,158,11,0.2); color: #fbbf24; font-size: 9.5px;">⚠️ Chưa khớp</span>';
        } else if (img.status === 'error') {
          statusBadge = '<span class="badge" style="background: rgba(239,68,68,0.2); color: #f87171; font-size: 9.5px;">❌ Lỗi</span>';
        }

        html += `
          <div style="position: relative; background: var(--surface); border: 1.5px solid ${img.status === 'completed' ? (img.result?.matchedStudent ? '#10b981' : '#f59e0b') : 'var(--border)'}; border-radius: 10px; overflow: hidden; padding: 6px; display: flex; flex-direction: column; gap: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.2);">
            <div style="position: relative; width: 100%; height: 100px; border-radius: 6px; overflow: hidden; background: #0f172a; display: flex; align-items: center; justify-content: center;">
              <img src="${img.fullDataUrl}" alt="${escapeHtml(img.name)}" style="width: 100%; height: 100%; object-fit: cover;">
              <button type="button" onclick="event.stopPropagation(); removeAdminMultiBillImage(${idx});" style="position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; border-radius: 50%; background: rgba(0,0,0,0.7); border: 1px solid rgba(255,255,255,0.3); color: white; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; cursor: pointer;" title="Xóa ảnh này">
                ✕
              </button>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2px;">
              <span style="font-size: 10.5px; font-weight: 700; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70px;">#${idx + 1}. ${escapeHtml(img.name)}</span>
              ${statusBadge}
            </div>
            <div style="font-size: 9.5px; color: var(--text-muted);">${img.sizeStr}</div>
          </div>
        `;
      });

      thumbsGrid.innerHTML = html;
    }
    window.renderAdminMultiBillThumbnails = renderAdminMultiBillThumbnails;

    async function processAdminMultiBillImagesAi() {
      if (!adminMultiBillImages || adminMultiBillImages.length === 0) {
        showToast('⚠️ Vui lòng nạp hoặc dán ít nhất 1 ảnh bill trước!');
        return;
      }

      const resultsBox = document.getElementById('admin-multi-bill-results');
      const processBtn = document.getElementById('btn-process-multi-bills');
      if (!resultsBox) return;

      resultsBox.style.display = 'flex';
      resultsBox.innerHTML = `
        <div style="background: rgba(0,0,0,0.35); border: 1.5px solid #818cf8; border-radius: 12px; padding: 18px; text-align: center;">
          <div style="font-size: 24px; margin-bottom: 6px;">⏳</div>
          <div style="font-size: 14px; font-weight: 700; color: #818cf8;">Đang dùng AI Gemini Vision phân tích đồng loạt ${adminMultiBillImages.length} ảnh biên lai...</div>
          <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 4px;">Hệ thống đang bóc tách số tiền, mã 16 ký tự UID và đối soát với danh sách Flower.</div>
        </div>
      `;

      if (processBtn) {
        processBtn.disabled = true;
        processBtn.textContent = '⏳ Đang quét AI...';
      }

      if (!adminStudentsData || adminStudentsData.length === 0) {
        await fetchAdminStudentsList();
      }

      const apiKey = getEffectiveGeminiApiKey();

      const packageNames = {
        '1M': '👑 VocaVIP Tháng (39k)',
        '1Y': '🟡 VocaVIP Năm (299k)',
        'LT': '👑 VocaVIP Trọn Đời (599k)',
        'S5': '🎡 5 VocaSpin (10k)',
        'S15': '🎡 15 VocaSpin (25k)',
        'S40': '🎡 40 VocaSpin (50k)'
      };

      for (let i = 0; i < adminMultiBillImages.length; i++) {
        const item = adminMultiBillImages[i];
        item.status = 'processing';
        renderAdminMultiBillThumbnails();

        try {
          let extractedText = '';
          let extractedAmount = 0;
          let extractedShortUid = '';
          let extractedCode = '';

          if (apiKey) {
            const promptText = `Bạn là chuyên gia đối soát ngân hàng Việt Nam. Hãy đọc ảnh chụp màn hình giao dịch / biến động số dư ngân hàng này và trích xuất:
1. Số tiền giao dịch (VND)
2. Mã 16 ký tự UID (nằm sau chữ VOCA)
3. Mã gói (1M, 1Y, LT, S5, S15, S40...)
4. Toàn bộ nội dung văn bản hiển thị trên biên lai/thông báo

Trả về DUY NHẤT 1 JSON (không bọc trong markdown hay bất kỳ chữ nào khác):
{
  "rawText": "toàn bộ chữ trên ảnh",
  "amount": 50000,
  "shortUid": "MJFITS6BTHWAJB6M",
  "code": "S40"
}`;

            const visionModels = (typeof GEMINI_VISION_MODELS !== 'undefined' && GEMINI_VISION_MODELS.length > 0) ? GEMINI_VISION_MODELS : ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];
            for (const vModel of visionModels) {
              try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${vModel}:generateContent?key=${apiKey}`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    contents: [{
                      parts: [
                        { text: promptText },
                        { inlineData: { mimeType: item.mimeType || 'image/png', data: item.base64 } }
                      ]
                    }],
                    generationConfig: { temperature: 0.1 }
                  })
                });

                if (response.ok) {
                  const data = await response.json();
                  let rawJsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
                  rawJsonStr = rawJsonStr.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
                  try {
                    const aiParsed = JSON.parse(rawJsonStr);
                    extractedText = aiParsed.rawText || '';
                    extractedAmount = aiParsed.amount || 0;
                    extractedShortUid = aiParsed.shortUid || '';
                    extractedCode = aiParsed.code || '';
                  } catch (jsonErr) {
                    extractedText = rawJsonStr;
                  }
                  if (extractedText || extractedShortUid) break;
                }
              } catch (vErr) {
                console.warn(`Vision model ${vModel} error:`, vErr);
              }
            }
          }

          // Run Multi-Layer parser fallback
          const parsed = parseBankTransactionMultiLayer(extractedText || ('VOCA ' + extractedShortUid + ' ' + extractedCode), adminStudentsData);
          const finalShortUid = extractedShortUid || (parsed ? parsed.shortUid : '');
          const finalCode = (extractedCode || (parsed ? parsed.code : '')).toUpperCase();
          const finalAmount = extractedAmount || (parsed ? parsed.amount : 0);
          const matchedStudent = (parsed && parsed.matchedStudent) ? parsed.matchedStudent : adminStudentsData.find(s => (s.shortUid || getShortUidUpper(s.uid)).toUpperCase() === finalShortUid.toUpperCase());

          item.status = 'completed';
          item.result = {
            rawText: extractedText,
            shortUid: finalShortUid,
            code: finalCode,
            amount: finalAmount,
            matchedStudent: matchedStudent,
            pkgTitle: packageNames[finalCode] || (finalCode ? `Gói ${finalCode}` : 'Giao dịch ngân hàng'),
            activated: false
          };

        } catch (err) {
          console.error(`Error processing bill image ${i}:`, err);
          item.status = 'error';
          item.error = err.message || 'Lỗi xử lý ảnh';
        }

        renderAdminMultiBillThumbnails();
      }

      if (processBtn) {
        processBtn.disabled = false;
        processBtn.textContent = '🚀 AI Quét & Bóc Tách Toàn Bộ Ảnh';
      }

      renderAdminMultiBillResultsUI();
    }
    window.processAdminMultiBillImagesAi = processAdminMultiBillImagesAi;

    function renderAdminMultiBillResultsUI() {
      const resultsBox = document.getElementById('admin-multi-bill-results');
      if (!resultsBox) return;

      const completedItems = adminMultiBillImages.filter(img => img.status === 'completed' && img.result);
      const readyForActivation = completedItems.filter(img => img.result.matchedStudent && img.result.code && !img.result.activated);

      if (completedItems.length === 0) {
        resultsBox.innerHTML = `
          <div style="background: rgba(239,68,68,0.1); border: 1.5px solid rgba(239,68,68,0.3); border-radius: 12px; padding: 14px; text-align: center; color: #f87171; font-size: 13px;">
            ⚠️ Không thể bóc tách dữ liệu từ các ảnh đã tải lên. Vui lòng kiểm tra lại API Key hoặc chất lượng ảnh.
          </div>
        `;
        return;
      }

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 4px;">
          <div style="font-size: 14px; font-weight: 800; color: #34d399; display: flex; align-items: center; gap: 6px;">
            <span>📋</span> <span>Kết Quả Bóc Tách AI (${completedItems.length} ảnh)</span>
          </div>
          ${readyForActivation.length > 1 ? `
            <button type="button" class="btn btn-primary btn-sm" onclick="applyAllValidMultiBills()" style="background: linear-gradient(135deg, #10b981, #059669); border: none; font-weight: 800; font-size: 12px; padding: 6px 16px; box-shadow: 0 4px 14px rgba(16,185,129,0.4);">
              ⚡ Kích Hoạt Toàn Bộ (${readyForActivation.length} Flower Hợp Lệ)
            </button>
          ` : ''}
        </div>
      `;

      adminMultiBillImages.forEach((img, idx) => {
        if (img.status === 'error') {
          html += `
            <div style="background: rgba(0,0,0,0.35); border: 1.5px solid #ef4444; border-radius: 12px; padding: 12px; display: flex; gap: 12px; align-items: center;">
              <img src="${img.fullDataUrl}" alt="" style="width: 54px; height: 54px; object-fit: cover; border-radius: 8px; flex-shrink: 0;">
              <div>
                <strong style="color: #f87171; font-size: 13px;">Ảnh #${idx + 1}: ${escapeHtml(img.name)}</strong>
                <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">⚠️ Lỗi: ${escapeHtml(img.error || 'Không thể bóc tách')}</div>
              </div>
            </div>
          `;
          return;
        }

        const res = img.result;
        if (!res) return;

        const isMatched = !!(res.matchedStudent && res.code);
        const isActivated = !!res.activated;

        html += `
          <div style="background: rgba(0,0,0,0.35); border: 1.5px solid ${isActivated ? '#38bdf8' : (isMatched ? '#34d399' : '#fbbf24')}; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 4px 14px rgba(0,0,0,0.2);">
            <!-- ROW 1: HEADER INFO & BUTTON -->
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                <img src="${img.fullDataUrl}" alt="" style="width: 44px; height: 44px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border); flex-shrink: 0;">
                <div>
                  <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <span style="font-size: 12px; font-weight: 700; color: var(--text-muted);">Ảnh #${idx + 1}:</span>
                    <strong style="font-size: 14px; color: #38bdf8; font-family: monospace;">${escapeHtml(res.pkgTitle)}</strong>
                    ${res.amount > 0 ? `<span class="badge" style="background: rgba(16,185,129,0.2); color: #34d399; font-weight: 700; font-size: 11px;">+${res.amount.toLocaleString('vi-VN')} đ</span>` : ''}
                  </div>
                  <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                    🔑 16 Ký tự: <strong style="color: #ffd700; font-family: monospace;">${escapeHtml(res.shortUid || 'Không rõ')}</strong> • Mã gói: <strong style="color: #a5b4fc;">${escapeHtml(res.code || 'N/A')}</strong>
                  </div>
                </div>
              </div>

              <div>
                ${isActivated ? `
                  <button type="button" class="btn btn-sm" disabled style="background: rgba(56,189,248,0.15); color: #38bdf8; border: 1px solid rgba(56,189,248,0.4); font-weight: 700; font-size: 12px; padding: 6px 14px;">
                    ✓ Đã Kích Hoạt Thành Công
                  </button>
                ` : (isMatched ? `
                  <button type="button" class="btn btn-primary btn-sm" onclick="applyMultiBillActionSingle(${idx})" style="font-size: 12px; padding: 6px 14px; background: linear-gradient(135deg, #10b981, #059669); border: none; font-weight: 700; box-shadow: 0 4px 14px rgba(16,185,129,0.4);">
                    ⚡ Kích Hoạt ${escapeHtml(res.code)} Ngay
                  </button>
                ` : `
                  <button type="button" class="btn btn-outline btn-sm" onclick="lookupVipStudentByInput('${escapeHtml(res.shortUid || '')}')" style="font-size: 11.5px; color: #fbbf24; border-color: rgba(245,158,11,0.4);">
                    🔍 Tra Cứu Thủ Công
                  </button>
                `)}
              </div>
            </div>

            <!-- ROW 2: MATCHED STUDENT PROFILE -->
            <div style="display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.03); padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border);">
              ${res.matchedStudent ? `
                <div style="width: 36px; height: 36px; min-width: 36px; border-radius: 50%; background: linear-gradient(135deg, #a855f7, #6366f1); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; overflow: hidden; flex-shrink: 0;">
                  ${renderAvatarHtml(res.matchedStudent.avatar || res.matchedStudent.displayName, 36, 14)}
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-weight: 700; font-size: 13px; color: #ffd700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${escapeHtml(res.matchedStudent.displayName)} <span style="font-weight: normal; font-size: 11px; color: var(--text-muted);">(${escapeHtml(res.matchedStudent.email)})</span>
                  </div>
                  <div style="font-size: 11px; color: var(--text-muted);">UID: ${res.matchedStudent.uid}</div>
                </div>
              ` : `
                <div style="color: #f87171; font-size: 12px;">
                  ❌ ${res.shortUid ? `Tìm thấy mã <strong>${escapeHtml(res.shortUid)}</strong> nhưng chưa khớp Flower nào.` : 'Chưa nhận diện được 16 ký tự UID trên ảnh.'} Hãy kiểm tra lại ảnh hoặc tra cứu bằng ô tìm kiếm.
                </div>
              `}
            </div>
          </div>
        `;
      });

      resultsBox.innerHTML = html;
    }
    window.renderAdminMultiBillResultsUI = renderAdminMultiBillResultsUI;

    async function applyMultiBillActionSingle(index) {
      if (index < 0 || index >= adminMultiBillImages.length) return;
      const item = adminMultiBillImages[index];
      if (!item || !item.result || !item.result.matchedStudent || !item.result.code) return;

      const student = item.result.matchedStudent;
      const code = item.result.code;
      const amount = item.result.amount || 0;
      const rawText = item.result.rawText || `Multi-Bill OCR (${item.name})`;

      await quickApplyStudentVipOrSpin(student.uid, code);
      item.result.activated = true;

      // Record transaction to Cloud bank_transactions
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';
        await fetch(`${rtdbUrl}/bank_transactions.json${authParam}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: rawText,
            amount: amount,
            code: code,
            shortUid: getShortUidUpper(student.uid),
            status: 'completed',
            processedAt: Date.now(),
            timestamp: Date.now(),
            source: 'multi_image_vision_ocr'
          })
        });
      } catch (e) {}

      renderAdminMultiBillResultsUI();
      fetchAdminBankTransactions();
    }
    window.applyMultiBillActionSingle = applyMultiBillActionSingle;

    async function applyAllValidMultiBills() {
      const validItems = adminMultiBillImages.filter(img => img.status === 'completed' && img.result && img.result.matchedStudent && img.result.code && !img.result.activated);
      if (validItems.length === 0) {
        showToast('⚠️ Không có biên lai hợp lệ nào đang chờ kích hoạt!');
        return;
      }

      if (!confirm(`Xác nhận kích hoạt hàng loạt cho ${validItems.length} Flower hợp lệ từ các ảnh đã quét?`)) {
        return;
      }

      for (let i = 0; i < adminMultiBillImages.length; i++) {
        const item = adminMultiBillImages[i];
        if (item.status === 'completed' && item.result && item.result.matchedStudent && item.result.code && !item.result.activated) {
          await applyMultiBillActionSingle(i);
        }
      }

      showToast(`🎉 Đã kích hoạt toàn bộ ${validItems.length} Flower thành công!`);
    }
    window.applyAllValidMultiBills = applyAllValidMultiBills;

    // Helper for Smart Clipboard Paste
    async function pasteFromClipboardToSmsInput() {
      try {
        const text = await navigator.clipboard.readText();
        const input = document.getElementById('admin-paste-sms-input');
        if (input && text) {
          input.value = text;
          showToast('📋 Đã dán nội dung từ Clipboard!');
          processPastedBankingSms();
        }
      } catch (err) {
        showToast('⚠️ Không thể đọc Clipboard, vui lòng dùng phím Ctrl+V để dán!');
      }
    }
    window.pasteFromClipboardToSmsInput = pasteFromClipboardToSmsInput;

    async function processPastedBankingSms() {
      const input = document.getElementById('admin-paste-sms-input');
      const resultBox = document.getElementById('admin-paste-sms-result');
      if (!input || !resultBox) return;

      const rawMsg = (input.value || '').trim();
      if (!rawMsg) {
        showToast('⚠️ Vui lòng dán dòng tin nhắn ngân hàng trước!');
        return;
      }

      if (!adminStudentsData || adminStudentsData.length === 0) {
        resultBox.style.display = 'block';
        resultBox.innerHTML = '<div style="text-align:center; padding:12px; color:var(--text-muted);">⏳ Đang đồng bộ danh sách Flower...</div>';
        await fetchAdminStudentsList();
      }

      const parsed = parseBankTransactionMultiLayer(rawMsg, adminStudentsData);
      const shortUid = parsed ? parsed.shortUid : '';
      const code = parsed ? parsed.code : '';
      const amount = parsed ? parsed.amount : 0;
      const matchedStudent = parsed ? parsed.matchedStudent : null;

      const packageNames = {
        '1M': '👑 VocaVIP Tháng (39k)',
        '1Y': '🟡 VocaVIP Năm (299k)',
        'LT': '👑 VocaVIP Trọn Đời (599k)',
        'S5': '🎡 5 VocaSpin (10k)',
        'S15': '🎡 15 VocaSpin (25k)',
        'S40': '🎡 40 VocaSpin (50k)'
      };

      const pkgTitle = packageNames[code] || (code ? `Gói ${code}` : 'Chưa nhận diện gói');

      resultBox.style.display = 'block';
      resultBox.innerHTML = `
        <div style="background: rgba(0,0,0,0.35); border: 1.5px solid ${matchedStudent && code ? '#34d399' : '#fbbf24'}; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <strong style="font-size: 14px; color: #38bdf8; font-family: monospace;">${escapeHtml(code ? pkgTitle : 'Giao dịch ngân hàng')}</strong>
              ${amount > 0 ? `<span class="badge" style="background: rgba(16,185,129,0.2); color: #34d399; font-weight: 700; font-size: 11.5px;">+${amount.toLocaleString('vi-VN')} đ</span>` : ''}
              <span class="badge" style="background: rgba(99,102,241,0.2); color: #a5b4fc; font-size: 10.5px;">Phương thức: ${escapeHtml(parsed ? parsed.matchMethod : 'manual')}</span>
            </div>

            <div style="display: flex; gap: 6px; align-items: center;">
              ${matchedStudent && code ? `
                <button type="button" class="btn btn-primary btn-sm" onclick="applyPastedTransactionAction('${matchedStudent.uid}', '${code}', ${amount}, \`${escapeHtml(rawMsg).replace(/`/g, '')}\`)" style="font-size: 12px; padding: 6px 14px; background: linear-gradient(135deg, #10b981, #059669); border: none; font-weight: 700; box-shadow: 0 4px 14px rgba(16,185,129,0.4);">
                  ⚡ Kích Hoạt ${code} Ngay
                </button>
              ` : ''}
            </div>
          </div>

          <!-- Student Profile Match -->
          <div style="display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.03); padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border);">
            ${matchedStudent ? `
              <div style="width: 36px; height: 36px; min-width: 36px; border-radius: 50%; background: linear-gradient(135deg, #a855f7, #6366f1); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; overflow: hidden;">
                ${renderAvatarHtml(matchedStudent.avatar || matchedStudent.displayName, 36, 14)}
              </div>
              <div style="flex: 1;">
                <div style="font-weight: 700; font-size: 13px; color: #ffd700;">${escapeHtml(matchedStudent.displayName)} <span style="font-weight:normal; font-size:11px; color:var(--text-muted);">(${escapeHtml(matchedStudent.email)})</span></div>
                <div style="font-size: 11px; color: var(--text-muted);">🔑 16 Ký tự: <strong style="color:#38bdf8; font-family:monospace;">${shortUid}</strong> • UID: ${matchedStudent.uid}</div>
              </div>
            ` : `
              <div style="color: #f87171; font-size: 12px;">
                ❌ Chưa khớp Flower nào từ nội dung tin nhắn. Hãy kiểm tra 16 ký tự UID hoặc dùng ô tra cứu ở trên.
              </div>
            `}
          </div>
        </div>
      `;
    }
    window.processPastedBankingSms = processPastedBankingSms;

    async function applyPastedTransactionAction(uid, code, amount, rawContent) {
      await quickApplyStudentVipOrSpin(uid, code);
      // Also record to Cloud bank_transactions for auditing history
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';
        await fetch(`${rtdbUrl}/bank_transactions.json${authParam}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: rawContent,
            amount: amount,
            code: code,
            shortUid: getShortUidUpper(uid),
            status: 'completed',
            processedAt: Date.now(),
            timestamp: Date.now(),
            source: 'smart_paste'
          })
        });
        document.getElementById('admin-paste-sms-input').value = '';
        document.getElementById('admin-paste-sms-result').style.display = 'none';
        fetchAdminBankTransactions();
      } catch (e) {}
    }
    window.applyPastedTransactionAction = applyPastedTransactionAction;

    // Multi-Layer Rule-Based & Fuzzy Extraction Engine
    function parseBankTransactionMultiLayer(rawContent, studentsList = []) {
      if (!rawContent || typeof rawContent !== 'string') return null;
      const clean = rawContent.trim();

      let detectedShortUid = '';
      let detectedCode = '';
      let detectedAmount = 0;
      let matchedStudent = null;
      let matchMethod = 'none';

      // 1. Amount Extraction (e.g. +39,000VND or 39.000 đ or 31,590 đ or 39000)
      const amtMatch = clean.match(/(?:\+|\b)(\d{1,3}(?:[.,]\d{3})+|\d{4,7})\s*(?:VND|VNĐ|Đ|D|\b)/i);
      if (amtMatch) {
        const numStr = amtMatch[1].replace(/[.,]/g, '');
        detectedAmount = parseInt(numStr, 10) || 0;
      }

      // 2. Layer 1: Standard & Flexible Regex VOCA <UID_16> <CODE>
      const stdRegex = /(?:VOCA|VOCAFLOW)?[\s:_.-]*([A-Za-z0-9]{16})[\s:_.-]*([A-Za-z0-9]+)?/i;
      const m1 = clean.match(stdRegex);
      if (m1 && m1[1] && m1[1].length === 16) {
        detectedShortUid = m1[1].toUpperCase();
        if (m1[2]) detectedCode = m1[2].toUpperCase();
        matchMethod = 'regex_standard';
      }

      // 3. Fallback: Search for any 16-character alphanumeric token in text
      if (!detectedShortUid) {
        const tokenMatch = clean.match(/\b([A-Za-z0-9]{16})\b/);
        if (tokenMatch) {
          detectedShortUid = tokenMatch[1].toUpperCase();
          matchMethod = 'regex_token_16';
        }
      }

      // 4. Layer 2: Fuzzy Token Scanner against Student List
      if (!detectedShortUid && Array.isArray(studentsList) && studentsList.length > 0) {
        for (const s of studentsList) {
          const sUid16 = (s.shortUid || getShortUidUpper(s.uid)).toUpperCase();
          if (sUid16 && clean.toUpperCase().includes(sUid16)) {
            detectedShortUid = sUid16;
            matchedStudent = s;
            matchMethod = 'fuzzy_token_uid';
            break;
          }
        }
      }

      // 5. Package Code Detection (supports normal and discounted prices)
      if (!detectedCode || !['1M', '1Y', 'LT', 'S5', 'S15', 'S40'].includes(detectedCode)) {
        const upper = clean.toUpperCase();
        if (upper.includes(' 1M') || upper.includes('1M ') || upper.includes('-1M') || upper.includes('_1M') || upper.includes('VIP 1M') || upper.includes('VIP THANG') || upper.includes('VIP THÁNG') || [39000, 31590, 32000, 31000].includes(detectedAmount)) {
          detectedCode = '1M';
        } else if (upper.includes(' 1Y') || upper.includes('1Y ') || upper.includes('-1Y') || upper.includes('_1Y') || upper.includes('VIP 1Y') || upper.includes('VIP NAM') || upper.includes('VIP NĂM') || [299000, 242190, 242000, 240000].includes(detectedAmount)) {
          detectedCode = '1Y';
        } else if (upper.includes(' LT') || upper.includes('LT ') || upper.includes('-LT') || upper.includes('_LT') || upper.includes('VIP LT') || upper.includes('TRON DOI') || upper.includes('TRỌN ĐỜI') || upper.includes('LIFETIME') || [599000, 485190, 485000, 480000].includes(detectedAmount)) {
          detectedCode = 'LT';
        } else if (upper.includes(' S5') || upper.includes('S5 ') || upper.includes('-S5') || upper.includes('SPIN 5') || upper.includes('5 QUAY') || detectedAmount === 10000) {
          detectedCode = 'S5';
        } else if (upper.includes(' S15') || upper.includes('S15 ') || upper.includes('-S15') || upper.includes('SPIN 15') || upper.includes('15 QUAY') || detectedAmount === 25000) {
          detectedCode = 'S15';
        } else if (upper.includes(' S40') || upper.includes('S40 ') || upper.includes('-S40') || upper.includes('SPIN 40') || upper.includes('40 QUAY') || detectedAmount === 50000) {
          detectedCode = 'S40';
        }
      }

      // Match student object
      if (detectedShortUid && !matchedStudent) {
        if (Array.isArray(studentsList) && studentsList.length > 0) {
          matchedStudent = studentsList.find(s => (s.shortUid || getShortUidUpper(s.uid)).toUpperCase() === detectedShortUid || (s.uid || '').toUpperCase() === detectedShortUid);
        }
        if (!matchedStudent && currentUser && currentUser.uid) {
          const cShort = getShortUidUpper(currentUser.uid).toUpperCase();
          if (cShort === detectedShortUid || currentUser.uid.toUpperCase() === detectedShortUid) {
            matchedStudent = {
              uid: currentUser.uid,
              shortUid: cShort,
              displayName: currentUser.displayName || 'Tôi',
              email: currentUser.email || '',
              isVip: isUserVip(),
              vipTier: getUserVipTier(),
              vipExpiresAt: userVipExpiresAt,
              spins: typeof getUserLuckySpins === 'function' ? getUserLuckySpins() : 0,
              points: getUserPoints(),
              hints: getUserHints(),
              skips: getUserSkips(),
              deckCount: (decks || []).length,
              wordCount: (words || []).length
            };
          }
        }
        if (!matchedStudent) {
          matchedStudent = {
            uid: detectedShortUid,
            shortUid: detectedShortUid,
            displayName: 'Flower ' + detectedShortUid,
            email: '',
            isVip: false,
            vipTier: 'none',
            vipExpiresAt: 0,
            spins: 0,
            points: 0,
            hints: 5,
            skips: 3,
            deckCount: 0,
            wordCount: 0
          };
        }
      }

      return {
        shortUid: detectedShortUid,
        code: detectedCode,
        amount: detectedAmount,
        matchedStudent: matchedStudent,
        matchMethod: matchMethod
      };
    }
    window.parseBankTransactionMultiLayer = parseBankTransactionMultiLayer;

    // AI GEMINI BACKUP RECONCILER (For unstructured or messy remarks)
    async function analyzeBankTransactionWithAi(txKey) {
      const tx = adminBankTransactions.find(t => t.key === txKey);
      if (!tx) return;

      const rawMsg = tx.content || tx.syntax || '';
      if (!rawMsg) {
        showToast('⚠️ Không có nội dung giao dịch để phân tích!');
        return;
      }

      showToast('🤖 AI Gemini đang phân tích nội dung đối soát...');

      const studentsSummary = (adminStudentsData || []).slice(0, 50).map(s => ({
        displayName: s.displayName,
        email: s.email,
        shortUid: s.shortUid || getShortUidUpper(s.uid),
        fullUid: s.uid
      }));

      const prompt = `Bạn là chuyên gia đối soát giao dịch ngân hàng tự động cho ứng dụng học từ vựng VocaFlow.
Dưới đây là tin nhắn biến động số dư ngân hàng thực tế từ app MB Bank:
"${rawMsg}"

Danh sách Flower đăng ký trên hệ thống:
${JSON.stringify(studentsSummary)}

Bảng mã gói dịch vụ của VocaFlow:
- 1M: VocaVIP 1 Tháng (39,000đ hoặc giá giảm 31,590đ)
- 1Y: VocaVIP 1 Năm (299,000đ hoặc giá giảm 242,190đ)
- LT: VocaVIP Trọn Đời (599,000đ hoặc giá giảm 485,190đ)
- S5: 5 VocaSpin (10,000đ)
- S15: 15 VocaSpin (25,000đ)
- S40: 40 VocaSpin (50,000đ)

Nhiệm vụ: Hãy phân tích tin nhắn và tìm ra chính xác Flower nào đã chuyển khoản và mua gói nào.
Trả về định dạng JSON DUY NHẤT (không kèm markdown \`\`\`json):
{
  "matchedShortUid": "16_KY_TU_UID_VIET_HOA",
  "matchedStudentName": "Ten Flower",
  "packageCode": "1M | 1Y | LT | S5 | S15 | S40",
  "amountVnd": 39000,
  "confidenceScore": 0.95,
  "aiExplanation": "Giải thích ngắn gọn lý do khớp"
}`;

      try {
        let aiResult = null;
        if (typeof callGeminiApiProxy === 'function') {
          const rawResponse = await callGeminiApiProxy(prompt);
          const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          aiResult = JSON.parse(cleanJson);
        } else if (typeof callActiveAiProvider === 'function') {
          const rawResponse = await callActiveAiProvider(prompt);
          const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          aiResult = JSON.parse(cleanJson);
        }

        if (aiResult && aiResult.matchedShortUid) {
          const sUid = String(aiResult.matchedShortUid).toUpperCase();
          const pCode = String(aiResult.packageCode || '').toUpperCase();
          
          tx.shortUid = sUid;
          tx.code = pCode;
          tx.aiExplanation = aiResult.aiExplanation;
          tx.aiConfidence = aiResult.confidenceScore;
          tx.aiAnalyzed = true;

          // Sync AI update to Cloud
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
          const authParam = token ? '?auth=' + token : '';
          await fetch(`${rtdbUrl}/bank_transactions/${txKey}.json${authParam}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              shortUid: sUid,
              code: pCode,
              aiExplanation: aiResult.aiExplanation,
              aiConfidence: aiResult.confidenceScore,
              aiAnalyzed: true
            })
          });

          showToast(`🎯 AI đã phân tích xong: Khớp ${aiResult.matchedStudentName} (${pCode})!`);
          renderAdminBankTransactionsListUI();
        } else {
          showToast('⚠️ AI không thể xác định chắc chắn Flower từ tin nhắn này.');
        }
      } catch (err) {
        console.error('AI Reconciler Error:', err);
        showToast('⚠️ Lỗi kết nối AI: ' + err.message);
      }
    }
    window.analyzeBankTransactionWithAi = analyzeBankTransactionWithAi;

    async function lookupVipStudentByInput(val) {
      const q = (val || '').toUpperCase().trim();
      const resultBox = document.getElementById('admin-vip-lookup-result');
      if (!resultBox) return;

      if (!q) {
        resultBox.style.display = 'none';
        resultBox.innerHTML = '';
        return;
      }

      if (!adminStudentsData || adminStudentsData.length === 0) {
        resultBox.style.display = 'block';
        resultBox.innerHTML = '<div style="text-align:center; padding:12px; color:var(--text-muted);">⏳ Đang đồng bộ danh sách Flower từ Cloud...</div>';
        await fetchAdminStudentsList();
      }

      // Match by 16-char short UID, full UID, email, or displayName
      let matched = (adminStudentsData || []).filter(s => {
        const short = (s.shortUid || getShortUidUpper(s.uid)).toUpperCase();
        const full = (s.uid || '').toUpperCase();
        const em = (s.email || '').toUpperCase();
        const name = (s.displayName || '').toUpperCase();
        return short === q || full === q || short.includes(q) || full.includes(q) || em.includes(q) || name.includes(q);
      });

      // If not matched, check current user
      if (matched.length === 0 && currentUser && currentUser.uid) {
        const cShort = getShortUidUpper(currentUser.uid).toUpperCase();
        const cFull = (currentUser.uid || '').toUpperCase();
        const cEm = (currentUser.email || '').toUpperCase();
        const cName = (currentUser.displayName || '').toUpperCase();
        if (cShort === q || cFull === q || cShort.includes(q) || cFull.includes(q) || cEm.includes(q) || cName.includes(q)) {
          const curObj = {
            uid: currentUser.uid,
            shortUid: cShort,
            displayName: currentUser.displayName || 'Tôi',
            email: currentUser.email || '',
            avatar: getUserAvatar(),
            isVip: isUserVip(),
            vipTier: getUserVipTier(),
            vipExpiresAt: userVipExpiresAt,
            points: getUserPoints(),
            hints: getUserHints(),
            skips: getUserSkips(),
            spins: typeof getUserLuckySpins === 'function' ? getUserLuckySpins() : 0,
            deckCount: (decks || []).length,
            wordCount: (words || []).length
          };
          matched.push(curObj);
          if (!adminStudentsData.some(s => s.uid === currentUser.uid)) adminStudentsData.push(curObj);
        }
      }

      // If still not matched and query looks like a UID, offer direct lookup/activation
      if (matched.length === 0 && q.length >= 8) {
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
          const authParam = token ? '?auth=' + token : '';
          const directRes = await fetch(`${rtdbUrl}/users/${q}.json${authParam}`);
          if (directRes.ok) {
            const uData = await directRes.json();
            if (uData && typeof uData === 'object') {
              const prof = uData.profile || {};
              const eco = uData.economy || {};
              const sObj = {
                uid: q,
                shortUid: getShortUidUpper(q),
                displayName: prof.displayName || (prof.email ? prof.email.split('@')[0] : 'Flower ' + q.substring(0, 6)),
                email: prof.email || uData.email || '',
                avatar: prof.avatar || uData.avatar || '',
                isVip: !!prof.isVip,
                vipTier: prof.vipTier || 'none',
                vipExpiresAt: prof.vipExpiresAt || 0,
                points: eco.points || uData.points || 0,
                hints: eco.hints || uData.hints || 5,
                skips: eco.skips || uData.skips || 3,
                spins: eco.spins || eco.luckySpins || 0,
                deckCount: Array.isArray(uData.decks) ? uData.decks.length : 0,
                wordCount: Array.isArray(uData.words) ? uData.words.length : 0
              };
              matched.push(sObj);
              if (!adminStudentsData.some(s => s.uid === q)) adminStudentsData.push(sObj);
            }
          }
        } catch (e) {}

        if (matched.length === 0) {
          const directObj = {
            uid: q,
            shortUid: getShortUidUpper(q),
            displayName: 'Flower (UID: ' + getShortUidUpper(q) + ')',
            email: 'Chưa có email',
            avatar: '',
            isVip: false,
            vipTier: 'none',
            vipExpiresAt: 0,
            points: 0,
            hints: 5,
            skips: 3,
            spins: 0,
            deckCount: 0,
            wordCount: 0
          };
          matched.push(directObj);
        }
      }

      if (matched.length === 0) {
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
          <div style="background: rgba(239,68,68,0.08); border: 1px dashed rgba(239,68,68,0.35); border-radius: 10px; padding: 12px; text-align: center; color: #f87171; font-size: 12px;">
            ❌ Không tìm thấy Flower nào khớp với mã tra cứu: <strong>${escapeHtml(q)}</strong>
          </div>
        `;
        return;
      }

      resultBox.style.display = 'block';
      let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
      matched.forEach(s => {
        const shortUid = s.shortUid || getShortUidUpper(s.uid);
        const isVip = !!s.isVip;
        const tier = s.vipTier || 'none';
        const expStr = s.vipExpiresAt ? new Date(s.vipExpiresAt).toLocaleDateString('vi-VN') : (tier === 'lifetime' ? 'Vĩnh viễn' : 'Chưa kích hoạt');
        const spins = s.spins || 0;

        html += `
          <div style="background: rgba(0,0,0,0.3); border: 1.5px solid ${isVip ? '#fbbf24' : 'var(--border)'}; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px;">
            <!-- Header Info -->
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 42px; height: 42px; min-width: 42px; border-radius: 50%; background: linear-gradient(135deg, #a855f7, #6366f1); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; overflow: hidden; ${isVip ? 'box-shadow: 0 0 0 2px #fbbf24, 0 0 12px rgba(251,191,36,0.6);' : ''}">
                  ${renderAvatarHtml(s.avatar || s.displayName, 42, 16)}
                </div>
                <div>
                  <div style="font-weight: 800; font-size: 14px; color: var(--text); display: flex; align-items: center; gap: 6px;">
                    <span>${(typeof renderUsernameWithEffectHtml === 'function') ? renderUsernameWithEffectHtml(s.displayName, s.equippedWardrobe?.nameEffect || (isVip ? 'vip' : 'default')) : escapeHtml(s.displayName)}</span>
                    ${isVip ? `<span class="badge" style="background: rgba(245,158,11,0.25); color: #fbbf24; font-size: 10px; font-weight: 700;">👑 VIP (${tier.toUpperCase()})</span>` : `<span class="badge" style="background: rgba(100,116,139,0.2); color: #94a3b8; font-size: 10px;">Thường</span>`}
                  </div>
                  <div style="font-size: 11px; color: var(--text-muted);">✉️ ${escapeHtml(s.email)} • Hạn VIP: <strong style="color:${isVip ? '#ffd700' : 'var(--text-muted)'};">${expStr}</strong></div>
                </div>
              </div>

              <!-- UID Badges -->
              <div style="text-align: right; font-size: 11px;">
                <div style="background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3); padding: 3px 8px; border-radius: 6px; color: #ffd700; font-family: monospace; font-weight: 800; font-size: 12px; display: inline-block;">
                  🔑 16 Ký Tự: ${shortUid}
                </div>
                <div style="font-size: 9.5px; color: var(--text-muted); margin-top: 2px;">UID: ${s.uid}</div>
              </div>
            </div>

            <!-- Stats Bar -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 6px 8px; text-align: center; font-size: 11px;">
              <div><span style="color:var(--text-muted);">🪙 VoCoin:</span> <strong style="color:#fbbf24;">${s.points}</strong></div>
              <div><span style="color:var(--text-muted);">🎡 Quay:</span> <strong style="color:#38bdf8;">${spins} lượt</strong></div>
              <div><span style="color:var(--text-muted);">💡 VocaHint:</span> <strong style="color:#34d399;">${s.hints}</strong></div>
              <div><span style="color:var(--text-muted);">📚 VocaDeck:</span> <strong style="color:#a855f7;">${s.deckCount}</strong></div>
            </div>

            <!-- 1-Click Fast Actions -->
            <div>
              <div style="font-size: 11px; font-weight: 700; color: #38bdf8; margin-bottom: 6px;">⚡ Nạp Gói 1-Click Nhanh Cho Flower Này:</div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button type="button" class="btn btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', '1M')" style="background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  🟢 + 1M (VocaVIP Tháng)
                </button>
                <button type="button" class="btn btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', '1Y')" style="background: linear-gradient(135deg, #38bdf8, #0284c7); color: white; border: none; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  🟡 + 1Y (VocaVIP Năm)
                </button>
                <button type="button" class="btn btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', 'LT')" style="background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  👑 + LT (VocaVIP Trọn Đời)
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', 'S5')" style="border-color: rgba(245,158,11,0.5); color: #fbbf24; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  🎡 + S5 (5 VocaSpin)
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', 'S15')" style="border-color: rgba(236,72,153,0.5); color: #f472b6; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  🎡 + S15 (15 VocaSpin)
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', 'S40')" style="border-color: rgba(168,85,247,0.5); color: #c084fc; font-weight: 700; font-size: 11px; padding: 5px 10px;">
                  🎡 + S40 (40 VocaSpin)
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="quickApplyStudentVipOrSpin('${escapeHtml(s.uid)}', 'cancel_vip')" style="border-color: rgba(239,68,68,0.4); color: #f87171; font-weight: 600; font-size: 11px; padding: 5px 8px;">
                  ❌ Hủy VocaVIP
                </button>
              </div>
            </div>
          </div>
        `;
      });
      html += '</div>';
      resultBox.innerHTML = html;
    }
    window.lookupVipStudentByInput = lookupVipStudentByInput;

    async function quickApplyStudentVipOrSpin(uid, actionType) {
      let student = (adminStudentsData || []).find(s => s.uid === uid || (s.shortUid || getShortUidUpper(s.uid)).toUpperCase() === String(uid).toUpperCase());
      if (!student) {
        student = {
          uid: uid,
          shortUid: getShortUidUpper(uid),
          displayName: 'Flower ' + getShortUidUpper(uid),
          email: '',
          isVip: false,
          vipTier: 'none',
          vipExpiresAt: 0,
          spins: 0,
          points: 0,
          hints: 5,
          skips: 3,
          deckCount: 0,
          wordCount: 0
        };
        if (Array.isArray(adminStudentsData)) adminStudentsData.push(student);
      }

      const act = String(actionType).toUpperCase();
      let isVip = student.isVip;
      let vipTier = student.vipTier || 'none';
      let vipExpiresAt = student.vipExpiresAt || 0;
      let spins = student.spins || 0;
      let actionLabel = '';

      if (act === '1M') {
        isVip = true;
        vipTier = 'monthly';
        const base = (vipExpiresAt && vipExpiresAt > Date.now()) ? vipExpiresAt : Date.now();
        vipExpiresAt = base + 30 * 86400000;
        actionLabel = '👑 Kích hoạt VIP 1 Tháng (+30 ngày)';
      } else if (act === '1Y') {
        isVip = true;
        vipTier = 'yearly';
        const base = (vipExpiresAt && vipExpiresAt > Date.now()) ? vipExpiresAt : Date.now();
        vipExpiresAt = base + 365 * 86400000;
        actionLabel = '👑 Kích hoạt VIP 1 Năm (+365 ngày)';
      } else if (act === 'LT') {
        isVip = true;
        vipTier = 'lifetime';
        vipExpiresAt = 0;
        actionLabel = '👑 Kích hoạt VocaVIP Trọn Đời (Lifetime)';
      } else if (act === 'S5') {
        spins += 5;
        actionLabel = '🎡 Cộng +5 VocaSpin';
      } else if (act === 'S15') {
        spins += 15;
        actionLabel = '🎡 Cộng +15 VocaSpin';
      } else if (act === 'S40') {
        spins += 40;
        actionLabel = '🎡 Cộng +40 VocaSpin';
      } else if (act === 'CANCEL_VIP') {
        isVip = false;
        vipTier = 'none';
        vipExpiresAt = 0;
        actionLabel = '❌ Đã hủy kích hoạt VocaVIP';
      }

      if (!confirm(`Xác nhận thực hiện: "${actionLabel}" cho Flower ${student.displayName} (UID: ${student.shortUid || getShortUidUpper(uid)})?`)) {
        return;
      }

      showToast('⏳ Đang cập nhật dữ liệu lên Firebase Cloud...');

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';

        // 1. Update Profile
        await fetch(`${rtdbUrl}/users/${uid}/profile.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isVip: isVip,
            vipTier: vipTier,
            vipExpiresAt: vipExpiresAt,
            lastAdminUpdate: Date.now()
          })
        });

        // 2. Update Economy
        await fetch(`${rtdbUrl}/users/${uid}/economy.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spins: spins,
            luckySpins: spins,
            lastAdminUpdate: Date.now()
          })
        });

        // Update local cache
        student.isVip = isVip;
        student.vipTier = vipTier;
        student.vipExpiresAt = vipExpiresAt;
        student.spins = spins;
        student.luckySpins = spins;

        // If adjusting current logged-in account
        if (currentUser && (currentUser.uid === uid || getShortUidUpper(currentUser.uid).toUpperCase() === String(uid).toUpperCase())) {
          currentUser.isVip = isVip;
          currentUser.vipTier = vipTier;
          currentUser.vipExpiresAt = vipExpiresAt;
          userIsVip = isVip;
          userVipTier = vipTier;
          userVipExpiresAt = vipExpiresAt;
          localStorage.setItem('vocaflow_user_is_vip', isVip ? 'true' : 'false');
          localStorage.setItem('vocaflow_user_vip_tier', vipTier);
          localStorage.setItem('vocaflow_user_vip_expires_at', vipExpiresAt.toString());
          if (act.startsWith('S') && typeof setLuckySpinsCount === 'function') {
            setLuckySpinsCount(spins);
          }
          updateAuthUI();
          if (typeof refreshAdminVipUI === 'function') refreshAdminVipUI();
        }

        // v0.10.9-46: Record to Successful Activations Log (Cloud & Local)
        const activationRecord = {
          key: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
          timestamp: Date.now(),
          uid: student.uid,
          shortUid: student.shortUid || getShortUidUpper(student.uid),
          displayName: student.displayName || 'Flower ' + getShortUidUpper(student.uid),
          email: student.email || '',
          actionType: act,
          actionLabel: actionLabel,
          status: 'success'
        };
        saveAdminVipActivationRecord(activationRecord);

        showToast(`🎉 ${actionLabel} thành công cho ${student.displayName}!`);
        lookupVipStudentByInput(document.getElementById('admin-vip-lookup-input')?.value || student.uid);
        if (typeof renderAdminStudentsTable === 'function') renderAdminStudentsTable();

      } catch (e) {
        console.error('Quick Apply VIP Error:', e);
        showToast('⚠️ Lỗi cập nhật Cloud: ' + e.message);
      }
    }
    window.quickApplyStudentVipOrSpin = quickApplyStudentVipOrSpin;

    // =========================================================================
    // VIP ACTIVATIONS AUDIT LOG ENGINE (v0.10.9-46)
    // =========================================================================
    let adminVipActivations = [];

    async function saveAdminVipActivationRecord(record) {
      if (!record || !record.key) return;
      if (!Array.isArray(adminVipActivations)) adminVipActivations = [];
      adminVipActivations.unshift(record);

      try {
        localStorage.setItem('vocaflow_admin_vip_activations', JSON.stringify(adminVipActivations.slice(0, 100)));
      } catch (e) {}

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';
        await fetch(`${rtdbUrl}/vip_activations/${record.key}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
      } catch (e) {
        console.warn('Failed to push vip activation record to Cloud:', e);
      }
      renderAdminVipActivationsListUI();
    }

    async function fetchAdminVipActivations() {
      const listEl = document.getElementById('admin-vip-activations-list');
      if (!listEl) return;
      listEl.innerHTML = '<div style="text-align: center; padding: 16px; color: var(--text-muted);">⏳ Đang tải lịch sử kích hoạt từ Firebase Cloud...</div>';

      try {
        const savedLocal = localStorage.getItem('vocaflow_admin_vip_activations');
        if (savedLocal) {
          try { adminVipActivations = JSON.parse(savedLocal) || []; } catch(e) {}
        }

        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';

        const res = await fetch(`${rtdbUrl}/vip_activations.json${authParam}`);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === 'object') {
            const cloudItems = [];
            for (const [key, val] of Object.entries(data)) {
              if (val && typeof val === 'object') {
                cloudItems.push({ key, ...val });
              }
            }
            cloudItems.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            adminVipActivations = cloudItems;
            try { localStorage.setItem('vocaflow_admin_vip_activations', JSON.stringify(adminVipActivations.slice(0, 100))); } catch(e) {}
          }
        }
        renderAdminVipActivationsListUI();
        showToast('🔄 Đã cập nhật danh sách kích hoạt thành công!');
      } catch (e) {
        renderAdminVipActivationsListUI();
      }
    }
    window.fetchAdminVipActivations = fetchAdminVipActivations;

    function renderAdminVipActivationsListUI() {
      const listEl = document.getElementById('admin-vip-activations-list');
      if (!listEl) return;

      if (!adminVipActivations || adminVipActivations.length === 0) {
        listEl.innerHTML = '<div style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 12px;"><em>Chưa có bản ghi kích hoạt nào trên hệ thống.</em></div>';
        return;
      }

      const pkgColors = {
        '1M': { bg: 'rgba(16,185,129,0.15)', text: '#34d399', border: 'rgba(16,185,129,0.4)', title: '👑 VocaVIP Tháng (39k)' },
        '1Y': { bg: 'rgba(56,189,248,0.15)', text: '#38bdf8', border: 'rgba(56,189,248,0.4)', title: '🟡 VocaVIP Năm (299k)' },
        'LT': { bg: 'rgba(245,158,11,0.15)', text: '#fbbf24', border: 'rgba(245,158,11,0.4)', title: '👑 VocaVIP Trọn Đời (599k)' },
        'S5': { bg: 'rgba(245,158,11,0.15)', text: '#fbbf24', border: 'rgba(245,158,11,0.4)', title: '🎡 +5 VocaSpin (10k)' },
        'S15': { bg: 'rgba(236,72,153,0.15)', text: '#f472b6', border: 'rgba(236,72,153,0.4)', title: '🎡 +15 VocaSpin (25k)' },
        'S40': { bg: 'rgba(168,85,247,0.15)', text: '#c084fc', border: 'rgba(168,85,247,0.4)', title: '🎡 +40 VocaSpin (50k)' },
        'CANCEL_VIP': { bg: 'rgba(239,68,68,0.15)', text: '#f87171', border: 'rgba(239,68,68,0.4)', title: '❌ Hủy VIP' }
      };

      let html = '';
      adminVipActivations.forEach(item => {
        const timeStr = item.timestamp ? formatDateTime(new Date(item.timestamp).toISOString()) : 'Vừa xong';
        const code = (item.actionType || '').toUpperCase();
        const pkgInfo = pkgColors[code] || { bg: 'rgba(99,102,241,0.15)', text: '#818cf8', border: 'rgba(99,102,241,0.4)', title: item.actionLabel || code };
        const sUid = (item.shortUid || getShortUidUpper(item.uid || '')).toUpperCase();

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid rgba(255,255,255,0.08); border-left: 4px solid ${pkgInfo.text}; border-radius: 10px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <div style="display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="badge" style="background: ${pkgInfo.bg}; color: ${pkgInfo.text}; border: 1px solid ${pkgInfo.border}; font-weight: 800; font-size: 11px; padding: 2px 8px;">${escapeHtml(pkgInfo.title)}</span>
                <strong style="font-size: 13px; color: var(--text); cursor: pointer; text-decoration: underline;" onclick="lookupVipStudentByInput('${escapeHtml(item.uid)}')" title="Bấm để tra cứu Flower này">${escapeHtml(item.displayName || 'Flower')}</strong>
                ${item.email ? `<span style="font-size: 11.5px; color: var(--text-muted);">(${escapeHtml(item.email)})</span>` : ''}
              </div>
              <div style="font-size: 11px; color: var(--text-muted); display: flex; align-items: center; gap: 8px;">
                <span>🆔 <code>${escapeHtml(sUid)}</code></span>
                <span>•</span>
                <span>⏱️ ${timeStr}</span>
                <span>•</span>
                <span style="color: #34d399; font-weight: 700;">✅ Thành công</span>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <button type="button" class="btn btn-outline btn-icon btn-sm" onclick="deleteAdminVipActivation('${escapeHtml(item.key)}')" style="color: #f87171; border-color: rgba(239,68,68,0.3); padding: 4px 6px;" title="Xóa bản ghi này">
                <svg class="icon icon-sm"><use href="#i-close"/></svg>
              </button>
            </div>
          </div>
        `;
      });

      listEl.innerHTML = html;
    }

    async function deleteAdminVipActivation(actKey) {
      if (!confirm('Xóa bản ghi lịch sử kích hoạt này?')) return;
      adminVipActivations = adminVipActivations.filter(a => a.key !== actKey);
      try {
        localStorage.setItem('vocaflow_admin_vip_activations', JSON.stringify(adminVipActivations.slice(0, 100)));
      } catch(e) {}
      renderAdminVipActivationsListUI();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';
        await fetch(`${rtdbUrl}/vip_activations/${actKey}.json${authParam}`, { method: 'DELETE' });
      } catch(e) {}
      showToast('🗑️ Đã xóa bản ghi!');
    }
    window.deleteAdminVipActivation = deleteAdminVipActivation;

    async function clearAdminVipActivationsLog() {
      if (!confirm('Bạn có chắc muốn xóa toàn bộ lịch sử kích hoạt thành công trên Cloud & Local?')) return;
      adminVipActivations = [];
      try { localStorage.removeItem('vocaflow_admin_vip_activations'); } catch(e) {}
      renderAdminVipActivationsListUI();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';
        await fetch(`${rtdbUrl}/vip_activations.json${authParam}`, { method: 'DELETE' });
      } catch(e) {}
      showToast('🗑️ Đã xóa toàn bộ lịch sử kích hoạt!');
    }
    window.clearAdminVipActivationsLog = clearAdminVipActivationsLog;

    function switchPublisherTab(tab) {
      const isStudents = tab === 'students';
      const isCodes = tab === 'codes';
      const isWallet = tab === 'wallet';
      const isBugs = tab === 'bugs';
      const isVipGateway = tab === 'vip-gateway';

      const sContent = document.getElementById('pub-tab-content-students');
      const cContent = document.getElementById('pub-tab-content-codes');
      const wContent = document.getElementById('pub-tab-content-wallet');
      const bContent = document.getElementById('pub-tab-content-bugs');
      const vContent = document.getElementById('pub-tab-content-vip-gateway');

      if (sContent) sContent.style.display = isStudents ? 'flex' : 'none';
      if (cContent) cContent.style.display = isCodes ? 'block' : 'none';
      if (wContent) wContent.style.display = isWallet ? 'block' : 'none';
      if (bContent) bContent.style.display = isBugs ? 'block' : 'none';
      if (vContent) vContent.style.display = isVipGateway ? 'block' : 'none';

      const sBtn = document.getElementById('pub-tab-btn-students');
      const cBtn = document.getElementById('pub-tab-btn-codes');
      const wBtn = document.getElementById('pub-tab-btn-wallet');
      const bBtn = document.getElementById('pub-tab-btn-bugs');
      const vBtn = document.getElementById('pub-tab-btn-vip-gateway');

      if (sBtn) sBtn.className = isStudents ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      if (cBtn) cBtn.className = isCodes ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      if (wBtn) wBtn.className = isWallet ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      if (bBtn) bBtn.className = isBugs ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      if (vBtn) vBtn.className = isVipGateway ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';

      if (isStudents && adminStudentsData.length === 0) {
        fetchAdminStudentsList();
      }
      if (isCodes) {
        refreshAdminGiftCodesList();
      }
      if (isBugs) {
        fetchAdminBugReportsList();
      }
      if (isVipGateway) {
        if (adminStudentsData.length === 0) fetchAdminStudentsList();
        fetchAdminVipActivations();
      }
    }
    window.switchPublisherTab = switchPublisherTab;

    async function fetchAdminStudentsList() {
      const container = document.getElementById('admin-students-list-container');
      if (!container) return;
      container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted);"><span style=\"font-size: 24px; display: block; margin-bottom: 8px;\">⏳</span>Đang tải dữ liệu Flower từ Firebase Cloud...</div>';

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      try {
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        let res = null;
        if (token) {
          try { res = await fetch(rtdbUrl + '/users.json?auth=' + token); } catch(e1) {}
        }
        if (!res || !res.ok) {
          res = await fetch(rtdbUrl + '/users.json');
        }
        if (!res.ok) {
          container.innerHTML = '<div style="text-align: center; padding: 20px; color: #ef4444;">⚠️ Không thể tải danh sách Flower (Mã lỗi ' + res.status + '). Vui lòng kiểm tra quyền truy cập hoặc kết nối mạng.</div>';
          return;
        }

        const data = await res.json();
        if (!data || typeof data !== 'object') {
          container.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-muted);">Chưa có Flower nào đăng ký trên hệ thống.</div>';
          return;
        }

        const studentsList = [];
        for (const [uid, uData] of Object.entries(data)) {
          if (!uData || typeof uData !== 'object') continue;
          const u = uData || {};
          const prof = u.profile || {};
          const email = prof.email || u.email || '';

          // Filter out dummy/root nodes and ghost test bot accounts
          const normEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
          const isGhostTestAccount = !normEmail || !normEmail.includes('@') ||
            uid === 'user_julies' || uid === 'u1' || uid === 'official' ||
            uid.startsWith('test_') || uid.startsWith('u_test') || uid.startsWith('free_user_test') || uid === 'user-test-decouple' ||
            normEmail.endsWith('@vocaflow.app') || normEmail.endsWith('@vocaflow.com') || normEmail.endsWith('@example.com');
          if (isGhostTestAccount) {
            continue;
          }

          const eco = u.economy || {};
          let points = 0;
          if (typeof eco.points === 'number') points = eco.points;
          else if (typeof u.points === 'number') points = u.points;
          else if (typeof prof.points === 'number') points = prof.points;
          else if (eco.points !== undefined) points = parseInt(eco.points, 10) || 0;
          else if (u.points !== undefined) points = parseInt(u.points, 10) || 0;

          let hints = 5;
          if (typeof eco.hints === 'number') hints = eco.hints;
          else if (typeof u.hints === 'number') hints = u.hints;
          else if (typeof prof.hints === 'number') hints = prof.hints;
          else if (eco.hints !== undefined) hints = parseInt(eco.hints, 10) || 0;
          else if (u.hints !== undefined) hints = parseInt(u.hints, 10) || 0;

          let skips = 0;
          if (currentUser && currentUser.uid === uid) {
            skips = getUserSkips();
          } else if (typeof eco.skips === 'number') skips = eco.skips;
          else if (typeof u.skips === 'number') skips = u.skips;
          else if (typeof prof.skips === 'number') skips = prof.skips;
          else if (eco.skips !== undefined) skips = parseInt(eco.skips, 10) || 0;
          else if (u.skips !== undefined) skips = parseInt(u.skips, 10) || 0;
          else skips = 3;

          const rawBio = prof.bio || u.bio || prof.userBio || u.userBio || prof.learningGoal || u.learningGoal || '';
          const uDecks = Array.isArray(u.decks) ? u.decks : (u.decks ? Object.values(u.decks) : []);
          const uWords = Array.isArray(u.words) ? u.words : (u.words ? Object.values(u.words) : []);
          const rawAv = prof.avatar || u.avatar || '';
          const avatar = (typeof rawAv === 'string' && (rawAv.startsWith('data:image') || rawAv.startsWith('http'))) ? rawAv : '';

          const rawVip = (prof.isVip === true || u.isVip === true);
          const rawTier = (prof.vipTier || u.vipTier || 'none');
          const vipExp = Number(prof.vipExpiresAt || u.vipExpiresAt || 0);

          let isVipStudent = false;
          let vipTierStudent = 'none';

          if (currentUser && currentUser.uid === uid) {
            isVipStudent = isUserVip();
            vipTierStudent = getUserVipTier();
          } else if (rawVip) {
            if (rawTier === 'lifetime') {
              isVipStudent = true;
              vipTierStudent = 'lifetime';
            } else if (vipExp > 0 && vipExp > Date.now()) {
              isVipStudent = true;
              vipTierStudent = rawTier || 'try';
            } else {
              isVipStudent = false;
              vipTierStudent = 'none';
            }
          }

          let spins = 0;
          if (currentUser && currentUser.uid === uid) {
            spins = typeof getUserLuckySpins === 'function' ? getUserLuckySpins() : 0;
          } else if (typeof eco.spins === 'number') spins = eco.spins;
          else if (typeof eco.luckySpins === 'number') spins = eco.luckySpins;
          else if (typeof u.spins === 'number') spins = u.spins;
          else if (typeof prof.spins === 'number') spins = prof.spins;
          else if (eco.spins !== undefined) spins = parseInt(eco.spins, 10) || 0;
          else if (eco.luckySpins !== undefined) spins = parseInt(eco.luckySpins, 10) || 0;

          let freezes = 0;
          if (currentUser && currentUser.uid === uid) {
            freezes = typeof getUserFlowFreezes === 'function' ? getUserFlowFreezes() : userFlowFreezes;
          } else if (typeof eco.flowFreezes === 'number') freezes = eco.flowFreezes;
          else if (typeof u.flowFreezes === 'number') freezes = u.flowFreezes;
          else if (typeof prof.flowFreezes === 'number') freezes = prof.flowFreezes;
          else if (typeof u.streakFreezes === 'number') freezes = u.streakFreezes;
          else if (typeof eco.streakFreezes === 'number') freezes = eco.streakFreezes;
          else if (u.flow && typeof u.flow.freezes === 'number') freezes = u.flow.freezes;
          else if (eco.flowFreezes !== undefined) freezes = parseInt(eco.flowFreezes, 10) || 0;

          const candidateStudent = {
            uid: uid,
            shortUid: getShortUidUpper(uid),
            displayName: prof.displayName || email.split('@')[0],
            email: email,
            avatar: avatar,
            bio: rawBio,
            points: points,
            hints: hints,
            skips: skips,
            spins: spins,
            luckySpins: spins,
            flowFreezes: freezes,
            deckCount: uDecks.length,
            wordCount: uWords.length,
            lastSync: prof.lastSync || u.lastSync || '',
            rawDecks: uDecks,
            rawWords: uWords,
            isVip: isVipStudent,
            vipTier: vipTierStudent,
            vipExpiresAt: isVipStudent ? vipExp : 0,
            mergedDuplicateUids: []
          };

          const existingIdx = studentsList.findIndex(st => (st.email || '').trim().toLowerCase() === normEmail);
          if (existingIdx !== -1) {
            const existing = studentsList[existingIdx];
            const existingSyncTime = existing.lastSync ? new Date(existing.lastSync).getTime() : 0;
            const candidateSyncTime = candidateStudent.lastSync ? new Date(candidateStudent.lastSync).getTime() : 0;
            const shouldReplace =
              (candidateStudent.isVip && !existing.isVip) ||
              (candidateStudent.isVip === existing.isVip && candidateSyncTime > existingSyncTime) ||
              (candidateStudent.isVip === existing.isVip && candidateSyncTime === existingSyncTime && candidateStudent.points > existing.points);
            const mergedSet = new Set([
              ...(Array.isArray(existing.mergedDuplicateUids) ? existing.mergedDuplicateUids : []),
              ...(Array.isArray(candidateStudent.mergedDuplicateUids) ? candidateStudent.mergedDuplicateUids : [])
            ]);
            if (shouldReplace) {
              if (existing.uid && existing.uid !== candidateStudent.uid) {
                mergedSet.add(existing.uid);
              }
              candidateStudent.mergedDuplicateUids = Array.from(mergedSet);
              studentsList[existingIdx] = candidateStudent;
            } else {
              if (candidateStudent.uid && candidateStudent.uid !== existing.uid) {
                mergedSet.add(candidateStudent.uid);
              }
              existing.mergedDuplicateUids = Array.from(mergedSet);
            }
          } else {
            studentsList.push(candidateStudent);
          }
        }

        adminStudentsData = studentsList;
        updateAdminStudentsStatsUI();

        renderAdminStudentsTable();
      } catch (err) {
        console.error('Fetch students error:', err);
        container.innerHTML = '<div style="text-align: center; padding: 20px; color: #ef4444;">Lỗi khi tải dữ liệu Flower: ' + escapeHtml(err.message || 'Lỗi không xác định') + '</div>';
      }
    }
    window.fetchAdminStudentsList = fetchAdminStudentsList;

    function updateAdminStudentsStatsUI() {
      const totalStudents = adminStudentsData.length;
      const totalDecks = adminStudentsData.reduce((sum, s) => sum + (s.deckCount || 0), 0);
      const totalWords = adminStudentsData.reduce((sum, s) => sum + (s.wordCount || 0), 0);
      const totalPoints = adminStudentsData.reduce((sum, s) => sum + (s.points || 0), 0);

      const sCountEl = document.getElementById('admin-stat-total-students');
      const dCountEl = document.getElementById('admin-stat-total-decks');
      const pCountEl = document.getElementById('admin-stat-total-points');

      if (sCountEl) sCountEl.textContent = totalStudents + ' Flower';
      if (dCountEl) dCountEl.textContent = totalDecks + ' bộ (' + totalWords + ' từ)';
      if (pCountEl) pCountEl.textContent = totalPoints.toLocaleString() + ' VoCoin';

      const vipCount = adminStudentsData.filter(s => s.isVip).length;
      const freeCount = totalStudents - vipCount;
      const pillAll = document.getElementById('admin-pill-count-all');
      const pillVip = document.getElementById('admin-pill-count-vip');
      const pillFree = document.getElementById('admin-pill-count-free');
      if (pillAll) pillAll.textContent = totalStudents;
      if (pillVip) pillVip.textContent = vipCount;
      if (pillFree) pillFree.textContent = freeCount;
    }
    window.updateAdminStudentsStatsUI = updateAdminStudentsStatsUI;

    let adminStudentsPillFilter = 'all';

    function setAdminStudentsPillFilter(filter) {
      adminStudentsPillFilter = filter || 'all';
      const btnAll = document.getElementById('btn-student-filter-all');
      const btnVip = document.getElementById('btn-student-filter-vip');
      const btnFree = document.getElementById('btn-student-filter-free');

      if (btnAll) {
        if (adminStudentsPillFilter === 'all') {
          btnAll.className = 'btn btn-sm btn-primary';
          btnAll.style.background = 'var(--primary)';
          btnAll.style.color = 'white';
        } else {
          btnAll.className = 'btn btn-sm btn-outline';
          btnAll.style.background = 'transparent';
          btnAll.style.color = 'var(--text-muted)';
        }
      }

      if (btnVip) {
        if (adminStudentsPillFilter === 'vip') {
          btnVip.className = 'btn btn-sm btn-primary';
          btnVip.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
          btnVip.style.color = 'white';
        } else {
          btnVip.className = 'btn btn-sm btn-outline';
          btnVip.style.background = 'transparent';
          btnVip.style.color = '#fbbf24';
        }
      }

      if (btnFree) {
        if (adminStudentsPillFilter === 'free') {
          btnFree.className = 'btn btn-sm btn-primary';
          btnFree.style.background = 'linear-gradient(135deg, #10b981, #059669)';
          btnFree.style.color = 'white';
        } else {
          btnFree.className = 'btn btn-sm btn-outline';
          btnFree.style.background = 'transparent';
          btnFree.style.color = 'var(--text-muted)';
        }
      }

      renderAdminStudentsTable();
    }
    window.setAdminStudentsPillFilter = setAdminStudentsPillFilter;

    function filterAdminStudents(query) {
      renderAdminStudentsTable(query);
    }

    function renderAdminStudentsTable(filterQuery = '') {
      const container = document.getElementById('admin-students-list-container');
      if (!container) return;

      const searchInput = document.getElementById('admin-students-search-input');
      const q = (filterQuery || (searchInput ? searchInput.value : '')).toLowerCase().trim();

      const dataList = (window.adminStudentsData && Array.isArray(window.adminStudentsData)) ? window.adminStudentsData : ((typeof adminStudentsData !== 'undefined' && Array.isArray(adminStudentsData)) ? adminStudentsData : []);
      const filtered = dataList.filter(s => {
        if (!s) return false;
        if (adminStudentsPillFilter === 'vip' && !s.isVip) return false;
        if (adminStudentsPillFilter === 'free' && s.isVip) return false;
        if (!q) return true;
        return (s.displayName || '').toLowerCase().includes(q) || (s.email || '').toLowerCase().includes(q) || (s.uid || '').toLowerCase().includes(q);
      });

      if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted);">Không tìm thấy Flower nào phù hợp với bộ lọc hiện tại.</div>';
        return;
      }

      let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
      filtered.forEach(s => {
        const avatarDisplay = s.avatar || (s.displayName ? s.displayName.trim()[0] : 'U').toUpperCase();
        const formattedDate = s.lastSync ? formatDateTime(s.lastSync) : 'Chưa đồng bộ';

        // Format direct VIP expiration string (v1.0-1: strict lifetime check vs timed tiers)
        let vipExpiryBadgeHtml = '';
        if (s.isVip) {
          if (s.vipTier === 'lifetime' || (s.vipExpiresAt && s.vipExpiresAt > Date.now() + 80 * 365 * 86400000)) {
            vipExpiryBadgeHtml = '<span class="badge" style="font-size: 10px; background: rgba(245,158,11,0.18); color: #fbbf24; border: 1px solid rgba(245,158,11,0.4); padding: 1px 6px; font-weight: 700;">⏳ Hạn: <strong style="color: #ffd700;">Vĩnh viễn</strong></span>';
          } else if (s.vipExpiresAt && s.vipExpiresAt < Date.now()) {
            const expDate = new Date(s.vipExpiresAt);
            const expDateStr = `${String(expDate.getDate()).padStart(2, '0')}/${String(expDate.getMonth() + 1).padStart(2, '0')}/${expDate.getFullYear()}`;
            vipExpiryBadgeHtml = `<span class="badge" style="font-size: 10px; background: rgba(239,68,68,0.18); color: #f87171; border: 1px solid rgba(239,68,68,0.4); padding: 1px 6px; font-weight: 700;">⏳ Hạn: ${expDateStr} (<strong style="color: #ef4444;">Đã hết hạn</strong>)</span>`;
          } else if (s.vipExpiresAt && s.vipExpiresAt >= Date.now()) {
            const expDate = new Date(s.vipExpiresAt);
            const expDateStr = `${String(expDate.getDate()).padStart(2, '0')}/${String(expDate.getMonth() + 1).padStart(2, '0')}/${expDate.getFullYear()}`;
            const daysLeft = Math.max(1, Math.ceil((s.vipExpiresAt - Date.now()) / 86400000));
            vipExpiryBadgeHtml = `<span class="badge" style="font-size: 10px; background: rgba(16,185,129,0.18); color: #34d399; border: 1px solid rgba(16,185,129,0.4); padding: 1px 6px; font-weight: 700;">⏳ Hạn: <strong style="color: #6ee7b7;">${expDateStr}</strong> (còn ${daysLeft} ngày)</span>`;
          }
        }

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
            <!-- ROW 1: USER INFO -->
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 200px; flex: 1; cursor: pointer;" onclick="openPublicProfileByStudent('${escapeHtml(s.uid)}')">
                <div style="width: 40px; height: 40px; min-width: 40px; min-height: 40px; border-radius: 50%; background: linear-gradient(135deg, #a855f7, #6366f1); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0; border: 1.5px solid rgba(255,255,255,0.15); overflow: hidden; ${s.isVip ? 'box-shadow: 0 0 0 2px #fbbf24, 0 0 10px rgba(251,191,36,0.6);' : ''}" title="Bấm để xem hồ sơ Flower">
                  ${renderAvatarHtml(s.avatar || s.displayName, 40, 16)}
                </div>
                <div>
                  <div style="font-weight: 700; font-size: 14px; color: var(--text); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <div style="display: inline-flex; align-items: center;">
                      ${(typeof renderUsernameWithEffectHtml === 'function') ? renderUsernameWithEffectHtml(s.displayName, s.equippedWardrobe?.nameEffect || (s.isVip ? 'vip' : 'default')) : escapeHtml(s.displayName)}
                    </div>
                    ${s.isVip ? `
                      ${s.vipTier === 'try' ? `
                        <span class="badge" style="font-size: 9.5px; background: rgba(139,92,246,0.18); color: #c084fc; border: 1px solid rgba(139,92,246,0.45); font-weight: 800; padding: 1px 6px;">✨ VocaVIP TRY</span>
                      ` : `
                        <span class="badge" style="font-size: 9.5px; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: 1px solid rgba(251,191,36,0.5); font-weight: 800; padding: 1px 6px;">👑 VocaVIP ${s.vipTier ? s.vipTier.toUpperCase() : ''}</span>
                      `}
                      ${vipExpiryBadgeHtml}
                    ` : `
                      <span class="badge" style="font-size: 9.5px; background: rgba(255,255,255,0.06); color: var(--text-muted); border: 1px solid rgba(255,255,255,0.12); padding: 1px 6px;">Thường (Free)</span>
                    `}
                    <span class="badge" onclick="event.stopPropagation(); copyTextToClipboard('${escapeHtml(s.uid)}', 'Đã sao chép UID: ${escapeHtml(s.uid)}')" style="font-size: 10.5px; background: rgba(99, 102, 241, 0.18); color: #a5b4fc; padding: 2px 8px; border-radius: 6px; font-family: monospace; cursor: pointer; border: 1px solid rgba(99, 102, 241, 0.35); user-select: all;" title="Bấm để sao chép toàn bộ UID">UID: ${escapeHtml(s.uid)} 📋</span>
                  </div>
                  <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">
                    ✉️ ${escapeHtml(s.email)} • 🕒 ${formattedDate}
                  </div>
                </div>
              </div>
            </div>

            <!-- ROW 2: METRICS & ACTION BUTTONS ON DEDICATED ROW -->
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; border-top: 1px dashed rgba(255,255,255,0.06); padding-top: 8px;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="badge" style="background: rgba(59, 130, 246, 0.12); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  📚 ${s.deckCount} bộ (${s.wordCount} từ)
                </span>
                <span class="badge" style="background: rgba(245, 158, 11, 0.12); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  💰 ${s.points} VoCoin
                </span>
                <span class="badge" style="background: rgba(236, 72, 153, 0.12); color: #f472b6; border: 1px solid rgba(236, 72, 153, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  💡 ${s.hints} VocaHint
                </span>
                <span class="badge" style="background: rgba(168, 85, 247, 0.12); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  ⏩ ${s.skips || 0} VocaSkip
                </span>
                <span class="badge" style="background: rgba(6, 182, 212, 0.12); color: #22d3ee; border: 1px solid rgba(6, 182, 212, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  ❄️ ${s.flowFreezes || 0} Freezes
                </span>
                <span class="badge" style="background: rgba(56, 189, 248, 0.12); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.25); font-size: 11.5px; padding: 3px 8px;">
                  🎡 ${s.spins || 0} Spins
                </span>
              </div>

              <div style="display: flex; gap: 6px;">
                <button class="btn btn-outline btn-sm" onclick="adjustStudentWalletOnCloud('${escapeHtml(s.uid)}', '${escapeHtml(s.displayName)}')" style="font-size: 11.5px; padding: 4px 8px; border-color: rgba(245, 158, 11, 0.4); color: #fbbf24; background: rgba(245, 158, 11, 0.08); font-weight: 600;" title="Thưởng hoặc điều chỉnh VoCoin/VocaHint cho Flower">
                  🎁 Sửa Ví
                </button>
                <button class="btn btn-outline btn-sm" onclick="viewStudentDecksModal('${escapeHtml(s.uid)}', '${escapeHtml(s.displayName)}')" style="font-size: 11.5px; padding: 4px 8px; border-color: rgba(99, 102, 241, 0.4); color: #a5b4fc; background: rgba(99, 102, 241, 0.08); font-weight: 600;" title="Xem các VocaDeck của Flower này">
                  👁️ VocaDeck (${s.deckCount})
                </button>
                <button class="btn btn-outline btn-sm" onclick="deleteStudentAccountOnCloud('${escapeHtml(s.uid)}', '${escapeHtml(s.displayName)}')" style="font-size: 11.5px; padding: 4px 8px; border-color: rgba(239, 68, 68, 0.4); color: #f87171; background: rgba(239, 68, 68, 0.08); font-weight: 600;" title="Xóa tài khoản Flower / tài khoản rác này">
                  🗑️ Xóa
                </button>
              </div>
            </div>
          </div>
        `;
      });
      html += '</div>';
      container.innerHTML = html;
    }
    window.renderAdminStudentsTable = renderAdminStudentsTable;
    window.filterAdminStudents = filterAdminStudents;

    async function deleteStudentAccountOnCloud(uid, displayName) {
      const student = adminStudentsData.find(s => s.uid === uid);
      const duplicateUids = (student && Array.isArray(student.mergedDuplicateUids))
        ? student.mergedDuplicateUids.filter(dUid => dUid && dUid !== uid)
        : [];
      const duplicateNote = duplicateUids.length > 0
        ? `\n(Lưu ý: Sẽ xóa luôn ${duplicateUids.length} node phụ trùng email trên Cloud để tránh tự khôi phục.)`
        : '';
      if (!confirm(`Bạn có chắc chắn muốn xóa tài khoản "${displayName}" (UID: ${uid}) khỏi hệ thống không?${duplicateNote}`)) return;
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? '?auth=' + token : '';

        const primaryRes = await fetch(`${rtdbUrl}/users/${uid}.json${authParam}`, { method: 'DELETE' });
        if (primaryRes.ok) {
          const extraDeletes = [
            fetch(`${rtdbUrl}/vip_users_index/${uid}.json${authParam}`, { method: 'DELETE' })
          ];
          duplicateUids.forEach(dupUid => {
            extraDeletes.push(fetch(`${rtdbUrl}/users/${dupUid}.json${authParam}`, { method: 'DELETE' }));
            extraDeletes.push(fetch(`${rtdbUrl}/vip_users_index/${dupUid}.json${authParam}`, { method: 'DELETE' }));
          });
          await Promise.allSettled(extraDeletes);

          adminStudentsData = adminStudentsData.filter(s => s.uid !== uid && !duplicateUids.includes(s.uid));
          updateAdminStudentsStatsUI();
          renderAdminStudentsTable();
          showToast(duplicateUids.length > 0
            ? `Đã xóa tài khoản "${displayName}" (+${duplicateUids.length} node trùng email) & chỉ mục VIP thành công!`
            : `Đã xóa tài khoản "${displayName}" thành công!`);
        } else {
          showToast(`Lỗi khi xóa tài khoản: ${primaryRes.status}`);
        }
      } catch (e) {
        showToast(`Lỗi: ${e.message}`);
      }
    }

    function viewStudentDecksModal(uid, displayName) {
      const student = adminStudentsData.find(s => s.uid === uid);
      if (!student) return;

      const titleEl = document.getElementById('student-modal-title');
      const subEl = document.getElementById('student-modal-subtitle');
      const avEl = document.getElementById('student-modal-avatar');
      const container = document.getElementById('student-modal-decks-container');

      if (titleEl) titleEl.textContent = 'VocaDeck Của ' + displayName;
      if (subEl) subEl.textContent = '✉️ ' + student.email + ' • UID: ' + student.uid;
      if (avEl) avEl.innerHTML = renderAvatarHtml(student.avatar || (displayName ? displayName[0].toUpperCase() : 'U'), 40, 18);

      if (!container) return;

      if (!student.rawDecks || student.rawDecks.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 36px 20px; color: var(--text-muted); background: var(--surface); border: 1px dashed var(--border); border-radius: 12px;"><span style="font-size: 32px; display: block; margin-bottom: 8px;">📭</span>Flower này chưa tạo VocaDeck nào trên Cloud.</div>';
        openModal('modal-student-decks-detail');
        return;
      }

      let html = '';
      student.rawDecks.forEach((deck, idx) => {
        const dWords = (student.rawWords || []).filter(w => w.deckId === deck.id);
        const wCount = dWords.length;
        const mastered = dWords.filter(w => w.status === 'mastered' || (w.masteryScore >= 100)).length;
        const avgScore = wCount ? Math.round(dWords.reduce((sum, w) => sum + getWordScore(w), 0) / wCount) : 0;
        const color = deck.color || '#6366f1';

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-left: 4px solid ${color}; border-radius: 10px; padding: 12px 14px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
              <div>
                <strong style="font-size: 14.5px; color: var(--text);">${idx + 1}. ${escapeHtml(deck.title || 'Chưa đặt tên')}</strong>
                <p style="font-size: 12px; color: var(--text-muted); margin: 2px 0 0 0;">${escapeHtml(deck.description || 'Không có mô tả')}</p>
              </div>
              <span class="badge" style="background: rgba(99, 102, 241, 0.15); color: #818cf8; flex-shrink: 0; font-size: 11.5px;">
                ${wCount} từ vựng
              </span>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--text-muted); margin-top: 8px; margin-bottom: 4px;">
              <span>Mức độ thuộc: <strong style="color: #34d399;">${avgScore}%</strong> (${mastered}/${wCount} đã thuộc)</span>
              <span>🕒 ${formatDateTime(deck.updatedAt || deck.createdAt)}</span>
            </div>
            <div class="progress-bar-bg" style="height: 5px;">
              <div class="progress-bar-fill" style="width: ${avgScore}%;"></div>
            </div>

            ${dWords.length > 0 ? `
              <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-top: 8px;">
                ${dWords.slice(0, 8).map(w => '<span style="font-size: 10.5px; background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; color: var(--text);">' + escapeHtml(w.term) + '</span>').join('')}
                ${dWords.length > 8 ? '<span style="font-size: 10.5px; color: var(--text-muted);">+' + (dWords.length - 8) + ' từ nữa...</span>' : ''}
              </div>
            ` : ''}
          </div>
        `;
      });

      container.innerHTML = html;
      openModal('modal-student-decks-detail');
    }

    function openPublisherModal_Legacy() {
      const setPts = document.getElementById('admin-set-points-input');
      const setHts = document.getElementById('admin-set-hints-input');
      if (setPts) setPts.value = getUserPoints();
      if (setHts) setHts.value = getUserHints();
      openModal('modal-publisher');
      refreshAdminGiftCodesList();
    }

    function refreshAdminPublisherWalletUI() {
      const setPts = document.getElementById('admin-set-points-input');
      const setHts = document.getElementById('admin-set-hints-input');
      const setSks = document.getElementById('admin-set-skips-input');
      const setSps = document.getElementById('admin-set-spins-input');
      if (setPts) setPts.value = getUserPoints();
      if (setHts) setHts.value = getUserHints();
      if (setSks) setSks.value = getUserSkips();
      if (setSps) setSps.value = getLuckySpinsCount();
      refreshAdminVipUI();
    }

    function applyAdminWalletChanges() {
      const pts = parseInt(document.getElementById('admin-set-points-input')?.value, 10);
      const hts = parseInt(document.getElementById('admin-set-hints-input')?.value, 10);
      const sks = parseInt(document.getElementById('admin-set-skips-input')?.value, 10);
      const sps = parseInt(document.getElementById('admin-set-spins-input')?.value, 10);
      if (!isNaN(pts)) setUserPoints(pts);
      if (!isNaN(hts)) setUserHints(hts);
      if (!isNaN(sks)) setUserSkips(sks);
      if (!isNaN(sps)) setLuckySpinsCount(sps);
      showToast(`⚡ Đã cập nhật ví: ${getUserPoints()} VoCoin, ${getUserHints()} VocaHint, ${getUserSkips()} VocaSkip & ${getLuckySpinsCount()} VocaSpin!`);
    }

    function quickAddAdminRewards(ptsToAdd, htsToAdd, sksToAdd = 50, spsToAdd = 10) {
      setUserPoints(getUserPoints() + ptsToAdd);
      setUserHints(getUserHints() + htsToAdd);
      setUserSkips(getUserSkips() + sksToAdd);
      setLuckySpinsCount(getLuckySpinsCount() + spsToAdd);
      refreshAdminPublisherWalletUI();
      showToast(`⚡ Đã cộng nhanh +${ptsToAdd} VoCoin, +${htsToAdd} VocaHint, +${sksToAdd} VocaSkip & +${spsToAdd} VocaSpin!`);
    }

    async function createAdminGiftCode() {
      const nameInput = document.getElementById('admin-code-name');
      const htsInput = document.getElementById('admin-code-hints');
      const sksInput = document.getElementById('admin-code-skips');
      const ptsInput = document.getElementById('admin-code-points');
      if (!nameInput || !htsInput || !ptsInput) return;

      let rawCode = (nameInput.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!rawCode) {
        alert('Vui lòng nhập tên mã code (ví dụ: HOCVIEN2026)!');
        return;
      }

      const hints = parseInt(htsInput.value, 10) || 0;
      const skips = parseInt(sksInput ? sksInput.value : '0', 10) || 0;
      const points = parseInt(ptsInput.value, 10) || 0;
      if (hints <= 0 && points <= 0 && skips <= 0) {
        alert('Phải tặng ít nhất VocaHint, VocaSkip hoặc VoCoin thưởng!');
        return;
      }

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        let expiresAt = null;
        const expiryVal = document.getElementById('admin-code-expiry')?.value || 'never';
        if (expiryVal === '1h') expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
        else if (expiryVal === '24h') expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
        else if (expiryVal === '3d') expiresAt = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();
        else if (expiryVal === '7d') expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
        else if (expiryVal === '30d') expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

        const payload = {
          code: rawCode,
          hints: hints,
          skips: skips,
          points: points,
          expiresAt: expiresAt,
          isActive: true,
          createdAt: new Date().toISOString()
        };

        const res = await fetch(`${rtdbUrl}/giftCodes/${rawCode}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(`🚀 Đã phát hành mã "${rawCode}" lên Cloud thành công!`);
          nameInput.value = '';
          refreshAdminGiftCodesList();
        } else {
          alert('Không thể lưu lên Cloud. Kiểm tra quyền hoặc kết nối!');
        }
      } catch (err) {
        alert('Lỗi tạo mã: ' + err.message);
      }
    }

    async function refreshAdminGiftCodesList() {
      const listContainer = document.getElementById('admin-active-codes-list');
      if (!listContainer) return;
      listContainer.innerHTML = '<em>Đang kết nối Cloud tải danh sách...</em>';

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        const res = await fetch(`${rtdbUrl}/giftCodes.json${authParam}`);
        if (res.ok) {
          const data = await res.json();
          if (!data || Object.keys(data).length === 0) {
            listContainer.innerHTML = '<div style="color: var(--text-muted); text-align: center; padding: 10px;">Chưa có mã quà tặng nào trên Cloud. Hãy tạo mã đầu tiên ở trên!</div>';
            return;
          }

          let html = '<div style="display: flex; flex-direction: column; gap: 8px;">';
          for (const [codeKey, codeData] of Object.entries(data)) {
            if (!codeData) continue;
            const pts = parseInt(codeData.points, 10) || 0;
            const hts = parseInt(codeData.hints, 10) || 0;
            const sks = parseInt(codeData.skips, 10) || 0;
            const isExpired = codeData.expiresAt && (new Date(codeData.expiresAt).getTime() < Date.now());
            const expiryStr = codeData.expiresAt ? formatDateTime(codeData.expiresAt) : 'Vĩnh viễn';
            const statusBadge = isExpired
              ? '<span class="badge" style="background: rgba(239,68,68,0.2); color: #f87171; font-size: 10px;">🔴 Hết hạn</span>'
              : '<span class="badge" style="background: rgba(16,185,129,0.2); color: #34d399; font-size: 10px;">🟢 Hoạt động</span>';

            let rewards = [];
            if (pts > 0) rewards.push(`+${pts} VoCoin`);
            if (hts > 0) rewards.push(`+${hts} VocaHint`);
            if (sks > 0) rewards.push(`+${sks} VocaSkip`);
            const rewardText = rewards.join(', ') || 'Không có quà';

            html += `
              <div style="display: flex; justify-content: space-between; align-items: center; background: var(--surface-elevated); padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border); flex-wrap: wrap; gap: 8px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <strong style="color: #38bdf8; font-family: monospace; font-size: 13.5px;">${escapeHtml(codeData.code || codeKey)}</strong>
                    ${statusBadge}
                    <span style="font-size: 11.5px; color: var(--text); font-weight: 600;">(${rewardText})</span>
                  </div>
                  <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 3px;">
                    ⏰ Hạn sử dụng: <strong style="color: var(--text);">${expiryStr}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 6px;">
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 11px;" onclick="copyGiftCodeToClipboard('${escapeHtml(codeData.code || codeKey)}')">📋 Copy</button>
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 11px; color: var(--danger); border-color: rgba(239,68,68,0.3);" onclick="deleteAdminGiftCode('${escapeHtml(codeKey)}')">🗑️ Xóa</button>
                </div>
              </div>
            `;
          }
          html += '</div>';
          listContainer.innerHTML = html;
        } else {
          listContainer.innerHTML = '<div style="color: var(--danger);">Không tải được danh sách từ Cloud.</div>';
        }
      } catch (err) {
        listContainer.innerHTML = `<div style="color: var(--text-muted);">Lỗi kết nối: ${err.message}</div>`;
      }
    }

    function copyGiftCodeToClipboard(code) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code);
        showToast(`📋 Đã sao chép mã "${code}" vào bộ nhớ tạm!`);
      } else {
        prompt('Copy mã quà tặng:', code);
      }
    }

    async function deleteAdminGiftCode(codeKey) {
      if (!confirm(`Bạn có chắc chắn muốn xóa mã "${codeKey}" khỏi Cloud? Flower sẽ không dùng được mã này nữa.`)) return;
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        await fetch(`${rtdbUrl}/giftCodes/${encodeURIComponent(codeKey)}.json${authParam}`, {
          method: 'DELETE'
        });
        showToast(`🗑️ Đã xóa mã "${codeKey}"!`);
        refreshAdminGiftCodesList();
      } catch (err) {
        alert('Lỗi xóa mã: ' + err.message);
      }
    }

    // =========================================================================
    // PUBLISHER COUPON CODES & SALE DAY ENGINE (v0.10.10-37 Build 338)
    // =========================================================================
    let currentPublisherCodeSubtab = 'giftcodes';

    function switchPublisherCodeSubtab(subtab) {
      currentPublisherCodeSubtab = subtab || 'giftcodes';
      const isGift = currentPublisherCodeSubtab === 'giftcodes';
      const isCoupon = currentPublisherCodeSubtab === 'coupons';
      const isSale = currentPublisherCodeSubtab === 'saleday';

      const giftView = document.getElementById('pub-subtab-giftcodes');
      const couponView = document.getElementById('pub-subtab-coupons');
      const saleView = document.getElementById('pub-subtab-saleday');

      if (giftView) giftView.style.display = isGift ? 'block' : 'none';
      if (couponView) couponView.style.display = isCoupon ? 'block' : 'none';
      if (saleView) saleView.style.display = isSale ? 'block' : 'none';

      const giftBtn = document.getElementById('pub-subtab-btn-giftcodes');
      const couponBtn = document.getElementById('pub-subtab-btn-coupons');
      const saleBtn = document.getElementById('pub-subtab-btn-saleday');

      if (giftBtn) {
        giftBtn.className = isGift ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
        giftBtn.style.background = isGift ? 'var(--primary)' : 'transparent';
        giftBtn.style.color = isGift ? 'white' : 'var(--text-muted)';
      }
      if (couponBtn) {
        couponBtn.className = isCoupon ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
        couponBtn.style.background = isCoupon ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'transparent';
        couponBtn.style.color = isCoupon ? 'white' : '#38bdf8';
      }
      if (saleBtn) {
        saleBtn.className = isSale ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
        saleBtn.style.background = isSale ? 'linear-gradient(135deg, #ec4899, #db2777)' : 'transparent';
        saleBtn.style.color = isSale ? 'white' : '#f472b6';
      }

      if (isGift) refreshAdminGiftCodesList();
      if (isCoupon) refreshAdminCouponCodesList();
      if (isSale) refreshAdminSaleCampaignUI();
    }
    window.switchPublisherCodeSubtab = switchPublisherCodeSubtab;

    function handleAdminCouponTypeChange(type) {
      const valLabel = document.getElementById('admin-coupon-val-label');
      const maxDisContainer = document.getElementById('admin-coupon-max-discount-container');
      const valInput = document.getElementById('admin-coupon-value');
      if (type === 'fixed') {
        if (valLabel) valLabel.textContent = 'Mức Giảm (VNĐ):';
        if (maxDisContainer) maxDisContainer.style.display = 'none';
        if (valInput && parseInt(valInput.value, 10) < 1000) valInput.value = '50000';
      } else {
        if (valLabel) valLabel.textContent = 'Mức Giảm (%):';
        if (maxDisContainer) maxDisContainer.style.display = 'block';
        if (valInput && parseInt(valInput.value, 10) > 100) valInput.value = '20';
      }
    }
    window.handleAdminCouponTypeChange = handleAdminCouponTypeChange;

    async function createAdminCouponCode() {
      const codeInput = document.getElementById('admin-coupon-code');
      const typeInput = document.getElementById('admin-coupon-type');
      const valInput = document.getElementById('admin-coupon-value');
      const scopeInput = document.getElementById('admin-coupon-scope');
      const minSpendInput = document.getElementById('admin-coupon-min-spend');
      const maxDiscountInput = document.getElementById('admin-coupon-max-discount');
      const expiryInput = document.getElementById('admin-coupon-expiry');
      const oncePerUserInput = document.getElementById('admin-coupon-once-per-user');

      if (!codeInput || !valInput) return;

      const rawCode = (codeInput.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!rawCode) {
        alert('Vui lòng nhập mã Coupon (VD: VIP2026)!');
        return;
      }

      const discountType = typeInput ? typeInput.value : 'percent';
      const discountValue = parseInt(valInput.value, 10) || 0;
      if (discountValue <= 0) {
        alert('Mức giảm giá phải lớn hơn 0!');
        return;
      }
      if (discountType === 'percent' && (discountValue < 1 || discountValue > 100)) {
        alert('Mức giảm theo % phải từ 1% đến 100%!');
        return;
      }

      const scope = scopeInput ? scopeInput.value : 'all';
      const minSpend = parseInt(minSpendInput ? minSpendInput.value : '0', 10) || 0;
      const maxDiscount = parseInt(maxDiscountInput ? maxDiscountInput.value : '0', 10) || 0;
      const oncePerUser = oncePerUserInput ? oncePerUserInput.checked : true;

      let expiresAt = null;
      const expiryVal = expiryInput?.value || 'never';
      if (expiryVal === '1h') expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
      else if (expiryVal === '24h') expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
      else if (expiryVal === '3d') expiresAt = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();
      else if (expiryVal === '7d') expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
      else if (expiryVal === '30d') expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        const payload = {
          code: rawCode,
          discountType: discountType,
          discountValue: discountValue,
          scope: scope,
          minSpend: minSpend,
          maxDiscount: maxDiscount,
          expiresAt: expiresAt,
          oncePerUser: oncePerUser,
          isActive: true,
          createdAt: new Date().toISOString()
        };

        const res = await fetch(`${rtdbUrl}/coupon_codes/${rawCode}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(`🚀 Đã phát hành mã giảm giá Coupon "${rawCode}" lên Cloud thành công!`);
          codeInput.value = '';
          refreshAdminCouponCodesList();
        } else {
          alert('Không thể lưu mã giảm giá lên Cloud. Kiểm tra quyền hoặc kết nối!');
        }
      } catch (err) {
        alert('Lỗi tạo mã giảm giá: ' + err.message);
      }
    }
    window.createAdminCouponCode = createAdminCouponCode;

    async function refreshAdminCouponCodesList() {
      const listContainer = document.getElementById('admin-active-coupons-list');
      if (!listContainer) return;
      listContainer.innerHTML = '<em>Đang kết nối Cloud tải danh sách mã giảm giá...</em>';

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        const res = await fetch(`${rtdbUrl}/coupon_codes.json${authParam}`);
        if (res.ok) {
          const data = await res.json();
          if (!data || Object.keys(data).length === 0) {
            listContainer.innerHTML = '<div style="color: var(--text-muted); text-align: center; padding: 10px;">Chưa có mã giảm giá Coupon nào trên Cloud. Hãy tạo mã đầu tiên ở trên!</div>';
            return;
          }

          let html = '<div style="display: flex; flex-direction: column; gap: 8px;">';
          for (const [codeKey, cData] of Object.entries(data)) {
            if (!cData) continue;
            const isExpired = cData.expiresAt && (new Date(cData.expiresAt).getTime() < Date.now());
            const expiryStr = cData.expiresAt ? formatDateTime(cData.expiresAt) : 'Vĩnh viễn';
            const statusBadge = isExpired
              ? '<span class="badge" style="background: rgba(239,68,68,0.2); color: #f87171; font-size: 10px;">🔴 Hết hạn</span>'
              : '<span class="badge" style="background: rgba(16,185,129,0.2); color: #34d399; font-size: 10px;">🟢 Hoạt động</span>';

            const discountDisplay = cData.discountType === 'percent'
              ? `-${cData.discountValue}%`
              : `-${(cData.discountValue || 0).toLocaleString('vi-VN')}đ`;

            const scopeText = cData.scope === 'vip' ? '👑 Chỉ VocaVIP' : (cData.scope === 'shop' ? '🏪 Chỉ VocaShop' : '🌐 Toàn Sàn');
            const minSpendText = cData.minSpend > 0 ? `Đơn tối thiểu: ${cData.minSpend.toLocaleString('vi-VN')}đ` : 'Không giới hạn đơn';
            const maxDisText = (cData.discountType === 'percent' && cData.maxDiscount > 0) ? ` • Giảm tối đa: ${cData.maxDiscount.toLocaleString('vi-VN')}đ` : '';

            html += `
              <div style="display: flex; justify-content: space-between; align-items: center; background: var(--surface-elevated); padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border); flex-wrap: wrap; gap: 8px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <strong style="color: #38bdf8; font-family: monospace; font-size: 14px; letter-spacing: 0.5px;">${escapeHtml(cData.code || codeKey)}</strong>
                    <span class="badge" style="background: rgba(56,189,248,0.2); color: #38bdf8; font-weight: 800; font-size: 11px;">${discountDisplay}</span>
                    <span class="badge" style="background: rgba(245,158,11,0.15); color: #fbbf24; font-size: 10px;">${scopeText}</span>
                    ${cData.oncePerUser ? '<span class="badge" style="background: rgba(168,85,247,0.15); color: #c084fc; font-size: 10px;">1 lần/user</span>' : ''}
                    ${statusBadge}
                  </div>
                  <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 3px;">
                    💰 ${minSpendText}${maxDisText} • ⏰ Hạn: <strong style="color: var(--text);">${expiryStr}</strong>
                  </div>
                </div>
                <div style="display: flex; gap: 6px;">
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 11px;" onclick="copyGiftCodeToClipboard('${escapeHtml(cData.code || codeKey)}')">📋 Copy</button>
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 11px; color: var(--danger); border-color: rgba(239,68,68,0.3);" onclick="deleteAdminCouponCode('${escapeHtml(codeKey)}')">🗑️ Xóa</button>
                </div>
              </div>
            `;
          }
          html += '</div>';
          listContainer.innerHTML = html;
        } else {
          listContainer.innerHTML = '<div style="color: var(--danger);">Không tải được danh sách từ Cloud.</div>';
        }
      } catch (err) {
        listContainer.innerHTML = `<div style="color: var(--text-muted);">Lỗi kết nối: ${err.message}</div>`;
      }
    }
    window.refreshAdminCouponCodesList = refreshAdminCouponCodesList;

    async function deleteAdminCouponCode(codeKey) {
      if (!confirm(`Bạn có chắc chắn muốn xóa mã giảm giá "${codeKey}" khỏi Cloud?`)) return;
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        await fetch(`${rtdbUrl}/coupon_codes/${encodeURIComponent(codeKey)}.json${authParam}`, {
          method: 'DELETE'
        });
        showToast(`🗑️ Đã xóa mã giảm giá "${codeKey}"!`);
        refreshAdminCouponCodesList();
      } catch (err) {
        alert('Lỗi xóa mã: ' + err.message);
      }
    }
    window.deleteAdminCouponCode = deleteAdminCouponCode;

    // SALE DAY CAMPAIGN FUNCTIONS (v0.10.10-37 Issue 15)
    async function saveAdminSaleCampaign() {
      const nameInput = document.getElementById('admin-sale-name');
      const pctInput = document.getElementById('admin-sale-percent');
      const scopeInput = document.getElementById('admin-sale-scope');
      const durationInput = document.getElementById('admin-sale-duration');
      const bannerInput = document.getElementById('admin-sale-banner-text');
      const activeCheckbox = document.getElementById('admin-sale-active-checkbox');

      const name = (nameInput ? nameInput.value : '').trim() || '🎉 SIÊU SALE HỆ THỐNG';
      const discountPct = Math.min(90, Math.max(5, parseInt(pctInput ? pctInput.value : '25', 10) || 25));
      const scope = scopeInput ? scopeInput.value : 'all';
      const durationVal = durationInput ? durationInput.value : '7d';
      const isActive = activeCheckbox ? activeCheckbox.checked : true;

      let expiresAt = null;
      if (durationVal === '24h') expiresAt = Date.now() + 24 * 3600 * 1000;
      else if (durationVal === '3d') expiresAt = Date.now() + 3 * 24 * 3600 * 1000;
      else if (durationVal === '7d') expiresAt = Date.now() + 7 * 24 * 3600 * 1000;
      else if (durationVal === '30d') expiresAt = Date.now() + 30 * 24 * 3600 * 1000;

      const bannerText = (bannerInput ? bannerInput.value : '').trim() || `🔥 ${name}! Giảm ngay ${discountPct}% toàn bộ VocaShop & Gói VocaVIP!`;

      const campaignPayload = {
        name: name,
        discountPct: discountPct,
        scope: scope,
        bannerText: bannerText,
        startsAt: Date.now(),
        expiresAt: expiresAt,
        active: isActive,
        updatedAt: new Date().toISOString()
      };

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        const res = await fetch(`${rtdbUrl}/active_sale_campaign.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(campaignPayload)
        });

        if (res.ok) {
          window.vocaflow_active_sale_campaign = campaignPayload;
          try {
            localStorage.setItem('vocaflow_active_sale_campaign', JSON.stringify(campaignPayload));
          } catch(e) {}

          showToast(`⚡ Đã ${isActive ? 'kích hoạt' : 'cập nhật'} chiến dịch Sale Day "${name}" (${discountPct}%) thành công!`);
          refreshAdminSaleCampaignUI();
          if (typeof renderStoreEventDiscountBanners === 'function') renderStoreEventDiscountBanners();
        } else {
          alert('Không thể cập nhật chiến dịch lên Cloud!');
        }
      } catch (e) {
        alert('Lỗi lưu chiến dịch: ' + e.message);
      }
    }
    window.saveAdminSaleCampaign = saveAdminSaleCampaign;

    async function toggleAdminSaleCampaign(forceActive = null) {
      let campaign = window.vocaflow_active_sale_campaign || null;
      if (!campaign) {
        try {
          const cached = localStorage.getItem('vocaflow_active_sale_campaign');
          if (cached) campaign = JSON.parse(cached);
        } catch (e) {}
      }

      const newActiveState = (forceActive !== null) ? forceActive : (campaign ? !campaign.active : false);
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        await fetch(`${rtdbUrl}/active_sale_campaign/active.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newActiveState)
        });

        if (campaign) {
          campaign.active = newActiveState;
          window.vocaflow_active_sale_campaign = campaign;
          try {
            localStorage.setItem('vocaflow_active_sale_campaign', JSON.stringify(campaign));
          } catch(e) {}
        }

        showToast(newActiveState ? '🟢 Đã BẬT chiến dịch Sale Day!' : '⏹️ Đã TẮT chiến dịch Sale Day!');
        refreshAdminSaleCampaignUI();
        if (typeof renderStoreEventDiscountBanners === 'function') renderStoreEventDiscountBanners();
      } catch (e) {
        alert('Lỗi: ' + e.message);
      }
    }
    window.toggleAdminSaleCampaign = toggleAdminSaleCampaign;

    async function refreshAdminSaleCampaignUI() {
      const card = document.getElementById('admin-active-sale-card');
      const badge = document.getElementById('admin-sale-status-badge');
      const activeCheckbox = document.getElementById('admin-sale-active-checkbox');
      const nameInput = document.getElementById('admin-sale-name');
      const pctInput = document.getElementById('admin-sale-percent');
      const bannerInput = document.getElementById('admin-sale-banner-text');

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      let campaign = null;
      try {
        const res = await fetch(`${rtdbUrl}/active_sale_campaign.json${authParam}`);
        if (res.ok) {
          campaign = await res.json();
          if (campaign) {
            window.vocaflow_active_sale_campaign = campaign;
            try {
              localStorage.setItem('vocaflow_active_sale_campaign', JSON.stringify(campaign));
            } catch(e) {}
          }
        }
      } catch(e) {
        campaign = window.vocaflow_active_sale_campaign || null;
      }

      if (!campaign || !campaign.name) {
        if (card) card.innerHTML = '<div style="color: var(--text-muted); text-align: center; padding: 10px;">Chưa có chiến dịch Sale Day nào được thiết lập.</div>';
        if (badge) { badge.textContent = '⚪ Chưa Bật'; badge.style.background = 'rgba(255,255,255,0.1)'; badge.style.color = 'var(--text-muted)'; }
        if (activeCheckbox) activeCheckbox.checked = false;
        return;
      }

      const isExpired = campaign.expiresAt && campaign.expiresAt < Date.now();
      const isLive = campaign.active && !isExpired;

      if (badge) {
        if (isLive) {
          badge.textContent = '🟢 Đang Bật & Hoạt Động';
          badge.style.background = 'rgba(16,185,129,0.2)';
          badge.style.color = '#34d399';
        } else if (isExpired) {
          badge.textContent = '🔴 Đã Hết Hạn';
          badge.style.background = 'rgba(239,68,68,0.2)';
          badge.style.color = '#f87171';
        } else {
          badge.textContent = '⏹️ Đã Tạm Dừng';
          badge.style.background = 'rgba(245,158,11,0.2)';
          badge.style.color = '#fbbf24';
        }
      }

      if (activeCheckbox) activeCheckbox.checked = !!campaign.active;
      if (nameInput && !nameInput.value) nameInput.value = campaign.name || '';
      if (pctInput && !pctInput.value) pctInput.value = campaign.discountPct || 30;
      if (bannerInput && !bannerInput.value) bannerInput.value = campaign.bannerText || '';

      if (card) {
        const expiryStr = campaign.expiresAt ? formatDateTime(campaign.expiresAt) : 'Vô thời hạn (Thủ công)';
        const scopeStr = campaign.scope === 'vip' ? '👑 Chỉ Gói VIP' : (campaign.scope === 'shop' ? '🏪 Chỉ VocaShop' : '🌐 Toàn Sàn (VIP & Shop)');

        card.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <div>
              <div style="font-size: 14px; font-weight: 800; color: #f472b6; display: flex; align-items: center; gap: 6px;">
                <span>⚡</span> <span>${escapeHtml(campaign.name)}</span>
                <span class="badge" style="background: rgba(236,72,153,0.25); color: #f472b6; font-weight: 800; font-size: 11px;">GIẢM ${campaign.discountPct}%</span>
                <span class="badge" style="background: rgba(245,158,11,0.15); color: #fbbf24; font-size: 10px;">${scopeStr}</span>
              </div>
              <div style="font-size: 11.5px; color: var(--text); margin-top: 4px;">
                📢 "${escapeHtml(campaign.bannerText || '')}"
              </div>
              <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 4px;">
                ⏰ Hạn chiến dịch: <strong style="color: var(--text);">${expiryStr}</strong>
              </div>
            </div>
            <div>
              <button class="btn btn-sm ${isLive ? 'btn-outline' : 'btn-primary'}" onclick="toggleAdminSaleCampaign(${!isLive})" style="font-size: 11.5px; font-weight: 700;">
                ${isLive ? '⏹️ Tạm Dừng' : '▶️ Bật Lại'}
              </button>
            </div>
          </div>
        `;
      }
    }
    window.refreshAdminSaleCampaignUI = refreshAdminSaleCampaignUI;

    async function fetchActiveSaleCampaignFromCloud() {
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const res = await fetch(`${rtdbUrl}/active_sale_campaign.json`);
        if (res.ok) {
          const campaign = await res.json();
          if (campaign && campaign.active && (!campaign.expiresAt || campaign.expiresAt > Date.now())) {
            window.vocaflow_active_sale_campaign = campaign;
            try {
              localStorage.setItem('vocaflow_active_sale_campaign', JSON.stringify(campaign));
            } catch(e) {}
          } else {
            window.vocaflow_active_sale_campaign = null;
          }
        }
      } catch (e) {
        try {
          const cached = localStorage.getItem('vocaflow_active_sale_campaign');
          if (cached) {
            const camp = JSON.parse(cached);
            if (camp && camp.active && (!camp.expiresAt || camp.expiresAt > Date.now())) {
              window.vocaflow_active_sale_campaign = camp;
            }
          }
        } catch(err) {}
      }
      if (typeof renderStoreEventDiscountBanners === 'function') {
        renderStoreEventDiscountBanners();
      }
    }
    window.fetchActiveSaleCampaignFromCloud = fetchActiveSaleCampaignFromCloud;

    // =========================================================================
    // CREATOR FOLLOW & SOCIAL GRAPH ENGINE (v0.10.7d / v0.10.9-64 Anti-Resurrect)
    // =========================================================================
    let myFollowingMap = {};
    let myFollowersMap = {};
    let currentPublicProfileAuthor = null;
    let unfollowedUserUids = new Set();

    try {
      const savedFollowing = localStorage.getItem('vocaflow_following_map');
      if (savedFollowing) myFollowingMap = JSON.parse(savedFollowing) || {};
      const savedFollowers = localStorage.getItem('vocaflow_followers_map');
      if (savedFollowers) myFollowersMap = JSON.parse(savedFollowers) || {};
      const savedUnfollowed = localStorage.getItem('vocaflow_unfollowed_uids');
      if (savedUnfollowed) unfollowedUserUids = new Set(JSON.parse(savedUnfollowed) || []);
    } catch (e) {}

    window.unfollowedUserUids = unfollowedUserUids;
    window.myFollowingMap = myFollowingMap;
    window.myFollowersMap = myFollowersMap;

    async function syncFollowStateWithCloud() {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_')) return;
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

      try {
        // Fetch Following Map (Cloud Source of Truth + Tombstone Filtering)
        const followingRes = await fetch(`${rtdbUrl}/users/${currentUser.uid}/following.json${authParam}`);
        if (followingRes.ok) {
          const data = await followingRes.json();
          if (data && typeof data === 'object') {
            const incoming = { ...data };
            unfollowedUserUids.forEach(uid => {
              delete incoming[uid];
              delete myFollowingMap[uid];
            });
            myFollowingMap = { ...myFollowingMap, ...incoming };
            if (currentUser && currentUser.uid) delete myFollowingMap[currentUser.uid];
            unfollowedUserUids.forEach(uid => {
              delete myFollowingMap[uid];
            });
            localStorage.setItem('vocaflow_following_map', JSON.stringify(myFollowingMap));
          }
        }

        // Fetch Followers Map (Cloud Authoritative Source of Truth)
        const followersRes = await fetch(`${rtdbUrl}/users/${currentUser.uid}/followers.json${authParam}`);
        if (followersRes.ok) {
          const fData = await followersRes.json();
          if (fData && typeof fData === 'object') {
            myFollowersMap = { ...fData };
            if (currentUser && currentUser.uid) delete myFollowersMap[currentUser.uid];
            localStorage.setItem('vocaflow_followers_map', JSON.stringify(myFollowersMap));
          }
        }

        currentUser.followingCount = Object.keys(myFollowingMap).length;
        currentUser.followerCount = Object.keys(myFollowersMap).length;

        // Push bidirectional sync to cloud to guarantee data retention
        const followPatch = {};
        followPatch[`users/${currentUser.uid}/following`] = myFollowingMap;
        followPatch[`users/${currentUser.uid}/followers`] = myFollowersMap;
        followPatch[`users/${currentUser.uid}/profile/followingCount`] = currentUser.followingCount;
        followPatch[`users/${currentUser.uid}/profile/followerCount`] = currentUser.followerCount;

        fetch(`${rtdbUrl}/.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(followPatch)
        }).catch(() => {});

        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
      } catch (e) {
        console.warn('Follow sync notice:', e);
      }
    }

    async function toggleFollowCreator(targetUid, targetName, targetUsername) {
      if (!requireLogin('Theo dõi Tác giả')) return;
      if (!targetUid || targetUid === currentUser.uid || targetUid === 'undefined') {
        showToast('⚠️ Bạn không thể tự theo dõi chính mình!');
        return;
      }

      const isCurrentlyFollowing = !!myFollowingMap[targetUid];
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

      if (isCurrentlyFollowing) {
        // Unfollow
        delete myFollowingMap[targetUid];
        unfollowedUserUids.add(targetUid);
        localStorage.setItem('vocaflow_unfollowed_uids', JSON.stringify(Array.from(unfollowedUserUids)));
        localStorage.setItem('vocaflow_following_map', JSON.stringify(myFollowingMap));
        currentUser.followingCount = Object.keys(myFollowingMap).length;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
        updatePubViewFollowBtn(targetUid);

        // Update target follower count on UI immediately
        if (currentPublicProfileAuthor && currentPublicProfileAuthor.targetUid === targetUid) {
          currentPublicProfileAuthor.targetFollowerCount = Math.max(0, (currentPublicProfileAuthor.targetFollowerCount || 1) - 1);
          const pubFollowerEl = document.getElementById('pub-view-follower-count');
          if (pubFollowerEl) pubFollowerEl.textContent = currentPublicProfileAuthor.targetFollowerCount;
        }

        showToast(`Đã hủy theo dõi tác giả ${targetName || ''}.`);

        // Cloud updates
        fetch(`${rtdbUrl}/users/${currentUser.uid}/following/${targetUid}.json${authParam}`, { method: 'DELETE' }).catch(() => {});
        fetch(`${rtdbUrl}/users/${currentUser.uid}/profile/followingCount.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentUser.followingCount)
        }).catch(() => {});
        fetch(`${rtdbUrl}/users/${targetUid}/followers/${currentUser.uid}.json${authParam}`, { method: 'DELETE' }).catch(() => {});
        if (currentPublicProfileAuthor && currentPublicProfileAuthor.targetUid === targetUid) {
          fetch(`${rtdbUrl}/users/${targetUid}/profile/followerCount.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentPublicProfileAuthor.targetFollowerCount)
          }).catch(() => {});
        }
      } else {
        // Follow
        unfollowedUserUids.delete(targetUid);
        localStorage.setItem('vocaflow_unfollowed_uids', JSON.stringify(Array.from(unfollowedUserUids)));
        myFollowingMap[targetUid] = true;
        localStorage.setItem('vocaflow_following_map', JSON.stringify(myFollowingMap));
        currentUser.followingCount = Object.keys(myFollowingMap).length;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
        updatePubViewFollowBtn(targetUid);

        // Update target follower count on UI immediately
        if (currentPublicProfileAuthor && currentPublicProfileAuthor.targetUid === targetUid) {
          currentPublicProfileAuthor.targetFollowerCount = (currentPublicProfileAuthor.targetFollowerCount || 0) + 1;
          const pubFollowerEl = document.getElementById('pub-view-follower-count');
          if (pubFollowerEl) pubFollowerEl.textContent = currentPublicProfileAuthor.targetFollowerCount;
        }

        showToast(`✨ Đã theo dõi tác giả ${targetName || ''}!`);

        // Cloud updates
        fetch(`${rtdbUrl}/users/${currentUser.uid}/following/${targetUid}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(true)
        }).catch(() => {});
        fetch(`${rtdbUrl}/users/${currentUser.uid}/profile/followingCount.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentUser.followingCount)
        }).catch(() => {});
        fetch(`${rtdbUrl}/users/${targetUid}/followers/${currentUser.uid}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(true)
        }).catch(() => {});
        if (currentPublicProfileAuthor && currentPublicProfileAuthor.targetUid === targetUid) {
          fetch(`${rtdbUrl}/users/${targetUid}/profile/followerCount.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentPublicProfileAuthor.targetFollowerCount)
          }).catch(() => {});
        }
      }
    }

    function updatePubViewFollowBtn(targetUid) {
      const btn = document.getElementById('btn-pub-follow');
      if (!btn) return;

      const authorClean = (currentPublicProfileAuthor?.resolvedHandle || '').replace(/^@/, '').trim().toLowerCase();
      const currentHandle = (currentUser?.username || (currentUser?.email ? currentUser.email.split('@')[0] : '')).toLowerCase().replace(/[^a-z0-9_]/g, '_');
      const isSelf = (currentUser && targetUid && targetUid === currentUser.uid) ||
                     (currentPublicProfileAuthor && currentPublicProfileAuthor.isCurrentUser) ||
                     (authorClean && currentHandle && authorClean === currentHandle);

      if (!targetUid || isSelf || targetUid === 'official' || targetUid === 'undefined') {
        btn.style.display = 'none';
        return;
      }

      btn.style.display = 'inline-flex';
      const isFollowing = !!myFollowingMap[targetUid];
      if (isFollowing) {
        btn.innerHTML = '<span>✓ Đang theo dõi</span>';
        btn.style.background = 'rgba(16,185,129,0.12)';
        btn.style.color = '#34d399';
        btn.style.borderColor = 'rgba(16,185,129,0.4)';
        btn.className = 'btn btn-sm btn-outline';
      } else {
        btn.innerHTML = '<span>➕ Theo dõi</span>';
        btn.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
        btn.style.color = 'white';
        btn.style.border = 'none';
        btn.className = 'btn btn-sm btn-primary';
      }
    }

    function handlePubViewFollowToggle() {
      if (!currentPublicProfileAuthor || !currentPublicProfileAuthor.targetUid) return;
      toggleFollowCreator(
        currentPublicProfileAuthor.targetUid,
        currentPublicProfileAuthor.resolvedName,
        currentPublicProfileAuthor.resolvedHandle
      );
    }

    async function openSubscribersListModal(type = 'following', targetUid = null, targetName = null, targetHandle = null) {
      const modal = document.getElementById('modal-subscribers-list');
      const titleEl = document.getElementById('subs-modal-title');
      const iconEl = document.getElementById('subs-modal-icon');
      const bodyEl = document.getElementById('subs-modal-body');
      if (!modal || !bodyEl) return;

      const isFollowing = type === 'following';
      const isViewingSelf = (!targetUid || (currentUser && targetUid === currentUser.uid));
      
      const displayName = targetName || (isViewingSelf ? (currentUser?.displayName || 'Bạn') : 'Thành viên');
      const displayHandle = (targetHandle || (isViewingSelf ? (currentUser?.username || 'me') : 'user')).replace(/^@/, '');

      if (titleEl) {
        if (isViewingSelf) {
          titleEl.textContent = isFollowing ? '✨ Danh Sách Đang Theo Dõi' : '👥 Danh Sách Người Theo Dõi';
        } else {
          titleEl.textContent = isFollowing ? `✨ @${displayHandle} Đang Theo Dõi` : `👥 Người Theo Dõi @${displayHandle}`;
        }
      }
      if (iconEl) iconEl.textContent = isFollowing ? '✨' : '👥';

      if (typeof updateAppUrlRoute === 'function') {
        if (isViewingSelf) {
          updateAppUrlRoute(isFollowing ? '/me/following' : '/me/followers', `${isFollowing ? 'Đang theo dõi' : 'Người theo dõi'} - VocaFlow`);
        } else if (displayHandle) {
          updateAppUrlRoute(`/@${displayHandle}/${isFollowing ? 'following' : 'followers'}`, `${displayName} (${isFollowing ? 'Đang theo dõi' : 'Người theo dõi'}) - VocaFlow`);
        }
      }

      bodyEl.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 12px;">🔄 Đang tải danh sách tác giả...</div>';
      openModal('modal-subscribers-list');

      let uids = [];
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';

      if (isViewingSelf) {
        const map = isFollowing ? myFollowingMap : myFollowersMap;
        uids = Object.keys(map || {}).filter(uid => uid && uid !== currentUser?.uid && uid !== 'undefined' && uid !== 'null');
      } else {
        // Fetch target user's following/followers map from Cloud RTDB
        try {
          const res = await fetch(`${rtdbUrl}/users/${targetUid}/${type}.json`);
          if (res.ok) {
            const map = await res.json();
            if (map && typeof map === 'object') {
              uids = Object.keys(map).filter(uid => uid && uid !== targetUid && uid !== 'undefined' && uid !== 'null');
            }
          }
        } catch (e) {
          console.warn('Error fetching user subscribers list from RTDB:', e);
        }
      }

      if (uids.length === 0) {
        bodyEl.innerHTML = `
          <div style="text-align: center; padding: 30px 10px; color: var(--text-muted); font-size: 12.5px;">
            <div style="font-size: 28px; margin-bottom: 6px;">${isFollowing ? '👥' : '🌱'}</div>
            ${isViewingSelf 
              ? (isFollowing ? 'Bạn chưa theo dõi tác giả nào. Ghé Thư Viện để theo dõi các tác giả yêu thích!' : 'Chưa có người theo dõi nào. Hãy xuất bản VocaDeck hữu ích để kết nối bạn bè!')
              : (isFollowing ? `@${escapeHtml(displayHandle)} chưa theo dõi người dùng nào.` : `@${escapeHtml(displayHandle)} chưa có người theo dõi nào.`)}
          </div>
        `;
        return;
      }

      const allDecks = getAllLibraryDecks();

      const userItems = await Promise.all(uids.map(async uid => {
        let name = 'Tác giả VocaFlow';
        let handle = 'user_' + uid.slice(0, 6);
        let avatar = name;
        let equippedWardrobe = null;
        let isVip = false;
        let vipTier = 'none';

        if (uid === 'official') {
          name = 'VocaFlow Chuẩn';
          handle = 'official';
          avatar = 'icons/vocaflow_official_avatar.png';
          equippedWardrobe = { frame: 'mythic', nameEffect: 'mythic', title: 'lv50' };
          isVip = true;
          vipTier = 'diamond';
        } else if (uid === 'iamjulies') {
          name = 'Julies';
          handle = 'iamjulies';
          avatar = 'icons/vocaflow_official_avatar.png';
          equippedWardrobe = { frame: 'mythic', nameEffect: 'mythic', title: 'founder' };
          isVip = true;
          vipTier = 'diamond';
        }

        // Try live registry first
        const liveEntry = (typeof getLiveUserRegistryEntry === 'function') ? getLiveUserRegistryEntry(uid) : null;
        if (liveEntry) {
          if (liveEntry.displayName) name = liveEntry.displayName;
          if (liveEntry.username) handle = liveEntry.username;
          if (liveEntry.avatar) avatar = liveEntry.avatar;
          if (liveEntry.equippedWardrobe) equippedWardrobe = liveEntry.equippedWardrobe;
          if (liveEntry.isVip) isVip = true;
          if (liveEntry.vipTier && liveEntry.vipTier !== 'none') vipTier = liveEntry.vipTier;
        }

        // Try current user if self
        if (currentUser && uid === currentUser.uid) {
          if (currentUser.displayName) name = currentUser.displayName;
          if (currentUser.username) handle = currentUser.username;
          if (typeof getUserAvatar === 'function') avatar = getUserAvatar();
          else if (currentUser.avatar) avatar = currentUser.avatar;
          if (typeof getEquippedWardrobe === 'function') equippedWardrobe = getEquippedWardrobe();
          else if (currentUser.equippedWardrobe) equippedWardrobe = currentUser.equippedWardrobe;
          if (typeof isUserVip === 'function' && isUserVip()) {
            isVip = true;
            vipTier = typeof getUserVipTier === 'function' ? getUserVipTier() : (currentUser.vipTier || 'monthly');
          }
        }

        // Try local matching from library decks fallback
        const foundDeck = allDecks.find(d => d.authorUid === uid);
        if (foundDeck) {
          if (!liveEntry?.displayName && !currentUser) name = foundDeck.author || name;
          if (!liveEntry?.username && !currentUser && foundDeck.authorUsername) handle = foundDeck.authorUsername;
          if (!liveEntry?.avatar && !currentUser) avatar = foundDeck.authorAvatar || name;
        }

        if (isAuthorVipUser(uid, name)) {
          isVip = true;
          if (vipTier === 'none') vipTier = getAuthorVipTier(uid, name);
        }

        // Fetch real-time profile if not fully resolved
        if (!liveEntry || !liveEntry.displayName || !liveEntry.avatar || !equippedWardrobe) {
          try {
            const res = await fetch(`${rtdbUrl}/users/${uid}/profile.json`);
            if (res.ok) {
              const p = await res.json();
              if (p && typeof p === 'object') {
                if (p.displayName && (!liveEntry || !liveEntry.displayName)) name = p.displayName;
                if (p.username && p.username.trim().length >= 3) handle = p.username.trim();
                if (p.avatar && (!liveEntry || !liveEntry.avatar)) avatar = p.avatar;
                if (p.equippedWardrobe && !equippedWardrobe) equippedWardrobe = p.equippedWardrobe;
                if (p.isVip === true) {
                  isVip = true;
                  vipTier = p.vipTier || vipTier || 'lifetime';
                }
              }
            }
          } catch (e) {}
        }

        if (isAuthorVipUser(uid, name)) isVip = true;

        return { uid, name, handle, avatar, isVip, vipTier, equippedWardrobe };
      }));

      let html = '';
      userItems.forEach(u => {
        const isFollowed = !!myFollowingMap[u.uid];
        const isSpecialOfficial = u.uid === 'official' || u.handle.toLowerCase().replace(/^@/, '') === 'official';
        const isSpecialFounder = u.uid === 'iamjulies' || u.handle.toLowerCase().replace(/^@/, '') === 'iamjulies';
        const frameId = (u.equippedWardrobe?.frame && u.equippedWardrobe.frame !== 'default')
          ? u.equippedWardrobe.frame
          : (isSpecialOfficial || isSpecialFounder ? 'mythic' : (u.isVip ? (u.vipTier === 'monthly' ? 'vip_monthly' : (u.vipTier === 'yearly' ? 'vip_yearly' : 'vip')) : 'default'));
        const nameEffectId = (u.equippedWardrobe?.nameEffect && u.equippedWardrobe.nameEffect !== 'default')
          ? u.equippedWardrobe.nameEffect
          : (isSpecialOfficial || isSpecialFounder ? 'mythic' : (u.isVip ? 'vip' : 'default'));

        const avatarHtml = (typeof renderAvatarWithFrameHtml === 'function')
          ? renderAvatarWithFrameHtml(u.avatar, 38, frameId)
          : `<div style="width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">${renderAvatarHtml(u.avatar, 38, 16)}</div>`;

        const nameHtml = (typeof renderUsernameWithEffectHtml === 'function')
          ? renderUsernameWithEffectHtml(u.name, nameEffectId)
          : (u.isVip ? `<span class="vip-name-wrapper"><span class="vip-crown-icon" style="font-size: 12px; margin-right: 4px;">👑</span><span class="vip-glowing-name">${escapeHtml(u.name)}</span></span>` : `<span>${escapeHtml(u.name)}</span>`);

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; cursor: pointer;" onclick="closeModal('modal-subscribers-list'); openPublicProfileModal('${escapeHtml(u.name)}', '${u.uid}')">
              <div style="flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
                ${avatarHtml}
              </div>
              <div style="min-width: 0; flex: 1;">
                <div style="font-weight: 700; font-size: 13px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 4px;">
                  ${nameHtml}
                </div>
                <div style="font-size: 11px; color: #38bdf8; font-family: monospace;">@${escapeHtml(u.handle.replace(/^@/, ''))}</div>
              </div>
            </div>
            ${currentUser && u.uid !== currentUser.uid ? `
              <button class="btn btn-sm ${isFollowed ? 'btn-outline' : 'btn-primary'}" onclick="toggleFollowCreator('${u.uid}', '${escapeHtml(u.name)}', '${escapeHtml(u.handle)}'); openSubscribersListModal('${type}', ${targetUid ? `'${targetUid}'` : 'null'}, ${targetName ? `'${escapeHtml(targetName)}'` : 'null'}, ${targetHandle ? `'${escapeHtml(targetHandle)}'` : 'null'})" style="font-size: 11px; padding: 3px 8px; flex-shrink: 0; ${isFollowed ? 'color: #34d399; border-color: rgba(16,185,129,0.4); background: rgba(16,185,129,0.08);' : ''}">
                ${isFollowed ? '✓ Đang theo dõi' : '➕ Theo dõi'}
              </button>
            ` : ''}
          </div>
        `;
      });

      bodyEl.innerHTML = html;
    }
    window.openSubscribersListModal = openSubscribersListModal;

    function openPubSubscribersListModal(type = 'followers') {
      if (typeof currentPublicProfileAuthor !== 'undefined' && currentPublicProfileAuthor && currentPublicProfileAuthor.targetUid) {
        openSubscribersListModal(type, currentPublicProfileAuthor.targetUid, currentPublicProfileAuthor.resolvedName, currentPublicProfileAuthor.resolvedHandle);
      } else {
        openSubscribersListModal(type);
      }
    }
    window.openPubSubscribersListModal = openPubSubscribersListModal;

    // =========================================================================
    // USER IDENTIFICATION & UNIQUE HANDLE REGISTRY ENGINE (v0.10.7a)
    // =========================================================================
    const RESERVED_USERNAMES = new Set([
      'admin', 'administrator', 'system', 'vocaflow', 'official', 'support', 'help',
      'null', 'undefined', 'true', 'false', 'guest', 'anonymous', 'root', 'api',
      'bot', 'mod', 'moderator', 'dev', 'developer', 'staff', 'owner', 'super',
      'public', 'test', 'error', 'config', 'service', 'database'
    ]);

    const USERNAME_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

    function validateUsernameFormat(handle) {
      if (!handle || typeof handle !== 'string') {
        return { valid: false, error: 'Tên người dùng không được để trống!' };
      }
      const clean = handle.toLowerCase().trim();
      if (clean.length < 3) {
        return { valid: false, error: 'Tên người dùng phải có ít nhất 3 ký tự!' };
      }
      if (clean.length > 20) {
        return { valid: false, error: 'Tên người dùng tối đa 20 ký tự!' };
      }
      if (!/^[a-z0-9_]+$/.test(clean)) {
        return { valid: false, error: 'Tên người dùng chỉ được chứa chữ thường (a-z), chữ số (0-9) và dấu gạch dưới (_), không khoảng trắng!' };
      }
      if (RESERVED_USERNAMES.has(clean)) {
        return { valid: false, error: `Tên người dùng @${clean} nằm trong danh sách cấm của hệ thống!` };
      }
      return { valid: true, clean };
    }

    function getUsernameCooldownStatus(lastChangeTimestamp) {
      if (!lastChangeTimestamp) return { canChange: true, daysRemaining: 0, hoursRemaining: 0 };
      const last = Number(lastChangeTimestamp);
      if (isNaN(last) || last <= 0) return { canChange: true, daysRemaining: 0, hoursRemaining: 0 };
      const elapsed = Date.now() - last;
      if (elapsed >= USERNAME_COOLDOWN_MS) {
        return { canChange: true, daysRemaining: 0, hoursRemaining: 0 };
      }
      const remainingMs = USERNAME_COOLDOWN_MS - elapsed;
      const daysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
      const hoursRemaining = Math.ceil(remainingMs / (60 * 60 * 1000));
      return { canChange: false, daysRemaining, hoursRemaining, remainingMs };
    }

    async function ensureUserHandleAssigned(user) {
      if (!user) return;
      if (!user.uid || user.uid.startsWith('guest_')) {
        if (!user.username) {
          user.username = 'guest_' + (user.uid ? user.uid.replace('guest_', '').slice(-6) : Math.floor(1000 + Math.random() * 9000));
        }
        return;
      }

      // If user already has a valid non-guest username in local state, do not overwrite
      if (user.username && user.username.trim().length >= 3 && !user.username.startsWith('guest_')) {
        return;
      }

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (user && user.idToken) ? '?auth=' + user.idToken : '';

      // 1. FIRST check if user already has an existing username in Cloud profile
      try {
        const pRes = await fetch(`${rtdbUrl}/users/${user.uid}/profile.json${authParam}`);
        if (pRes.ok) {
          const prof = await pRes.json();
          if (prof && prof.username && prof.username.trim().length >= 3) {
            user.username = prof.username.trim().toLowerCase();
            if (prof.lastUsernameChangeTimestamp) {
              user.lastUsernameChangeTimestamp = Number(prof.lastUsernameChangeTimestamp);
            }
            localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
            updateAuthUI();
            return; // Found existing username on Cloud! DO NOT overwrite!
          }
        }
      } catch (e) {}

      // 2. Only if user has NO username on Cloud, generate an initial candidate
      let baseCandidate = '';
      if (user.email) {
        baseCandidate = user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 14);
      } else if (user.displayName) {
        baseCandidate = user.displayName.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 14);
      }
      if (baseCandidate.length < 3) {
        baseCandidate = 'user_' + user.uid.slice(0, 6).toLowerCase();
      }

      let finalHandle = baseCandidate;
      try {
        const res = await fetch(`${rtdbUrl}/usernames/${finalHandle}.json${authParam}`);
        if (res.ok) {
          const claimedUid = await res.json();
          if (claimedUid && claimedUid !== user.uid) {
            finalHandle = (baseCandidate.slice(0, 13) + '_' + Math.floor(100 + Math.random() * 900)).toLowerCase();
          }
        }

        const patch = {
          [`usernames/${finalHandle}`]: user.uid,
          [`users/${user.uid}/profile/username`]: finalHandle,
          [`users/${user.uid}/username`]: finalHandle
        };

        await fetch(`${rtdbUrl}/.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch)
        });

        user.username = finalHandle;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
        updateAuthUI();
      } catch (e) {
        console.warn('Auto handle registration fallback:', e);
        user.username = finalHandle;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
        updateAuthUI();
      }
    }

    let usernameLiveValidationTimeout = null;

    function onProfileUsernameInput(val) {
      const fb = document.getElementById('profile-handle-live-feedback');
      if (!fb) return;

      if (!val || val.trim().length === 0) {
        fb.style.display = 'none';
        return;
      }

      const clean = val.toLowerCase().trim();
      const currentHandle = (currentUser?.username || '').toLowerCase().trim();

      if (clean === currentHandle) {
        fb.style.display = 'block';
        fb.style.color = 'var(--text-muted)';
        fb.textContent = 'ℹ️ Đây là tên người dùng hiện tại của bạn.';
        return;
      }

      // Check format
      const valRes = validateUsernameFormat(clean);
      if (!valRes.valid) {
        fb.style.display = 'block';
        fb.style.color = '#f87171';
        fb.textContent = '⚠️ ' + valRes.error;
        return;
      }

      // Check cooldown
      const cooldown = getUsernameCooldownStatus(currentUser?.lastUsernameChangeTimestamp);
      if (!cooldown.canChange) {
        fb.style.display = 'block';
        fb.style.color = '#fbbf24';
        fb.textContent = `⏳ Bạn chỉ có thể đổi tên sau ${cooldown.daysRemaining} ngày nữa.`;
        return;
      }

      fb.style.display = 'block';
      fb.style.color = '#38bdf8';
      fb.textContent = '🔍 Đang kiểm tra tên người dùng...';

      if (usernameLiveValidationTimeout) clearTimeout(usernameLiveValidationTimeout);
      usernameLiveValidationTimeout = setTimeout(async () => {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';
        try {
          const checkRes = await fetch(`${rtdbUrl}/usernames/${clean}.json${authParam}`);
          if (checkRes.ok) {
            const claimedUid = await checkRes.json();
            if (claimedUid && claimedUid !== currentUser?.uid) {
              fb.style.color = '#f87171';
              fb.textContent = '❌ Tên người dùng này đã có người sử dụng';
              return;
            }
          }
          fb.style.color = '#34d399';
          fb.textContent = `✅ Tên người dùng @${clean} khả dụng!`;
        } catch (e) {
          fb.style.display = 'none';
        }
      }, 350);
    }

    async function changeUserHandle(rawHandle) {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_')) {
        showToast('🔒 Vui lòng đăng ký / đăng nhập tài khoản để đặt Handle duy nhất!');
        openAuthModal('login');
        return { success: false, reason: 'unauthorized' };
      }

      // 1. Check format (3-20 chars, no special characters)
      const val = validateUsernameFormat(rawHandle);
      if (!val.valid) {
        showToast('⚠️ ' + val.error);
        return { success: false, reason: 'invalid_format', error: val.error };
      }

      const newHandle = val.clean;
      const oldHandle = (currentUser.username || '').toLowerCase().trim();

      if (newHandle === oldHandle) {
        return { success: true, unchanged: true };
      }

      // 2. Check 7-day cooldown
      const cooldown = getUsernameCooldownStatus(currentUser.lastUsernameChangeTimestamp);
      if (!cooldown.canChange) {
        showToast(`⏳ Bạn chỉ có thể đổi tên sau ${cooldown.daysRemaining} ngày nữa`);
        return { success: false, reason: 'cooldown_active', daysRemaining: cooldown.daysRemaining };
      }

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

      try {
        // 3. Check Firebase /usernames/{new_handle}
        const checkRes = await fetch(`${rtdbUrl}/usernames/${newHandle}.json${authParam}`);
        if (checkRes.ok) {
          const claimedUid = await checkRes.json();
          if (claimedUid && claimedUid !== currentUser.uid) {
            showToast('❌ Tên người dùng này đã có người sử dụng');
            return { success: false, reason: 'already_taken' };
          }
        }

        // 4. Transactionally delete old handle, create new handle, update profile & record timestamp
        const now = Date.now();
        const patch = {};
        if (oldHandle && oldHandle !== newHandle) {
          patch[`usernames/${oldHandle}`] = null;
        }
        patch[`usernames/${newHandle}`] = currentUser.uid;
        patch[`users/${currentUser.uid}/profile/username`] = newHandle;
        patch[`users/${currentUser.uid}/profile/lastUsernameChangeTimestamp`] = now;
        patch[`users/${currentUser.uid}/username`] = newHandle;
        patch[`users/${currentUser.uid}/lastUsernameChangeTimestamp`] = now;

        const patchRes = await fetch(`${rtdbUrl}/.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch)
        });

        if (patchRes.ok) {
          currentUser.username = newHandle;
          currentUser.lastUsernameChangeTimestamp = now;
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));

          // Cascade update published decks
          if (Array.isArray(cloudLibraryDecks)) {
            cloudLibraryDecks.forEach(d => {
              if (d.authorUid === currentUser.uid && !d.isAnonymous) {
                d.authorUsername = newHandle;
                fetch(`${rtdbUrl}/publicLibraryDecks/${d.id}/authorUsername.json${authParam}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(newHandle)
                }).catch(() => {});
              }
            });
          }

          updateAuthUI();
          showToast(`🎉 Đã đổi tên người dùng thành công: @${newHandle}`);
          return { success: true };
        } else {
          showToast('⚠️ Không thể cập nhật Handle lên máy chủ. Vui lòng thử lại!');
          return { success: false, reason: 'cloud_error' };
        }
      } catch (err) {
        console.error('Handle change error:', err);
        showToast('⚠️ Lỗi: ' + err.message);
        return { success: false, reason: 'exception', error: err.message };
      }
    }

    function updateAuthUI() {
      // Dynamic Meme Mèo setting visibility for VIP only
      const memeSettingGroup = document.getElementById('setting-vip-cat-meme-group');
      if (memeSettingGroup) {
        memeSettingGroup.style.display = (userIsVip === true) ? 'block' : 'none';
      }
      const nameEl = document.getElementById('user-display-name');
      const profileNameEl = document.getElementById('profile-name');
      const profileEmailEl = document.getElementById('profile-email');
      const profileBadgeEl = document.getElementById('profile-badge');
      const profileAvatarEl = document.getElementById('profile-avatar');
      const authActionBtn = document.getElementById('btn-profile-auth-action');
      const guestBanner = document.getElementById('guest-perks-banner');
      const profileHandleEl = document.getElementById('profile-handle');
      const profileHandleBadge = document.getElementById('profile-handle-badge');
      const profileHandleCooldownHint = document.getElementById('profile-handle-cooldown-hint');
      const usernameInput = document.getElementById('profile-username-input');

      const nameMobileEl = document.getElementById('user-display-name-mobile');
      if (currentUser && currentUser.email) {
        if (guestBanner) guestBanner.style.display = 'none';
        const rawDisplayName = currentUser.displayName || currentUser.email.split('@')[0];
        const userVipActive = isUserVip();
        const userVipTierName = getUserVipTier();
        const displayName = userVipActive ? rawDisplayName : stripVipAffixes(rawDisplayName);
        const userHandle = currentUser.username || currentUser.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');

        const equipped = (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : { nameEffect: null, frame: null, title: null };
        const nameEffectId = equipped?.nameEffect || (userVipActive ? 'vip' : 'default');

        if (nameEl) {
          nameEl.innerHTML = (typeof renderUsernameWithEffectHtml === 'function')
            ? renderUsernameWithEffectHtml(displayName, nameEffectId)
            : escapeHtml(displayName);
        }

        if (nameMobileEl) {
          nameMobileEl.innerHTML = `Tài khoản: ${(typeof renderUsernameWithEffectHtml === 'function') ? renderUsernameWithEffectHtml(displayName, nameEffectId) : escapeHtml(displayName)}`;
        }

        if (profileNameEl) {
          profileNameEl.innerHTML = (typeof renderUsernameWithEffectHtml === 'function')
            ? renderUsernameWithEffectHtml(displayName, nameEffectId)
            : escapeHtml(displayName);
        }

        if (profileEmailEl) profileEmailEl.textContent = currentUser.email;

        if (profileBadgeEl) {
          if (equipped && equipped.title && equipped.title !== 'default' && typeof VOCAFLOW_WARDROBE_REGISTRY !== 'undefined') {
            const activeTitle = VOCAFLOW_WARDROBE_REGISTRY.titles.find(t => t.id === equipped.title) || VOCAFLOW_WARDROBE_REGISTRY.titles[0];
            profileBadgeEl.textContent = activeTitle.tag;
            profileBadgeEl.style.background = `${activeTitle.color}25`;
            profileBadgeEl.style.color = activeTitle.color;
            profileBadgeEl.style.borderColor = `${activeTitle.color}60`;
            profileBadgeEl.style.fontWeight = '700';
            profileBadgeEl.style.boxShadow = 'none';
          } else if (userVipActive) {
            const durationLabel = formatVipDurationText(userVipExpiresAt, userVipTierName);
            if (durationLabel !== 'Hết hạn') {
              profileBadgeEl.innerHTML = `👑 VocaVIP ${durationLabel}`;
              profileBadgeEl.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
              profileBadgeEl.style.color = '#ffffff';
              profileBadgeEl.style.fontWeight = '800';
              profileBadgeEl.style.border = '1px solid rgba(251, 191, 36, 0.6)';
              profileBadgeEl.style.boxShadow = '0 2px 10px rgba(245, 158, 11, 0.4)';
            } else {
              profileBadgeEl.textContent = '🎓 Flower VocaFlow';
              profileBadgeEl.style.background = 'rgba(16,185,129,0.15)';
              profileBadgeEl.style.color = '#34d399';
              profileBadgeEl.style.fontWeight = '700';
              profileBadgeEl.style.border = '1px solid rgba(16,185,129,0.3)';
              profileBadgeEl.style.boxShadow = 'none';
            }
          } else {
            profileBadgeEl.textContent = '🎓 Flower VocaFlow';
            profileBadgeEl.style.background = 'rgba(16,185,129,0.15)';
            profileBadgeEl.style.color = '#34d399';
            profileBadgeEl.style.fontWeight = '700';
            profileBadgeEl.style.border = '1px solid rgba(16,185,129,0.3)';
            profileBadgeEl.style.boxShadow = 'none';
          }
        }

        const btnProfileUpgrade = document.getElementById('btn-profile-upgrade-vip');
        if (btnProfileUpgrade) {
          if (userVipActive && userVipTierName === 'lifetime') {
            btnProfileUpgrade.style.display = 'none';
          } else if (userVipActive && (userVipTierName === 'monthly' || userVipTierName === 'yearly')) {
            btnProfileUpgrade.style.display = 'inline-flex';
            btnProfileUpgrade.textContent = '👑 Nâng Cấp VocaVIP';
          } else {
            btnProfileUpgrade.style.display = 'inline-flex';
            btnProfileUpgrade.textContent = '👑 Nâng Cấp VocaVIP';
          }
        }

        // Handle & Cooldown Status
        const cooldown = getUsernameCooldownStatus(currentUser.lastUsernameChangeTimestamp);
        if (profileHandleEl) profileHandleEl.textContent = `@${userHandle}`;
        if (profileHandleBadge) {
          if (cooldown.canChange) {
            profileHandleBadge.textContent = '✨ Có thể đổi';
            profileHandleBadge.style.background = 'rgba(16,185,129,0.15)';
            profileHandleBadge.style.color = '#34d399';
            profileHandleBadge.style.borderColor = 'rgba(16,185,129,0.3)';
          } else {
            profileHandleBadge.textContent = `🔒 Sau ${cooldown.daysRemaining} ngày`;
            profileHandleBadge.style.background = 'rgba(245,158,11,0.15)';
            profileHandleBadge.style.color = '#fbbf24';
            profileHandleBadge.style.borderColor = 'rgba(245,158,11,0.3)';
          }
        }
        if (profileHandleCooldownHint) {
          if (cooldown.canChange) {
            profileHandleCooldownHint.textContent = '✨ Có thể đổi tên ngay';
            profileHandleCooldownHint.style.color = '#34d399';
          } else {
            const nextDate = new Date(Number(currentUser.lastUsernameChangeTimestamp) + USERNAME_COOLDOWN_MS).toLocaleDateString('vi-VN');
            profileHandleCooldownHint.textContent = `🔒 Đã khóa (đổi lại sau ${cooldown.daysRemaining} ngày - ${nextDate})`;
            profileHandleCooldownHint.style.color = '#fbbf24';
          }
        }
        if (usernameInput) {
          if (document.activeElement !== usernameInput) {
            usernameInput.value = userHandle;
          }
          if (!cooldown.canChange) {
            usernameInput.disabled = true;
            usernameInput.readOnly = true;
            usernameInput.style.cursor = 'not-allowed';
            usernameInput.style.opacity = '0.55';
            usernameInput.style.pointerEvents = 'none';
            usernameInput.title = `🔒 Bạn chỉ có thể đổi tên sau ${cooldown.daysRemaining} ngày nữa`;
          } else {
            usernameInput.disabled = false;
            usernameInput.readOnly = false;
            usernameInput.style.cursor = 'text';
            usernameInput.style.opacity = '1';
            usernameInput.style.pointerEvents = 'auto';
            usernameInput.title = 'Nhập tên định danh mới (3-20 ký tự)';
          }
        }
        const userAvatar = getUserAvatar(currentUser);
        if (profileAvatarEl) {
          if (typeof renderAvatarWithFrameHtml === 'function') {
            profileAvatarEl.innerHTML = renderAvatarWithFrameHtml(userAvatar, 100, equipped.frame, 'hoverable');
          } else {
            profileAvatarEl.innerHTML = renderAvatarHtml(userAvatar, 58, 26);
          }
          profileAvatarEl.style.boxShadow = 'none';
        }
        const headerAvatarIcon = document.getElementById('user-avatar-icon');
        if (headerAvatarIcon) headerAvatarIcon.innerHTML = (typeof renderAvatarWithFrameHtml === 'function') ? renderAvatarWithFrameHtml(userAvatar, 26, equipped.frame) : renderAvatarHtml(userAvatar, 22, 14);
        const mobileAvatarIcon = document.getElementById('user-avatar-icon-mobile');
        if (mobileAvatarIcon) mobileAvatarIcon.innerHTML = (typeof renderAvatarWithFrameHtml === 'function') ? renderAvatarWithFrameHtml(userAvatar, 26, equipped.frame) : renderAvatarHtml(userAvatar, 22, 14);
        if (authActionBtn) {
          authActionBtn.textContent = '🚪 Đăng xuất tài khoản';
          authActionBtn.style.color = '#ef4444';
          authActionBtn.style.borderColor = 'rgba(239,68,68,0.4)';
        }
      } else {
        if (guestBanner) guestBanner.style.display = 'block';
        if (nameEl) nameEl.textContent = 'Khách';
        if (nameMobileEl) nameMobileEl.textContent = 'Tài khoản (Khách)';
        if (profileNameEl) profileNameEl.textContent = 'Người dùng Khách';
        if (profileEmailEl) profileEmailEl.textContent = 'Chưa đăng nhập (Dữ liệu lưu Offline trên máy)';
        if (profileBadgeEl) {
          profileBadgeEl.textContent = 'Khách (Offline)';
          profileBadgeEl.style.background = 'rgba(255,255,255,0.06)';
          profileBadgeEl.style.color = 'var(--text-muted)';
          profileBadgeEl.style.fontWeight = 'normal';
          profileBadgeEl.style.border = 'none';
          profileBadgeEl.style.boxShadow = 'none';
        }
        const btnProfileUpgrade = document.getElementById('btn-profile-upgrade-vip');
        if (btnProfileUpgrade) {
          btnProfileUpgrade.style.display = 'inline-flex';
          btnProfileUpgrade.textContent = '👑 Nâng Cấp VocaVIP';
        }
        const guestHandle = localStorage.getItem('vocaflow_guest_handle') || 'guest';
        if (profileHandleEl) profileHandleEl.textContent = `@${guestHandle}`;
        if (profileHandleBadge) {
          profileHandleBadge.textContent = 'Khách';
          profileHandleBadge.style.background = 'rgba(56,189,248,0.15)';
          profileHandleBadge.style.color = '#38bdf8';
          profileHandleBadge.style.borderColor = 'rgba(56,189,248,0.3)';
        }
        if (profileHandleCooldownHint) {
          profileHandleCooldownHint.textContent = '🔒 Đăng nhập để đặt Handle duy nhất';
          profileHandleCooldownHint.style.color = 'var(--text-muted)';
        }
        if (usernameInput && document.activeElement !== usernameInput) {
          usernameInput.value = guestHandle;
        }
        if (profileAvatarEl) {
          const equipped = (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : { frame: null };
          if (typeof renderAvatarWithFrameHtml === 'function') {
            profileAvatarEl.innerHTML = renderAvatarWithFrameHtml(getUserAvatar(), 100, equipped.frame, 'hoverable');
          } else {
            profileAvatarEl.innerHTML = renderAvatarHtml(getUserAvatar(), 58, 26);
          }
          profileAvatarEl.style.boxShadow = 'none';
          profileAvatarEl.style.borderColor = 'transparent';
        }
        if (authActionBtn) {
          authActionBtn.textContent = 'Đăng nhập / Đăng ký tài khoản';
          authActionBtn.style.color = '#4f46e5';
          authActionBtn.style.borderColor = '#4f46e5';
        }
      }

      // Update Profile Name & Bio Inputs & Bio Display Box
      const nameInput = document.getElementById('profile-display-name-input');
      const bioInput = document.getElementById('profile-bio-input');
      if (nameInput && document.activeElement !== nameInput) nameInput.value = (currentUser && currentUser.displayName) || '';
      if (bioInput && document.activeElement !== bioInput) bioInput.value = (currentUser && currentUser.bio) || '';

      const bioDisplayEl = document.getElementById('profile-bio-display');
      if (bioDisplayEl) {
        const hasBio = currentUser && currentUser.bio && currentUser.bio.trim().length > 0;
        bioDisplayEl.textContent = hasBio ? currentUser.bio : 'Chưa thiết lập mục tiêu cá nhân.';
        bioDisplayEl.style.fontStyle = hasBio ? 'normal' : 'italic';
      }

      // v0.10.10-9: Update Band Chip in Profile Bio
      const bandChip = document.getElementById('profile-band-chip');
      const bandText = document.getElementById('profile-band-text');
      const curBand = (currentUser && currentUser.currentBand) || localStorage.getItem('vocaflow_user_current_band') || 'none';
      const aimBand = (currentUser && currentUser.targetBand) || localStorage.getItem('vocaflow_user_target_band') || '8.0';
      if (bandText) {
        const curLabel = curBand !== 'none' ? ` (${curBand})` : '';
        bandText.textContent = `Aim: Band ${aimBand}${curLabel}`;
      }
      if (bandChip) {
        bandChip.title = `Mục tiêu tiếng Anh: Band ${aimBand} (Hiện tại: ${curBand !== 'none' ? 'Band ' + curBand : 'Chưa đặt'})`;
      }

      // Update metrics
      const isRegisteredUser = !!(currentUser && currentUser.email && currentUser.uid && !currentUser.uid.startsWith('guest_'));
      const followerCountEl = document.getElementById('profile-follower-count');
      const followingCountEl = document.getElementById('profile-following-count');
      if (followerCountEl) {
        followerCountEl.textContent = formatNumber(isRegisteredUser ? (currentUser?.followerCount || Object.keys(myFollowersMap || {}).length || 0) : 0);
      }
      if (followingCountEl) {
        followingCountEl.textContent = formatNumber(isRegisteredUser ? (currentUser?.followingCount || Object.keys(myFollowingMap || {}).length || 0) : 0);
      }

      const statDecks = document.getElementById('profile-stat-decks');
      const statDecksCloud = document.getElementById('profile-stat-decks-cloud');
      const statWords = document.getElementById('profile-stat-words');
      const lastSyncEl = document.getElementById('profile-last-sync');
      if (statDecks) statDecks.textContent = formatNumber(decks.length);
      if (statDecksCloud) statDecksCloud.textContent = `${formatNumber(decks.length)} deck`;
      if (statWords) statWords.textContent = `${formatNumber(words.length)} từ`;
      if (typeof renderProfileDecksList === 'function') renderProfileDecksList();

      const lastSync = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
      if (lastSyncEl) {
        lastSyncEl.textContent = lastSync ? new Date(lastSync).toLocaleString('vi-VN') : 'Chưa đồng bộ';
      }
      if (typeof initMonetagPassiveAds === 'function') initMonetagPassiveAds();
      if (typeof isUserVip === 'function' && isUserVip() && typeof purgeAllAdArtifactsFromDOM === 'function') {
        purgeAllAdArtifactsFromDOM();
      }
      if (typeof applyWardrobeToActiveUI === 'function') {
        applyWardrobeToActiveUI();
      }
    }

    // Modal Switchers
    // Global Login Guard for Guest vs Member Features (v0.0.9.17)
    function requireLogin(featureName = 'tính năng này') {
      if (currentUser && currentUser.email && currentUser.email.trim().length > 0) {
        return true;
      }
      alert('🔒 Vui lòng đăng ký hoặc đăng nhập tài khoản để sử dụng ' + featureName + '!');
      openAuthModal('login');
      return false;
    }

    function toggleGeminiKeyGuide(e) {
      if (e) e.preventDefault();
      const box = document.getElementById('gemini-key-guide-box');
      if (box) {
        box.style.display = (box.style.display === 'none' || !box.style.display) ? 'block' : 'none';
      }
    }

    function toggleProfileEditSection(forceOpen) {
      const container = document.getElementById('profile-custom-fields-container');
      if (!container) return;
      const willOpen = (typeof forceOpen === 'boolean') ? forceOpen : (container.style.display === 'none' || !container.style.display);
      container.style.display = willOpen ? 'flex' : 'none';
      if (willOpen) {
        const nameInput = document.getElementById('profile-display-name-input');
        const bioInput = document.getElementById('profile-bio-input');
        const usernameInput = document.getElementById('profile-username-input');
        const curBandSelect = document.getElementById('profile-current-band-select');
        const tgtBandSelect = document.getElementById('profile-target-band-select');
        if (nameInput) nameInput.value = (currentUser && currentUser.displayName) || '';
        if (bioInput) bioInput.value = (currentUser && currentUser.bio) || '';
        if (curBandSelect) curBandSelect.value = (currentUser && currentUser.currentBand) || localStorage.getItem('vocaflow_user_current_band') || 'none';
        if (tgtBandSelect) tgtBandSelect.value = (currentUser && currentUser.targetBand) || localStorage.getItem('vocaflow_user_target_band') || '8.0';

        const cooldown = getUsernameCooldownStatus(currentUser ? currentUser.lastUsernameChangeTimestamp : 0);
        if (usernameInput) {
          usernameInput.value = (currentUser && currentUser.username) || '';
          if (!cooldown.canChange) {
            usernameInput.disabled = true;
            usernameInput.readOnly = true;
            usernameInput.style.cursor = 'not-allowed';
            usernameInput.style.opacity = '0.55';
            usernameInput.style.pointerEvents = 'none';
            usernameInput.title = `🔒 Bạn chỉ có thể đổi tên sau ${cooldown.daysRemaining} ngày nữa`;
          } else {
            usernameInput.disabled = false;
            usernameInput.readOnly = false;
            usernameInput.style.cursor = 'text';
            usernameInput.style.opacity = '1';
            usernameInput.style.pointerEvents = 'auto';
            usernameInput.title = 'Nhập tên định danh mới (3-20 ký tự)';
          }
        }
        const fb = document.getElementById('profile-handle-live-feedback');
        if (fb) fb.style.display = 'none';
        if (nameInput) nameInput.focus();
      }
    }

    function isDeckAuthor(deck) {
      if (!deck || !currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_') || (typeof deck.id === 'string' && deck.id.startsWith('lib_deck_'))) {
        return false;
      }
      // 1. Primary match: Permanent authorUid
      if (deck.authorUid && deck.authorUid === currentUser.uid) {
        return true;
      }
      // 2. Secondary match: Email match (legacy deck compatibility)
      if (deck.authorEmail && currentUser.email && deck.authorEmail.toLowerCase() === currentUser.email.toLowerCase()) {
        return true;
      }
      // 3. Tertiary fallback: Display name match for legacy user-authored decks
      if (!deck.authorUid && deck.author && currentUser.displayName && deck.author.trim().toLowerCase() === currentUser.displayName.trim().toLowerCase()) {
        return true;
      }
      // 4. Quaternary fallback: If deck is in user's personal decks (not from library and has no different authorUid):
      if (!deck.libSourceId && !deck.authorUid && !deck.id.startsWith('lib_deck_')) {
        return true;
      }
      return false;
    }

    function getLiveDeckAuthor(deck) {
      if (!deck) return { author: '', authorUid: '', isVip: false };
      let liveAuthor = deck.author || '';
      let liveAuthorUid = deck.authorUid || '';

      // 1. If this is a deck imported from Library:
      if (deck.libSourceId) {
        const libDeck = getAllLibraryDecks().find(d => d.id === deck.libSourceId);
        if (libDeck) {
          if (libDeck.author && !libDeck.isAnonymous) liveAuthor = libDeck.author;
          if (libDeck.authorUid) liveAuthorUid = libDeck.authorUid;
        }
      }

      // 2. If this deck belongs to the current logged-in user:
      if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
        const currentName = (currentUser.displayName || currentUser.username || '').trim();
        if (currentName) {
          if (isDeckAuthor(deck) || (deck.authorUid && deck.authorUid === currentUser.uid) || (!deck.authorUid && !deck.id.startsWith('lib_deck_') && !deck.libSourceId)) {
            liveAuthor = currentName;
            liveAuthorUid = currentUser.uid;
            if (deck.author !== currentName || deck.authorUid !== currentUser.uid) {
              deck.author = currentName;
              deck.authorUid = currentUser.uid;
            }
          }
        }
      }

      // 3. If authorUid belongs to a known user in adminStudentsData / Realtime Cloud:
      if (liveAuthorUid && typeof adminStudentsData !== 'undefined' && Array.isArray(adminStudentsData)) {
        const matchedStudent = adminStudentsData.find(s => s && s.uid === liveAuthorUid);
        if (matchedStudent && matchedStudent.displayName) {
          liveAuthor = matchedStudent.displayName;
        }
      }

      const isVip = isAuthorVipUser(liveAuthorUid, liveAuthor);
      return { author: liveAuthor, authorUid: liveAuthorUid, isVip };
    }

    async function saveUserProfileCustomFields() {
      const nameInput = document.getElementById('profile-display-name-input');
      const bioInput = document.getElementById('profile-bio-input');
      const usernameInput = document.getElementById('profile-username-input');
      const curBandSelect = document.getElementById('profile-current-band-select');
      const tgtBandSelect = document.getElementById('profile-target-band-select');

      const newName = (nameInput?.value || '').trim() || 'Người dùng VocaFlow';
      const newBio = (bioInput?.value || '').trim();
      const rawUsername = (usernameInput?.value || '').trim().toLowerCase();
      const newCurBand = curBandSelect?.value || 'none';
      const newTgtBand = tgtBandSelect?.value || '8.0';

      if (!currentUser) {
        currentUser = {
          displayName: newName,
          bio: newBio,
          currentBand: newCurBand,
          targetBand: newTgtBand,
          email: '',
          uid: 'guest_' + Date.now()
        };
      } else {
        currentUser.displayName = newName;
        currentUser.bio = newBio;
        currentUser.currentBand = newCurBand;
        currentUser.targetBand = newTgtBand;
      }

      // v0.10.7a: Handle username modification
      if (rawUsername && rawUsername !== (currentUser.username || '').toLowerCase() && !currentUser.uid.startsWith('guest_')) {
        const handleResult = await changeUserHandle(rawUsername);
        if (!handleResult.success && !handleResult.unchanged) {
          // If handle change failed due to format, cooldown, or collision, stop and keep edit open
          return;
        }
      }

      localStorage.setItem('vocaflow_user_bio', newBio);
      localStorage.setItem('vocaflow_user_current_band', newCurBand);
      localStorage.setItem('vocaflow_user_target_band', newTgtBand);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
      updateAuthUI();
      toggleProfileEditSection(false);
      saveDatabase(true);

      // If logged in, push to Cloud User Profile & Public Library Decks
      if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';

        // 1. Update user profile nodes
        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/displayName.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newName)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/displayName.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newName)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/bio.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newBio)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/bio.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newBio)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/currentBand.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCurBand)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/currentBand.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCurBand)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/profile/targetBand.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTgtBand)
        }).catch(() => {});

        fetch(rtdbUrl + '/users/' + currentUser.uid + '/targetBand.json' + authParam, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTgtBand)
        }).catch(() => {});

        // 2. Cascade update all public library decks published by this user!
        if (Array.isArray(cloudLibraryDecks)) {
          cloudLibraryDecks.forEach(d => {
            const isOwner = isDeckAuthor(d);
            if (isOwner && !d.isAnonymous) {
              d.author = newName;
              d.authorBio = newBio;
              d.authorAvatar = currentUser.avatar || d.authorAvatar || '';
              d.authorUid = currentUser.uid;

              fetch(rtdbUrl + '/publicLibraryDecks/' + d.id + '/author.json' + authParam, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newName)
              }).catch(() => {});

              fetch(rtdbUrl + '/publicLibraryDecks/' + d.id + '/authorBio.json' + authParam, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBio)
              }).catch(() => {});

              fetch(rtdbUrl + '/publicLibraryDecks/' + d.id + '/authorUid.json' + authParam, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentUser.uid)
              }).catch(() => {});
            }
          });
          renderLibraryDecks();
        }

        // 3. Cascade update all local personal decks in decks array
        if (Array.isArray(decks)) {
          let localDecksUpdated = false;
          decks.forEach(d => {
            if (isDeckAuthor(d) || (d.authorUid && d.authorUid === currentUser.uid) || (!d.authorUid && !d.id.startsWith('lib_deck_') && !d.libSourceId)) {
              d.author = newName;
              d.authorUid = currentUser.uid;
              localDecksUpdated = true;
            }
          });
          if (localDecksUpdated) {
            saveDatabase(true);
            renderDecks();
            if (currentDeckId) openDeckDetail(currentDeckId);
          }
        }

        pushCurrentDatabaseToCloud();
      } else if (Array.isArray(decks)) {
        // Guest user local cascade update
        decks.forEach(d => {
          if (!d.libSourceId && !d.id.startsWith('lib_deck_')) {
            d.author = newName;
          }
        });
        saveDatabase(true);
        renderDecks();
        if (currentDeckId) openDeckDetail(currentDeckId);
      }

      showToast('✨ Đã lưu và cập nhật tác giả các VocaDeck thành công!');
    }

        async function deletePublishedDeck(deckId) {
      if (!requireLogin('Xóa VocaDeck Đã Đăng')) return;
      const allDecks = getAllLibraryDecks();
      const deck = allDecks.find(d => d.id === deckId);
      if (!deck) return;

      if (deck.id.startsWith('lib_deck_')) {
        alert('❌ Không thể xóa VocaDeck chuẩn của hệ thống VocaFlow!');
        return;
      }

      if (!isDeckAuthor(deck)) {
        alert('❌ Bạn không có quyền xóa VocaDeck của tác giả khác!');
        return;
      }

      if (!confirm(`⚠️ Bạn có chắc chắn muốn xóa vĩnh viễn VocaDeck "${deck.title}" khỏi Thư Viện Toàn Cầu không?\n\n(Lưu ý: VocaDeck sẽ được gỡ bỏ ngay lập tức khỏi VocaLib của tất cả người dùng).`)) {
        return;
      }

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const authParam = (currentUser && currentUser.idToken) ? `?auth=${currentUser.idToken}` : '';

      try {
        const res = await fetch(`${rtdbUrl}/publicLibraryDecks/${deckId}.json${authParam}`, {
          method: 'DELETE'
        });

        if (res.ok) {
          cloudLibraryDecks = cloudLibraryDecks.filter(d => d.id !== deckId);
          renderLibraryDecks();
          closeModal('modal-library-preview');
          showToast(`🗑️ Đã xóa thành công VocaDeck "${deck.title}" khỏi Thư Viện Toàn Cầu!`);
        } else {
          alert('Không thể xóa trên Cloud! Vui lòng thử lại.');
        }
      } catch (err) {
        alert('Lỗi khi xóa: ' + err.message);
      }
    }

        // =========================================================================
    // CREATOR MONETIZATION, IMMUTABLE LEDGER & MARKETPLACE (v0.10.6c)
    // =========================================================================
    let userLedger = [];
    let userPurchasedDeckIds = new Set();
    let currentLedgerFilter = 'all';

    try {
      const savedLedger = localStorage.getItem('vocaflow_user_ledger');
      if (savedLedger) {
        userLedger = JSON.parse(savedLedger);
        // VocaStudio ledger is strictly for VoCoin transactions (v0.10.9-alpha-27: VocaSpin belongs to VocaNoti only)
        userLedger = userLedger.filter(e => e && e.amount !== 0 && e.type !== 'VIP_DAILY_SPIN');
      }
      const savedPurchased = localStorage.getItem('vocaflow_purchased_decks');
      if (savedPurchased) userPurchasedDeckIds = new Set(JSON.parse(savedPurchased));
    } catch (e) {
      console.warn('Error loading ledger/purchased decks:', e);
    }

    function addLedgerEntry(type, amount, description, explicitBalanceAfter, options = null) {
      if (isGuest()) return; // Never record guest transactions into user account ledger
      const numAmount = Number(amount) || 0;
      
      // Do NOT record 0 Xu transactions into wallet balance ledger (v0.10.9-alpha-27: VocaSpin belongs to VocaNoti only)
      if (numAmount === 0 || type === 'VIP_DAILY_SPIN') {
        return;
      }

      // Record study VoCoin into Daily Soft-Cap Diminishing Returns Tracker
      if (type && type.startsWith('STUDY') && numAmount > 0) {
        if (typeof recordTodayEarnedCoins === 'function') {
          recordTodayEarnedCoins(numAmount);
        }
      }

      const balanceAfter = (typeof explicitBalanceAfter === 'number' && !isNaN(explicitBalanceAfter))
        ? explicitBalanceAfter
        : getUserPoints();

      let studyExpVal = 0;
      if (options && typeof options === 'object' && typeof options.studyExp === 'number') {
        studyExpVal = options.studyExp;
      } else if (typeof options === 'number') {
        studyExpVal = options;
      }

      const tx = {
        id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        timestamp: new Date().toISOString(),
        type: type,
        amount: numAmount,
        balanceAfter: balanceAfter,
        description: description || 'Giao dịch ví'
      };
      if (studyExpVal > 0) {
        tx.studyExp = studyExpVal;
      }

      userLedger.unshift(tx);
      // Clean up any legacy 0-amount or VIP_DAILY_SPIN entries
      userLedger = userLedger.filter(e => e && e.amount !== 0 && e.type !== 'VIP_DAILY_SPIN');
      if (userLedger.length > 250) userLedger = userLedger.slice(0, 250);
      localStorage.setItem('vocaflow_user_ledger', JSON.stringify(userLedger));

      // Sync to Cloud Ledger immediately if logged in
      if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';
        fetch(`${rtdbUrl}/users/${currentUser.uid}/ledger/${tx.id}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tx)
        }).catch(() => {});
      }
      broadcastEconomyUpdate();

      // Realtime UI updates for studio ledger
      try {
        const curBalEl = document.getElementById('studio-wallet-balance');
        if (curBalEl) curBalEl.textContent = balanceAfter + ' VoCoin';

        let totalEarned = 0;
        let totalSpent = 0;
        userLedger.forEach(t => {
          if (t && t.amount > 0) totalEarned += t.amount;
          else if (t && t.amount < 0) totalSpent += Math.abs(t.amount);
        });
        const earnedEl = document.getElementById('studio-total-earned');
        if (earnedEl) earnedEl.textContent = '+' + totalEarned + ' VoCoin';
        const spentEl = document.getElementById('studio-total-spent');
        if (spentEl) spentEl.textContent = '-' + totalSpent + ' VoCoin';

        renderLedgerList();
      } catch (uiErr) {
        console.warn('Studio ledger UI update error:', uiErr);
      }
    }

    function setPublishPricePreset(price) {
      const input = document.getElementById('pub-deck-price');
      if (input) {
        input.value = price;
        updatePublishPriceUI(price);
      }
      const presets = document.querySelectorAll('.pub-price-preset');
      presets.forEach(btn => {
        if (btn.textContent.includes(price + ' VoCoin') || (price === 0 && btn.textContent.includes('0đ'))) {
          btn.style.borderColor = '#10b981';
          btn.style.color = '#34d399';
        } else {
          btn.style.borderColor = 'var(--border)';
          btn.style.color = 'var(--text)';
        }
      });
    }

    function updatePublishPriceUI(val) {
      const p = parseInt(val) || 0;
      const badge = document.getElementById('pub-price-label-badge');
      if (badge) {
        if (p <= 0) {
          badge.textContent = '🟢 Miễn Phí';
          badge.style.background = 'rgba(16, 185, 129, 0.2)';
          badge.style.color = '#34d399';
        } else {
          badge.textContent = `💎 ${p} VoCoin`;
          badge.style.background = 'rgba(245, 158, 11, 0.2)';
          badge.style.color = '#fbbf24';
        }
      }
    }

    async function fetchCloudLedger() {
      if (isGuest()) return;
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const authParam = (currentUser && currentUser.idToken) ? '?auth=' + currentUser.idToken : '';
        const res = await fetch(`${rtdbUrl}/users/${currentUser.uid}/ledger.json${authParam}`);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === 'object' && !data.error) {
            const cloudEntries = Object.values(data).filter(e => e && e.timestamp && e.amount !== 0 && e.type !== 'VIP_DAILY_SPIN');
            const map = new Map();
            userLedger.forEach(tx => { if (tx && tx.id && tx.amount !== 0 && tx.type !== 'VIP_DAILY_SPIN') map.set(tx.id, tx); });
            cloudEntries.forEach(tx => { if (tx && tx.id) map.set(tx.id, tx); });
            userLedger = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            if (userLedger.length > 250) userLedger = userLedger.slice(0, 250);
            localStorage.setItem('vocaflow_user_ledger', JSON.stringify(userLedger));
            renderLedgerList();
            renderStudioDashboard();
          }
        }
      } catch (e) {
        console.warn('Error fetching cloud ledger:', e);
      }
    }

    async function openWalletStudioModal() {
      const guestView = document.getElementById('studio-guest-lock-view');
      const authView = document.getElementById('studio-main-authenticated-view');

      if (isGuest()) {
        if (guestView) guestView.style.display = 'block';
        if (authView) authView.style.display = 'none';
        openModal('modal-wallet-studio');
        return;
      }

      if (guestView) guestView.style.display = 'none';
      if (authView) authView.style.display = 'flex';

      // Immediate pre-render
      renderStudioDashboard();
      openModal('modal-wallet-studio');

      // Instant live sync in background
      Promise.allSettled([
        typeof fetchCloudLedger === 'function' ? fetchCloudLedger() : Promise.resolve(),
        typeof loadEconomyFromCloud === 'function' ? loadEconomyFromCloud() : Promise.resolve(),
        (typeof fetchCloudLibraryDecks === 'function' && (!cloudLibraryDecks || cloudLibraryDecks.length === 0)) ? fetchCloudLibraryDecks() : Promise.resolve()
      ]).then(() => {
        renderStudioDashboard();
      });
    }

    function switchStudioTab(tab) {
      const tabs = ['ledger', 'store', 'purchased', 'leaderboard'];
      tabs.forEach(t => {
        const sec = document.getElementById(`studio-tab-sec-${t}`);
        const btn = document.getElementById(`tab-btn-${t}`);
        if (t === tab) {
          if (sec) sec.style.display = 'block';
          if (btn) {
            btn.style.borderColor = '#c084fc';
            btn.style.color = '#c084fc';
            btn.style.background = 'rgba(168,85,247,0.12)';
          }
        } else {
          if (sec) sec.style.display = 'none';
          if (btn) {
            btn.style.borderColor = 'var(--border)';
            btn.style.color = 'var(--text)';
            btn.style.background = 'transparent';
          }
        }
      });

      if (tab === 'ledger') renderLedgerList();
      else if (tab === 'store') renderCreatorStoreDecks();
      else if (tab === 'purchased') renderPurchasedDecksList();
      else if (tab === 'leaderboard') renderTopCreatorsLeaderboard();
    }

    function renderStudioDashboard() {
      const curBalance = getUserPoints();
      const balEl = document.getElementById('studio-wallet-balance');
      if (balEl) balEl.textContent = curBalance + ' VoCoin';

// Clean ledger without dummy auto-seeding

      let totalEarned = 0;
      let totalSpent = 0;
      userLedger.forEach(tx => {
        if (tx.amount > 0) totalEarned += tx.amount;
        else totalSpent += Math.abs(tx.amount);
      });

      const earnedEl = document.getElementById('studio-total-earned');
      if (earnedEl) earnedEl.textContent = '+' + totalEarned + ' VoCoin';
      const spentEl = document.getElementById('studio-total-spent');
      if (spentEl) spentEl.textContent = '-' + totalSpent + ' VoCoin';

      const myDecks = getAllLibraryDecks().filter(d => isDeckAuthor(d));

      const sellingEl = document.getElementById('studio-decks-selling-count');
      if (sellingEl) sellingEl.textContent = myDecks.length + ' bộ';

      switchStudioTab('ledger');
    }

        async function manualSyncStudioLedger() {
      showToast('🔄 Đang đồng bộ Sổ cái thời gian thực từ Cloud...');
      if (typeof fetchCloudLedger === 'function') await fetchCloudLedger();
      if (typeof loadEconomyFromCloud === 'function') await loadEconomyFromCloud();
      renderStudioDashboard();
      showToast('✨ Sổ cái đã được đồng bộ mới nhất!');
    }

    function filterLedger(type) {
      currentLedgerFilter = type;
      renderLedgerList();
    }

    function renderLedgerList() {
      const container = document.getElementById('studio-ledger-list');
      if (!container) return;

      let validLedger = userLedger.filter(tx => tx && tx.amount !== 0 && tx.type !== 'VIP_DAILY_SPIN');
      let filtered = validLedger;
      if (currentLedgerFilter === 'income') {
        filtered = validLedger.filter(tx => tx.amount > 0);
      } else if (currentLedgerFilter === 'expense') {
        filtered = validLedger.filter(tx => tx.amount < 0);
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 12px;">
            <div style="font-size: 24px; margin-bottom: 4px;">📜</div>
            Chưa có giao dịch nào được ghi nhận. Hãy bắt đầu học hoặc xuất bản VocaDeck!
          </div>
        `;
        return;
      }

      let html = '';
      filtered.forEach(tx => {
        const isPlus = tx.amount > 0;
        const color = isPlus ? '#34d399' : '#f87171';
        const sign = tx.amount > 0 ? '+' : '';
        const dateStr = new Date(tx.timestamp).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

        let badgeIcon = '🪙';
        if (tx.type === 'STUDY') badgeIcon = '✍️ Học tập';
        else if (tx.type === 'SELL_DECK') badgeIcon = '💎 Bán VocaDeck';
        else if (tx.type === 'BUY_DECK') badgeIcon = '🛍️ Mua VocaDeck';
        else if (tx.type === 'BUY_HINT') badgeIcon = '💡 Đổi VocaHint';
        else if (tx.type === 'BUY_SKIP') badgeIcon = '⏭️ Đổi VocaSkip';
        else if (tx.type === 'CREATE_WORD') badgeIcon = '📝 Soạn từ mới';
        else if (tx.type === 'AI_GEN') badgeIcon = '🤖 Tạo AI';
        else if (tx.type === 'GIFTCODE') badgeIcon = '🎁 GiftCode';
        else if (tx.type === 'PENALTY_QUIT') badgeIcon = '⚠️ Thoát ngang';

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 10px; padding: 9px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div>
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                <span class="badge" style="font-size: 9.5px; padding: 1px 6px; background: ${isPlus ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'}; color: ${color}; font-weight: 700;">${badgeIcon}</span>
                <span style="font-size: 11px; color: var(--text-muted);">${dateStr}</span>
              </div>
              ${(() => {
                let descHtml = escapeHtml(tx.description || 'Giao dịch hệ thống');
                if (tx.type === 'BUY_DECK') {
                  let deckTitle = tx.deckTitle;
                  let authorName = tx.authorName;
                  let deckId = tx.deckId || '';
                  let authorUid = tx.authorUid || '';

                  if (!deckTitle || !authorName) {
                    const match = (tx.description || '').match(/(?:Mua bộ từ|Mua VocaDeck) "(.*?)" từ tác giả (.*)/);
                    if (match) {
                      deckTitle = match[1];
                      authorName = match[2];
                    }
                  }

                  const allDecks = getAllLibraryDecks();
                  const matchedDeck = allDecks.find(d => (deckId && d.id === deckId) || (authorUid && d.authorUid === authorUid) || (deckTitle && d.title === deckTitle));
                  if (matchedDeck) {
                    if (matchedDeck.author && !matchedDeck.isAnonymous) authorName = matchedDeck.author;
                    deckId = matchedDeck.id;
                    authorUid = matchedDeck.authorUid || authorUid;
                  }

                  if (deckTitle && authorName) {
                    descHtml = `Mua VocaDeck "<strong>${escapeHtml(deckTitle)}</strong>" từ tác giả <span style="color: #818cf8; text-decoration: underline; cursor: pointer; font-weight: 700;" onclick="openPublicProfileModal('${escapeHtml(authorName)}', '${escapeHtml(authorUid)}', '${escapeHtml(deckId)}')" title="Xem hồ sơ tác giả">${escapeHtml(authorName)}</span>`;
                  }
                } else if (tx.type === 'SELL_DECK') {
                  let deckTitle = tx.deckTitle;
                  let buyerName = tx.buyerName;
                  let buyerUid = tx.buyerUid || '';
                  let deckId = tx.deckId || '';

                  // Parse from tx.description if not directly stored (for legacy transactions)
                  if (!deckTitle || !buyerName) {
                    const match = (tx.description || '').match(/Bán VocaDeck "(.*?)" cho (.*?) \(/);
                    if (match) {
                      if (!deckTitle) deckTitle = match[1];
                      if (!buyerName) buyerName = match[2];
                    }
                  }

                  if (deckTitle) {
                    let buyerHtml = '';
                    if (buyerName && buyerName !== 'Một người học' && buyerName !== 'Một Flower') {
                      buyerHtml = `<span style="color: #38bdf8; text-decoration: underline; cursor: pointer; font-weight: 700;" onclick="openPublicProfileModal('${escapeHtml(buyerName)}', '${escapeHtml(buyerUid)}', '${escapeHtml(deckId)}')" title="Xem hồ sơ người mua">${escapeHtml(buyerName)}</span>`;
                    } else if (buyerName) {
                      buyerHtml = `<strong>${escapeHtml(buyerName)}</strong>`;
                    }
                    descHtml = `Bán VocaDeck "<strong>${escapeHtml(deckTitle)}</strong>"${buyerHtml ? ` cho ${buyerHtml}` : ''} (${tx.description?.includes('20%') ? '20% VocaShare' : '100%'})`;
                  }
                }
                return `<div style="font-size: 12px; font-weight: 600; color: var(--text);">${descHtml}</div>`;
              })()}
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <div style="font-size: 14px; font-weight: 800; color: ${color};">${sign}${tx.amount} VoCoin</div>
              ${(tx.balanceAfter !== undefined && tx.balanceAfter !== null && !isNaN(tx.balanceAfter)) ? `<div style="font-size: 10px; color: var(--text-muted);">Dư: ${tx.balanceAfter} VoCoin</div>` : ''}
            </div>
          </div>
        `;
      });

      container.innerHTML = html;
    }

    function renderCreatorStoreDecks() {
      const container = document.getElementById('studio-store-list');
      if (!container) return;

      const myDecks = getAllLibraryDecks().filter(d => currentUser && (
        (d.authorUid && d.authorUid === currentUser.uid) ||
        (d.author && currentUser.displayName && d.author.toLowerCase() === currentUser.displayName.toLowerCase())
      ));

      if (myDecks.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 12px;">
            <div style="font-size: 24px; margin-bottom: 4px;">📦</div>
            Bạn chưa đăng VocaDeck nào lên VocaLib. Hãy xuất bản VocaDeck để bắt đầu kiếm VoCoin!
          </div>
        `;
        return;
      }

      let html = '';
      myDecks.forEach(deck => {
        const price = deck.price || 0;
        const sales = deck.salesCount || 0;
        const totalRev = sales * price;

        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <div>
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                <span style="font-size: 16px;">${deck.icon || '📘'}</span>
                <strong style="font-size: 13.5px; color: var(--text);">${escapeHtml(deck.title)}</strong>
                <span class="badge" style="font-size: 10px; background: rgba(99,102,241,0.15); color: #a5b4fc;">${(deck.words || []).length} từ</span>
              </div>
              <div style="font-size: 11.5px; color: var(--text-muted); display: flex; gap: 10px; align-items: center;">
                <span>Giá: <strong style="color: #fbbf24;">${price > 0 ? price + ' VoCoin' : 'Miễn phí'}</strong></span>
                <span>• Đã bán/tải: <strong style="color: #38bdf8;">${sales} lượt</strong></span>
                <span>• Doanh thu: <strong style="color: #34d399;">+${totalRev} VoCoin</strong></span>
              </div>
            </div>
            <div style="display: flex; gap: 6px;">
              <button class="btn btn-outline btn-sm" onclick="closeModal('modal-wallet-studio'); openEditPublishedDeckModal('${deck.id}');" style="font-size: 11px; padding: 3px 8px; color: #fbbf24; border-color: rgba(245,158,11,0.4);">
                ✏️ Đổi Giá / Sửa
              </button>
              <button class="btn btn-outline btn-sm" onclick="previewLibraryDeck('${deck.id}');" style="font-size: 11px; padding: 3px 8px;">
                👁️ Xem
              </button>
            </div>
          </div>
        `;
      });

      container.innerHTML = html;
    }

    function renderPurchasedDecksList() {
      const container = document.getElementById('studio-purchased-list');
      if (!container) return;

      // Ensure library decks are fetched if empty
      if (cloudLibraryDecks.length === 0 && typeof fetchCloudLibraryDecks === 'function') {
        fetchCloudLibraryDecks();
      }

      // Auto-recover any purchased decks from userLedger BUY_DECK
      if (Array.isArray(userLedger)) {
        userLedger.forEach(entry => {
          if (entry && entry.type === 'BUY_DECK' && entry.description) {
            const allD = getAllLibraryDecks();
            allD.forEach(ld => {
              if (ld && ld.id && !isDeckAuthor(ld) && (ld.price > 0 || ld.isVip || ld.isVipOnly || ld.id === 'lib_deck_ielts_45_60') && entry.description.includes(ld.title)) {
                userPurchasedDeckIds.add(ld.id);
              }
            });
          }
        });
      }
      if (Array.isArray(decks)) {
        decks.forEach(d => {
          if (d && d.libSourceId && !isDeckAuthor(d)) {
            const matchedLib = getAllLibraryDecks().find(ld => ld.id === d.libSourceId);
            if (matchedLib && (matchedLib.price > 0 || matchedLib.isVip || matchedLib.isVipOnly || matchedLib.id === 'lib_deck_ielts_45_60') && !isDeckAuthor(matchedLib)) {
              userPurchasedDeckIds.add(d.libSourceId);
            }
          }
        });
      }

      const allDecks = getAllLibraryDecks();

      // Purge any own deck IDs that might have been accidentally saved in userPurchasedDeckIds
      allDecks.forEach(d => {
        if (isDeckAuthor(d) && userPurchasedDeckIds.has(d.id)) {
          userPurchasedDeckIds.delete(d.id);
        }
      });

      const purchased = allDecks.filter(d => userPurchasedDeckIds.has(d.id) && !isDeckAuthor(d) && ((d.price || 0) > 0 || d.isVip || d.isVipOnly || d.id === 'lib_deck_ielts_45_60'));

      // Also check if any purchased ID is not in allDecks but exists in local decks (and is not authored by user)
      userPurchasedDeckIds.forEach(pId => {
        if (!purchased.some(d => d.id === pId)) {
          const localMatch = decks.find(d => (d.libSourceId === pId || d.id === pId) && !isDeckAuthor(d));
          if (localMatch && ((localMatch.price || 0) > 0 || localMatch.isVip || localMatch.isVipOnly || localMatch.id === 'lib_deck_ielts_45_60' || pId === 'lib_deck_ielts_45_60')) {
            purchased.push({
              id: pId,
              title: localMatch.title,
              author: localMatch.author || 'VocaCommunity',
              authorUid: localMatch.authorUid || '',
              words: words.filter(w => w.deckId === localMatch.id),
              icon: '📘'
            });
          }
        }
      });

      if (purchased.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 12px;">
            <div style="font-size: 24px; margin-bottom: 4px;">🛍️</div>
            Bạn chưa mua VocaDeck có phí nào. Ghé Thư Viện để khám phá các VocaDeck chất lượng cao!
          </div>
        `;
        return;
      }

      let html = '';
      purchased.forEach(deck => {
        const isImported = decks.some(d => d.title === deck.title || d.libSourceId === deck.id);
        html += `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
            <div>
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                <span style="font-size: 16px;">${deck.icon || '📘'}</span>
                <strong style="font-size: 13.5px; color: var(--text);">${escapeHtml(deck.title)}</strong>
                <span class="badge" style="font-size: 10px; background: rgba(16,185,129,0.15); color: #34d399;">Đã sở hữu</span>
              </div>
              <div style="font-size: 11.5px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-top: 2px;">
                <span>Tác giả:</span>
                ${(() => {
                  const isVipAuth = !!(typeof isAuthorVipUser === 'function' && isAuthorVipUser(deck.authorUid, deck.author));
                  const authorNameEffect = (currentUser && deck.authorUid === currentUser.uid)
                    ? (typeof getEquippedWardrobe === 'function' ? getEquippedWardrobe()?.nameEffect : null)
                    : (isVipAuth ? 'vip' : 'default');
                  const authorFormattedName = (typeof renderUsernameWithEffectHtml === 'function')
                    ? renderUsernameWithEffectHtml(deck.author || 'VocaCommunity', authorNameEffect)
                    : escapeHtml(deck.author || 'VocaCommunity');
                  return `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 4px;" onclick="openPublicProfileModal('${escapeHtml(deck.author || '')}', '${escapeHtml(deck.authorUid || '')}', '${deck.id}')" title="Xem hồ sơ tác giả">${authorFormattedName}</span>`;
                })()}
                <span>• ${(deck.words || []).length} từ</span>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="installLibraryDeck('${deck.id}');" style="font-size: 11px; padding: 4px 10px; font-weight: 700; color: #818cf8; border-color: rgba(99,102,241,0.4);">
              📥 ${isImported ? 'Cài Lại' : 'Tải Về'}
            </button>
          </div>
        `;
      });

      container.innerHTML = html;
    }

    async function buyCommunityDeck(deckId) {
      if (!requireLogin('Mua VocaDeck')) return;
      const allDecks = getAllLibraryDecks();
      const deck = allDecks.find(d => d.id === deckId);
      if (!deck) return;

      const price = Number(deck.price) || 0;
      const isOwner = isDeckAuthor(deck);

      if (price === 0 || isOwner || userPurchasedDeckIds.has(deck.id)) {
        installLibraryDeck(deck.id);
        return;
      }

      const curPoints = getUserPoints();
      if (curPoints < price) {
        showToast(`🪙 Bạn không đủ VoCoin để mua VocaDeck "${deck.title}" (Cần ${price} VoCoin, bạn có ${curPoints} VoCoin)!`);
        openShopModal();
        return;
      }

      const confirmed = confirm(`💎 XÁC NHẬN MUA VOCADECK\n\nBạn có muốn dùng ${price} VoCoin để mua vĩnh viễn VocaDeck "${deck.title}" của tác giả "${deck.author || 'VocaCommunity'}" không?`);
      if (!confirmed) return;

      // 1. Deduct buyer Xu & persist
      setUserPoints(curPoints - price);
      userPurchasedDeckIds.add(deck.id);
      localStorage.setItem('vocaflow_purchased_decks', JSON.stringify(Array.from(userPurchasedDeckIds)));

      // 2. Add buyer transaction ledger FIRST
      addLedgerEntry('BUY_DECK', -price, `Mua VocaDeck "${deck.title}" từ tác giả ${deck.author || 'VocaCommunity'}`);
      saveDatabase(true);

      // 3. Play purchase sound
      playVocaSfx('purchase');

      // 4. Transfer revenue to Seller on Cloud
      if (deck.authorUid && !deck.authorUid.startsWith('guest_')) {
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const urlParams = new URLSearchParams(window.location.search);
          const affRef = urlParams.get('ref');

          const hasAffiliate = affRef && affRef !== deck.authorUid && affRef !== currentUser.uid && !affRef.startsWith('guest_');
          const authorCut = hasAffiliate ? Math.round(price * 0.8) : price;
          const affiliateCut = hasAffiliate ? Math.round(price * 0.2) : 0;

          // Transfer to Author (80% or 100%) with accurate balanceAfter and buyerUid
          fetch(`${rtdbUrl}/users/${deck.authorUid}/wallet/points.json`).then(r => r.json()).then(sellerPts => {
            const currentSellerPts = (typeof sellerPts === 'number' ? sellerPts : 0);
            const newSellerPts = currentSellerPts + authorCut;

            const sellerTx = {
              id: 'tx_sell_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
              timestamp: new Date().toISOString(),
              type: 'SELL_DECK',
              amount: +authorCut,
              balanceAfter: newSellerPts,
              buyerName: currentUser.displayName || 'Một Flower',
              buyerUid: currentUser.uid || '',
              deckTitle: deck.title,
              deckId: deck.id,
              description: `Bán VocaDeck "${deck.title}" cho ${currentUser.displayName || 'Một Flower'} (${hasAffiliate ? '80% sau VocaShare' : '100%'})`
            };

            fetch(`${rtdbUrl}/users/${deck.authorUid}/ledger/${sellerTx.id}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(sellerTx)
            }).catch(() => {});

            fetch(`${rtdbUrl}/users/${deck.authorUid}/wallet/points.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newSellerPts)
            }).catch(() => {});
          }).catch(() => {});

          // Transfer to Affiliate if exists (20%)
          if (hasAffiliate && affiliateCut > 0) {
            fetch(`${rtdbUrl}/users/${affRef}/wallet/points.json`).then(r => r.json()).then(affPts => {
              const currentAffPts = (typeof affPts === 'number' ? affPts : 0);
              const newAffPts = currentAffPts + affiliateCut;

              const affTx = {
                id: 'tx_aff_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
                timestamp: new Date().toISOString(),
                type: 'SELL_DECK',
                amount: +affiliateCut,
                balanceAfter: newAffPts,
                buyerName: currentUser.displayName || 'Một Flower',
                buyerUid: currentUser.uid || '',
                deckTitle: deck.title,
                deckId: deck.id,
                description: `VocaShare giới thiệu VocaDeck "${deck.title}" (20%)`
              };

              fetch(`${rtdbUrl}/users/${affRef}/ledger/${affTx.id}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(affTx)
              }).catch(() => {});

              fetch(`${rtdbUrl}/users/${affRef}/wallet/points.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAffPts)
              }).catch(() => {});
            }).catch(() => {});
          }

          const curSales = (deck.salesCount || 0) + 1;
          deck.salesCount = curSales;
          fetch(`${rtdbUrl}/publicLibraryDecks/${deck.id}/salesCount.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(curSales)
          }).catch(() => {});
        } catch (e) {}
      }

      // 5. Install to local library
      installLibraryDeck(deck.id);
      addNotification('FINANCIAL', '🛒 Mua VocaDeck thành công', `Bạn đã mua VocaDeck "${deck.title}" (-${price} VoCoin). Hãy bắt đầu học ngay!`, 'PREVIEW_DECK', { deckId: deck.id });
      showToast(`🎉 Đã mua thành công VocaDeck "${deck.title}" (-${price} VoCoin)!`);
      renderLibraryDecks();
      if (document.getElementById('modal-library-preview')?.classList.contains('active')) {
        previewLibraryDeck(deck.id);
      }
    }

    function updatePublishModalAuthorUI() {
      const authorNameEl = document.getElementById('pub-deck-author-name');
      const authorAvEl = document.getElementById('pub-deck-author-avatar');
      const currentName = (currentUser && currentUser.displayName && currentUser.displayName !== 'Khách' && currentUser.displayName !== 'Khách (Offline)') ? currentUser.displayName : 'Thành viên VocaFlow';
      if (authorNameEl) authorNameEl.textContent = currentName;
      if (authorAvEl) authorAvEl.innerHTML = renderAvatarHtml(currentUser?.avatar || currentName, 26, 12);
    }

    function openEditPublishedDeckModal(deckId) {
      if (!requireLogin('Chỉnh Sửa VocaDeck Đã Đăng')) return;
      updatePublishModalAuthorUI();
      const allDecks = getAllLibraryDecks();
      const deck = allDecks.find(d => d.id === deckId);
      if (!deck) return;

      if (!isDeckAuthor(deck)) {
        alert('❌ Bạn không có quyền chỉnh sửa VocaDeck của tác giả khác!');
        return;
      }

      pendingPublisherDeck = {
        title: deck.title,
        words: deck.words || []
      };

      const editInput = document.getElementById('pub-editing-deck-id');
      if (editInput) editInput.value = deckId;

      const titleInput = document.getElementById('pub-deck-title');
      const descInput = document.getElementById('pub-deck-desc');
      if (titleInput) titleInput.value = deck.title || '';
      if (descInput) descInput.value = deck.description || '';

      const priceInput = document.getElementById('pub-deck-price');
      if (priceInput) {
        priceInput.value = deck.price || 0;
        updatePublishPriceUI(deck.price || 0);
      }

      const catSelect = document.getElementById('pub-deck-category');
      const customCatInput = document.getElementById('pub-deck-custom-category');
      const customGroup = document.getElementById('pub-custom-category-group');

      const knownValues = ['THPT', '10', '11', '12', 'THCS', '6', '7', '8', '9', 'TIEUHOC', 'IELTS', 'TOEIC', 'TOEFL', 'CAMBRIDGE', 'SAT_GRE', 'GIAOTIEP', 'DULICH', 'DUHOC', 'IT', 'KINHTE', 'YKHOA', 'KYTHUAT', 'CHUYENNGANH'];

      if (catSelect) {
        if (knownValues.includes(deck.category)) {
          catSelect.value = deck.category;
          if (customGroup) customGroup.style.display = 'none';
        } else {
          catSelect.value = 'CUSTOM';
          if (customGroup) customGroup.style.display = 'block';
          if (customCatInput) customCatInput.value = deck.category || '';
        }
      }

      const iconSelect = document.getElementById('pub-deck-icon');
      if (iconSelect && deck.icon) iconSelect.value = deck.icon;

      const pubRadio = document.getElementById('pub-visibility-public');
      const anonRadio = document.getElementById('pub-visibility-anon');
      if (deck.isAnonymous || deck.author === 'Ẩn danh') {
        if (anonRadio) anonRadio.checked = true;
      } else {
        if (pubRadio) pubRadio.checked = true;
      }

      const modalIcon = document.getElementById('pub-modal-icon');
      const modalTitle = document.getElementById('pub-modal-title');
      const modalSubtitle = document.getElementById('pub-modal-subtitle');
      if (modalIcon) modalIcon.textContent = '✏️';
      if (modalTitle) modalTitle.textContent = 'Chỉnh Sửa VocaDeck Đã Đăng';
      if (modalSubtitle) modalSubtitle.textContent = 'Cập nhật tên, mô tả, danh mục hoặc dữ liệu từ vựng trên Thư Viện Toàn Cầu';

      const uploadBtn = document.getElementById('btn-pub-do-upload');
      if (uploadBtn) uploadBtn.textContent = '💾 Cập Nhật Lên Thư Viện';

      const previewStatus = document.getElementById('pub-upload-preview-status');
      if (previewStatus) {
        previewStatus.style.display = 'block';
        previewStatus.textContent = `✅ Đang giữ nguyên ${deck.words ? deck.words.length : 0} từ vựng gốc (hoặc tải file/chọn VocaDeck mới nếu muốn thay thế).`;
      }

      openModal('modal-community-upload');
    }

    function openPublicProfileByStudent(studentUid) {
      if (!studentUid) return;
      const student = adminStudentsData.find(s => s.uid === studentUid);
      const name = student?.displayName || 'Flower';
      openPublicProfileModal(name, studentUid);
    }
    window.openPublicProfileByStudent = openPublicProfileByStudent;

    // ONLINE PRESENCE & LAST SEEN ENGINE (v0.10.10-14 Issue 25)
    function formatLastActiveTime(lastActiveAt) {
      if (!lastActiveAt) return { isOnline: false, text: 'Hoạt động gần đây' };
      const time = typeof lastActiveAt === 'number' ? lastActiveAt : new Date(lastActiveAt).getTime();
      if (isNaN(time) || time <= 0) return { isOnline: false, text: 'Hoạt động gần đây' };
      const diff = Math.max(0, Date.now() - time);
      const mins = Math.floor(diff / 60000);
      if (mins < 5) return { isOnline: true, text: 'Đang hoạt động' };
      if (mins < 60) return { isOnline: false, text: `Hoạt động ${mins} phút trước` };
      const hours = Math.floor(mins / 60);
      if (hours < 24) return { isOnline: false, text: `Hoạt động ${hours} giờ trước` };
      const days = Math.floor(hours / 24);
      if (days === 1) return { isOnline: false, text: 'Hoạt động hôm qua' };
      if (days < 7) return { isOnline: false, text: `Hoạt động ${days} ngày trước` };
      const weeks = Math.floor(days / 7);
      if (weeks < 4) return { isOnline: false, text: `Hoạt động ${weeks} tuần trước` };
      return { isOnline: false, text: `Hoạt động ${new Date(time).toLocaleDateString('vi-VN')}` };
    }
    window.formatLastActiveTime = formatLastActiveTime;

    let lastHeartbeatTimestamp = 0;
    function heartbeatUserOnlineStatus() {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_')) return;
      const now = Date.now();
      currentUser.lastActiveAt = now;
      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const tokenPromise = typeof getFreshCloudAuthToken === 'function' ? getFreshCloudAuthToken() : Promise.resolve(currentUser?.idToken || '');
        Promise.resolve(tokenPromise).then(t => {
          const authParam = t ? `?auth=${t}` : '';
          fetch(`${rtdbUrl}/users/${currentUser.uid}/lastActiveAt.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(now)
          }).catch(() => {});
          fetch(`${rtdbUrl}/users/${currentUser.uid}/profile/lastActiveAt.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(now)
          }).catch(() => {});
        }).catch(() => {});
      } catch (e) {}
    }
    window.heartbeatUserOnlineStatus = heartbeatUserOnlineStatus;

    function triggerThrottledUserHeartbeat() {
      const now = Date.now();
      if (now - lastHeartbeatTimestamp < 90000) return; // At most once every 90 seconds
      lastHeartbeatTimestamp = now;
      heartbeatUserOnlineStatus();
    }
    window.triggerThrottledUserHeartbeat = triggerThrottledUserHeartbeat;

    try {
      if (typeof window !== 'undefined') {
        ['pointerdown', 'keydown', 'touchstart'].forEach(evt => {
          window.addEventListener(evt, triggerThrottledUserHeartbeat, { passive: true });
        });
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) triggerThrottledUserHeartbeat();
        });
      }
    } catch (e) {}

    async function openPublicProfileModal(authorName, arg2 = '', arg3 = '') {
      if (!authorName || authorName === 'Ẩn danh') return;
      let uid = '';
      let deckId = '';
      if (arg2 && (arg2.startsWith('deck_') || arg2.startsWith('lib_deck_'))) {
        deckId = arg2;
        uid = arg3 || '';
      } else {
        uid = arg2 || '';
        deckId = arg3 || '';
      }
      return openPublicProfileByAuthor(authorName, uid, deckId);
    }
    window.openPublicProfileModal = openPublicProfileModal;

    async function openPublicProfileByAuthor(authorName, authorUid = '', deckId = '') {
      let resolvedAuthorName = authorName;
      if (!resolvedAuthorName && deckId) resolvedAuthorName = deckId;
      if (!resolvedAuthorName && authorUid && !authorUid.startsWith('user_') && !authorUid.startsWith('auth_') && !authorUid.startsWith('deck_') && !authorUid.startsWith('lib_deck_')) {
        resolvedAuthorName = authorUid;
      }
      if (!resolvedAuthorName || resolvedAuthorName === '\u1ea8n danh') return;
      authorName = resolvedAuthorName;

      let targetUid = authorUid || '';
      let targetDeckId = deckId || '';
      if (authorUid && (authorUid.startsWith('deck_') || authorUid.startsWith('lib_deck_'))) {
        targetDeckId = authorUid;
        targetUid = (deckId && !deckId.startsWith('deck_') && !deckId.startsWith('lib_deck_')) ? deckId : '';
      }

      const authorClean = (authorName || '').replace(/^@/, '').trim().toLowerCase();
      showAppLoading('Đang tải hồ sơ Flower...');

      try {
        if (!cloudLibraryDecks || cloudLibraryDecks.length === 0) {
          try {
            await Promise.race([
              fetchCloudLibraryDecks(),
              new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500))
            ]);
          } catch (e) {}
        }
        const allDecks = getAllLibraryDecks();

        let targetDeck = null;
        if (targetUid) {
          targetDeck = allDecks.find(d => d.authorUid === targetUid);
        }
        if (!targetDeck && authorName) {
          targetDeck = allDecks.find(d => (d.author || '').trim().toLowerCase() === authorName.trim().toLowerCase());
        }
        if (!targetDeck && targetDeckId) {
          const candidate = allDecks.find(d => d.id === targetDeckId);
          if (candidate && (!authorName || (candidate.author || '').trim().toLowerCase() === authorName.trim().toLowerCase())) {
            targetDeck = candidate;
          }
        }

        const isVocaFlowOfficial = authorName === 'VocaFlow Chuẩn' || 
                                   authorName === 'VocaFlow Official' ||
                                   authorClean === 'official' || 
                                   authorClean === 'vocaflow' || 
                                   authorClean === 'vocaflow official' ||
                                   authorClean === 'vocaflow_official' ||
                                   authorClean === 'vocaflow_offici' ||
                                   authorClean.includes('official') ||
                                   targetUid === 'official' ||
                                   targetUid === 'vocaflow_official' ||
                                   (targetDeck && targetDeck.id.startsWith('lib_deck_'));

        // STRICT USER MATCH: Check author identity against current logged in user (v0.10.9-50)
        const currentHandle = (currentUser?.username || (currentUser?.email ? currentUser.email.split('@')[0] : '')).toLowerCase().replace(/[^a-z0-9_]/g, '_');
        const currentEmailPrefix = (currentUser?.email ? currentUser.email.split('@')[0] : '').toLowerCase();
        const currentDisplayName = (currentUser?.displayName || '').trim().toLowerCase();
        const currentUid = currentUser?.uid || '';

        const isCurrentUser = (targetUid && currentUid && targetUid === currentUid) ||
                              (targetDeck?.authorUid && currentUid && targetDeck.authorUid === currentUid) ||
                              (authorClean && currentHandle && authorClean === currentHandle) ||
                              (authorClean && currentEmailPrefix && authorClean === currentEmailPrefix) ||
                              (authorClean && currentDisplayName && authorClean === currentDisplayName) ||
                              (authorName && currentDisplayName && authorName.trim().toLowerCase() === currentDisplayName);

        let resolvedName = authorName;
        let resolvedHandle = '';
        let resolvedAvatar = targetDeck?.authorAvatar || authorName;
        let resolvedBio = targetDeck?.authorBio || '';
        let targetFollowerCount = 0;
        let targetFollowingCount = 0;
        let authorDecks = [];
        let targetPoints = 0;
        let targetStudyExp = 0;
        let targetFlowDays = 0;
        let targetPinnedBadges = [];
        let targetDailyStudyTime = {};
        let targetLedger = [];
        let targetDailyStats = {};
        let targetLastActiveAt = null;

        let uDataFound = false;
        let uData = null;
        let matchedStudent = null;
        let regEntry = null;
        let nameMapEntry = null;

        if (isVocaFlowOfficial) {
          targetLastActiveAt = Date.now();
          resolvedName = 'VocaFlow Chuẩn';
          resolvedHandle = 'official';
          resolvedAvatar = 'icons/vocaflow_official_avatar.png';
          resolvedBio = 'Đội ngũ phát triển VocaFlow • Biên soạn VocaStore trọng tâm chuẩn GDPT & Quốc Tế.';
          authorDecks = allDecks.filter(d => d.id.startsWith('lib_deck_') || d.author === 'VocaFlow Chuẩn');
          targetPoints = 999999;
          targetStudyExp = 2500000; // Max Level 50
          targetFlowDays = 365;
          targetPinnedBadges = ['first_lesson', 'first_quiz', 'first_spelling'];
          targetFollowerCount = 9999;
          targetFollowingCount = 1;

          // Official active stats baseline
          const now = new Date();
          targetDailyStudyTime = {};
          targetDailyStats = {};
          for (let i = 0; i < 7; i++) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const mins = 45 + ((i * 13) % 40);
            targetDailyStudyTime[ds] = mins;
            targetDailyStats[ds] = {
              vocoinsEarned: 150 + ((i * 35) % 200),
              studyPoints: 100 + ((i * 25) % 150)
            };
          }
        } else if (isCurrentUser) {
          targetLastActiveAt = Date.now();
          targetUid = currentUid;
          resolvedName = currentUser.displayName || authorName;
          resolvedHandle = currentUser.username || (currentUser.email ? currentUser.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_') : 'guest');
          resolvedAvatar = currentUser.avatar || localStorage.getItem('vocaflow_user_avatar') || currentUser.displayName || authorName;
          resolvedBio = currentUser.bio || localStorage.getItem('vocaflow_user_bio') || '';
          authorDecks = allDecks.filter(d => (d.authorUid && d.authorUid === currentUser.uid) || (d.author || '').trim().toLowerCase() === (authorName || '').trim().toLowerCase() || (d.author || '').trim().toLowerCase() === (currentUser.displayName || '').trim().toLowerCase());
          targetPoints = (typeof getUserPoints === 'function' ? getUserPoints() : 0);
          targetStudyExp = (typeof getUserStudyExp === 'function' ? getUserStudyExp() : parseInt(localStorage.getItem('vocaflow_user_study_exp') || '0', 10));
          targetFlowDays = (typeof calculateCurrentFlow === 'function' ? calculateCurrentFlow().currentFlow : 0);
          targetPinnedBadges = Array.isArray(userPinnedBadges) ? userPinnedBadges : [];
          targetFollowerCount = Math.max(currentUser.followerCount || 0, Object.keys(myFollowersMap || {}).length);
          targetFollowingCount = Math.max(currentUser.followingCount || 0, Object.keys(myFollowingMap || {}).length);
          targetDailyStudyTime = (typeof getDailyStudyTimeMap === 'function') ? getDailyStudyTimeMap() : {};
          targetLedger = Array.isArray(userLedger) ? userLedger : [];
        } else {
          const safeStudents = (typeof adminStudentsData !== 'undefined' && Array.isArray(adminStudentsData)) ? adminStudentsData : [];

          // Resolve targetUid from all available registries if not provided
          if (!targetUid) {
            if (typeof globalVipRegistryNameMap !== 'undefined' && globalVipRegistryNameMap && globalVipRegistryNameMap[authorClean]?.uid) {
              targetUid = globalVipRegistryNameMap[authorClean].uid;
            } else if (typeof globalVipRegistryNameMap !== 'undefined' && globalVipRegistryNameMap && globalVipRegistryNameMap[(authorName || '').trim().toLowerCase()]?.uid) {
              targetUid = globalVipRegistryNameMap[(authorName || '').trim().toLowerCase()].uid;
            } else {
              const studentMatch = safeStudents.find(s => 
                (s.username && s.username.toLowerCase() === authorClean) ||
                (s.email && s.email.split('@')[0].toLowerCase() === authorClean) ||
                (s.displayName && s.displayName.trim().toLowerCase() === (authorName || '').trim().toLowerCase())
              );
              if (studentMatch && studentMatch.uid) targetUid = studentMatch.uid;
              else {
                const deckMatch = allDecks.find(d => 
                  (d.authorUsername && d.authorUsername.toLowerCase() === authorClean) ||
                  (d.authorEmail && d.authorEmail.split('@')[0].toLowerCase() === authorClean) ||
                  (d.author || '').trim().toLowerCase() === (authorName || '').trim().toLowerCase()
                );
                if (deckMatch && deckMatch.authorUid) targetUid = deckMatch.authorUid;
              }
            }
          }

          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';

          // Search /users.json if still not found
          if (!targetUid) {
            try {
              const uListRes = await fetch(`${rtdbUrl}/users.json`);
              if (uListRes.ok) {
                const allUsers = await uListRes.json();
                if (allUsers && typeof allUsers === 'object') {
                  for (const [uid, uData] of Object.entries(allUsers)) {
                    if (!uData) continue;
                    const uHandle = (uData.profile?.username || (uData.username || '') || (uData.email ? uData.email.split('@')[0] : '')).toLowerCase();
                    const uDisplay = (uData.profile?.displayName || uData.displayName || '').trim().toLowerCase();
                    const uEmailPrefix = (uData.email ? uData.email.split('@')[0] : '').toLowerCase();
                    if (uHandle === authorClean || uEmailPrefix === authorClean || uDisplay === authorClean || uid === authorClean || uDisplay === (authorName || '').trim().toLowerCase()) {
                      targetUid = uid;
                      break;
                    }
                  }
                }
              }
            } catch (e) {
              console.warn('Failed to resolve targetUid from RTDB:', e);
            }
          }

          // Fetch fresh profile & stats from Cloud RTDB for authentic user metadata (v0.10.9-50 / v0.10.10-1)
          if (targetUid && targetUid !== 'undefined') {
            try {
              const rootUserRes = await fetch(`${rtdbUrl}/users/${targetUid}.json`);
              if (rootUserRes.ok) {
                uData = await rootUserRes.json();
                if (uData && typeof uData === 'object' && Object.keys(uData).length > 0) {
                  uDataFound = true;
                  targetLastActiveAt = uData.lastActiveAt || uData.profile?.lastActiveAt || uData.profile?.lastSync || uData.lastSync || uData.economy?.updatedAt || uData.flow?.updatedAt || uData.lastSeen || uData.updatedAt || (Array.isArray(uData.flowDates) && uData.flowDates.length > 0 ? uData.flowDates[uData.flowDates.length - 1] : null);
                  if (uData.economy && typeof uData.economy.points === 'number') targetPoints = uData.economy.points;
                  else if (uData.wallet && typeof uData.wallet.points === 'number') targetPoints = uData.wallet.points;
                  else if (typeof uData.points === 'number') targetPoints = uData.points;
                  else if (uData.profile && typeof uData.profile.points === 'number') targetPoints = uData.profile.points;

                  if (uData.profile && typeof uData.profile.studyExp === 'number') targetStudyExp = uData.profile.studyExp;
                  else if (uData.economy && typeof uData.economy.studyExp === 'number') targetStudyExp = uData.economy.studyExp;
                  else if (typeof uData.studyExp === 'number') targetStudyExp = uData.studyExp;
                  else if (typeof uData.exp === 'number') targetStudyExp = uData.exp;

                  if (uData.profile && typeof uData.profile === 'object') {
                    if (uData.profile.displayName) resolvedName = uData.profile.displayName;
                    if (uData.profile.username) resolvedHandle = uData.profile.username;
                    if (uData.profile.avatar) resolvedAvatar = uData.profile.avatar;
                    if (uData.profile.bio) resolvedBio = uData.profile.bio;
                    if (Array.isArray(uData.profile.pinnedBadges)) targetPinnedBadges = uData.profile.pinnedBadges;
                    if (typeof uData.profile.followerCount === 'number') targetFollowerCount = uData.profile.followerCount;
                    if (typeof uData.profile.followingCount === 'number') targetFollowingCount = uData.profile.followingCount;
                  }
                  if (uData.username && !resolvedHandle) resolvedHandle = uData.username;
                  if (uData.displayName && !resolvedName) resolvedName = uData.displayName;
                  if (uData.bio && !resolvedBio) resolvedBio = uData.bio;
                  if (uData.avatar && !resolvedAvatar) resolvedAvatar = uData.avatar;
                  if (Array.isArray(uData.pinnedBadges) && targetPinnedBadges.length === 0) {
                    targetPinnedBadges = uData.pinnedBadges;
                  }

                  if (uData.flow && typeof uData.flow.days === 'number') {
                    targetFlowDays = uData.flow.days;
                  } else if (uData.flow && typeof uData.flow.currentFlow === 'number') {
                    targetFlowDays = uData.flow.currentFlow;
                  } else if (typeof uData.flow === 'number') {
                    targetFlowDays = uData.flow;
                  } else if (Array.isArray(uData.flowDates)) {
                    targetFlowDays = uData.flowDates.length;
                  }

                  if (uData.followers && typeof uData.followers === 'object') {
                    targetFollowerCount = Math.max(targetFollowerCount, Object.keys(uData.followers).length);
                  }
                  if (uData.following && typeof uData.following === 'object') {
                    targetFollowingCount = Math.max(targetFollowingCount, Object.keys(uData.following).length);
                  }

                  if (Array.isArray(uData.decks) && uData.decks.length > 0) {
                    authorDecks = uData.decks;
                  } else if (uData.decks && typeof uData.decks === 'object') {
                    authorDecks = Object.values(uData.decks);
                  }

                  if (uData.dailyStudyTime && typeof uData.dailyStudyTime === 'object') {
                    targetDailyStudyTime = uData.dailyStudyTime;
                  }
                  if (uData.ledger && typeof uData.ledger === 'object') {
                    targetLedger = Array.isArray(uData.ledger) ? uData.ledger : Object.values(uData.ledger);
                  }
                  if (uData.dailyStats && typeof uData.dailyStats === 'object') {
                    targetDailyStats = uData.dailyStats;
                  }
                }
              }
            } catch (e) {
              console.warn('Single RTDB pull error:', e);
            }

            // Fallback: Fetch granular stats & ledger nodes if empty
            if (!targetLedger || targetLedger.length === 0 || Object.keys(targetDailyStudyTime).length === 0) {
              try {
                const [dstRes, ledRes] = await Promise.all([
                  fetch(`${rtdbUrl}/users/${targetUid}/dailyStudyTime.json`),
                  fetch(`${rtdbUrl}/users/${targetUid}/ledger.json`)
                ]);
                if (dstRes && dstRes.ok) {
                  const dstData = await dstRes.json();
                  if (dstData && typeof dstData === 'object' && Object.keys(dstData).length > 0) {
                    targetDailyStudyTime = { ...targetDailyStudyTime, ...dstData };
                  }
                }
                if (ledRes && ledRes.ok) {
                  const ledData = await ledRes.json();
                  if (ledData && typeof ledData === 'object') {
                    const extraLedger = Array.isArray(ledData) ? ledData : Object.values(ledData);
                    if (extraLedger.length > 0) {
                      targetLedger = extraLedger;
                    }
                  }
                }
              } catch (eStats) {
                console.warn('Fallback stats fetch error:', eStats);
              }
            }
          }

          matchedStudent = safeStudents.find(s => 
            (targetUid && s.uid === targetUid) || 
            (s.username && s.username.toLowerCase() === authorClean) ||
            (s.email && s.email.split('@')[0].toLowerCase() === authorClean) ||
            (s.displayName && s.displayName.trim().toLowerCase() === (authorName || '').trim().toLowerCase())
          );
          if (matchedStudent) {
            resolvedName = matchedStudent.displayName || resolvedName;
            resolvedAvatar = matchedStudent.avatar || matchedStudent.displayName || resolvedAvatar;
            resolvedBio = matchedStudent.bio || resolvedBio || '';
            if (typeof matchedStudent.points === 'number' && targetPoints === 0) targetPoints = matchedStudent.points;
            if (typeof matchedStudent.studyExp === 'number' && targetStudyExp === 0) targetStudyExp = matchedStudent.studyExp;
            else if (typeof matchedStudent.exp === 'number' && targetStudyExp === 0) targetStudyExp = matchedStudent.exp;
            if (Array.isArray(matchedStudent.pinnedBadges) && targetPinnedBadges.length === 0) targetPinnedBadges = matchedStudent.pinnedBadges;
          }

          if (targetStudyExp === 0 && targetLedger && targetLedger.length > 0) {
            targetLedger.forEach(entry => {
              if (entry && typeof entry.studyExp === 'number' && entry.studyExp > 0) {
                targetStudyExp += entry.studyExp;
              } else if (entry && entry.type && String(entry.type).startsWith('STUDY')) {
                targetStudyExp += Math.max(0, entry.amount || 0);
              }
            });
          }
          if (authorDecks.length === 0) {
            authorDecks = allDecks.filter(d => 
              (targetUid && d.authorUid === targetUid) || 
              (targetDeck?.authorUid && d.authorUid === targetDeck.authorUid) || 
              (d.authorUsername && d.authorUsername.toLowerCase() === authorClean) ||
              (d.authorEmail && d.authorEmail.split('@')[0].toLowerCase() === authorClean) ||
              (d.author || '').trim().toLowerCase() === (authorName || '').trim().toLowerCase()
            );
          }

          regEntry = (targetUid && typeof globalVipRegistry !== 'undefined' && globalVipRegistry) ? globalVipRegistry[targetUid] : null;
          nameMapEntry = (typeof globalVipRegistryNameMap !== 'undefined' && globalVipRegistryNameMap) ? (globalVipRegistryNameMap[authorClean] || globalVipRegistryNameMap[(authorName || '').trim().toLowerCase()]) : null;

          const isRealUser = isVocaFlowOfficial || isCurrentUser || uDataFound || !!matchedStudent || !!regEntry || !!nameMapEntry || (authorDecks.length > 0) || (authorName && authorName !== 'Khách' && authorClean.length > 0);

          if (!isRealUser) {
            hideAppLoading();
            closeModal('modal-public-profile');
            showToast('⚠️ Không tìm thấy người dùng hoặc hồ sơ không tồn tại!');
            if (typeof showScreen === 'function') showScreen('screen-decks');
            if (typeof updateAppUrlRoute === 'function') updateAppUrlRoute('/', 'VocaFlow - Học Từ Vựng Thông Minh');
            return;
          }
        }

        if (!resolvedHandle) {
          resolvedHandle = targetDeck?.authorUsername || (targetDeck?.authorEmail ? targetDeck.authorEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_') : authorName.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 15));
        }
        const handleEl = document.getElementById('pub-view-handle');
        if (handleEl) handleEl.textContent = `@${resolvedHandle}`;

        const nameEl = document.getElementById('pub-view-name');
        const avEl = document.getElementById('pub-view-avatar');
        const bioEl = document.getElementById('pub-view-bio-text') || document.getElementById('pub-view-bio');
        const statPointsEl = document.getElementById('pub-view-stat-points');
        const statFlowEl = document.getElementById('pub-view-stat-flow');
        const statDecksEl = document.getElementById('pub-view-stat-decks-num') || document.getElementById('pub-view-stat-decks');
        const statWordsEl = document.getElementById('pub-view-stat-words');
        const decksCountEl = document.getElementById('pub-view-decks-count');
        const decksListEl = document.getElementById('pub-view-decks-list');
        const pubSubBadgeEl = document.getElementById('pub-view-sub-badge');

        const totalWords = authorDecks.reduce((sum, d) => sum + (Array.isArray(d.words) ? d.words.length : 0), 0);
        const targetLevelInfo = (typeof calculateUserLevel === 'function') ? calculateUserLevel(targetStudyExp) : { level: 1, title: 'Người Khai Sáng', isMaxLevel: false, currentLevelExp: 0, nextLevelExp: 2000, progressPercent: 0 };

        currentPublicProfileAuthor = {
          targetUid: targetUid,
          uid: targetUid,
          id: targetUid,
          resolvedName: resolvedName,
          name: resolvedName,
          displayName: resolvedName,
          resolvedHandle: resolvedHandle,
          username: resolvedHandle,
          resolvedAvatar: resolvedAvatar,
          avatar: resolvedAvatar,
          bio: resolvedBio,
          isCurrentUser: isCurrentUser,
          targetFollowerCount: targetFollowerCount,
          targetFollowingCount: targetFollowingCount,
          followerCount: targetFollowerCount,
          followingCount: targetFollowingCount,
          dailyStudyTime: targetDailyStudyTime,
          ledger: targetLedger,
          dailyStats: targetDailyStats,
          points: targetPoints,
          vocoins: targetPoints,
          studyExp: targetStudyExp,
          level: targetLevelInfo.level,
          levelInfo: targetLevelInfo,
          flowDays: targetFlowDays,
          flow: targetFlowDays,
          pinnedBadges: targetPinnedBadges,
          decks: authorDecks,
          authorDecks: authorDecks
        };

        window.__vocaChartAuthorRegistry = window.__vocaChartAuthorRegistry || {};
        if (targetUid) window.__vocaChartAuthorRegistry[targetUid] = currentPublicProfileAuthor;
        if (resolvedHandle) window.__vocaChartAuthorRegistry[resolvedHandle] = currentPublicProfileAuthor;
        if (resolvedHandle) window.__vocaChartAuthorRegistry['@' + resolvedHandle.replace(/^@/, '')] = currentPublicProfileAuthor;
        if (resolvedName) window.__vocaChartAuthorRegistry[resolvedName] = currentPublicProfileAuthor;

        updatePubViewFollowBtn(targetUid);

        // Update Level Badge beside handle
        const pubLevelBadgeEl = document.getElementById('pub-view-level-badge');
        if (pubLevelBadgeEl) {
          if (targetLevelInfo.isMaxLevel) {
            pubLevelBadgeEl.innerHTML = `<span style="font-size: 11px;">👑</span> Cấp 50 MAX`;
            pubLevelBadgeEl.style.background = 'linear-gradient(135deg, rgba(168,85,247,0.25), rgba(236,72,153,0.25))';
            pubLevelBadgeEl.style.color = '#c084fc';
            pubLevelBadgeEl.style.border = '1px solid rgba(168,85,247,0.5)';
          } else {
            pubLevelBadgeEl.innerHTML = `<span style="font-size: 11px;">🎖️</span> Cấp ${targetLevelInfo.level}`;
            pubLevelBadgeEl.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(234,179,8,0.3))';
            pubLevelBadgeEl.style.color = '#fbbf24';
            pubLevelBadgeEl.style.border = '1px solid rgba(245,158,11,0.5)';
          }
          pubLevelBadgeEl.title = `Cấp ${targetLevelInfo.level}: ${targetLevelInfo.title} (${formatNumber(targetStudyExp)} EXP)`;
        }

        const pubFollowerEl = document.getElementById('pub-view-follower-count');
        const pubFollowingEl = document.getElementById('pub-view-following-count');
        if (pubFollowerEl) pubFollowerEl.textContent = formatNumber(targetFollowerCount);
        if (pubFollowingEl) pubFollowingEl.textContent = formatNumber(targetFollowingCount);

        const isAuthorVip = isAuthorVipUser(targetUid, resolvedName);
        const authorVipTier = getAuthorVipTier(targetUid, resolvedName);
        const authorVipExpiresAt = getAuthorVipExpiresAt(targetUid, resolvedName);
        const cleanResolvedName = stripVipAffixes(resolvedName);
        const isIamJulies = (authorClean === 'iamjulies' || (resolvedHandle && resolvedHandle.toLowerCase() === 'iamjulies') || (targetUid && targetUid.toLowerCase() === 'iamjulies'));

        const liveRegistryEntry = (typeof getLiveUserRegistryEntry === 'function') ? getLiveUserRegistryEntry(targetUid, resolvedName, resolvedHandle) : null;

        const targetWardrobe = (isCurrentUser && typeof getEquippedWardrobe === 'function') 
          ? getEquippedWardrobe()
          : ((liveRegistryEntry && liveRegistryEntry.equippedWardrobe)
              || (uData && (uData.equippedWardrobe || (uData.profile && uData.profile.equippedWardrobe))) 
              || (matchedStudent && (matchedStudent.equippedWardrobe || (matchedStudent.profile && matchedStudent.profile.equippedWardrobe)))
              || (regEntry && regEntry.equippedWardrobe)
              || (nameMapEntry && nameMapEntry.equippedWardrobe)
              || (isVocaFlowOfficial ? { frame: 'mythic', nameEffect: 'mythic', title: 'lv50' } : (isIamJulies ? { frame: 'mythic', nameEffect: 'mythic', title: 'founder' } : { frame: 'default', nameEffect: 'default', title: 'default' })));

        if (currentPublicProfileAuthor) {
          currentPublicProfileAuthor.targetWardrobe = targetWardrobe;
          currentPublicProfileAuthor.equippedWardrobe = targetWardrobe;
          currentPublicProfileAuthor.vipTier = authorVipTier;
          currentPublicProfileAuthor.isVip = isAuthorVip;
        }

        if (nameEl) {
          if (isVocaFlowOfficial) {
            nameEl.innerHTML = `<span class="vip-name-wrapper" style="gap: 6px;"><span class="vip-glowing-name" style="font-size: 1.15em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">VocaFlow Chuẩn</span><span style="font-size: 1.25em;" title="Đội ngũ sáng lập & phát triển VocaFlow">👑</span></span>`;
          } else if (targetWardrobe && targetWardrobe.nameEffect && targetWardrobe.nameEffect !== 'default' && typeof renderUsernameWithEffectHtml === 'function') {
            nameEl.innerHTML = renderUsernameWithEffectHtml(cleanResolvedName, targetWardrobe.nameEffect);
          } else if (isIamJulies) {
            nameEl.innerHTML = `<span class="vip-name-wrapper" style="gap: 6px;"><span class="vip-glowing-name" style="font-size: 1.15em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">${escapeHtml(cleanResolvedName)}</span><span style="font-size: 1.25em;" title="Nhà Sáng Lập & Phát Triển VocaFlow">👑</span></span>`;
          } else if (targetWardrobe && targetWardrobe.nameEffect && targetWardrobe.nameEffect !== 'default' && typeof renderUsernameWithEffectHtml === 'function') {
            nameEl.innerHTML = renderUsernameWithEffectHtml(cleanResolvedName, targetWardrobe.nameEffect);
          } else if (isAuthorVip) {
            nameEl.innerHTML = (typeof renderUsernameWithEffectHtml === 'function')
              ? renderUsernameWithEffectHtml(cleanResolvedName, 'vip')
              : `<span class="vip-name-wrapper" style="gap: 5px;"><span class="vip-glowing-name" style="font-size: 1.15em;">${escapeHtml(cleanResolvedName)}</span><span class="vip-crown-icon" style="font-size: 1.3em;" title="Tác giả VIP (${authorVipTier.toUpperCase()})">👑</span></span>`;
          } else if (typeof renderUsernameWithEffectHtml === 'function') {
            nameEl.innerHTML = renderUsernameWithEffectHtml(cleanResolvedName, targetWardrobe?.nameEffect || 'default');
          } else {
            nameEl.textContent = cleanResolvedName;
          }
        }
        if (avEl) {
          const pubFrameId = (targetWardrobe?.frame && targetWardrobe.frame !== 'default') 
            ? targetWardrobe.frame 
            : (isVocaFlowOfficial || isIamJulies ? 'mythic' : (isAuthorVip ? (authorVipTier === 'monthly' ? 'vip_monthly' : (authorVipTier === 'yearly' ? 'vip_yearly' : 'vip')) : 'default'));
          if (pubFrameId && pubFrameId !== 'default' && typeof renderAvatarWithFrameHtml === 'function') {
            avEl.innerHTML = renderAvatarWithFrameHtml(resolvedAvatar, 100, pubFrameId, 'hoverable');
            avEl.style.boxShadow = 'none';
            avEl.style.borderColor = 'transparent';
          } else {
            avEl.innerHTML = renderAvatarHtml(resolvedAvatar, 100, 38);
            avEl.style.boxShadow = 'none';
            avEl.style.borderColor = 'transparent';
          }
        }
        if (pubSubBadgeEl) {
          if (targetWardrobe && targetWardrobe.title && targetWardrobe.title !== 'default' && typeof VOCAFLOW_WARDROBE_REGISTRY !== 'undefined') {
            const customTitle = VOCAFLOW_WARDROBE_REGISTRY.titles.find(t => t.id === targetWardrobe.title);
            if (customTitle) {
              pubSubBadgeEl.innerHTML = escapeHtml(customTitle.tag);
              pubSubBadgeEl.style.background = `${customTitle.color}25`;
              pubSubBadgeEl.style.color = customTitle.color;
              pubSubBadgeEl.style.fontWeight = '700';
              pubSubBadgeEl.style.border = `1px solid ${customTitle.color}60`;
            } else {
              pubSubBadgeEl.innerHTML = '🎓 Flower VocaFlow';
              pubSubBadgeEl.style.background = 'rgba(16, 185, 129, 0.15)';
              pubSubBadgeEl.style.color = '#34d399';
              pubSubBadgeEl.style.fontWeight = '700';
              pubSubBadgeEl.style.border = '1px solid rgba(16, 185, 129, 0.3)';
            }
          } else if (isVocaFlowOfficial) {
            pubSubBadgeEl.innerHTML = '👑 Đội Ngũ Phát Triển';
            pubSubBadgeEl.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25))';
            pubSubBadgeEl.style.color = '#fbbf24';
            pubSubBadgeEl.style.fontWeight = '800';
            pubSubBadgeEl.style.border = '1px solid rgba(251,191,36,0.5)';
          } else if (isIamJulies) {
            pubSubBadgeEl.innerHTML = '👑 Nhà Sáng Lập & Phát Triển';
            pubSubBadgeEl.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25))';
            pubSubBadgeEl.style.color = '#fbbf24';
            pubSubBadgeEl.style.fontWeight = '800';
            pubSubBadgeEl.style.border = '1px solid rgba(251,191,36,0.5)';
          } else if (isAuthorVip) {
            if (authorVipTier === 'try') {
              pubSubBadgeEl.innerHTML = '✨ Thành Viên VocaVIP TRY';
              pubSubBadgeEl.style.background = 'rgba(139, 92, 246, 0.15)';
              pubSubBadgeEl.style.color = '#c084fc';
              pubSubBadgeEl.style.fontWeight = '700';
              pubSubBadgeEl.style.border = '1px solid rgba(139, 92, 246, 0.3)';
            } else {
              pubSubBadgeEl.innerHTML = '👑 Thành Viên VocaVIP';
              pubSubBadgeEl.style.background = 'rgba(245, 158, 11, 0.15)';
              pubSubBadgeEl.style.color = '#fbbf24';
              pubSubBadgeEl.style.fontWeight = '700';
              pubSubBadgeEl.style.border = '1px solid rgba(245, 158, 11, 0.3)';
            }
          } else {
            pubSubBadgeEl.innerHTML = '🎓 Flower VocaFlow';
            pubSubBadgeEl.style.background = 'rgba(16, 185, 129, 0.15)';
            pubSubBadgeEl.style.color = '#34d399';
            pubSubBadgeEl.style.fontWeight = '700';
            pubSubBadgeEl.style.border = '1px solid rgba(16, 185, 129, 0.3)';
          }
        }
        const pubBadgeEl = document.getElementById('pub-view-badge');
        if (pubBadgeEl) {
          if (isVocaFlowOfficial || isIamJulies) {
            pubBadgeEl.innerHTML = '⭐ VocaFlow Official';
            pubBadgeEl.style.background = 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)';
            pubBadgeEl.style.color = '#ffffff';
            pubBadgeEl.style.fontWeight = '800';
            pubBadgeEl.style.border = '1px solid rgba(255,255,255,0.4)';
            pubBadgeEl.style.boxShadow = '0 2px 14px rgba(168,85,247,0.5)';
          } else if (isAuthorVip) {
            if (authorVipTier === 'try') {
              pubBadgeEl.innerHTML = '✨ VocaVIP TRY';
              pubBadgeEl.style.background = 'rgba(139,92,246,0.2)';
              pubBadgeEl.style.color = '#c084fc';
              pubBadgeEl.style.fontWeight = '800';
              pubBadgeEl.style.border = '1px solid rgba(139,92,246,0.5)';
              pubBadgeEl.style.boxShadow = '0 2px 10px rgba(139,92,246,0.3)';
            } else {
              const durationLabel = formatVipDurationText(authorVipExpiresAt, authorVipTier);
              if (durationLabel !== 'Hết hạn') {
                pubBadgeEl.innerHTML = `👑 VIP ${durationLabel}`;
                pubBadgeEl.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
                pubBadgeEl.style.color = '#ffffff';
                pubBadgeEl.style.fontWeight = '800';
                pubBadgeEl.style.border = '1px solid rgba(251,191,36,0.6)';
                pubBadgeEl.style.boxShadow = '0 2px 10px rgba(245,158,11,0.4)';
              } else {
                pubBadgeEl.textContent = '🌟 Tác Giả Đóng Góp';
                pubBadgeEl.style.background = 'rgba(99, 102, 241, 0.2)';
                pubBadgeEl.style.color = '#a5b4fc';
                pubBadgeEl.style.fontWeight = '700';
                pubBadgeEl.style.border = '1px solid rgba(99, 102, 241, 0.3)';
                pubBadgeEl.style.boxShadow = 'none';
              }
            }
          } else {
            pubBadgeEl.textContent = '🌟 Tác Giả Đóng Góp';
            pubBadgeEl.style.background = 'rgba(99, 102, 241, 0.2)';
            pubBadgeEl.style.color = '#a5b4fc';
            pubBadgeEl.style.fontWeight = '700';
            pubBadgeEl.style.border = '1px solid rgba(99, 102, 241, 0.3)';
            pubBadgeEl.style.boxShadow = 'none';
          }
        }

        // ONLINE / LAST SEEN STATUS CALCULATION (v0.10.10-14 Issue 25)
        const onlineDotEl = document.getElementById('pub-view-online-dot');
        const onlineStatusRow = document.getElementById('pub-view-online-status-row');
        const onlineStatusIcon = document.getElementById('pub-view-online-status-icon');
        const onlineStatusText = document.getElementById('pub-view-online-status-text');

        let isOnline = false;
        let statusText = 'Đang hoạt động';

        if (isVocaFlowOfficial || isCurrentUser) {
          isOnline = true;
          statusText = 'Đang hoạt động';
        } else {
          const activeRes = formatLastActiveTime(targetLastActiveAt);
          isOnline = activeRes.isOnline;
          statusText = activeRes.text;
        }

        if (onlineDotEl) {
          onlineDotEl.style.display = 'inline-block';
          onlineDotEl.style.background = isOnline ? '#10b981' : '#94a3b8';
          onlineDotEl.style.boxShadow = isOnline ? '0 0 8px rgba(16,185,129,0.7)' : 'none';
        }
        if (onlineStatusRow && onlineStatusText && onlineStatusIcon) {
          onlineStatusRow.style.display = 'flex';
          onlineStatusIcon.textContent = isOnline ? '🟢' : '⚪';
          onlineStatusText.textContent = statusText;
          onlineStatusRow.style.color = isOnline ? '#34d399' : 'var(--text-muted)';
        }

        if (bioEl) {
          const cleanBio = (resolvedBio || '').trim();
          if (!cleanBio || cleanBio.startsWith('Tác giả đóng góp') || cleanBio.startsWith('Chưa có')) {
            bioEl.style.display = 'none';
            bioEl.textContent = '';
          } else {
            bioEl.style.display = 'block';
            bioEl.textContent = cleanBio;
          }
        }
        if (statPointsEl) statPointsEl.textContent = `${formatNumber(targetPoints)} VoCoin`;
        if (statFlowEl) statFlowEl.textContent = `${formatNumber(targetFlowDays)} Ngày`;
        if (statDecksEl) statDecksEl.textContent = `${formatNumber(authorDecks.length)} bộ`;
        if (statWordsEl) statWordsEl.textContent = `${formatNumber(totalWords)} từ`;

        const statLevelEl = document.getElementById('pub-view-stat-level');
        if (statLevelEl) statLevelEl.textContent = `Cấp ${targetLevelInfo.level}`;
        const statExpEl = document.getElementById('pub-view-stat-exp');
        if (statExpEl) statExpEl.textContent = `${formatNumber(targetStudyExp)} EXP`;

        // Update Public Level Card (in Stats tab)
        const pubLevelTitleDisplay = document.getElementById('pub-view-level-title-display');
        const pubLevelExpSubtext = document.getElementById('pub-view-level-exp-subtext');
        const pubLevelPill = document.getElementById('pub-view-level-pill');
        const pubLevelProgressBar = document.getElementById('pub-view-level-progress-bar');
        const pubLevelProgressText = document.getElementById('pub-view-level-progress-text');
        const pubLevelPercentText = document.getElementById('pub-view-level-percent-text');

        if (pubLevelTitleDisplay) pubLevelTitleDisplay.textContent = `Cấp ${targetLevelInfo.level} • ${targetLevelInfo.title}`;
        if (pubLevelExpSubtext) pubLevelExpSubtext.textContent = `Tổng kinh nghiệm: ${formatNumber(targetStudyExp)} EXP`;
        if (pubLevelPill) {
          if (targetLevelInfo.isMaxLevel) {
            pubLevelPill.innerHTML = '👑 MAX 50';
            pubLevelPill.style.background = 'linear-gradient(135deg, #a855f7, #ec4899)';
          } else {
            pubLevelPill.textContent = `Lv ${targetLevelInfo.level}`;
            pubLevelPill.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
          }
        }
        if (pubLevelProgressBar) pubLevelProgressBar.style.width = `${targetLevelInfo.progressPercent}%`;
        if (pubLevelProgressText) {
          if (targetLevelInfo.isMaxLevel) {
            pubLevelProgressText.textContent = `MAX LEVEL 50 • Đỉnh Cao Tri Thức`;
          } else {
            pubLevelProgressText.textContent = `${formatNumber(targetLevelInfo.currentLevelExp)} / ${formatNumber(targetLevelInfo.nextLevelExp)} EXP`;
          }
        }
        if (pubLevelPercentText) pubLevelPercentText.textContent = `${targetLevelInfo.progressPercent}%`;

        const statDecksNumEl = document.getElementById('pub-view-stat-decks-num');
        if (statDecksNumEl) statDecksNumEl.textContent = formatNumber(authorDecks.length);
        const statDecksCardEl = document.getElementById('pub-view-stat-decks');
        if (statDecksCardEl) statDecksCardEl.textContent = `${formatNumber(authorDecks.length)} bộ`;
        const statPointsCardEl = document.getElementById('pub-view-stat-points-card');
        if (statPointsCardEl) statPointsCardEl.textContent = `${formatNumber(targetPoints)} VoCoin`;
        const statFlowCardEl = document.getElementById('pub-view-stat-flow-card');
        if (statFlowCardEl) statFlowCardEl.textContent = `${formatNumber(targetFlowDays)} Ngày`;
        const statWordsCardEl = document.getElementById('pub-view-stat-words-card');
        if (statWordsCardEl) statWordsCardEl.textContent = `${formatNumber(totalWords)} từ`;

        if (decksCountEl) decksCountEl.textContent = formatNumber(authorDecks.length) + ' VocaDeck';
        if (decksListEl) {
          if (authorDecks.length === 0) {
            decksListEl.innerHTML = '<div style="text-align:center; padding:14px; font-size:12px; color:var(--text-muted);">Chưa có VocaDeck công khai nào.</div>';
          } else {
            let h = '';
            authorDecks.forEach(d => {
              h += `
                <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                  <div style="min-width: 0; flex: 1;">
                    <div style="font-weight: 700; font-size: 12.5px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${d.icon || '📘'} ${escapeHtml(d.title)}</div>
                    <div style="font-size: 10.5px; color: var(--text-muted);">${Array.isArray(d.words) ? d.words.length : 0} từ • ${escapeHtml(d.category || 'THPT')}</div>
                  </div>
                  <button class="btn btn-outline btn-sm" style="font-size: 11px; padding: 3px 8px;" onclick="closeModal('modal-public-profile'); previewLibraryDeck('${d.id}', 'modal-public-profile')">👁️ Xem</button>
                </div>
              `;
            });
            decksListEl.innerHTML = h;
          }
        }

        // Render Author Pinned Badges (v0.10.10-43 / Card Format matching personal profile)
        const pubBadgesContainer = document.getElementById('pub-view-badges-container');
        const pubBadgesShowcase = document.getElementById('pub-view-badges-showcase');
        const achReg = (typeof ACHIEVEMENTS_REGISTRY !== 'undefined' ? ACHIEVEMENTS_REGISTRY : (typeof window !== 'undefined' ? window.ACHIEVEMENTS_REGISTRY : null)) || {};
        const tierCfg = (typeof BADGE_TIER_CONFIG !== 'undefined' ? BADGE_TIER_CONFIG : (typeof window !== 'undefined' ? window.BADGE_TIER_CONFIG : null)) || {};
        const rawAuthorBadges = (isCurrentUser ? (Array.isArray(userPinnedBadges) ? userPinnedBadges : []) : ((targetPinnedBadges && targetPinnedBadges.length > 0) ? targetPinnedBadges : (targetDeck?.authorPinnedBadges || [])));
        const authorPinnedBadges = (Array.isArray(rawAuthorBadges) ? rawAuthorBadges : []).filter(bId => bId && achReg[bId]);

        if (pubBadgesContainer && pubBadgesShowcase) {
          if (authorPinnedBadges.length > 0 || isCurrentUser) {
            pubBadgesContainer.style.display = 'block';
            let bHtml = '';
            for (let i = 0; i < 3; i++) {
              const bId = authorPinnedBadges[i];
              const bDef = bId ? achReg[bId] : null;
              if (bDef) {
                const t = tierCfg[bDef.tier] || { name: 'Đồng 🥉', color: '#cd7f32' };
                bHtml += `
                  <div class="pinned-badge-card tier-${bDef.tier || 'bronze'}" style="min-height: 58px;" title="${escapeHtml(bDef.name)}: ${escapeHtml(bDef.desc)}">
                    <div class="pinned-badge-content" style="padding: 6px 3px;">
                      <div style="font-size: 18px; line-height: 1; margin-bottom: 2px;">${bDef.icon}</div>
                      <div style="font-size: 10px; font-weight: 800; color: ${t.color}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; max-width: 100%;">${escapeHtml(bDef.name)}</div>
                      <div style="font-size: 8px; color: var(--text-muted); text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; max-width: 100%; margin-top: 1px;">${t.name}</div>
                    </div>
                  </div>
                `;
              } else if (isCurrentUser) {
                bHtml += `
                  <div class="pinned-badge-empty-slot" onclick="closeModal('modal-public-profile'); openAchievementsModal();" style="min-height: 58px;" title="Nhấn để chọn danh hiệu ghim lên hồ sơ">
                    <span class="empty-icon">➕</span>
                    <span class="empty-text">Thêm danh hiệu</span>
                  </div>
                `;
              }
            }
            pubBadgesShowcase.innerHTML = bHtml;
          } else {
            pubBadgesContainer.style.display = 'none';
            pubBadgesShowcase.innerHTML = '';
          }
        }

        if (typeof switchPubProfileTab === 'function') switchPubProfileTab('decks');
        openModal('modal-public-profile');
        if (typeof updateAppUrlRoute === 'function' && resolvedHandle) {
          updateAppUrlRoute('/@' + resolvedHandle, `${resolvedName} (@${resolvedHandle}) - VocaFlow`);
        }
      } catch (err) {
        window.__lastPubError = err ? (err.message + '\n' + err.stack) : 'unknown';
        console.warn('Error in openPublicProfileByAuthor:', err);
        showToast('⚠️ Không thể tải hồ sơ lúc này. Vui lòng thử lại sau!');
      } finally {
        hideAppLoading();
      }
    }
    window.openPublicProfileByAuthor = openPublicProfileByAuthor;


    // =========================================================================
    // INSTAGRAM PROFILE TAB CONTROLLERS & DECKS LIST RENDERER (v0.10.9-41)
    // =========================================================================
    function renderProfileDecksList() {
      const container = document.getElementById('profile-decks-list-container');
      if (!container) return;
      if (!Array.isArray(decks) || decks.length === 0) {
        container.innerHTML = `
          <div style="background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: 12px; padding: 24px; text-align: center;">
            <div style="font-size: 32px; margin-bottom: 8px;">📚✨</div>
            <div style="font-weight: 700; font-size: 13.5px; color: var(--text);">Chưa có VocaDeck nào</div>
            <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 12px 0;">Hãy tạo VocaDeck đầu tiên hoặc khám phá thư viện VocaLib nhé!</p>
            <button type="button" class="btn btn-primary btn-sm" onclick="closeModal('modal-profile'); openDeckModal();" style="font-weight: 700;">
              ➕ Tạo VocaDeck Ngay
            </button>
          </div>
        `;
        return;
      }

      let html = '';
      decks.forEach(deck => {
        const deckWords = words.filter(w => w.deckId === deck.id);
        const wordCount = deckWords.length;
        const isVip = typeof isVipDeck === 'function' ? isVipDeck(deck) : false;
        html += `
          <div style="background: var(--surface-elevated); border: 1px solid ${isVip ? 'rgba(251,191,36,0.5)' : 'var(--border)'}; border-radius: 10px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; transition: all 0.2s;">
            <div style="min-width: 0; flex: 1;">
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                <span style="font-size: 16px;">${deck.icon || '📘'}</span>
                <strong style="font-size: 13px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(deck.title)}</strong>
                ${isVip ? '<span class="badge" style="background: linear-gradient(135deg, #f59e0b, #d97706); color: white; font-size: 9px; padding: 1px 5px; font-weight: 800;">👑 VIP</span>' : ''}
              </div>
              <div style="font-size: 11px; color: var(--text-muted);">
                <span>${wordCount} từ</span> • <span>${escapeHtml(deck.category || 'Mặc định')}</span>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="closeModal('modal-profile'); openDeckDetail('${deck.id}')" style="font-size: 11.5px; padding: 4px 10px; font-weight: 700; flex-shrink: 0;">
              📖 Học Ngay
            </button>
          </div>
        `;
      });
      container.innerHTML = html;
    }
    window.renderProfileDecksList = renderProfileDecksList;

    function switchProfileTab(tabName = 'decks', communityFilter = null) {
      let cleanTab = tabName;
      if (cleanTab === 'mydeck') cleanTab = 'decks';
      if (cleanTab === 'sync') cleanTab = 'cloud';
      const tabs = ['decks', 'stats', 'achievements', 'community', 'cloud'];
      tabs.forEach(t => {
        const btn = document.getElementById(`profile-tab-btn-${t}`);
        const panel = document.getElementById(`profile-tab-panel-${t}`);
        if (btn) {
          if (t === cleanTab) btn.classList.add('active');
          else btn.classList.remove('active');
        }
        if (panel) {
          panel.style.display = (t === cleanTab) ? 'block' : 'none';
        }
      });
      if (cleanTab === 'decks') {
        renderProfileDecksList();
      } else if (cleanTab === 'stats') {
        if (typeof render7DayPerformanceChart === 'function') {
          render7DayPerformanceChart('me-profile-7day-chart-container');
        }
        const pointsCardEl = document.getElementById('me-view-stat-points-card');
        const flowCardEl = document.getElementById('me-view-stat-flow-card');
        if (pointsCardEl && typeof getUserPoints === 'function') {
          pointsCardEl.textContent = `${formatNumber(getUserPoints())} VoCoin`;
        }
        if (flowCardEl && typeof calculateCurrentFlow === 'function') {
          flowCardEl.textContent = `${calculateCurrentFlow().currentFlow} Ngày`;
        }
      } else if (cleanTab === 'community') {
        fetchAndRenderCommunityFeed();
      }

      // v0.10.9-63: Synchronize Sub-URL for ME Profile
      if (typeof updateAppUrlRoute === 'function') {
        if (cleanTab === 'community') {
          updateAppUrlRoute('/me/community', 'Bài Viết Của Tôi - VocaFlow');
        } else {
          const routeMap = {
            'decks': '/me/mydeck',
            'stats': '/me/stats',
            'achievements': '/me/achievements',
            'cloud': '/me/sync'
          };
          const targetRoute = routeMap[cleanTab] || '/me/mydeck';
          updateAppUrlRoute(targetRoute, `Hồ sơ cá nhân - VocaFlow`);
        }
      }
    }
    window.switchProfileTab = switchProfileTab;

    // =========================================================================
    // COMMUNITY FEED & SOCIAL ENGINE (v0.10.9-63 - COMMUNITY SPACES REFACTOR)
    // =========================================================================
    let communityPosts = [];
    let communityCurrentFilter = 'all';
    let communityActiveAttachedImage = null;
    let communityActiveAttachedBadge = null;
    let communityReplyingToComment = null; // { postId, commentId, authorHandle }
    let communityActiveCommentsPostId = null;

    // Community Center (v0.10.9-63)
    let communityCenterCurrentFilter = 'all'; // 'all' | 'following' | 'my' | 'has_image' | 'achievement'
    let communityCenterActiveAttachedImage = null;
    let communityCenterActiveAttachedBadge = null;
    let isCommunityCenterBadgePickerActive = false;

    // Unified comment tracking for cc, me, pub views
    let activePostCommentsMap = {
      cc: null,
      me: null,
      pub: null
    };

    let activeReplyingCommentMap = {
      cc: null,
      me: null,
      pub: null
    };

    // =========================================================================
    // =========================================================================
    // COMMUNITY RICH TEXT & POST FORMATTING ENGINE (v0.10.9-60)
    // =========================================================================
    let richEditorSavedRanges = {}; // { editorId: Range }
    let lastActiveRichEditorId = 'community-post-rich-content';

    function saveRichEditorSelection(editorId = null) {
      const id = editorId || lastActiveRichEditorId || 'community-post-rich-content';
      const editor = document.getElementById(id);
      if (!editor) return;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer) || editor === range.commonAncestorContainer) {
          richEditorSavedRanges[id] = range.cloneRange();
          lastActiveRichEditorId = id;
        }
      }
    }
    window.saveRichEditorSelection = saveRichEditorSelection;

    function restoreRichEditorSelection(editorId = null) {
      const id = editorId || lastActiveRichEditorId || 'community-post-rich-content';
      const editor = document.getElementById(id);
      if (!editor) return;
      editor.focus();
      const savedRange = richEditorSavedRanges[id];
      if (savedRange) {
        try {
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(savedRange);
        } catch (e) {
          console.warn('Selection restore fallback:', e);
        }
      }
    }
    window.restoreRichEditorSelection = restoreRichEditorSelection;

    function sanitizePostHtml(raw) {
      if (!raw) return '';
      if (typeof raw !== 'string') return String(raw);

      // If it doesn't contain HTML tags, escape and replace newlines with <br>
      if (!/<[a-z][\s\S]*>/i.test(raw)) {
        return escapeHtml(raw).replace(/\n/g, '<br>');
      }

      // Safe HTML sanitizer: Parse in detached document and sanitize
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(raw, 'text/html');
        const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'SPAN', 'DIV', 'P', 'BR', 'FONT']);
        const allowedStyles = new Set(['color', 'background-color', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-decoration', 'text-align']);

        function sanitizeNode(node) {
          const children = Array.from(node.childNodes);
          for (const child of children) {
            if (child.nodeType === Node.ELEMENT_NODE) {
              const tag = child.tagName.toUpperCase();
              if (!allowedTags.has(tag)) {
                const textNode = doc.createTextNode(child.textContent);
                node.replaceChild(textNode, child);
                continue;
              }

              const attrs = Array.from(child.attributes);
              for (const attr of attrs) {
                const name = attr.name.toLowerCase();
                if (name === 'style') {
                  const styleVal = child.getAttribute('style') || '';
                  const safeStyleRules = [];
                  styleVal.split(';').forEach(rule => {
                    const colonIdx = rule.indexOf(':');
                    if (colonIdx > 0) {
                      const prop = rule.slice(0, colonIdx).trim().toLowerCase();
                      const val = rule.slice(colonIdx + 1).trim();
                      if (allowedStyles.has(prop) && !/javascript:|url\(|expression\(/i.test(val)) {
                        safeStyleRules.push(`${prop}: ${val}`);
                      }
                    }
                  });
                  child.setAttribute('style', safeStyleRules.join('; '));
                } else if (name === 'color' || name === 'face' || name === 'size') {
                  // Keep font tag attributes
                } else {
                  child.removeAttribute(attr.name);
                }
              }

              sanitizeNode(child);
            }
          }
        }

        sanitizeNode(doc.body);
        return doc.body.innerHTML;
      } catch (e) {
        return escapeHtml(raw).replace(/\n/g, '<br>');
      }
    }
    window.sanitizePostHtml = sanitizePostHtml;

    function getEditorElement(targetEditorId) {
      if (typeof targetEditorId === 'string') {
        return document.getElementById(targetEditorId);
      }
      return document.getElementById('community-post-rich-content') || document.getElementById('edit-post-rich-content');
    }

    function execRichPostCommand(cmd, val = null, targetEditorId = 'community-post-rich-content') {
      const editor = getEditorElement(targetEditorId);
      restoreRichEditorSelection(targetEditorId);
      try {
        document.execCommand('styleWithCSS', false, true);
      } catch (e) {}
      document.execCommand(cmd, false, val);
      saveRichEditorSelection(targetEditorId);
      if (editor) editor.focus();
    }
    window.execRichPostCommand = execRichPostCommand;

    function setRichPostFontSize(size, targetEditorId = 'community-post-rich-content') {
      if (!size) return;
      const editor = getEditorElement(targetEditorId);
      if (!editor) return;
      restoreRichEditorSelection(targetEditorId);

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed && sel.toString().length > 0) {
        try {
          document.execCommand('styleWithCSS', false, true);
          document.execCommand('fontSize', false, '7');
          const fontEls = editor.querySelectorAll('font[size="7"]');
          fontEls.forEach(el => {
            const span = document.createElement('span');
            span.style.fontSize = size;
            span.innerHTML = el.innerHTML;
            el.parentNode.replaceChild(span, el);
          });
        } catch (e) {
          const range = sel.getRangeAt(0);
          const span = document.createElement('span');
          span.style.fontSize = size;
          span.appendChild(range.extractContents());
          range.insertNode(span);
        }
      } else {
        editor.style.fontSize = size;
      }
      saveRichEditorSelection(targetEditorId);
      if (editor) editor.focus();
    }
    window.setRichPostFontSize = setRichPostFontSize;

    function setRichPostFontFamily(font, targetEditorId = 'community-post-rich-content') {
      if (!font) return;
      const editor = getEditorElement(targetEditorId);
      if (!editor) return;
      restoreRichEditorSelection(targetEditorId);

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed && sel.toString().length > 0) {
        try {
          document.execCommand('styleWithCSS', false, true);
          document.execCommand('fontName', false, font);
          // Convert any <font face> created by execCommand into <span style="font-family: ...">
          editor.querySelectorAll('font[face]').forEach(el => {
            const faceVal = el.getAttribute('face') || font;
            const span = document.createElement('span');
            span.style.fontFamily = faceVal;
            span.innerHTML = el.innerHTML;
            el.parentNode.replaceChild(span, el);
          });
        } catch (e) {
          const range = sel.getRangeAt(0);
          const span = document.createElement('span');
          span.style.fontFamily = font;
          span.appendChild(range.extractContents());
          range.insertNode(span);
        }
      } else {
        editor.style.fontFamily = font;
      }
      saveRichEditorSelection(targetEditorId);
      if (editor) editor.focus();
    }
    window.setRichPostFontFamily = setRichPostFontFamily;

    function setRichPostColor(color, targetEditorId = 'community-post-rich-content') {
      if (!color) return;
      const editor = getEditorElement(targetEditorId);
      if (!editor) return;
      restoreRichEditorSelection(targetEditorId);

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed && sel.toString().length > 0) {
        try {
          document.execCommand('styleWithCSS', false, true);
          document.execCommand('foreColor', false, color);
          // Convert any <font color> created by execCommand into <span style="color: ...">
          editor.querySelectorAll('font[color]').forEach(el => {
            const colorVal = el.getAttribute('color') || color;
            const span = document.createElement('span');
            span.style.color = colorVal;
            span.innerHTML = el.innerHTML;
            el.parentNode.replaceChild(span, el);
          });
        } catch (e) {
          const range = sel.getRangeAt(0);
          const span = document.createElement('span');
          span.style.color = color;
          span.appendChild(range.extractContents());
          range.insertNode(span);
        }
      } else {
        editor.style.color = color;
      }
      closeAllRichPopovers();
      saveRichEditorSelection(targetEditorId);
      if (editor) editor.focus();
    }
    window.setRichPostColor = setRichPostColor;

    function insertRichPostEmoji(emoji, targetEditorId = 'community-post-rich-content') {
      const editor = getEditorElement(targetEditorId);
      if (editor) {
        restoreRichEditorSelection(targetEditorId);
        document.execCommand('insertText', false, emoji);
        closeAllRichPopovers();
        saveRichEditorSelection(targetEditorId);
        editor.focus();
      }
    }
    window.insertRichPostEmoji = insertRichPostEmoji;

    function clearRichPostFormatting(targetEditorId = 'community-post-rich-content') {
      const editor = getEditorElement(targetEditorId);
      if (editor) {
        restoreRichEditorSelection(targetEditorId);
        document.execCommand('removeFormat', false, null);
        editor.style.fontFamily = '';
        editor.style.color = '';
        editor.style.fontSize = '';
        saveRichEditorSelection(targetEditorId);
        editor.focus();
      }
    }
    window.clearRichPostFormatting = clearRichPostFormatting;

    function toggleRichColorPopover(popoverId) {
      const p = document.getElementById(popoverId);
      if (!p) return;
      const isVisible = p.style.display === 'block';
      closeAllRichPopovers();
      if (!isVisible) p.style.display = 'block';
    }
    window.toggleRichColorPopover = toggleRichColorPopover;

    function toggleRichEmojiPopover(popoverId) {
      const p = document.getElementById(popoverId);
      if (!p) return;
      const isVisible = p.style.display === 'block';
      closeAllRichPopovers();
      if (!isVisible) p.style.display = 'block';
    }
    window.toggleRichEmojiPopover = toggleRichEmojiPopover;

    function closeAllRichPopovers() {
      document.querySelectorAll('.rich-popover').forEach(p => p.style.display = 'none');
    }
    window.closeAllRichPopovers = closeAllRichPopovers;

    // Prevent focus drop and auto-track selections
    document.addEventListener('mousedown', (e) => {
      const toolbarBtn = e.target.closest('.rich-tool-btn, .rich-color-dot, .rich-emoji-btn');
      if (toolbarBtn) {
        saveRichEditorSelection();
        e.preventDefault();
      }
      const selectEl = e.target.closest('.rich-tool-select');
      if (selectEl) {
        saveRichEditorSelection();
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.rich-popover') && !e.target.closest('.rich-tool-btn')) {
        closeAllRichPopovers();
      }
    });

    // Auto-bind selection change events to editors
    ['keyup', 'mouseup', 'focus', 'input', 'select'].forEach(evt => {
      document.addEventListener(evt, (e) => {
        if (e.target && e.target.classList && e.target.classList.contains('rich-post-editor')) {
          saveRichEditorSelection(e.target.id);
        }
      });
    });

    // =========================================================================
    // IMAGE LIGHTBOX VIEWER ENGINE (v0.10.9-53)
    // =========================================================================
    let imageViewerCurrentSrc = '';
    let imageViewerCurrentScale = 1.0;
    let imageViewerCurrentRotation = 0;
    let imageViewerTranslateX = 0;
    let imageViewerTranslateY = 0;
    let isImageViewerDragging = false;
    let imageViewerDragStartX = 0;
    let imageViewerDragStartY = 0;

    function openImageViewerModal(imgSrc, title = 'Ảnh bài viết VocaCommunity') {
      if (!imgSrc) return;
      imageViewerCurrentSrc = imgSrc;
      imageViewerCurrentScale = 1.0;
      imageViewerCurrentRotation = 0;
      imageViewerTranslateX = 0;
      imageViewerTranslateY = 0;

      const modal = document.getElementById('modal-image-viewer');
      const imgEl = document.getElementById('image-viewer-img');
      const titleEl = document.getElementById('image-viewer-title');
      const zoomEl = document.getElementById('image-viewer-zoom-level');

      if (imgEl) {
        imgEl.src = imgSrc;
        imgEl.style.transform = 'translate(0px, 0px) scale(1) rotate(0deg)';
      }
      if (titleEl) titleEl.textContent = title || 'Ảnh bài viết VocaCommunity';
      if (zoomEl) zoomEl.textContent = '100%';

      if (modal) modal.classList.add('active');
    }
    window.openImageViewerModal = openImageViewerModal;

    function closeImageViewerModal() {
      const modal = document.getElementById('modal-image-viewer');
      if (modal) modal.classList.remove('active');
      imageViewerCurrentSrc = '';
    }
    window.closeImageViewerModal = closeImageViewerModal;

    function updateImageViewerTransform() {
      const imgEl = document.getElementById('image-viewer-img');
      const zoomEl = document.getElementById('image-viewer-zoom-level');
      if (imgEl) {
        imgEl.style.transform = `translate(${imageViewerTranslateX}px, ${imageViewerTranslateY}px) scale(${imageViewerCurrentScale}) rotate(${imageViewerCurrentRotation}deg)`;
      }
      if (zoomEl) {
        zoomEl.textContent = `${Math.round(imageViewerCurrentScale * 100)}%`;
      }
    }

    function zoomImageViewer(delta) {
      imageViewerCurrentScale = Math.min(4.0, Math.max(0.4, Math.round((imageViewerCurrentScale + delta) * 100) / 100));
      updateImageViewerTransform();
    }
    window.zoomImageViewer = zoomImageViewer;

    function rotateImageViewer(deg = 90) {
      imageViewerCurrentRotation = (imageViewerCurrentRotation + deg) % 360;
      updateImageViewerTransform();
    }
    window.rotateImageViewer = rotateImageViewer;

    function resetImageViewer() {
      imageViewerCurrentScale = 1.0;
      imageViewerCurrentRotation = 0;
      imageViewerTranslateX = 0;
      imageViewerTranslateY = 0;
      updateImageViewerTransform();
    }
    window.resetImageViewer = resetImageViewer;

    function onImageViewerWheel(e) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      zoomImageViewer(delta);
    }
    window.onImageViewerWheel = onImageViewerWheel;

    function startImageViewerDrag(e) {
      if (e.target.closest('.image-viewer-bottom-bar') || e.target.closest('.image-viewer-header')) return;
      isImageViewerDragging = true;
      imageViewerDragStartX = e.clientX - imageViewerTranslateX;
      imageViewerDragStartY = e.clientY - imageViewerTranslateY;
      const stage = document.getElementById('image-viewer-stage');
      if (stage) stage.classList.add('dragging');
    }
    window.startImageViewerDrag = startImageViewerDrag;

    function onImageViewerDrag(e) {
      if (!isImageViewerDragging) return;
      e.preventDefault();
      imageViewerTranslateX = e.clientX - imageViewerDragStartX;
      imageViewerTranslateY = e.clientY - imageViewerDragStartY;
      updateImageViewerTransform();
    }
    window.onImageViewerDrag = onImageViewerDrag;

    function endImageViewerDrag() {
      isImageViewerDragging = false;
      const stage = document.getElementById('image-viewer-stage');
      if (stage) stage.classList.remove('dragging');
    }
    window.endImageViewerDrag = endImageViewerDrag;

    function handleImageViewerBackdropClick(e) {
      if (e.target.id === 'modal-image-viewer' || e.target.id === 'image-viewer-stage') {
        if (!isImageViewerDragging && Math.abs(imageViewerTranslateX) < 5 && Math.abs(imageViewerTranslateY) < 5) {
          closeImageViewerModal();
        }
      }
    }
    window.handleImageViewerBackdropClick = handleImageViewerBackdropClick;

    function downloadImageViewerImage() {
      if (!imageViewerCurrentSrc) return;
      try {
        const link = document.createElement('a');
        link.href = imageViewerCurrentSrc;
        link.download = `VocaFlow_Post_Image_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('💾 Đang tải ảnh xuống máy...');
      } catch (e) {
        window.open(imageViewerCurrentSrc, '_blank');
      }
    }
    window.downloadImageViewerImage = downloadImageViewerImage;

    function copyImageViewerLink() {
      if (!imageViewerCurrentSrc) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(imageViewerCurrentSrc).then(() => {
          showToast('📋 Đã sao chép liên kết ảnh!');
        }).catch(() => {
          prompt('Liên kết ảnh:', imageViewerCurrentSrc);
        });
      } else {
        prompt('Liên kết ảnh:', imageViewerCurrentSrc);
      }
    }
    window.copyImageViewerLink = copyImageViewerLink;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('modal-image-viewer');
        if (modal && modal.classList.contains('active')) {
          closeImageViewerModal();
        }
      }
    });

    // =========================================================================
    // COMPREHENSIVE POST EDITING CONTROLLER (v0.10.9-53)
    // =========================================================================
    let activeEditingPostId = null;
    let editingPostAttachedImage = null;
    let editingPostAttachedBadge = null;
    let isEditingPostBadgePickerActive = false;

    function openEditCommunityPostModal(postId) {
      if (isGuest()) {
        alert('🔒 Vui lòng đăng nhập để chỉnh sửa bài viết!');
        openAuthModal('login');
        return;
      }
      const post = communityPosts.find(p => p.id === postId);
      if (!post || post.authorUid !== currentUser?.uid) {
        showToast('⚠️ Bạn không có quyền chỉnh sửa bài viết này!');
        return;
      }

      activeEditingPostId = postId;
      editingPostAttachedImage = post.image || post.imageUrl || null;
      editingPostAttachedBadge = post.badge ? JSON.parse(JSON.stringify(post.badge)) : null;

      const hiddenId = document.getElementById('edit-post-id-hidden');
      const richEditor = document.getElementById('edit-post-rich-content');
      if (hiddenId) hiddenId.value = postId;
      if (richEditor) richEditor.innerHTML = sanitizePostHtml(post.content || '');

      // Image preview
      const imgPrevCont = document.getElementById('edit-post-image-preview-container');
      const imgPrev = document.getElementById('edit-post-image-preview');
      const noImgHint = document.getElementById('edit-post-no-image-hint');
      const btnRemoveImg = document.getElementById('btn-remove-edit-post-image');

      if (editingPostAttachedImage) {
        if (imgPrev) imgPrev.src = editingPostAttachedImage;
        if (imgPrevCont) imgPrevCont.style.display = 'block';
        if (noImgHint) noImgHint.style.display = 'none';
        if (btnRemoveImg) btnRemoveImg.style.display = 'inline-flex';
      } else {
        if (imgPrev) imgPrev.src = '';
        if (imgPrevCont) imgPrevCont.style.display = 'none';
        if (noImgHint) noImgHint.style.display = 'block';
        if (btnRemoveImg) btnRemoveImg.style.display = 'none';
      }

      // Badge preview
      const badgePrevCont = document.getElementById('edit-post-badge-preview-container');
      const badgeIcon = document.getElementById('edit-post-badge-icon');
      const badgeName = document.getElementById('edit-post-badge-name');
      const badgeDesc = document.getElementById('edit-post-badge-desc');
      const noBadgeHint = document.getElementById('edit-post-no-badge-hint');
      const btnRemoveBadge = document.getElementById('btn-remove-edit-post-badge');

      if (editingPostAttachedBadge) {
        if (badgeIcon) badgeIcon.textContent = editingPostAttachedBadge.icon || '🏆';
        if (badgeName) badgeName.textContent = editingPostAttachedBadge.name || editingPostAttachedBadge.title || 'Danh hiệu';
        if (badgeDesc) badgeDesc.textContent = editingPostAttachedBadge.desc || '';
        if (badgePrevCont) badgePrevCont.style.display = 'flex';
        if (noBadgeHint) noBadgeHint.style.display = 'none';
        if (btnRemoveBadge) btnRemoveBadge.style.display = 'inline-flex';
      } else {
        if (badgePrevCont) badgePrevCont.style.display = 'none';
        if (noBadgeHint) noBadgeHint.style.display = 'block';
        if (btnRemoveBadge) btnRemoveBadge.style.display = 'none';
      }

      openModal('modal-edit-community-post');
    }
    window.openEditCommunityPostModal = openEditCommunityPostModal;
    window.editCommunityPost = openEditCommunityPostModal;

    function handleEditPostImageUpload(e) {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showToast('⚠️ Vui lòng chỉ chọn tệp hình ảnh!');
        return;
      }

      const reader = new FileReader();
      reader.onload = function(evt) {
        const rawBase64 = evt.target.result;
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1200;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          editingPostAttachedImage = canvas.toDataURL('image/jpeg', 0.85);

          const imgPrevCont = document.getElementById('edit-post-image-preview-container');
          const imgPrev = document.getElementById('edit-post-image-preview');
          const noImgHint = document.getElementById('edit-post-no-image-hint');
          const btnRemoveImg = document.getElementById('btn-remove-edit-post-image');

          if (imgPrev) imgPrev.src = editingPostAttachedImage;
          if (imgPrevCont) imgPrevCont.style.display = 'block';
          if (noImgHint) noImgHint.style.display = 'none';
          if (btnRemoveImg) btnRemoveImg.style.display = 'inline-flex';
          showToast('🖼️ Đã chọn ảnh mới cho bài viết!');
        };
        img.src = rawBase64;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
    window.handleEditPostImageUpload = handleEditPostImageUpload;

    function removeEditPostImage() {
      editingPostAttachedImage = null;
      const imgPrevCont = document.getElementById('edit-post-image-preview-container');
      const imgPrev = document.getElementById('edit-post-image-preview');
      const noImgHint = document.getElementById('edit-post-no-image-hint');
      const btnRemoveImg = document.getElementById('btn-remove-edit-post-image');

      if (imgPrev) imgPrev.src = '';
      if (imgPrevCont) imgPrevCont.style.display = 'none';
      if (noImgHint) noImgHint.style.display = 'block';
      if (btnRemoveImg) btnRemoveImg.style.display = 'none';
      showToast('🗑️ Đã gỡ hình ảnh khỏi bài viết!');
    }
    window.removeEditPostImage = removeEditPostImage;

    function openEditPostBadgePicker() {
      isEditingPostBadgePickerActive = true;
      openCommunityBadgePicker();
    }
    window.openEditPostBadgePicker = openEditPostBadgePicker;

    function removeEditPostBadge() {
      editingPostAttachedBadge = null;
      const badgePrevCont = document.getElementById('edit-post-badge-preview-container');
      const noBadgeHint = document.getElementById('edit-post-no-badge-hint');
      const btnRemoveBadge = document.getElementById('btn-remove-edit-post-badge');

      if (badgePrevCont) badgePrevCont.style.display = 'none';
      if (noBadgeHint) noBadgeHint.style.display = 'block';
      if (btnRemoveBadge) btnRemoveBadge.style.display = 'none';
      showToast('🗑️ Đã gỡ danh hiệu khỏi bài viết!');
    }
    window.removeEditPostBadge = removeEditPostBadge;

    async function saveEditedCommunityPost() {
      if (!activeEditingPostId) return;
      const post = communityPosts.find(p => p.id === activeEditingPostId);
      if (!post || post.authorUid !== currentUser?.uid) return;

      const richEditor = document.getElementById('edit-post-rich-content');
      let newHtml = (richEditor?.innerHTML || '').trim();
      const plainText = (richEditor?.textContent || '').trim();

      if (!plainText && !newHtml && !editingPostAttachedImage && !editingPostAttachedBadge) {
        showToast('⚠️ Bài viết không thể để trống hoàn toàn!');
        return;
      }

      // Preserve container styles if set on editor element
      if (richEditor && (richEditor.style.fontFamily || richEditor.style.color || richEditor.style.fontSize)) {
        const styles = [];
        if (richEditor.style.fontFamily) styles.push(`font-family: ${richEditor.style.fontFamily}`);
        if (richEditor.style.color) styles.push(`color: ${richEditor.style.color}`);
        if (richEditor.style.fontSize) styles.push(`font-size: ${richEditor.style.fontSize}`);
        newHtml = `<div style="${styles.join('; ')}">${newHtml}</div>`;
      }

      const saveBtn = document.getElementById('btn-save-edited-post');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '⏳ Đang lưu...'; }

      post.content = sanitizePostHtml(newHtml);
      post.image = editingPostAttachedImage;
      post.imageUrl = editingPostAttachedImage;
      post.badge = editingPostAttachedBadge;
      post.updatedAt = new Date().toISOString();

      renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();
      closeModal('modal-edit-community-post');

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${post.id}.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: post.content,
            image: post.image,
            imageUrl: post.image,
            badge: post.badge,
            updatedAt: post.updatedAt
          })
        });

        localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
        showToast('🎉 Đã cập nhật toàn diện bài viết thành công!');
      } catch (err) {
        console.warn('Edit post sync error:', err);
        showToast('⚠️ Đã lưu tại máy, kiểm tra lại kết nối cloud!');
      } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '💾 Lưu Cập Nhật'; }
      }
    }
    window.saveEditedCommunityPost = saveEditedCommunityPost;

    function handleCommunityImageUpload(event) {
      const file = event.target?.files?.[0];
      if (!file) return;
      if (file.size > 2.5 * 1024 * 1024) {
        alert('⚠️ Kích thước ảnh tối đa là 2.5MB!');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const rawBase64 = e.target.result;
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1200;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          communityActiveAttachedImage = canvas.toDataURL('image/jpeg', 0.85);
          const prevContainer = document.getElementById('community-post-image-preview-container');
          const prevImg = document.getElementById('community-post-image-preview');
          if (prevImg) prevImg.src = communityActiveAttachedImage;
          if (prevContainer) prevContainer.style.display = 'block';
        };
        img.src = rawBase64;
      };
      reader.readAsDataURL(file);
    }
    window.handleCommunityImageUpload = handleCommunityImageUpload;

    function clearCommunityPostImage() {
      communityActiveAttachedImage = null;
      const prevContainer = document.getElementById('community-post-image-preview-container');
      const prevImg = document.getElementById('community-post-image-preview');
      if (prevImg) prevImg.src = '';
      if (prevContainer) prevContainer.style.display = 'none';
      const fileInp = document.getElementById('community-image-file-input');
      if (fileInp) fileInp.value = '';
    }
    window.clearCommunityPostImage = clearCommunityPostImage;

    function openCommunityBadgePicker(context = 'me') {
      if (context === 'edit' || context === 'editing') {
        isEditingPostBadgePickerActive = true;
        isCommunityCenterBadgePickerActive = false;
      } else if (context === true || context === 'cc' || context === 'communitycenter') {
        isCommunityCenterBadgePickerActive = true;
        isEditingPostBadgePickerActive = false;
      } else {
        isEditingPostBadgePickerActive = false;
        isCommunityCenterBadgePickerActive = false;
      }

      const container = document.getElementById('community-badge-picker-list');
      if (!container) return;

      const unlockedBadges = [];
      if (typeof ACHIEVEMENTS_REGISTRY !== 'undefined') {
        Object.entries(ACHIEVEMENTS_REGISTRY).forEach(([badgeId, bDef]) => {
          const userAch = userAchievements && userAchievements[badgeId];
          const isUnlocked = userAch && userAch.unlocked;
          if (isUnlocked) {
            unlockedBadges.push({ badgeId, ...bDef });
          }
        });
      }

      if (unlockedBadges.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 24px 12px; background: rgba(0,0,0,0.15); border-radius: 12px; border: 1px dashed var(--border);">
            <div style="font-size: 32px; margin-bottom: 8px;">🎖️🔒</div>
            <strong style="font-size: 13.5px; color: var(--text);">Bạn chưa mở khóa danh hiệu nào</strong>
            <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 12px 0;">Hãy học từ vựng, duy trì FlowStreak và hoàn thành thử thách để thu thập danh hiệu nhé!</p>
            <button type="button" class="btn btn-primary btn-sm" onclick="closeModal('modal-community-badge-picker'); openAchievementsModal();" style="font-size: 12px; font-weight: 700;">
              🏆 Khám Phá 40 Danh Hiệu
            </button>
          </div>
        `;
      } else {
        const tierColors = {
          diamond: '#38bdf8',
          gold: '#fbbf24',
          silver: '#94a3b8',
          bronze: '#d97706'
        };
        const tierNames = {
          diamond: 'Kim Cương 💎',
          gold: 'Vàng 🥇',
          silver: 'Bạc 🥈',
          bronze: 'Đồng 🥉'
        };
        let html = '';
        unlockedBadges.forEach(b => {
          const tier = b.tier || 'bronze';
          const tColor = tierColors[tier] || '#fbbf24';
          const tName = tierNames[tier] || 'Danh hiệu';
          const isCurrentlySelected = isEditingPostBadgePickerActive
            ? (editingPostAttachedBadge && editingPostAttachedBadge.id === b.badgeId)
            : (isCommunityCenterBadgePickerActive
              ? (communityCenterActiveAttachedBadge && communityCenterActiveAttachedBadge.id === b.badgeId)
              : (communityActiveAttachedBadge && communityActiveAttachedBadge.id === b.badgeId));

          html += `
            <div onclick="selectCommunityPostBadge('${b.badgeId}')" style="cursor: pointer; background: var(--surface-elevated); border: 2px solid ${isCurrentlySelected ? '#6366f1' : 'var(--border)'}; border-radius: 12px; padding: 10px 12px; display: flex; align-items: center; gap: 10px; transition: all 0.2s;" onmouseover="this.style.borderColor='#6366f1'" onmouseout="this.style.borderColor='${isCurrentlySelected ? '#6366f1' : 'var(--border)'}'">
              <span style="font-size: 26px; flex-shrink: 0;">${b.icon || '🏆'}</span>
              <div style="min-width: 0; flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 4px;">
                  <strong style="font-size: 12.5px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(b.name)}</strong>
                  <span style="font-size: 9.5px; color: ${tColor}; font-weight: 800; white-space: nowrap;">${tName}</span>
                </div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${escapeHtml(b.desc || '')}</div>
              </div>
            </div>
          `;
        });
        container.innerHTML = html;
      }

      openModal('modal-community-badge-picker');
    }
    window.openCommunityBadgePicker = openCommunityBadgePicker;

    function selectCommunityPostBadge(badgeId) {
      const bDef = (typeof ACHIEVEMENTS_REGISTRY !== 'undefined') ? ACHIEVEMENTS_REGISTRY[badgeId] : null;
      if (!bDef) return;
      const badgeData = {
        id: badgeId,
        name: bDef.name,
        icon: bDef.icon || '🏆',
        desc: bDef.desc || '',
        tier: bDef.tier || 'bronze'
      };

      if (isEditingPostBadgePickerActive) {
        editingPostAttachedBadge = badgeData;
        const badgePrevCont = document.getElementById('edit-post-badge-preview-container');
        const badgeIcon = document.getElementById('edit-post-badge-icon');
        const badgeName = document.getElementById('edit-post-badge-name');
        const badgeDesc = document.getElementById('edit-post-badge-desc');
        const noBadgeHint = document.getElementById('edit-post-no-badge-hint');
        const btnRemoveBadge = document.getElementById('btn-remove-edit-post-badge');

        if (badgeIcon) badgeIcon.textContent = bDef.icon || '🏆';
        if (badgeName) badgeName.textContent = bDef.name;
        if (badgeDesc) badgeDesc.textContent = bDef.desc || '';
        if (badgePrevCont) badgePrevCont.style.display = 'flex';
        if (noBadgeHint) noBadgeHint.style.display = 'none';
        if (btnRemoveBadge) btnRemoveBadge.style.display = 'inline-flex';

        isEditingPostBadgePickerActive = false;
        closeModal('modal-community-badge-picker');
        showToast(`🎖️ Đã đổi sang danh hiệu "${bDef.name}"!`);
        return;
      }

      if (isCommunityCenterBadgePickerActive) {
        communityCenterActiveAttachedBadge = badgeData;
        const prevCont = document.getElementById('community-center-post-badge-preview-container');
        const iconEl = document.getElementById('community-center-post-badge-icon');
        const nameEl = document.getElementById('community-center-post-badge-name');
        const descEl = document.getElementById('community-center-post-badge-desc');
        if (iconEl) iconEl.textContent = bDef.icon || '🏆';
        if (nameEl) nameEl.textContent = bDef.name;
        if (descEl) descEl.textContent = bDef.desc || '';
        if (prevCont) prevCont.style.display = 'flex';
        isCommunityCenterBadgePickerActive = false;
        closeModal('modal-community-badge-picker');
        showToast(`🎖️ Đã đính kèm danh hiệu "${bDef.name}"!`);
        return;
      }

      communityActiveAttachedBadge = badgeData;
      const prevCont = document.getElementById('community-post-badge-preview-container');
      const iconEl = document.getElementById('community-post-badge-icon');
      const nameEl = document.getElementById('community-post-badge-name');
      const descEl = document.getElementById('community-post-badge-desc');
      if (iconEl) iconEl.textContent = bDef.icon || '🏆';
      if (nameEl) nameEl.textContent = bDef.name;
      if (descEl) descEl.textContent = bDef.desc || '';
      if (prevCont) prevCont.style.display = 'flex';
      closeModal('modal-community-badge-picker');
      showToast(`🎖️ Đã đính kèm danh hiệu "${bDef.name}"!`);
    }
    window.selectCommunityPostBadge = selectCommunityPostBadge;

    function clearCommunityPostBadge() {
      communityActiveAttachedBadge = null;
      const prevCont = document.getElementById('community-post-badge-preview-container');
      if (prevCont) prevCont.style.display = 'none';
    }
    window.clearCommunityPostBadge = clearCommunityPostBadge;

    function handleCommunityCenterImageUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('⚠️ Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP)!');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('⚠️ Dung lượng ảnh tối đa là 5MB!');
        return;
      }
      const reader = new FileReader();
      reader.onload = function(e) {
        const rawBase64 = e.target.result;
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxW = 1080;
          const maxH = 1080;
          let w = img.width;
          let h = img.height;
          if (w > maxW || h > maxH) {
            if (w > h) {
              h = Math.round((h * maxW) / w);
              w = maxW;
            } else {
              w = Math.round((w * maxH) / h);
              h = maxH;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          communityCenterActiveAttachedImage = canvas.toDataURL('image/jpeg', 0.82);
          const prevContainer = document.getElementById('community-center-post-image-preview-container');
          const prevImg = document.getElementById('community-center-post-image-preview');
          if (prevImg) prevImg.src = communityCenterActiveAttachedImage;
          if (prevContainer) prevContainer.style.display = 'block';
        };
        img.src = rawBase64;
      };
      reader.readAsDataURL(file);
    }
    window.handleCommunityCenterImageUpload = handleCommunityCenterImageUpload;

    function clearCommunityCenterPostImage() {
      communityCenterActiveAttachedImage = null;
      const prevContainer = document.getElementById('community-center-post-image-preview-container');
      const prevImg = document.getElementById('community-center-post-image-preview');
      if (prevImg) prevImg.src = '';
      if (prevContainer) prevContainer.style.display = 'none';
      const fileInp = document.getElementById('community-center-image-file-input');
      if (fileInp) fileInp.value = '';
    }
    window.clearCommunityCenterPostImage = clearCommunityCenterPostImage;

    function clearCommunityCenterPostBadge() {
      communityCenterActiveAttachedBadge = null;
      const prevCont = document.getElementById('community-center-post-badge-preview-container');
      if (prevCont) prevCont.style.display = 'none';
    }
    window.clearCommunityCenterPostBadge = clearCommunityCenterPostBadge;

    async function submitCommunityCenterPost() {
      if (isGuest()) {
        alert('🔒 Vui lòng đăng nhập tài khoản để đăng bài lên Trung Tâm Cộng Đồng!');
        openAuthModal('login');
        return;
      }
      const richEditor = document.getElementById('community-center-post-rich-content');
      let htmlContent = richEditor ? richEditor.innerHTML.trim() : '';
      const plainText = richEditor ? richEditor.textContent.trim() : '';

      if (!plainText && !htmlContent && !communityCenterActiveAttachedImage && !communityCenterActiveAttachedBadge) {
        showToast('⚠️ Vui lòng nhập nội dung hoặc đính kèm ảnh/danh hiệu trước khi đăng!');
        return;
      }

      if (richEditor && (richEditor.style.fontFamily || richEditor.style.color || richEditor.style.fontSize)) {
        const styles = [];
        if (richEditor.style.fontFamily) styles.push(`font-family: ${richEditor.style.fontFamily}`);
        if (richEditor.style.color) styles.push(`color: ${richEditor.style.color}`);
        if (richEditor.style.fontSize) styles.push(`font-size: ${richEditor.style.fontSize}`);
        htmlContent = `<div style="${styles.join('; ')}">${htmlContent}</div>`;
      }

      const submitBtn = document.getElementById('btn-submit-community-center-post');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Đang đăng...'; }

      const postId = 'post_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const postObj = {
        id: postId,
        authorUid: currentUser.uid,
        authorName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Flower'),
        authorHandle: currentUser.username || (currentUser.email ? currentUser.email.split('@')[0] : 'user'),
        authorAvatar: getUserAvatar() || currentUser.displayName || '👤',
        isVip: isUserVip(),
        vipTier: getUserVipTier(),
        content: sanitizePostHtml(htmlContent),
        image: communityCenterActiveAttachedImage || null,
        imageUrl: communityCenterActiveAttachedImage || null,
        badge: communityCenterActiveAttachedBadge || null,
        likes: {},
        comments: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: 'manual'
      };

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(postObj)
        });

        dispatchFollowersNotification({
          type: 'new_post',
          postId: postId,
          authorName: postObj.authorName,
          authorHandle: postObj.authorHandle,
          message: `${postObj.authorName} vừa đăng một bài viết mới trên Cộng Đồng!`
        });

        if (richEditor) {
          richEditor.innerHTML = '';
          richEditor.style.fontFamily = '';
          richEditor.style.color = '';
          richEditor.style.fontSize = '';
        }
        clearCommunityCenterPostImage();
        clearCommunityCenterPostBadge();

        communityPosts.unshift(postObj);

        // Track Community Post for Inspiring Voice achievement (v0.10.10-36)
        let postCount = parseInt(localStorage.getItem('vocaflow_community_posts_count') || '0', 10) + 1;
        localStorage.setItem('vocaflow_community_posts_count', postCount.toString());
        if (typeof updateAchievementProgress === 'function') {
          updateAchievementProgress('community_inspiring_voice', postCount);
        }

        renderCommunityCenterFeed();
        if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
        showToast('🎉 Đã đăng bài viết lên Trung Tâm Cộng Đồng thành công!');
      } catch (err) {
        console.error('Error posting to community center:', err);
        showToast('⚠️ Không thể đăng bài lúc này. Vui lòng kiểm tra kết nối!');
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '🚀 Đăng Bài'; }
      }
    }
    window.submitCommunityCenterPost = submitCommunityCenterPost;

    async function submitCommunityPost() {
      if (isGuest()) {
        alert('🔒 Vui lòng đăng nhập tài khoản để đăng bài lên Cộng Đồng!');
        openAuthModal('login');
        return;
      }
      const richEditor = document.getElementById('community-post-rich-content');
      const contentEl = document.getElementById('community-post-content');
      let htmlContent = richEditor ? richEditor.innerHTML.trim() : (contentEl?.value || '').trim();
      const plainText = richEditor ? richEditor.textContent.trim() : (contentEl?.value || '').trim();

      if (!plainText && !htmlContent && !communityActiveAttachedImage && !communityActiveAttachedBadge) {
        showToast('⚠️ Vui lòng nhập nội dung hoặc đính kèm ảnh/danh hiệu trước khi đăng!');
        return;
      }

      // Preserve container styles if set on editor element
      if (richEditor && (richEditor.style.fontFamily || richEditor.style.color || richEditor.style.fontSize)) {
        const styles = [];
        if (richEditor.style.fontFamily) styles.push(`font-family: ${richEditor.style.fontFamily}`);
        if (richEditor.style.color) styles.push(`color: ${richEditor.style.color}`);
        if (richEditor.style.fontSize) styles.push(`font-size: ${richEditor.style.fontSize}`);
        htmlContent = `<div style="${styles.join('; ')}">${htmlContent}</div>`;
      }

      const submitBtn = document.getElementById('btn-submit-community-post');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Đang đăng...'; }

      const postId = 'post_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const postObj = {
        id: postId,
        authorUid: currentUser.uid,
        authorName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Flower'),
        authorHandle: currentUser.username || (currentUser.email ? currentUser.email.split('@')[0] : 'user'),
        authorAvatar: getUserAvatar() || currentUser.displayName || '👤',
        isVip: isUserVip(),
        vipTier: getUserVipTier(),
        content: sanitizePostHtml(htmlContent),
        image: communityActiveAttachedImage || null,
        imageUrl: communityActiveAttachedImage || null,
        badge: communityActiveAttachedBadge || null,
        likes: {},
        comments: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: 'manual'
      };

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(postObj)
        });

        dispatchFollowersNotification({
          type: 'new_post',
          postId: postId,
          authorName: postObj.authorName,
          authorHandle: postObj.authorHandle,
          message: `${postObj.authorName} vừa đăng một bài viết mới trên Cộng Đồng!`
        });

        if (richEditor) {
          richEditor.innerHTML = '';
          richEditor.style.fontFamily = '';
          richEditor.style.color = '';
          richEditor.style.fontSize = '';
        }
        if (contentEl) contentEl.value = '';
        clearCommunityPostImage();
        clearCommunityPostBadge();

        communityPosts.unshift(postObj);

        // Track Community Post for Inspiring Voice achievement (v0.10.10-36)
        let postCount = parseInt(localStorage.getItem('vocaflow_community_posts_count') || '0', 10) + 1;
        localStorage.setItem('vocaflow_community_posts_count', postCount.toString());
        if (typeof updateAchievementProgress === 'function') {
          updateAchievementProgress('community_inspiring_voice', postCount);
        }

        renderCommunityFeed();
        if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
        showToast('🎉 Đã đăng bài viết lên Cộng Đồng thành công!');
      } catch (err) {
        console.error('Error posting to community:', err);
        showToast('⚠️ Không thể đăng bài lúc này. Vui lòng kiểm tra kết nối!');
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '🚀 Đăng Bài'; }
      }
    }
    window.submitCommunityPost = submitCommunityPost;

    async function autoPostMilestoneToCommunity(type, meta = {}) {
      if (isGuest() || !currentUser || !currentUser.uid) return;
      const postId = 'auto_' + type + '_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      let contentText = '';
      let badgeData = null;

      if (type === 'badge') {
        contentText = `🏆 Tôi vừa mở khóa danh hiệu: "${meta.name || 'Thành Tựu Mới'}" (${(meta.tier || 'Kim Cương').toUpperCase()})! ${meta.desc ? '• ' + meta.desc : ''}`;
        badgeData = {
          id: meta.badgeId,
          name: meta.name,
          icon: meta.icon || '🎖️',
          desc: meta.desc || '',
          tier: meta.tier || 'diamond'
        };
      } else if (type === 'session_long') {
        contentText = `🔥 Vừa hoàn thành xuất sắc phiên học ${meta.mode || 'Luyện Tập'} với ${meta.wordCount || 30} từ vựng! Độ chính xác: ${meta.accuracy || 100}% • Cấp độ: ${(meta.difficulty || 'easy').toUpperCase()}! 🚀`;
      } else if (type === 'flow_streak') {
        contentText = `🌊 Giữ vững chuỗi Flow Streak ${meta.days || 7} ngày liên tục! Quyết tâm duy trì thói quen học từ mỗi ngày! 🌟`;
      } else if (type === 'vip_upgrade') {
        contentText = `👑 Vừa nâng cấp VocaVIP (${(meta.tier || 'PRO').toUpperCase()})! Sẵn sàng chinh phục từ vựng cùng AI thông minh! ✨`;
      }

      const postObj = {
        id: postId,
        authorUid: currentUser.uid,
        authorName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Flower'),
        authorHandle: currentUser.username || (currentUser.email ? currentUser.email.split('@')[0] : 'user'),
        authorAvatar: getUserAvatar() || currentUser.displayName || '👤',
        isVip: isUserVip(),
        vipTier: getUserVipTier(),
        content: contentText,
        image: null,
        badge: badgeData,
        likes: {},
        comments: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: 'milestone',
        milestoneType: type
      };

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(postObj)
        });

        dispatchFollowersNotification({
          type: 'milestone',
          postId: postId,
          authorName: postObj.authorName,
          authorHandle: postObj.authorHandle,
          message: `${postObj.authorName} vừa đạt cột mốc mới: ${contentText}`
        });

        communityPosts.unshift(postObj);
      } catch (err) {
        console.warn('Auto milestone post sync error:', err);
      }
    }
    window.autoPostMilestoneToCommunity = autoPostMilestoneToCommunity;

    async function dispatchFollowersNotification(notifData) {
      if (!currentUser || !currentUser.uid || !myFollowersMap) return;
      const followerUids = Object.keys(myFollowersMap);
      if (followerUids.length === 0) return;

      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
      const authParam = token ? `?auth=${token}` : '';

      const notifId = 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const notifPayload = {
        id: notifId,
        type: notifData.type || 'community',
        title: notifData.authorName || 'Cộng đồng VocaFlow',
        message: notifData.message,
        authorHandle: notifData.authorHandle,
        postId: notifData.postId,
        timestamp: new Date().toISOString(),
        read: false
      };

      followerUids.forEach(fUid => {
        fetch(`${rtdbUrl}/users/${fUid}/notifications/${notifId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(notifPayload)
        }).catch(e => console.warn('Failed to dispatch follower notif to ' + fUid, e));
      });
    }

    // =========================================================================
    // AUTO-SEED OFFICIAL UPDATE POST, HOLIDAY/SALE EVENTS & GLOWING NOTIFICATIONS (v0.10.10-33 / Build 334)
    // =========================================================================
    const VOCAFLOW_OFFICIAL_RELEASES_REGISTRY = {
      'v0.10.10-48': {
        postId: 'official_update_v0_10_10_48',
        releaseTime: '2026-09-23T22:30:00.000Z',
        title: '🤖 Cứu Hộ & Nâng Cấp Toàn Diện Hệ Thống Gemini AI (v0.10.10-48 Build 349)!',
        summary: 'Khắc phục triệt để lỗi 404 (loại bỏ model ảo, chuyển sang model Google chính thức: Gemini 2.0 Flash, 1.5 Flash, 2.0 Flash-Lite, 1.5 Flash-8B, 1.5 Pro); nâng cấp hệ thống chẩn đoán mã lỗi HTTP (403, 429, 400); tự động dọn dẹp bộ đệm model cũ; chuẩn hóa toàn bộ 8+ module AI.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-48 (Build 349)!\n\n✨ Những điểm mới nổi bật:\n🤖 Khắc Phục Triệt Để Lỗi 404 Gemini AI: Loại bỏ toàn bộ các tên model hư cấu/không tồn tại trên Google API (gemini-3.8, gemini-3.7, gemini-2.5-flash), chuẩn hóa 100% sang các mô hình Google chính thức: Gemini 2.0 Flash, Gemini 1.5 Flash, Gemini 2.0 Flash-Lite, Gemini 1.5 Flash-8B và Gemini 1.5 Pro.\n🔑 Nâng Cấp Bộ Chẩn Đoán Khóa API Thông Minh: Khi nhấn "Thử kết nối toàn bộ khóa", hệ thống hiển thị chính xác mã lỗi HTTP từng khóa (403 Bị cấm/Firebase Browser key hạn chế quyền, 429 Hết hạn ngạch, 400 Sai key, 200 Chuẩn).\n🧹 Tự Động Quét & Dọn Dẹp Model Hỏng: Khởi động app sẽ tự động quét và xóa sạch các model lỗi thời bị lưu trong bộ nhớ máy (LocalStorage).\n🚀 Đồng Bộ 8+ Engine AI Toàn Ứng Dụng: VocaMentor AI, VocaDeck AI Studio, VocaOption AI, VocaHint AI, Cloze Lab, Dictation Lab, Writing Lab, Translation Lab, Speaking Lab và OCR Hóa đơn.\n📖 Cập Nhật Hướng Dẫn Lấy API Key Chuẩn: Hướng dẫn chi tiết tạo key miễn phí từ Google AI Studio không bị giới hạn Referrer.\n\nChúc bạn có những giờ phút rèn luyện hứng khởi và trải nghiệm AI siêu tốc cùng VocaFlow! 🚀🤖✨`
      },
      'v0.10.10-47': {
        postId: 'official_update_v0_10_10_47',
        releaseTime: '2026-09-20T16:30:00.000Z',
        title: '👑 Nâng Cấp Bộ Khung VIP Hoàng Gia, Mở Rộng Tủ Đồ & Đồng Bộ Hiệu Ứng Tên Toàn Diện (v0.10.10-47 Build 348)!',
        summary: 'Khắc phục triệt để lỗi hover tách rời khung VIP; thiết kế lại 3 cấp độ khung VIP (Tháng blink nhẹ, Năm hổ phách ruby, Trọn Đời tím thần bí starlight); mở rộng không gian Tủ Đồ Thẩm Mỹ; xóa viền vàng cũ và phóng to avatar hồ sơ lên 100px; đồng bộ hiệu ứng tên người dùng xuyên suốt toàn bộ ứng dụng.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-47 (Build 348)!\n\n✨ Những điểm mới nổi bật:\n👑 Thiết Kế Lại 3 Khung VIP Hoàng Gia: Khung VIP Tháng vàng nhạt thanh thoát (blink nhẹ khi hover); Khung VIP Năm vàng đậm hổ phách với cánh vương miện ruby; Khung VIP Trọn Đời tím thần bí magical lấp lánh với vương miện pha lê starlight vũ trụ.\n🔧 Sửa Lỗi Tách Rời Khung Khi Hover: Cô lập hoàn toàn tọa độ SVG transform của cánh hoàng gia và vương miện, loại bỏ triệt để hiện tượng văng góc khi rê chuột.\n💎 Hoàn Thiện Danh Hiệu Ghim (Pinned Badges): Xóa sạch bóng sáng xanh và lỗi mất màu/đen thẻ danh hiệu Vàng & Kim Cương trên mục Nổi Bật Hồ Sơ.\n🚪 Mở Rộng Tủ Đồ Thẩm Mỹ (Wardrobe): Tối ưu độ rộng modal lên 960px với lưới thẻ đa cột thoáng đãng, hiện đại và trực quan.\n⚡ Tối Ưu Tốc Độ Bảng Giá VocaVIP: Tăng tốc phần cứng GPU, loại bỏ giật lag khi cuộn trang nâng cấp gói VIP.\n👤 Phóng To Avatar Hồ Sơ & Xóa Viền Vàng Cũ: Mở rộng kích thước khung avatar hồ sơ lên 100px sắc nét, loại bỏ vòng sáng vàng rườm rà.\n✨ Đồng Bộ Hiệu Ứng Tên Toàn Diện: Áp dụng hiệu ứng tên đang trang bị xuyên suốt Header, Hồ Sơ, Thư Viện VocaLib, Danh Sách Người Theo Dõi, Bình Luận Cộng Đồng và Quản Trị Học Viên.\n\nChúc bạn có những giờ phút học tập hiệu quả và tỏa sáng cùng VocaFlow! 🚀👑✨`
      },
      'v0.10.10-40': {
        postId: 'official_update_v0_10_10_40',
        releaseTime: '2026-09-20T01:30:00.000Z',
        title: '📊 Chuẩn Hóa Biểu Đồ Hoạt Động 7 Ngày & Đồng Bộ Cấp Độ Hồ Sơ Toàn Diện (v0.10.10-40 Build 341)!',
        summary: 'Sửa triệt để sai lệch dữ liệu biểu đồ Hoạt Động & Hiệu Suất 7 Ngày; đồng bộ 2 chiều Cấp độ & Điểm Rèn Luyện (Study EXP) trên Thẻ Cấp Độ Hồ Sơ Cá Nhân & Hồ Sơ Công Khai; sửa lỗi thông báo thăng cấp rỗng nội dung.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-40 (Build 341)!\n\n✨ Những điểm mới nổi bật:\n📊 Chuẩn Hóa Biểu Đồ Hoạt Động & Hiệu Suất 7 Ngày: Tính toán chuẩn xác tổng Điểm Rèn Luyện (Study EXP) và VoCoin từ sổ cái tài chính và dữ liệu học tập hàng ngày theo giờ địa phương, đảm bảo các chỉ số tổng và tooltip luôn trùng khớp 100% giữa các lần mở modal.\n🎖️ Đồng Bộ Thẻ Cấp Độ Hồ Sơ Cá Nhân: Tự động cập nhật cấp độ và thanh tiến trình EXP ngay khi mở modal hồ sơ, đồng bộ đám mây 2 chiều (Cloud Push & Pull) bảo vệ tuyệt đối tiến trình rèn luyện trên mọi thiết bị.\n🌐 Hiển Thị Cấp Độ Trên Hồ Sơ Công Khai: Bổ sung huy hiệu Cấp độ (Level Badge), chip chỉ số Cấp & EXP cùng Thẻ Cấp Độ Tiến Trình trực quan trên trang cá nhân của bạn bè và tác giả.\n🔔 Sửa Lỗi Thông Báo Thăng Cấp: Khắc phục triệt để lỗi thông báo lên cấp bị rỗng nội dung, tích hợp giao diện thông báo vinh danh ngôi sao vàng rực rỡ và chuyển hướng tức thì tới trang hồ sơ khi nhấn vào.\n\nChúc bạn có những giờ phút rèn luyện hứng khởi và không ngừng nâng cao cấp độ cùng VocaFlow! 🚀📊🎖️`
      },
      'v0.10.10-39': {
        postId: 'official_update_v0_10_10_39',
        releaseTime: '2026-09-20T00:30:00.000Z',
        title: '⭐ Nâng Cấp Hệ Thống Thăng Cấp EXP, Quà Tặng Lên Cấp & Mốc VocaVIP (v0.10.10-39 Build 340)!',
        summary: 'Ra mắt Hệ thống Thăng Cấp (Level Up Engine) thuần Điểm Rèn Luyện (Study EXP) lũy tiến bậc 2, nhận quà tức thì mỗi khi lên cấp, mốc tròn 10-20-30-40-50 tặng ngày VocaVIP dùng thử, Max Level 50 kèm Rương Danh Dự vô tận.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-39 (Build 340)!\n\n✨ Những điểm mới nổi bật:\n⭐ Hệ Thống Thăng Cấp Thuần Điểm Rèn Luyện (Study EXP): Chuẩn 100% chỉ dùng EXP tích lũy vĩnh viễn, không bao giờ trừ VoCoin khi lên cấp, tự động thăng cấp trơn tru ngay khi kết thúc bài học.\n📈 Đường Cong EXP Lũy Tiến Bậc 2: Công thức RPG đỉnh cao (150*L + 25*L^2) giúp giai đoạn đầu lên cấp nhanh tạo hứng khởi, càng lên cao càng tôn vinh độ bền bỉ.\n🎁 Cơ Cấu Quà Tặng Lên Cấp (Level Drops): Mỗi khi lên cấp bình thường, nhận ngay Lvl x 25 VoCoin + 1 VocaHint / VocaSkip xen kẽ kèm pháo hoa chúc mừng rực rỡ.\n👑 Mốc Level Tròn (10, 20, 30, 40, 50) Tặng VocaVIP: Mở khóa đặc quyền VocaVIP ngắn hạn (+2 đến +10 ngày), nhận thêm hàng nghìn VoCoin, VocaSpin và FlowFreeze bảo vệ chuỗi ngày học.\n🏆 Max Level 50 & Rương Danh Dự (Prestige Honor Chest): Chinh phục đỉnh cao Cấp 50; mỗi +50.000 EXP sau đó tiếp tục nhận Rương Danh Dự (+400 VoCoin & +2 VocaSpin).\n\nChúc bạn có những giờ phút rèn luyện đầy hứng khởi và sớm bứt phá đỉnh cao Cấp 50 cùng VocaFlow! 🚀🌟`
      },
      'v0.10.10-38': {
        postId: 'official_update_v0_10_10_38',
        releaseTime: '2026-09-19T23:30:00.000Z',
        title: '🧹 Rà Soát Toàn Diện, Dọn Dẹp Mã Nguồn & Tối Ưu Hiệu Năng Hệ Thống (v0.10.10-38 Build 339)!',
        summary: 'Rà soát và dọn dẹp sạch sẽ các câu lệnh console.log dư thừa, chuẩn hóa cơ chế ghi nhật ký hệ thống, hoàn thiện định tuyến URL và củng cố hàng rào bảo mật phòng thi trên toàn bộ các chế độ học tập.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-38 (Build 339)!\n\n✨ Những điểm cải tiến nổi bật:\n🧹 Dọn Dẹp Mã Nguồn & Tinh Gọn Console: Loại bỏ triệt để các câu lệnh debug và log dư thừa, giúp giảm tải bộ nhớ và tăng tốc độ phản hồi trên cả trình duyệt Web và Desktop App.\n🛡️ Chuẩn Hóa Cơ Chế Ghi Nhật Ký Hệ Thống: Phân định rõ ràng giữa thông tin kiểm định và cảnh báo ngoại lệ, đảm bảo console luôn sạch đẹp và dễ theo dõi.\n🌐 Hoàn Thiện Định Tuyến URL 8 Chế Độ Học: Bổ sung định tuyến SPA chuẩn xác cho toàn bộ các bài học mở rộng (Viết câu, Cloze test, Nghe gõ chính tả, Dịch thuật).\n🔒 Tăng Cường Bảo Mật Phòng Thi: Cách ly toàn diện AI Mentor và Sổ Tay Lỗi Sai trong tất cả các bài tập thi cử để bảo toàn tính trung thực trong học tập.\n\nChúc bạn có những giờ phút học tập thật mượt mà, tập trung và đạt kết quả cao nhất cùng VocaFlow! 🚀✨`
      },
      'v0.10.10-37': {
        postId: 'official_update_v0_10_10_37',
        releaseTime: '2026-09-19T22:00:00.000Z',
        title: '🎟️ Cổng Quản Trị Upgrade: Coupon Code, Chiến Dịch Sale Day & Tùy Biến VocaVIP TRY (v0.10.10-37 Build 338)!',
        summary: 'Tùy chỉnh số ngày VocaVIP TRY linh hoạt; hệ thống phát hành Coupon Code & Chiến dịch Sale Day toàn sàn trên Publisher Portal; thanh toán VIP áp dụng mã giảm giá tức thì; bộ lọc Flower nhanh dạng Pill và hiển thị trực tiếp hạn VIP.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-37 (Build 338)!\n\n✨ Những điểm mới nổi bật:\n✨ Tùy Chỉnh Số Ngày VocaVIP TRY: Admin/Publisher có thể cấp thử nghiệm VocaVIP với số ngày tùy chọn linh hoạt (preset 3, 7, 14, 30 ngày hoặc tự nhập) trong bảng Sửa Ví.\n🎟️ Hệ Thống Coupon Code Thông Minh: Phát hành và quản lý mã giảm giá đa dạng (% hoặc VNĐ, đơn tối thiểu, giảm tối đa, thời hạn dùng, giới hạn 1 lần/học viên) đồng bộ đám mây Cloud.\n⚡ Chiến Dịch Sale Day Toàn Sàn: Kích hoạt giảm giá toàn bộ VocaShop & Bảng Giá VIP kèm banner thông báo nổi bật rực rỡ.\n💳 Áp Dụng Mã Giảm Giá Khi Mua VIP: Học viên có thể nhập mã Coupon trực tiếp trên Bảng Giá VIP để nhận ưu đãi thanh toán và tạo mã VietQR tự động điều chỉnh giá trị.\n🎯 Bộ Lọc Học Viên Nhanh Dạng Pill: Dễ dàng phân loại danh sách học viên theo Tất Cả, 👑 VIP, hoặc 🆓 Free kèm số lượng đếm trực quan.\n⏳ Hiển Thị Trực Tiếp Hạn Dùng VIP: Theo dõi ngày hết hạn VIP chính xác ngay trên từng thẻ học viên trong Dashboard Quản lý Flower.\n\nChúc bạn có những giờ phút học tập tuyệt vời và tận hưởng các ưu đãi hấp dẫn cùng VocaFlow! 🚀🎟️`
      },
      'v0.10.10-36': {
        postId: 'official_update_v0_10_10_36',
        releaseTime: '2026-09-19T14:00:00.000Z',
        title: '🏆 Kỷ Nguyên 50 Danh Hiệu & Huy Hiệu Thông Báo Nhận Thưởng Tức Thì (v0.10.10-36 Build 337)!',
        summary: 'Mở rộng kho danh hiệu lên 50 huy hiệu độc quyền với 10 thành tựu mới thuộc 4 nhóm (Extended Labs β, Ý Chí & Kỷ Luật, VocaCommunity, Trứng Phục Sinh); tích hợp huy hiệu số chỉ chấm đỏ thông báo thành tựu chưa nhận thưởng.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-36 (Build 337)!\n\n✨ Những điểm mới nổi bật:\n🏆 Kỷ Nguyên 50 Danh Hiệu Độc Quyền: Bổ sung 10 thành tựu mới đầy thử thách và vinh quang:\n  • ✍️ Cây Bút Học Thuật: Đạt ≥90đ Viết Câu cấp Siêu Khó (Expert x4.0, ẩn nghĩa TV).\n  • 📖 Bậc Thầy Ngữ Cảnh: Đúng 100% Cloze Test ≥10 ô trống không dùng VocaSkip.\n  • 🎧 Đôi Tai Vàng: Hoàn thành câu phức Nghe Gõ Siêu Khó chỉ trong đúng 1 lần nghe.\n  • 🌐 Cầu Nối Song Ngữ: Đạt ≥90đ cả 2 chiều Anh-Việt & Việt-Anh khi Dịch Ngẫu Nhiên.\n  • ⚡ Bộ Não Nguyên Tử: Chạm mốc hiệu suất não bộ η ≤ 10% trong ngày.\n  • 📕 Xóa Sổ Ký Ức: Dọn sạch từ vựng trong Sổ Tay Lỗi Sai khi danh sách đạt đỉnh ≥15 từ.\n  • 🌊 Dòng Chảy Thép: Duy trì Flow Streak 30 ngày liên tục không dùng FlowFreeze.\n  • 💬 Tiếng Nói Cộng Đồng: Đăng 1 bài viết chia sẻ trên VocaCommunity.\n  • 👥 Bạn Của CEO: Được @iamjulies (CEO) follow.\n  • 🐾 Đại Ca Nuôi Mèo: Kích hoạt đủ 50 lần phản ứng biểu cảm Meme Mèo VIP.\n🔴 Huy Hiệu Thông Báo Phần Thưởng Chưa Nhận: Tự động gắn chấm đỏ kèm số đếm trên nút 3 chấm Header, Menu mở rộng, Nút Kho Huy Hiệu và Tab Thành Tựu.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ tin cậy và hiệu năng cao nhất trên toàn hệ thống.\n\nChúc bạn có những giờ phút học tập đầy hứng khởi và sớm thu thập trọn bộ 50 huy hiệu cùng VocaFlow! 🚀🏆`
      },
      'v0.10.10-35': {
        postId: 'official_update_v0_10_10_35',
        releaseTime: '2026-09-19T00:00:00.000Z',
        title: '🛡️ Tối Ưu Quyền Lợi VocaVIP, Thông Báo Hết Hạn & Dịch Thuật Đa Chiều (v0.10.10-35 Build 336)!',
        summary: 'Hoàn thiện kết toán Điểm Rèn Luyện & VoCoin toàn diện cho Luyện Nói & Viết Câu; kích hoạt chuông cảnh báo hết hạn VIP tự động trong VocaNoti; bổ sung chế độ Dịch Thuật Ngẫu Nhiên 50/50; dọn dẹp hào quang vương miện khi hết hạn VIP và phân cấp gói ✨ VocaVIP TRY.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-35 (Build 336)!\n\n✨ Những điểm mới nổi bật:\n🎯 Đồng Bộ Quyền Lợi & Kết Toán Điểm Thống Nhất: Hoàn thiện kết toán Điểm Rèn Luyện (Study EXP) và VoCoin cho toàn bộ 7 chế độ học tập bao gồm Luyện Nói (Speaking) và Viết Câu (Writing).\n⏰ Cảnh Báo Hết Hạn VIP Tự Động (VocaNoti): Hệ thống tự động gửi thông báo nhắc nhở khi thời gian VocaVIP còn ≤ 24 giờ để học viên chủ động gia hạn quyền lợi.\n🔀 Dịch Thuật Ngẫu Nhiên (Random Direction): Chế độ Dịch Thuật Song Phương VIP β bổ sung tùy chọn đảo chiều ngẫu nhiên 50/50 giữa Anh ➔ Việt và Việt ➔ Anh trên từng câu hỏi.\n👑 Tự Động Thu Hồi Hiệu Ứng VIP Hết Hạn: Dọn dẹp triệt để hào quang vàng, vương miện và huy hiệu VIP khi hết hạn trên Publisher Portal, Bảng xếp hạng và Hồ sơ công khai.\n✨ Phân Cấp Gói Trải Nghiệm "VocaVIP TRY": Phân biệt rõ ràng gói trải nghiệm (Vòng quay may mắn, Nhập mã giới thiệu) với nhãn ✨ VocaVIP TRY và các gói trả phí chính thức.\n\nChúc bạn có những giờ phút học tập hiệu quả và chinh phục mọi mục tiêu ngoại ngữ cùng VocaFlow! 🚀🌟`
      },
      'v0.10.10-34': {
        postId: 'official_update_v0_10_10_34',
        releaseTime: '2026-09-18T18:00:00.000Z',
        title: '🎯 Chuẩn Hóa Động Cơ Điểm Rèn Luyện Thống Nhất Unified Study EXP (v0.10.10-34 Build 335)!',
        summary: 'Thiết kế và triển khai động cơ tính Điểm Rèn Luyện (Study EXP) duy nhất, chuẩn xác toán học cho toàn bộ 8 chế độ học tập, tách biệt tuyệt đối khỏi Soft-Cap VoCoin và tích lũy vĩnh viễn theo chất lượng thực học.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-34 (Build 335)!\n\n✨ Những điểm mới nổi bật:\n🎯 Động Cơ Tính Điểm Rèn Luyện Thống Nhất (Unified Study EXP Engine): Chuẩn hóa công thức toán học tính EXP vĩnh viễn trên toàn bộ 8 chế độ học tập (Auto Flashcard x0.2, Quiz x1.0, Spelling x1.3, Speaking x1.8, Dictation x2.4, Cloze x2.8, Translation x3.0, Writing x3.5).\n💡 Phân Định Rõ Ràng EXP vs VoCoin: VoCoin là tiền tệ kinh tế (chịu Soft-Cap tập trung), còn Điểm Rèn Luyện là thước đo học thuật danh dự, tích lũy vĩnh viễn không bị đánh thuế, phản ánh đúng chất lượng làm bài thực tế.\n🏆 Tích Hợp Hệ Số Chất Lượng (QualityFactor), Khối Lượng (Volume Scaling), Cam Kết (Commitment Ratio), Chuỗi Flow Streak (+1%/ngày) & Đặc Quyền VocaVIP (x1.25).\n📊 Hiển Thị Minh Bạch Trên Toàn Bộ Modal Kết Quả & Cảnh Báo Thoát Sớm: Xem trước chính xác EXP thực nhận trước khi kết thúc bài học.\n⚡ Đồng Bộ Toàn Diện & Trải Nghiệm Mượt Mà: Đảm bảo độ tin cậy và hiệu năng cao nhất trên toàn hệ thống.\n\nChúc bạn có những giờ phút học tập tràn đầy cảm hứng và bứt phá bảng vàng danh dự cùng VocaFlow! 🚀🎯`
      },
      'v0.10.10-33': {
        postId: 'official_update_v0_10_10_33',
        releaseTime: '2026-09-18T01:00:00.000Z',
        title: '👑 Nâng Cấp Quà Tặng Giới Thiệu +3 Ngày VocaVIP & Cơ Chế Khóa Bộ Từ VIP Hết Hạn (v0.10.10-33 Build 334)!',
        summary: 'Nâng cấp phần thưởng người được mời lên +3 ngày VocaVIP Hoàng Gia (người mời nhận +1 ngày), bổ sung cơ chế khóa tự động bộ từ VIP khi hết hạn thuê bao VIP và tối ưu giao diện VocaShop.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-33 (Build 334)!\n\n✨ Những điểm mới nổi bật:\n🎁 Nâng Cấp Quà Tặng Mã Giới Thiệu: Người được mời (tân thủ) khi nhập mã sẽ nhận ngay +3 Ngày VocaVIP Hoàng Gia (thay vì 1 ngày như trước); Người mời nhận +1 Ngày VocaVIP.\n🔒 Cơ Chế Tự Động Khóa Bộ Từ VIP Hết Hạn: Bảo vệ tối đa giá trị gói VocaVIP — các bộ từ VIP đã tải về sẽ tự động khóa và gắn huy hiệu cảnh báo khi gói VIP hết hạn, ngăn chặn truy cập học tập trái phép và tự động loại trừ khỏi hàng đợi ôn tập SM-2.\n🛍️ Tối Ưu Hóa Giao Diện VocaShop: Dọn dẹp các khối quy định cũ, mang lại trải nghiệm mua sắm và gia hạn VIP gọn gàng, thanh lịch và trực quan hơn.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ ổn định và tính nhất quán cao nhất trên toàn bộ hệ thống.\n\nChúc bạn có những giờ phút học tập hiệu quả và chinh phục kho tàng từ vựng đỉnh cao cùng VocaFlow! 🚀👑`
      },
      'v0.10.10-32': {
        postId: 'official_update_v0_10_10_32',
        releaseTime: '2026-09-18T00:15:00.000Z',
        title: '🐱 Tích Hợp VIP Cat Meme, Âm Thanh SFX & Đồng Bộ 7 Màn Hình Thiết Lập Học Tập (v0.10.10-32 Build 333)!',
        summary: 'Tích hợp đầy đủ phản ứng GIF mèo méo meo VIP và âm thanh SFX đúng/sai/bỏ qua cho 4 chế độ mở rộng (Writing, Cloze, Dictation, Translation), đồng bộ toàn diện bố cục và cơ chế Unified Balance v4 trên toàn bộ 7 màn hình thiết lập chế độ học tập.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-32 (Build 333)!\n\n✨ Những điểm mới nổi bật:\n🐱 Tích Hợp VIP Cat Meme Reactions: Thưởng thức phản ứng động GIF mèo méo meo hài hước khi hoàn thành câu đúng hoặc sai trong cả 4 chế độ mở rộng (Viết Câu, Điền Từ, Nghe Gõ Câu, Dịch Thuật).\n🔊 Âm Thanh SFX Trực Quan Sống Động: Kích hoạt âm thanh Correct, Wrong, Skip, Pop và Fireworks khi giải bài và tổng kết cho toàn bộ 4 chế độ mở rộng.\n⚖️ Đồng Bộ 7 Màn Hình Thiết Lập Chuẩn Unified Balance v4: Chuẩn hóa toàn diện giao diện và thông số 3 chế độ học cốt lõi (Quiz, Spelling, Speaking) và 4 chế độ mở rộng (Writing, Cloze, Dictation, Translation) với hệ số x1.0, x1.8, x2.8, x4.0 và thanh chọn số câu học 4 nút tinh tế.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ ổn định và tính nhất quán cao nhất trên mọi thiết bị.\n\nChúc bạn có những giờ phút học tập thật vui vẻ và tràn đầy cảm hứng cùng VocaFlow! 🚀🐱`
      },
      'v0.10.10-31': {
        postId: 'official_update_v0_10_10_31',
        releaseTime: '2026-09-17T23:55:00.000Z',
        title: '⚖️ Đột Phá Động Cơ Thưởng Thống Nhất Toàn Bộ 7 Chế Độ Học Unified Balance v4 (v0.10.10-31 Build 332)!',
        summary: 'Thống nhất công thức tính thưởng VoCoin chuẩn toán học xuyên suốt 7 chế độ học tập (Quiz, Spelling, Speaking, Dictation, Cloze, Translation, Writing), tối ưu trọng số nhận thức, hệ số cam kết hoàn thành chống trục lợi và tích hợp năng lượng não bộ.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-31 (Build 332)!\n\n✨ Những điểm mới nổi bật:\n⚖️ Động Cơ Thưởng Thống Nhất Unified Balance v4: Chuẩn hóa 100% công thức tính thưởng VoCoin xuyên suốt toàn bộ 7 chế độ học tập (Quiz x1.0, Spelling x1.3, Speaking x1.8, Dictation x2.4, Cloze x2.8, Translation x3.0, Writing x3.5).\n🧠 Trọng Số Nhận Thức Phản Ánh Nỗ Lực Não Bộ: Định giá phần thưởng công bằng tương xứng với độ khó nhận thức và năng lượng trí tuệ của từng phương pháp học.\n📈 Hàm Quy Mô Khối Lượng Tự Nhiên Phi Tuyến (Volume Scaling): Thưởng thêm liên tục theo số lượng câu/từ hoàn thành mà không tạo bước nhảy gãy khúc.\n🔒 Hệ Số Cam Kết Hoàn Thành Bậc 2 Chống Trục Lợi (Commitment Factor): Tính toán chuẩn xác tỷ lệ hoàn thành buổi học (r = done/total), trả thưởng xứng đáng khi kết thúc trọn vẹn và ngăn chặn triệt để hành vi thoát sớm săn thưởng ảo.\n⚡ Đồng Bộ Toàn Diện & Trải Nghiệm Mượt Mà: Tích hợp bảng xem trước thưởng khi thoát sớm và đồng bộ năng lượng tiếp thu não bộ an toàn trên đám mây.\n\nChúc bạn có những giờ phút học tập hiệu quả và chinh phục kho tàng VoCoin xứng đáng cùng VocaFlow! 🚀⚖️`
      },
      'v0.10.10-30': {
        postId: 'official_update_v0_10_10_30',
        releaseTime: '2026-09-17T23:30:00.000Z',
        title: '⚡ Ra Mắt Động Cơ Năng Lượng Não Bộ & Điều Tiết Lạm Phát VoCoin Trơn Tru (v0.10.10-30 Build 331)!',
        summary: 'Triển khai công thức Soft-Cap Logarit tự nhiên điều tiết tỷ lệ nhận VoCoin theo mức năng lượng tiếp thu não bộ hàng ngày mà không gây sụt giảm đột ngột hay điểm âm, đồng bộ huy hiệu năng lượng trên 7 chế độ học tập.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-30 (Build 331)!\n\n✨ Những điểm mới nổi bật:\n⚡ Động Cơ Năng Lượng Tiếp Thu Não Bộ (Brain Focus Energy Soft-Cap): Triển khai công thức Soft-Cap logarit tự nhiên trơn tru giúp điều hòa lượng VoCoin tích lũy khi học tập liên tục trong ngày, mô phỏng sinh động quy luật giảm dần sự tập trung của não bộ mà không bao giờ rơi về 0 hay điểm âm.\n🎯 Hằng Số Bão Hòa K Chuyên Biệt: Chuẩn hóa ngưỡng năng lượng cho người dùng Phổ thông (K = 350) và hội viên VocaVIP (K = 700) với mức tích lũy bền bỉ và ưu đãi vượt trội.\n🌟 Thuật Ngữ Thân Thiện & Tích Cực: Khung ngôn ngữ "Năng Lượng Tiếp Thu Não Bộ", tôn vinh nỗ lực học tập của người học.\n📊 Huy Hiệu Năng Lượng Trên 7 Chế Độ Học: Tự động hiển thị mức năng lượng tiếp thu thực tế trên màn hình tổng kết kết quả của toàn bộ 7 chế độ học tập khi vượt mốc học tập chuyên sâu trong ngày.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ tin cậy tuyệt đối cho toàn bộ số dư và sổ cái tài chính VoCoin.\n\nChúc bạn có những giờ phút học tập hiệu quả và tràn đầy năng lượng cùng VocaFlow! 🚀⚡`
      },
      'v0.10.10-29': {
        postId: 'official_update_v0_10_10_29',
        releaseTime: '2026-09-17T21:15:00.000Z',
        title: '💡 Đột Phá VocaHint Đa Tầng Luyện Dịch Song Phương & Gợi Ý Từ Phụ Ngữ Cảnh (v0.10.10-29 Build 330)!',
        summary: 'Nâng cấp toàn diện VocaHint trong Chế độ Luyện Dịch Song Phương: Tự động bóc tách và dịch nghĩa các từ vựng phụ trong câu, gợi ý cụm từ Collocation và khung dịch mở đầu tự nhiên, xóa bỏ hoàn toàn việc lặp lại từ trọng tâm đã có trên đề bài.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-29 (Build 330)!\n\n✨ Những điểm mới nổi bật:\n💡 Đột Phá VocaHint Đa Tầng Thông Minh (Translation Lab VIP β): Nâng cấp VocaHint thành công cụ trợ giúp đắc lực và thực chất cho người học dịch thuật. Khi mở gợi ý Tầng 1, hệ thống tự động bóc tách từ vựng phụ / từ khó khác trong câu (như shoplifters ➔ kẻ trộm đồ, employees ➔ nhân viên) kèm cụm từ kết hợp Collocation và cấu trúc ngữ pháp, không bao giờ lặp lại định nghĩa từ vựng trọng tâm đã hiện sẵn ở phần đề bài.\n🔗 Khung Dịch Mở Đầu Tự Nhiên (Tier 2 Framing): Tầng 2 gợi ý cụm từ mở đầu câu mượt mà theo cả 2 hướng Anh-Việt và Việt-Anh, giúp bạn định hình ngay lối diễn đạt bản xứ gãy gọn.\n🇻🇳 Bản Dịch Tham Khảo Chuẩn & Mẹo Trau Chuốt (Tier 3): Cung cấp toàn bộ câu dịch đối chiếu chuẩn mực để hoàn thiện kỹ năng chuyển ngữ.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ mượt mà và tin cậy tuyệt đối cho quá trình rèn luyện kỹ năng dịch thuật.\n\nChúc bạn có những giờ phút nâng cao kỹ năng dịch thuật tuyệt vời nhất cùng VocaFlow! 🚀🌐`
      },
      'v0.10.10-28': {
        postId: 'official_update_v0_10_10_28',
        releaseTime: '2026-09-17T18:30:00.000Z',
        title: '🌐 Đột Phá Gemini AI Sinh Câu Dịch Thuật & Hợp Nhất Thẻ Nhận Xét Chuẩn Xác (v0.10.10-28 Build 329)!',
        summary: 'Tích hợp Gemini Flash-Lite sinh trực tiếp 100% câu hỏi dịch thuật tự nhiên theo ngữ cảnh thực tế, xử lý lỗi thông minh với nút Thử Lại & Thoát, tinh gọn thẻ nhận xét Card 3 tích hợp nút nghe phát âm TTS và loại bỏ triệt để hộp gợi ý trùng lặp.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-28 (Build 329)!\n\n✨ Những điểm mới nổi bật:\n🧠 Đột Phá Gemini Flash-Lite Sinh Câu Hỏi Dịch Thuật Tự Nhiên: Trực tiếp gọi Gemini Flash-Lite tạo các câu văn phong phú, thực tế và giàu ngữ cảnh cho từng từ vựng (như flexitime, fatigue, conflict, v.v.), xóa bỏ hoàn toàn các mẫu câu tĩnh lặp lại vô vị dạng "Understanding the importance of this...".\n🛡️ Màn Hình Báo Lỗi Tinh Tế & Nút Thử Lại / Thoát: Trong trường hợp ngoại tuyến hoặc API gặp sự cố, hệ thống hiển thị màn hình thông báo rõ ràng kèm nút "🔄 Thử Lại" và "🚪 Thoát", không âm thầm sinh câu tĩnh sai lệch.\n✨ Hợp Nhất Gợi Ý Card 3 & Tích Hợp Âm Thanh TTS: Gộp trọn vẹn bản dịch đề xuất nâng cao (Polished Rewrite) và mẹo dịch thuật vào Card 3 kèm nút 🔊 Nghe phát âm chuẩn bản xứ, loại bỏ hoàn toàn hộp đề xuất thứ 4 trùng lặp gây rối mắt.\n⚡ Đồng Bộ Toàn Diện & Trải Nghiệm Mượt Mà: Đảm bảo độ mượt mà và tin cậy tuyệt đối cho quá trình rèn luyện kỹ năng dịch thuật.\n\nChúc bạn có những giờ phút nâng cao kỹ năng dịch thuật tuyệt vời nhất cùng VocaFlow! 🚀🌐`
      },
      'v0.10.10-27': {
        postId: 'official_update_v0_10_10_27',
        releaseTime: '2026-09-17T18:00:00.000Z',
        title: '🌐 Nâng Cấp Gemini Flash-Lite Chấm Dịch Thuật & Chuẩn Hóa Câu Ngữ Nghĩa (v0.10.10-27 Build 328)!',
        summary: 'Tích hợp mô hình Gemini Flash-Lite & Flash trực tiếp với đa luồng dự phòng API Key, nâng cấp câu đề xuất Polished Rewrite uyển chuyển bản xứ, phân loại mẫu câu chuẩn xác theo các nhóm từ vựng và khắc phục triệt để các câu dịch cứng nhắc.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-27 (Build 328)!\n\n✨ Những điểm mới nổi bật:\n🧠 Tích Hợp Động Cơ Gemini Flash-Lite & Flash Chấm Dịch Thuật: Hệ thống gọi trực tiếp Gemini API với danh sách khóa dự phòng và luân chuyển model tự động (gemini-3.5-flash-lite, gemini-3.1-flash-lite, gemini-2.5-flash-lite, gemini-3.8-flash, v.v.), phản hồi siêu tốc dưới 1.5s và lưu vết model hoạt động ổn định nhất.\n✍️ Bản Dịch Đề Xuất Polished Rewrite Uyển Chuyển & Chuẩn Bản Xứ: Nâng cấp chất lượng dịch đề xuất, không dịch thô từng từ mà trau chuốt thành các câu văn tiếng Việt và tiếng Anh mượt mà, giàu sắc thái và đúng ngữ cảnh giao tiếp thực tế.\n🌐 Chuẩn Hóa Toàn Diện Mẫu Câu Sinh Tự Động: Phân định rõ ràng các nhóm từ vựng (Xung đột/Thử thách, Công nghệ, Nhân cách, Học thuật, Kinh doanh, Đời sống), loại bỏ vĩnh viễn tình trạng ghép động từ/danh từ sai ngữ pháp hay gượng gạo.\n⚡ Trải Nghiệm Mượt Mà & Đồng Bộ Đám Mây: Đảm bảo độ tin cậy tuyệt đối cho quá trình luyện dịch song phương.\n\nChúc bạn có những giờ phút nâng cao kỹ năng dịch thuật mượt mà và tự nhiên nhất cùng VocaFlow! 🚀🌐`
      },
      'v0.10.10-26': {
        postId: 'official_update_v0_10_10_26',
        releaseTime: '2026-09-17T17:30:00.000Z',
        title: '🌐 Nâng Cấp AI Chấm Dịch Thuật & Sửa Triệt Để Sinh Câu Ngữ Cảnh (v0.10.10-26 Build 327)!',
        summary: 'Nâng cấp AI chấm bài dịch theo Độ Tương Đương Ngữ Nghĩa (Semantic Equivalence), tích hợp Hộp thoại Cảnh Báo Thoát Giữa Chừng kèm kết toán Balance v3, và chuẩn hóa 100% thuật toán sinh câu hỏi dịch thuật tự nhiên theo ngữ cảnh.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-26 (Build 327)!\n\n✨ Những điểm mới nổi bật:\n🧠 Nâng Cấp AI Chấm Bài Dịch Thuật (Semantic Equivalence): Chấm điểm công tâm theo độ tương đương ngữ nghĩa, độ trôi chảy và cấu trúc câu. Linh hoạt tuyệt đối với đại từ nhân xưng ("chúng tôi" / "chúng ta" / "nhóm mình"), trật tự từ tự nhiên và từ đồng nghĩa ngữ cảnh; loại bỏ hoàn toàn việc trừ điểm oan và cáo buộc "dịch word-by-word" khi người học dịch tự nhiên.\n🚪 Hộp Thoại Cảnh Báo Thoát Giữa Chừng: Bổ sung modal cảnh báo khi người học rời bài dịch dở dang, hiển thị tiến độ và kết toán điểm thưởng Balance v3 (Extended Lab β) an toàn trước khi chuyển màn hình.\n🌐 Sinh Câu Hỏi Ngữ Cảnh Tự Nhiên 100%: Tách lọc sạch sẽ các chú thích ngoặc từ điển (ví dụ "(Wi-Fi, Bluetooth)"), phân loại từ vựng vào 5 miền ngữ cảnh chuyên biệt (Công nghệ/Thiết bị, Nhân cách/Tư duy, Học thuật/Nghiên cứu, Công sở/Kinh doanh, Đời sống), xóa bỏ vĩnh viễn các câu ghép từ ngô nghê hoặc vô nghĩa.\n⚡ Đồng Bộ Toàn Diện & Trải Nghiệm Mượt Mà: Cập nhật hệ thống thông báo tím và đồng bộ dữ liệu phiên học an toàn.\n\nChúc bạn có những giờ phút luyện dịch thuật đỉnh cao và đầy hứng khởi cùng VocaFlow! 🚀🌐`
      },
      'v0.10.10-25': {
        postId: 'official_update_v0_10_10_25',
        releaseTime: '2026-09-17T17:00:00.000Z',
        title: '🌐 Ra Mắt Chế Độ Dịch Thuật Song Phương (Bidirectional Translation Lab VIP β) (v0.10.10-25 Build 326)!',
        summary: 'Chế độ Luyện Dịch Song Phương Anh - Việt và Việt - Anh (VIP β) với AI Gemini Flash chấm bài nghiêm khắc, 3 cấp độ thử thách, gợi ý VocaHint 3 tầng POS-aware, đồng bộ Sổ Tay Lỗi Sai và Dashboard tổng kết 5 ô chỉ số.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-25 (Build 326)!\n\n✨ Những điểm mới nổi bật:\n🌐 Chế Độ Học Tập Dịch Thuật Song Phương (Bidirectional Translation Lab VIP β): Chế độ học mở rộng thứ 4 độc quyền dành riêng cho VIP User, hỗ trợ 2 hướng dịch Anh ➔ Việt (Đọc hiểu ngữ cảnh và dịch mượt mà sang tiếng Việt) và Việt ➔ Anh (Chuyển ngữ chính xác ngữ pháp, từ vựng và thì sang tiếng Anh).\n🎯 3 Cấp Độ Thử Thách & Điểm Sàn Chuẩn Mực: Dễ (🟢 ≤10 từ, sàn 70đ, hệ số x1.2), Trung Bình (🟡 10-18 từ, sàn 80đ, hệ số x1.8), Khó (🔴 >18 từ câu phức học thuật, sàn 90đ, hệ số x2.4).\n🧠 AI Chấm Bài Nghiêm Khắc & Phân Tích Chuyên Sâu: Gemini Flash đánh giá chi tiết với 3 thẻ nhận xét (Điểm số & Tổng quan, Phân tích lỗi & Sắc thái ngữ nghĩa, Bản dịch đề xuất nâng cấp & Mẹo dịch), trừ điểm nghiêm khắc khi sai ngữ pháp, thì, mạo từ hoặc dịch thô.\n💡 VocaHint 3 Tầng & POS-Aware Clues: Tầng 1 (Cấu trúc câu & thì ngữ pháp), Tầng 2 (Từ khóa trọng tâm theo loại từ POS), Tầng 3 (Khung dịch / Gợi ý mở đầu).\n🏆 Dashboard Mừng Công 5 Ô Chỉ Số: Tỉ lệ đạt sàn, VoCoin nhận được, Điểm dịch TB, Trợ giúp đã dùng, Tổng thời gian kèm nút Luyện Lại Từ Chưa Đạt Sàn.\n📕 Đồng Bộ Sổ Tay Lỗi Sai: Tự động ghi nhận từ vựng chưa đạt điểm sàn vào Sổ Tay Lỗi Sai để rèn luyện lại sau phiên học.\n\nChúc bạn có những giờ phút nâng cao trình độ dịch thuật đỉnh cao cùng VocaFlow! 🚀🌐`
      },
      'v0.10.10-24': {
        postId: 'official_update_v0_10_10_24',
        releaseTime: '2026-09-17T16:00:00.000Z',
        title: '🎧 Nâng Cấp Toàn Diện Nghe Gõ Câu (VIP β) & Chuẩn Hóa Dashboard 5 Ô (v0.10.10-24 Build 325)!',
        summary: 'Bổ sung dịch nghĩa tiếng Việt 100% tự nhiên cho Nghe Gõ Câu, nâng cấp Modal Tổng Kết 5 ô chỉ số chuẩn Writing/Cloze, đồng bộ 2 chiều Sổ Tay Lỗi Sai từ mọi thiết bị, hiệu chỉnh 3 tầng VocaHint và làm sạch hoàn toàn tiếng Việt trong câu TTS.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-24 (Build 325)!\n\n✨ Những điểm mới nổi bật:\n🇻🇳 Bản Dịch Tiếng Việt Chuẩn Xác 100%: Toàn bộ câu mẫu và câu sinh tự động trong chế độ Nghe Gõ Câu đều sở hữu bản dịch tiếng Việt mượt mà, tự nhiên, xóa bỏ hoàn toàn các chuỗi tạm (placeholder).\n🏆 Modal Tổng Kết 5 Ô Chỉ Số Đẳng Cấp: Nâng cấp bảng mừng công sau bài nghe gõ với 5 ô chỉ số chuyên sâu (Tỉ lệ đạt sàn, VoCoin nhận được, Điểm nghe gõ TB, Trợ giúp đã dùng, Tổng thời gian) kèm banner luyện lại từ chưa đạt chuẩn.\n🔄 Đồng Bộ 2 Chiều Sổ Tay Lỗi Sai: Tối ưu thuật toán đồng bộ đám mây giúp các từ sai trên mọi thiết bị được giữ trọn vẹn và cập nhật ngay lập tức.\n💡 Tinh Chỉnh VocaHint 3 Tầng: Tầng 1 (Gợi ý ngữ nghĩa & loại từ không lộ nghĩa), Tầng 2 (Bản dịch tiếng Việt hoàn chỉnh), Tầng 3 (Khung chữ cái đầu).\n🧹 Làm Sạch Âm Thanh TTS: Loại bỏ triệt để các đoạn tiếng Việt trong ngoặc khi phát âm thanh tiếng Anh chuẩn qua Web Speech & Google TTS.\n\nChúc bạn có những giờ phút luyện nghe gõ câu thật hiệu quả và thú vị cùng VocaFlow! 🚀🎧`
      },
      'v0.10.10-23': {
        postId: 'official_update_v0_10_10_23',
        releaseTime: '2026-09-17T15:00:00.000Z',
        title: '✨ Viền Neon VIP Chạy Màu Cho Chế Độ Mở Rộng & Cảnh Báo Thoát Giữa Chừng (v0.10.10-23 Build 324)!',
        summary: 'Thêm hiệu ứng viền ánh sáng neon xoay tròn conic-gradient cho các nút Chế độ học mở rộng (β), tích hợp màn hình cảnh báo thoát giữa chừng kèm kết toán Balance v3 cho Điền Từ Cloze Test và Nghe Gõ Câu.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-23 (Build 324)!\n\n✨ Những điểm mới nổi bật:\n🌟 Viền Ánh Sáng Neon Xoay Tròn Đẳng Cấp: Toàn bộ các nút Chế độ học mở rộng (Viết Câu VIP β, Điền Từ VIP β, Nghe Gõ VIP β, Dịch Thuật β) được khoác lên lớp viền ánh sáng chạy màu neon xoay tròn liên tục phong cách VIP Deck và Huy hiệu trưng bày sang trọng.\n🚪 Màn Hình Cảnh Báo Thoát Giữa Chừng (Early Exit Modal): Bổ sung hộp thoại cảnh báo khi người học rời bài giữa chừng trong chế độ Điền Từ Cloze (β) và Nghe Gõ Câu (VIP β), hiển thị tiến độ và kết toán điểm thưởng/phạt chính xác theo chuẩn Balance v3 (Extended Lab β).\n⚡ Nâng Cao Trải Nghiệm & Ổn Định Dữ Liệu: Đảm bảo mọi tiến độ học tập dở dang đều được bảo lưu an toàn và kết toán công bằng trước khi chuyển trang.\n\nChúc bạn có những giờ phút học tập thú vị và tràn đầy năng lượng cùng VocaFlow! 🚀🌟`
      },
      'v0.10.10-22': {
        postId: 'official_update_v0_10_10_22',
        releaseTime: '2026-09-17T01:00:00.000Z',
        title: '🎧 Nâng cấp AI Chấm Nghe Gõ Câu (VIP β) & Cân Bằng Cloze Hint (v0.10.10-22 Build 323)!',
        summary: 'Tích hợp Gemini AI & Thuật toán Needleman-Wunsch chống lệch từ trong Nghe Gõ Câu, cập nhật hệ số điểm siêu khó (x3.6) và ẩn từ gợi ý, nâng cấp VocaHint 3 tầng đa dạng, cân bằng gợi ý VocaHint trong Điền Từ Cloze Test.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-22 (Build 323)!\n\n✨ Những điểm mới nổi bật:\n🧠 Trí Tuệ Nhân Tạo Gemini AI Chấm Điểm & Phân Tích Nghe Gõ Câu: Chấm điểm thông minh, không còn cứng nhắc. Đưa ra 3 thẻ nhận xét chuyên sâu: 👂 Phân tích bắt âm & từ nghe nhầm, ✍️ Ngữ pháp & cấu trúc câu, 💡 Mẹo luyện thính giác.\n🧬 Thuật Toán Đối Chiếu Chuỗi Needleman-Wunsch (Sequence Alignment): Khắc phục triệt để lỗi lệch dòng (index shift) khi gõ thừa hoặc thiếu từ, phân loại chính xác các từ đúng, sai chính tả nhẹ, sai từ, thiếu từ và thừa từ.\n🎯 Quy Chuẩn 4 Cấp Độ & Hệ Số Điểm Mới: Dễ (x1.2, hiện 1 từ), Trung Bình (x1.8, hiện 1 từ), Khó (x2.4, hiện 1-2 từ), Siêu Khó (x3.6, ẩn từ trọng tâm - thử thách 100% thính giác).\n💡 Nâng Cấp VocaHint Nghe Gõ Câu 3 Tầng: Dịch nghĩa toàn câu chuẩn xác 100%, cấu trúc ngữ pháp & từ khóa, và khung chữ cái đầu hỗ trợ tối đa khi gặp câu dài.\n🧩 Cân Bằng VocaHint Điền Từ Cloze Test: Tinh chỉnh gợi ý tập trung vào chức năng ngữ pháp và ngữ cảnh, loại bỏ gợi ý lộ chữ cái đầu để bảo toàn tính thử thách của bài đọc hiểu.\n🧹 Làm Sạch Giao Diện & Khắc Phục Lỗi Hiển Thị: Đảm bảo chuyển câu mượt mà, không còn lưu vết các khung kết quả cũ.\n\nChúc bạn có những giờ phút luyện nghe và gõ câu thật hiệu quả cùng VocaFlow! 🚀🎧`
      },
      'v0.10.10-21': {
        postId: 'official_update_v0_10_10_21',
        releaseTime: '2026-09-17T00:30:00.000Z',
        title: '🎧 Ra mắt Chế Độ Nghe Gõ Câu (VIP β) & Tối Ưu Mobile (v0.10.10-21 Build 322)!',
        summary: 'Chế độ Nghe Gõ Câu (Full Sentence Dictation VIP β) với điều tốc audio, giới hạn lượt nghe, đệm an toàn âm thanh 250ms, đồng bộ ví thực VocaHint/Skip, tự động đưa từ sai vào Sổ Tay Lỗi Sai và tối ưu hóa giao diện Deck Header cho thiết bị di động.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-21 (Build 322)!\n\n✨ Những điểm mới nổi bật:\n🎧 Chế Độ Nghe Gõ Câu (Full Sentence Dictation VIP β): Luyện kỹ năng Listening toàn diện với giọng đọc tự nhiên chuẩn Mỹ/Anh, hỗ trợ thanh trượt chỉnh tốc độ (0.5x - 1.25x), 4 cấp độ thử thách (Dễ, TB, Khó, Siêu Khó) và khóa cứng khi hết lượt nghe.\n⏱️ Đệm Âm Thanh An Toàn 250ms: Giúp khởi đầu câu nghe mượt mà, không bị nuốt âm đầu khi chuyển câu.\n📱 Tối Ưu Giao Diện Deck Header Cho Thiết Bị Màn Hình Hẹp (Vấn đề 20): Bố trí dạng lưới 2 cột gọn nhẹ giúp tiết kiệm hơn 60% không gian dọc, dành trọn màn hình cho danh sách từ vựng.\n📕 Tự Động Lưu Từ Sai Vào Sổ Tay Lỗi Sai: Mọi câu làm chưa đạt điểm sàn sẽ lập tức đưa từ gốc vào Sổ Tay Lỗi Sai để ôn luyện chuyên sâu.\n💰 Đồng Bộ Ví VocaHint & VocaSkip Thực Tế: Trừ trực tiếp và đồng bộ 2 chiều với Cloud.\n\nHãy trải nghiệm ngay tính năng Nghe Gõ Câu mới và chúc bạn có những giờ học bổ ích! 🚀📚`
      },
      'v0.10.10-20': {
        postId: 'official_update_v0_10_10_20',
        releaseTime: '2026-09-17T00:00:00.000Z',
        title: '🚀 Ra mắt VocaFlow v0.10.10-20 (Build 321)!',
        summary: 'Thanh điều hướng phân trang 2 trang chế độ học tập (4 Core Modes ↔ 4 Extended Modes β), Tái thiết kế giải thích ngữ pháp 3 tầng màu ô khuyết Cloze Test, và Tự động đăng bài định kỳ @official mỗi bản Build mới.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-20 (Build 321)!\n\n✨ Những điểm mới nổi bật:\n🗂️ Thanh Điều Hướng Phân Trang Chế Độ Học: Tách biệt gọn gàng giữa 4 Chế Độ Cốt Lõi (Luyện Nói, Auto Flashcard, Chính Tả, Trắc Nghiệm) và 4 Chế Độ Nâng Cao (Viết Câu VIP β, Điền Từ VIP β, Nghe Gõ Câu VIP β, Dịch Thuật VIP β) với nút mũi tên chuyển trang ⬅️/➡️ mượt mà.\n🎨 Tái Thiết Kế Thẻ Phân Tích 3 Tầng Màu Ô Khuyết: Bóc tách rõ ràng 3 thành phần (🏛️ Vị trí ngữ pháp, 🔗 Cụm từ/Collocation, 💡 Ngữ cảnh & Ý nghĩa) giúp người học nắm bắt bản chất ngữ liệu nhanh chóng và hứng thú.\n📢 Hệ Thống Đăng Bài Định Kỳ @official: Tự động cập nhật bài viết thông báo tính năng mới và phát thông báo tím sau mỗi bản cập nhật phần mềm.\n\nHãy trải nghiệm ngay phiên bản mới và cùng thảo luận bên dưới nhé! 🚀📚`
      },
      'v0.10.10-19': {
        postId: 'official_update_v0_10_10_19',
        releaseTime: '2026-09-16T23:30:00.000Z',
        title: '👑 Ra mắt VocaFlow v0.10.10-19 (Build 320)!',
        summary: 'Khóa VIP độc quyền Điền từ Cloze Test β, Nâng cấp Model Flash Gemini cho chế độ Khó & Siêu Khó, Quy tắc tối thiểu 5 từ vựng kèm AI mở rộng từ ngữ cảnh.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-19 (Build 320)!\n\n✨ Những điểm mới nổi bật:\n👑 Khóa VIP Độc Quyền Điền Từ Cloze Test β: Phân định Extended Learning Modes dành riêng cho VocaVIP.\n⚡ Model Flash Gemini Cao Cấp & Timeout 16s: Tăng tốc sinh đoạn văn đọc hiểu cho chế độ Khó & Siêu Khó, loại bỏ tình trạng chờ đợi quá lâu.\n🎯 Quy Tắc 5 Từ Tối Thiểu & AI Bổ Sung Từ Tự Động: Đảm bảo bài đọc và bài viết luôn có đủ dữ liệu phong phú.\n🌀 Vòng Xoay Đa Tầng Neon AI Spinner: Hiệu ứng trực quan chuyển động phát sáng khi AI đang soạn bài.\n\nChúc bạn có những giờ học tập hiệu quả cùng VocaFlow! 🌟`
      },
      'v0.10.10-18': {
        postId: 'official_update_v0_10_10_18',
        releaseTime: '2026-09-16T16:00:00.000Z',
        title: '🧩 Hoàn thiện Điền Từ Cloze Test β & Sổ Tay Lỗi Sai (v0.10.10-18)!',
        summary: 'Ghi nhận từ làm sai vào Sổ Tay Lỗi Sai, Mở khóa Cloze trong Hàng Đợi Ôn Tập, Modal tổng kết 5-Tile Dashboard chuẩn mực.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-18!\n\n✨ Những điểm mới nổi bật:\n📕 Tự động ghi nhận các ô khuyết điền sai vào Sổ Tay Lỗi Sai để ôn tập lại sau.\n🔔 Mở khóa tính năng Điền Từ (β) ngay trong Hàng Đợi Ôn Tập Hôm Nay.\n📊 Modal tổng kết hoàn thành bài học chuẩn 5-Tile Dashboard chuyên nghiệp.\n\nHãy trải nghiệm và nâng cao kỹ năng đọc hiểu nhé! 🚀`
      },
      'v0.10.10-17': {
        postId: 'official_update_v0_10_10_17',
        releaseTime: '2026-09-16T15:00:00.000Z',
        title: '🚀 Tối ưu Cloze Test β & Chấm Điểm Song Hành (v0.10.10-17)!',
        summary: 'Đồng bộ Ví VocaHint/Skip, Chấm điểm song hành giao hoán "and/or", Đánh dấu màu đỏ/xanh trực quan.',
        content: `🎉 Bản cập nhật VocaFlow v0.10.10-17 mang đến những cải tiến vượt bậc:\n✨ Thuật toán ghép cặp song hành thông minh cho các cặp từ nối bởi and/or.\n🎨 Đánh dấu màu đỏ/xanh trực quan trên đoạn văn kèm đối chiếu đáp án.\n💰 Đồng bộ số lượng gợi ý và bỏ qua từ Ví thực tế.\n\nCùng khám phá ngay! 💫`
      },
      'v0.10.10-14': {
        postId: 'official_update_v0_10_10_14',
        releaseTime: '2026-09-14T18:00:00.000Z',
        title: '🎉 Ra mắt VocaFlow v0.10.10-14!',
        summary: 'Bình luận đa cấp, Trạng thái online, Mention @ thông minh, Realtime Notifications.',
        content: `🎉 Chào mừng bạn đến với bản cập nhật VocaFlow v0.10.10-14!\n\n✨ Những điểm mới nổi bật:\n💬 Bình Luận Đa Cấp & Quản Lý Bình Luận: Thụt lề câu trả lời trực quan như Facebook, hỗ trợ Sửa & Xóa bình luận của bản thân.\n🟢 Trạng Thái Hoạt Động (Online Status): Thể hiện trạng thái Đang hoạt động & Thời gian online gần nhất trong Hồ Sơ Cá Nhân.\n🏷️ Tag Mention @ Thông Minh: Gợi ý autocomplete @followers, @official và bạn bè.\n⚡ Thông Báo Realtime Tức Thì: Nhận thông báo tương tác, bình luận ngay lập tức.\n\nHãy trải nghiệm ngay và cùng chia sẻ cảm nghĩ nhé! 🚀`
      }
    };
    window.VOCAFLOW_OFFICIAL_RELEASES_REGISTRY = VOCAFLOW_OFFICIAL_RELEASES_REGISTRY;

    const VOCAFLOW_OFFICIAL_VERSION_KEY = 'v0.10.10-20';
    const VOCAFLOW_OFFICIAL_POST_ID = 'official_update_v0_10_10_20';
    const VOCAFLOW_OFFICIAL_RELEASE_TIME = '2026-09-17T00:00:00.000Z';

    function getActiveSpecialEventInfo() {
      const now = new Date();
      const d = now.getDate();
      const m = now.getMonth() + 1;
      const y = now.getFullYear();

      // 1. Creator Birthday: 10/08 -> EXACTLY 25% OFF
      if (d === 10 && m === 8) {
        return {
          eventId: `creator_birthday_${y}`,
          title: `🎂 MỪNG SINH NHẬT TÁC GIẢ IAMJULIES (10/08)!`,
          discountPct: 25,
          content: `🎂 Hôm nay là ngày 10/08 - Sinh nhật của tác giả sáng lập VocaFlow (@iamjulies)!\n\n🎁 Tri ân toàn bộ cộng đồng học viên:\n✨ GIẢM NGAY 25% cho toàn bộ Cửa Hàng VocaShop và Nâng Cấp VocaVIP!\n✨ Thưởng x2 VoCoin cho tất cả các phiên Luyện Nói & Luyện Viết trong ngày hôm nay!\n\nChúc các bạn một ngày học tập tràn đầy cảm hứng và bứt phá vốn từ vựng nhé! 🎉🚀`
        };
      }

      // 2. Double Days: 1/1, 2/2, 3/3, 4/4, 5/5, 6/6, 7/7, 8/8, 9/9, 10/10, 11/11, 12/12
      if (d === m) {
        const seedPct = 15 + ((d * 7 + m * 13) % 11); // 15..25%
        return {
          eventId: `double_day_${d}_${m}_${y}`,
          title: `🔥 SIÊU SALE NGÀY ĐÔI ${d}/${m}!`,
          discountPct: seedPct,
          content: `🔥 Sự kiện Siêu Sale Ngày Đôi ${d}/${m} đã chính thức bùng nổ trên toàn hệ thống VocaFlow!\n\n🛍️ Ưu đãi đặc biệt trong hôm nay:\n✨ Giảm giá ${seedPct}% toàn bộ vật phẩm trong Cửa Hàng VocaShop & Gói Hội Viên VocaVIP.\n✨ Cơ hội mở khóa danh hiệu và nhân đôi điểm tích lũy VoCoin khi hoàn thành chuỗi Flow ngày hôm nay.\n\nHãy vào VocaShop nhận ưu đãi và bắt đầu chuỗi học ngay thôi nào! 🚀💎`
        };
      }

      // 3. Special Vietnamese & International Holidays
      // 3.1 Valentine's Day (14/02)
      if (d === 14 && m === 2) {
        return {
          eventId: `valentine_${y}`,
          title: `💖 MỪNG NGÀY LỄ TÌNH NHÂN VALENTINE (14/02)!`,
          discountPct: 20,
          content: `💖 Chúc toàn thể cộng đồng VocaFlow một mùa Valentine thật ngọt ngào, hạnh phúc và tràn đầy yêu thương!\n\n🎁 Quà tặng Valentine từ @official:\n✨ Giảm giá 20% VocaVIP & Cửa Hàng VocaShop.\n✨ Tặng ngay biểu tượng trái tim tình bạn khi tương tác bài viết cộng đồng.\n\nHãy dành tình yêu cho việc học mỗi ngày bạn nhé! 💕📖`
        };
      }

      // 3.2 International Women's Day (08/03)
      if (d === 8 && m === 3) {
        return {
          eventId: `womens_day_0803_${y}`,
          title: `🌸 CHÚC MỪNG NGÀY QUỐC TẾ PHỤ NỮ (08/03)!`,
          discountPct: 20,
          content: `🌸 VocaFlow xin gửi lời chúc tốt đẹp nhất, rạng rỡ nhất tới một nửa thế giới xinh đẹp nhân ngày Quốc Tế Phụ Nữ 8/3!\n\n🎁 Ưu đãi ngày hội phái đẹp:\n✨ Giảm 20% toàn bộ gói Hội Viên VocaVIP và VocaShop.\n✨ Tôn vinh các tấm gương học tập xuất sắc trên Bảng Vàng danh dự.\n\nChúc các bạn nữ luôn tự tin, tỏa sáng và thành công trên mọi nẻo đường! 🌷✨`
        };
      }

      // 3.3 Reunification & Labor Day (30/04 - 01/05)
      if ((d === 30 && m === 4) || (d === 1 && m === 5)) {
        return {
          eventId: `holiday_3004_0105_${y}`,
          title: `🇻🇳 MỪNG ĐẠI LỄ 30/4 & QUỐC TẾ LAO ĐỘNG 1/5!`,
          discountPct: 20,
          content: `🇻🇳 Chào mừng Kỷ niệm Ngày Giải phóng Miền Nam 30/4 & Ngày Quốc Tế Lao Động 1/5!\n\n🎉 Kỳ nghỉ lễ tuyệt vời cùng VocaFlow:\n✨ Ưu đãi giảm giá 20% Cửa Hàng VocaShop & VocaVIP.\n✨ Giữ vững chuỗi Flow Streak học tập rảnh tay cùng Auto Flashcard & Luyện Nói.\n\nChúc bạn và gia đình có một kỳ nghỉ lễ ngập tràn niềm vui và an toàn! 🎊🇻🇳`
        };
      }

      // 3.4 Vietnamese National Day (02/09)
      if (d === 2 && m === 9) {
        return {
          eventId: `national_day_0209_${y}`,
          title: `🇻🇳 CHÀO MỪNG NGÀY QUỐC KHÁNH VIỆT NAM (02/09)!`,
          discountPct: 20,
          content: `🇻🇳 Nhiệt liệt chào mừng Ngày Quốc Khánh Nước Cộng Hòa Xã Hội Chủ Nghĩa Việt Nam 2/9!\n\n⭐️ Tự hào nâng tầm tri thức Việt cùng VocaFlow:\n✨ Đại tiệc tri ân: Giảm ngay 20% gói Hội Viên VocaVIP & Cửa Hàng VocaShop.\n✨ Thêm năng lượng học tập cùng các bộ từ vựng chuẩn quốc tế.\n\nChúc toàn thể người dùng kỳ nghỉ lễ Quốc Khánh rộn rã cờ hoa và ý nghĩa! 🎆🇻🇳`
        };
      }

      // 3.5 Vietnamese Women's Day (20/10)
      if (d === 20 && m === 10) {
        return {
          eventId: `vietnam_womens_day_2010_${y}`,
          title: `💐 CHÚC MỪNG NGÀY PHỤ NỮ VIỆT NAM (20/10)!`,
          discountPct: 20,
          content: `💐 VocaFlow xin gửi những lời chúc thân thương, xinh đẹp và hạnh phúc nhất tới toàn thể các bà, các mẹ, các chị và các bạn gái nhân ngày Phụ Nữ Việt Nam 20/10!\n\n🎁 Siêu ưu đãi ngày 20/10:\n✨ Giảm giá 20% VocaVIP & Toàn bộ gian hàng VocaShop.\n✨ Chúc các bạn luôn giữ vững ngọn lửa đam mê học từ vựng mỗi ngày! 🌺💖`
        };
      }

      // 3.6 Halloween (31/10)
      if (d === 31 && m === 10) {
        return {
          eventId: `halloween_${y}`,
          title: `🎃 LỄ HỘI HALLOWEEN - TRICK OR TREAT!`,
          discountPct: 20,
          content: `🎃 Happy Halloween! Cùng hòa mình vào không khí đêm hội hóa trang ma mị đầy thú vị cùng VocaFlow!\n\n🍬 Kẹo ngọt ưu đãi Halloween:\n✨ Giảm giá 20% toàn bộ Cửa Hàng VocaShop & Nâng Cấp VocaVIP.\n✨ Săn điểm VoCoin cực đã với các thử thách Luyện Nói và Luyện Viết rùng rợn.\n\nChúc bạn có một đêm Halloween vui vẻ và không bỏ quên chuỗi Flow nhé! 👻🦇`
        };
      }

      // 3.7 Vietnamese Teacher's Day (20/11)
      if (d === 20 && m === 11) {
        return {
          eventId: `teachers_day_2011_${y}`,
          title: `🎓 TRI ÂN NGÀY NHÀ GIÁO VIỆT NAM (20/11)!`,
          discountPct: 20,
          content: `🎓 Nhân ngày Nhà Giáo Việt Nam 20/11, VocaFlow xin bày tỏ lòng tri ân sâu sắc nhất tới tất cả các thầy cô giáo, những người lái đò thầm lặng trên con đường truyền trao tri thức!\n\n🎁 Món quà tri ân từ VocaFlow:\n✨ Giảm 20% gói Hội Viên VocaVIP & Cửa Hàng VocaShop.\n✨ Tặng thêm điểm cống hiến cho các tác giả biên soạn VocaDeck xuất sắc.\n\nKính chúc quý thầy cô luôn dồi dào sức khỏe, hạnh phúc và nhiệt huyết! 💐📖`
        };
      }

      // 3.8 Christmas (24/12 - 25/12)
      if ((d === 24 || d === 25) && m === 12) {
        return {
          eventId: `christmas_${y}`,
          title: `🎄 CHÚC MỪNG GIÁNG SINH - MERRY CHRISTMAS!`,
          discountPct: 25,
          content: `🎄 Merry Christmas! VocaFlow kính chúc toàn thể các bạn học viên một mùa Giáng Sinh an lành, ấm áp và tràn ngập niềm vui bên gia đình và người thân!\n\n🎅 Quà tặng Giáng Sinh từ Ông Già Noel VocaFlow:\n✨ ĐẠI TIỆC SALE GIẢM 25% VocaVIP & Toàn Bộ Cửa Hàng VocaShop!\n✨ Không khí lễ hội rực rỡ chào đón năm mới.\n\nChúc bạn có những phút giây học tập thật tuyệt vời trong mùa đông ấm áp này! ❄️🎁🌟`
        };
      }

      return null;
    }
    window.getActiveSpecialEventInfo = getActiveSpecialEventInfo;

    async function checkAndSeedOfficialEventPosts() {
      const eventInfo = getActiveSpecialEventInfo();
      if (!eventInfo) return;

      const eventPostId = `official_event_${eventInfo.eventId}`;
      const seededKey = `vocaflow_seeded_event_${eventInfo.eventId}`;
      const notifiedKey = `vocaflow_notified_event_${eventInfo.eventId}`;

      const now = new Date();
      const eventStartTimestamp = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0).toISOString();

      let existingEventPost = null;
      if (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) {
        existingEventPost = communityPosts.find(p => p && p.id === eventPostId);
      }

      const eventPostObj = {
        id: eventPostId,
        isOfficialEvent: true,
        authorUid: 'official',
        authorName: 'VocaFlow Chuẩn',
        authorHandle: 'official',
        authorAvatar: 'icons/vocaflow_official_avatar.png',
        authorVip: true,
        authorVipTier: 'diamond',
        content: `${eventInfo.title}\n\n${eventInfo.content}`,
        image: null,
        likesCount: existingEventPost?.likesCount || 288,
        commentsCount: existingEventPost?.commentsCount || 0,
        likes: existingEventPost?.likes || {},
        comments: existingEventPost?.comments || {},
        createdAt: existingEventPost?.createdAt || eventStartTimestamp,
        updatedAt: eventStartTimestamp,
        type: 'community',
        tags: ['event', 'sale', 'official', eventInfo.eventId]
      };

      if (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) {
        const existingIdx = communityPosts.findIndex(p => p && p.id === eventPostId);
        if (existingIdx === -1) {
          communityPosts.unshift(eventPostObj);
        } else {
          communityPosts[existingIdx] = {
            ...eventPostObj,
            createdAt: communityPosts[existingIdx].createdAt || eventStartTimestamp,
            likes: communityPosts[existingIdx].likes || {},
            comments: communityPosts[existingIdx].comments || {}
          };
        }
        try {
          localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
        } catch (e) {}
      }

      if (!localStorage.getItem(seededKey)) {
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
          const authParam = token ? `?auth=${token}` : '';
          fetch(`${rtdbUrl}/community_posts/${eventPostId}.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventPostObj)
          }).then(() => {
            localStorage.setItem(seededKey, 'true');
          }).catch(() => {});
        } catch (e) {}
      }

      if (!localStorage.getItem(notifiedKey)) {
        const notifId = `notif_${eventPostId}`;
        const eventNotif = {
          id: notifId,
          type: 'OFFICIAL_ANNOUNCEMENT',
          actionType: 'VIEW_COMMUNITY_POST',
          title: '⭐ VocaFlow Official',
          message: `🎉 ${eventInfo.title} Khám phá ngay ưu đãi đặc biệt trong hôm nay!`,
          authorHandle: 'official',
          authorName: 'VocaFlow Chuẩn',
          authorUid: 'official',
          postId: eventPostId,
          isSpecialGlowing: true,
          timestamp: eventStartTimestamp,
          isRead: false
        };

        if (typeof userNotifications !== 'undefined' && Array.isArray(userNotifications)) {
          const hasNotif = userNotifications.some(n => n.id === notifId || (n.postId === eventPostId));
          if (!hasNotif) {
            userNotifications.unshift(eventNotif);
            try {
              localStorage.setItem('vocaflow_notifications', JSON.stringify(userNotifications));
            } catch (e) {}
            if (typeof updateNotificationsUI === 'function') updateNotificationsUI();
            if (typeof renderNotificationsList === 'function') renderNotificationsList();
          }
        }

        if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
          try {
            const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
            const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
            const authParam = token ? `?auth=${token}` : '';
            fetch(`${rtdbUrl}/users/${currentUser.uid}/notifications/${notifId}.json${authParam}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(eventNotif)
            }).catch(() => {});
          } catch (e) {}
        }

        localStorage.setItem(notifiedKey, 'true');
      }
    }
    window.checkAndSeedOfficialEventPosts = checkAndSeedOfficialEventPosts;

    async function checkAndSeedOfficialUpdatePost() {
      // Also seed any active special sale/holiday events
      checkAndSeedOfficialEventPosts();

      const currentVerKey = (typeof VOCAFLOW_APP_VERSION !== 'undefined') ? VOCAFLOW_APP_VERSION : 'v0.10.10-20';
      const releases = VOCAFLOW_OFFICIAL_RELEASES_REGISTRY || {};
      const verKeys = Object.keys(releases);

      // Iterate through registered versions (newest first)
      for (const verKey of verKeys) {
        const rel = releases[verKey];
        if (!rel) continue;

        const postId = rel.postId || `official_update_${verKey.replace(/[^a-zA-Z0-9_]/g, '_')}`;
        const releaseTime = rel.releaseTime || new Date().toISOString();
        const seededPostKey = `vocaflow_seeded_post_${verKey}`;
        const notifiedKey = `vocaflow_notified_${verKey}`;

        let existingPost = null;
        if (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) {
          existingPost = communityPosts.find(p => p && (p.id === postId || p.targetVersion === verKey));
        }

        const officialPostObj = {
          id: postId,
          targetVersion: verKey,
          isOfficialUpdate: true,
          authorUid: 'official',
          authorName: 'VocaFlow Chuẩn',
          authorHandle: 'official',
          authorAvatar: 'icons/vocaflow_official_avatar.png',
          authorVip: true,
          authorVipTier: 'diamond',
          content: rel.content,
          image: null,
          likesCount: existingPost?.likesCount || (verKey === currentVerKey ? 288 : 150),
          commentsCount: existingPost?.commentsCount || 0,
          likes: existingPost?.likes || {},
          comments: existingPost?.comments || {},
          createdAt: existingPost?.createdAt || releaseTime,
          updatedAt: releaseTime,
          type: 'community',
          tags: ['update', 'official', verKey]
        };

        // 1. Ensure Post is in communityPosts array & cache
        if (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) {
          const existingIdx = communityPosts.findIndex(p => p && (p.id === postId || p.targetVersion === verKey));
          if (existingIdx === -1) {
            if (verKey === currentVerKey) {
              communityPosts.unshift(officialPostObj);
            } else {
              communityPosts.push(officialPostObj);
            }
          } else {
            communityPosts[existingIdx] = {
              ...officialPostObj,
              createdAt: communityPosts[existingIdx].createdAt || releaseTime,
              likes: communityPosts[existingIdx].likes || {},
              comments: communityPosts[existingIdx].comments || {}
            };
          }
        }

        // 2. Push to RTDB in background if online & not yet flagged
        if (!localStorage.getItem(seededPostKey)) {
          try {
            const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
            const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
            const authParam = token ? `?auth=${token}` : '';
            fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(officialPostObj)
            }).then(() => {
              localStorage.setItem(seededPostKey, 'true');
            }).catch(() => {});
          } catch (e) {}
        }

        // 3. Dispatch Purple Glowing Notification for active version
        if (verKey === currentVerKey && !localStorage.getItem(notifiedKey)) {
          const notifId = `notif_official_${verKey.replace(/[^a-zA-Z0-9_]/g, '_')}`;
          const officialNotif = {
            id: notifId,
            type: 'OFFICIAL_ANNOUNCEMENT',
            actionType: 'VIEW_COMMUNITY_POST',
            title: '⭐ VocaFlow Official',
            message: `🚀 Bản cập nhật mới ${verKey} đã ra mắt! ${rel.summary || 'Khám phá ngay các tính năng học tập mới!'}`,
            authorHandle: 'official',
            authorName: 'VocaFlow Chuẩn',
            authorUid: 'official',
            postId: postId,
            isSpecialGlowing: true,
            timestamp: releaseTime,
            isRead: false
          };

          if (typeof userNotifications !== 'undefined' && Array.isArray(userNotifications)) {
            const hasNotif = userNotifications.some(n => n.id === notifId || (n.postId === postId));
            if (!hasNotif) {
              userNotifications.unshift(officialNotif);
              try {
                localStorage.setItem('vocaflow_notifications', JSON.stringify(userNotifications));
              } catch (e) {}
              if (typeof updateNotificationsUI === 'function') updateNotificationsUI();
              if (typeof renderNotificationsList === 'function') renderNotificationsList();
            }
          }

          if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
            try {
              const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
              const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
              const authParam = token ? `?auth=${token}` : '';
              fetch(`${rtdbUrl}/users/${currentUser.uid}/notifications/${notifId}.json${authParam}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(officialNotif)
              }).catch(() => {});
            } catch (e) {}
          }

          localStorage.setItem(notifiedKey, 'true');
        }
      }

      if (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) {
        try {
          localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
        } catch (e) {}
      }
    }
    window.checkAndSeedOfficialUpdatePost = checkAndSeedOfficialUpdatePost;

    // =========================================================================
    // COMMUNITY CENTER & PROFILE COMMUNITY CONTROLLERS (v0.10.9-63)
    // =========================================================================

    function openCommunityCenter(filter = 'all') {
      communityCenterCurrentFilter = filter || 'all';
      updateCommunityCenterFilterPillsUI();
      openModal('modal-community-center');
      if (typeof initGlobalVipRegistry === 'function') initGlobalVipRegistry();
      checkAndSeedOfficialUpdatePost();
      fetchAndRenderCommunityCenterFeed();
      if (typeof updateAppUrlRoute === 'function') {
        updateAppUrlRoute('/communitycenter', 'Trung Tâm Cộng Đồng - VocaFlow');
      }
    }
    window.openCommunityCenter = openCommunityCenter;

    function updateCommunityCenterFilterPillsUI() {
      ['all', 'following', 'my', 'has_image', 'achievement'].forEach(f => {
        const btn = document.getElementById('cc-filter-' + f);
        if (btn) {
          if (f === communityCenterCurrentFilter) {
            btn.classList.add('active-pill');
            btn.style.background = '#6366f1';
            btn.style.color = '#fff';
          } else {
            btn.classList.remove('active-pill');
            btn.style.background = 'var(--surface-elevated)';
            btn.style.color = 'var(--text-muted)';
          }
        }
      });
    }
    window.updateCommunityCenterFilterPillsUI = updateCommunityCenterFilterPillsUI;

    function filterCommunityCenterFeed(filter) {
      communityCenterCurrentFilter = filter;
      updateCommunityCenterFilterPillsUI();
      renderCommunityCenterFeed();
    }
    window.filterCommunityCenterFeed = filterCommunityCenterFeed;

    let lastCommunityCenterFetchTime = 0;
    async function fetchAndRenderCommunityCenterFeed(force = false) {
      if (typeof initGlobalVipRegistry === 'function') initGlobalVipRegistry();
      checkAndSeedOfficialUpdatePost();
      const container = document.getElementById('community-center-posts-container');
      if (!container) return;

      const compAv = document.getElementById('community-center-composer-avatar');
      if (compAv) {
        compAv.innerHTML = renderAvatarHtml(getUserAvatar() || currentUser?.displayName || '👤', 38, 16);
      }

      const isCacheValid = !force && communityPosts.length > 0 && (Date.now() - lastCommunityCenterFetchTime < 300000);
      if (!isCacheValid) {
        if (communityPosts.length === 0) {
          container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">⏳ Đang tải bảng tin cộng đồng...</div>';
        }
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6000);
          const res = await fetch(`${rtdbUrl}/community_posts.json?orderBy="$key"&limitToLast=50`, { signal: controller.signal });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            if (data && typeof data === 'object') {
              communityPosts = Object.values(data).filter(p => p && p.id);
              checkAndSeedOfficialUpdatePost();
              communityPosts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
              localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
              lastCommunityCenterFetchTime = Date.now();
            } else {
              communityPosts = [];
              checkAndSeedOfficialUpdatePost();
              lastCommunityCenterFetchTime = Date.now();
            }
          }
        } catch (err) {
          console.warn('Community center feed load error, fallback to cache:', err);
          const cached = localStorage.getItem('vocaflow_community_posts_cache');
          if (cached) {
            try { communityPosts = JSON.parse(cached); } catch (e) {}
          }
          checkAndSeedOfficialUpdatePost();
        }
      }

      renderCommunityCenterFeed();
    }
    window.fetchAndRenderCommunityCenterFeed = fetchAndRenderCommunityCenterFeed;

    async function fetchAndRenderCommunityFeed(force = false) {
      const container = document.getElementById('community-posts-container');
      if (!container) return;

      const compAv = document.getElementById('community-composer-avatar');
      if (compAv) {
        compAv.innerHTML = renderAvatarHtml(getUserAvatar() || currentUser?.displayName || '👤', 38, 16);
      }

      const isCacheValid = !force && communityPosts.length > 0 && (Date.now() - lastCommunityCenterFetchTime < 300000);
      if (!isCacheValid) {
        if (communityPosts.length === 0) {
          container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">⏳ Đang tải bài viết của bạn...</div>';
        }
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6000);
          const res = await fetch(`${rtdbUrl}/community_posts.json?orderBy="$key"&limitToLast=50`, { signal: controller.signal });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            if (data && typeof data === 'object') {
              communityPosts = Object.values(data).filter(p => p && p.id);
              communityPosts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
              localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
              lastCommunityCenterFetchTime = Date.now();
            } else {
              communityPosts = [];
              lastCommunityCenterFetchTime = Date.now();
            }
          }
        } catch (err) {
          console.warn('Community feed load error, fallback to cache:', err);
          const cached = localStorage.getItem('vocaflow_community_posts_cache');
          if (cached) {
            try { communityPosts = JSON.parse(cached); } catch (e) {}
          }
        }
      }

      renderCommunityFeed();
    }
    window.fetchAndRenderCommunityFeed = fetchAndRenderCommunityFeed;

    function updateCommunityFilterPillsUI() {
      // Legacy wrapper
      updateCommunityCenterFilterPillsUI();
    }
    window.updateCommunityFilterPillsUI = updateCommunityFilterPillsUI;

    function filterCommunityFeed(filter) {
      // If legacy call passes 'mine', just render local feed; else forward to Community Center
      if (filter === 'mine') {
        renderCommunityFeed();
      } else {
        openCommunityCenter(filter);
      }
    }
    window.filterCommunityFeed = filterCommunityFeed;

    // Helper functions for author and comment resolution (v0.10.10-54 Realtime User Metadata Matcher)
    function getLiveUserRegistryEntry(uid, name = '', handle = '') {
      const cleanName = (name || '').trim().toLowerCase();
      const cleanHandle = (handle || '').trim().toLowerCase().replace(/^@/, '');

      // 1. Current logged-in user takes absolute priority
      if (currentUser && (
        (uid && currentUser.uid === uid) ||
        (cleanHandle && currentUser.username && currentUser.username.toLowerCase() === cleanHandle) ||
        (cleanName && currentUser.displayName && currentUser.displayName.trim().toLowerCase() === cleanName)
      )) {
        const myWardrobe = (typeof getEquippedWardrobe === 'function' ? getEquippedWardrobe() : null) || currentUser.equippedWardrobe || (currentUser.profile && currentUser.profile.equippedWardrobe) || { frame: 'default', nameEffect: 'default', title: 'default' };
        const myIsVip = typeof isUserVip === 'function' ? isUserVip() : !!currentUser.isVip;
        const myVipTier = (typeof getUserVipTier === 'function') ? getUserVipTier() : (currentUser.vipTier || 'none');
        return {
          uid: currentUser.uid,
          displayName: currentUser.displayName || name || 'Flower',
          username: currentUser.username || handle || 'user',
          avatar: (typeof getUserAvatar === 'function' ? getUserAvatar() : null) || currentUser.avatar || currentUser.photoURL,
          equippedWardrobe: myWardrobe,
          isVip: myIsVip,
          vipTier: myVipTier
        };
      }

      // 2. Active Public Profile Author (if currently opened/viewed)
      if (typeof currentPublicProfileAuthor !== 'undefined' && currentPublicProfileAuthor && (
        (uid && (currentPublicProfileAuthor.targetUid === uid || currentPublicProfileAuthor.uid === uid)) ||
        (cleanHandle && currentPublicProfileAuthor.resolvedHandle && currentPublicProfileAuthor.resolvedHandle.toLowerCase() === cleanHandle) ||
        (cleanName && currentPublicProfileAuthor.resolvedName && currentPublicProfileAuthor.resolvedName.trim().toLowerCase() === cleanName)
      )) {
        return {
          uid: currentPublicProfileAuthor.targetUid || currentPublicProfileAuthor.uid || uid,
          displayName: currentPublicProfileAuthor.resolvedName || name,
          username: currentPublicProfileAuthor.resolvedHandle || handle,
          avatar: currentPublicProfileAuthor.resolvedAvatar,
          equippedWardrobe: currentPublicProfileAuthor.targetWardrobe || currentPublicProfileAuthor.equippedWardrobe || null,
          isVip: typeof isAuthorVipUser === 'function' ? isAuthorVipUser(uid, currentPublicProfileAuthor.resolvedName) : false,
          vipTier: currentPublicProfileAuthor.vipTier || (typeof getAuthorVipTier === 'function' ? getAuthorVipTier(uid, currentPublicProfileAuthor.resolvedName) : 'none')
        };
      }

      // 3. Official account matcher
      const isOfficial = uid === 'official' || cleanHandle === 'official' || cleanName === 'vocaflow chuẩn' || cleanName === 'vocaflow official' || cleanName === 'vocaflow vocavip official' || cleanName === 'official' || cleanName.includes('vocaflow chuẩn') || cleanName.includes('vocaflow official');
      if (isOfficial) {
        return {
          uid: 'official',
          displayName: 'VocaFlow Chuẩn',
          username: 'official',
          avatar: 'icons/vocaflow_official_avatar.png',
          equippedWardrobe: { frame: 'mythic', nameEffect: 'mythic', title: 'lv50' },
          isVip: true,
          vipTier: 'diamond'
        };
      }

      // 4. Global VIP Registries & Admin Students
      const reg = (typeof globalVipRegistry !== 'undefined' ? globalVipRegistry : window.globalVipRegistry) || {};
      const nameMap = (typeof globalVipRegistryNameMap !== 'undefined' ? globalVipRegistryNameMap : window.globalVipRegistryNameMap) || {};

      if (uid && reg[uid]) {
        const item = reg[uid];
        return {
          ...item,
          equippedWardrobe: item.equippedWardrobe || (item.profile && item.profile.equippedWardrobe) || null
        };
      }

      if (cleanName && nameMap[cleanName]) {
        const item = nameMap[cleanName];
        return {
          ...item,
          equippedWardrobe: item.equippedWardrobe || (item.profile && item.profile.equippedWardrobe) || null
        };
      }
      if (cleanHandle && nameMap[cleanHandle]) {
        const item = nameMap[cleanHandle];
        return {
          ...item,
          equippedWardrobe: item.equippedWardrobe || (item.profile && item.profile.equippedWardrobe) || null
        };
      }

      if (typeof adminStudentsData !== 'undefined' && Array.isArray(adminStudentsData)) {
        const student = adminStudentsData.find(s => (uid && s.uid === uid) || (cleanName && (s.displayName || '').trim().toLowerCase() === cleanName) || (cleanHandle && (s.username || '').toLowerCase() === cleanHandle));
        if (student) {
          return {
            uid: student.uid,
            displayName: student.displayName || student.name || name,
            username: student.username || student.handle || handle,
            avatar: student.avatar || student.avatarUrl || student.photoURL,
            equippedWardrobe: student.equippedWardrobe || (student.profile && student.profile.equippedWardrobe) || null,
            isVip: !!student.isVip,
            vipTier: student.vipTier || 'none'
          };
        }
      }

      if (typeof window !== 'undefined' && window.__vocaChartAuthorRegistry) {
        const cached = window.__vocaChartAuthorRegistry[uid] || window.__vocaChartAuthorRegistry[cleanHandle] || window.__vocaChartAuthorRegistry[cleanName];
        if (cached) {
          return {
            uid: cached.targetUid || cached.uid || uid,
            displayName: cached.resolvedName || cached.displayName || name,
            username: cached.resolvedHandle || cached.username || handle,
            avatar: cached.resolvedAvatar || cached.avatar,
            equippedWardrobe: cached.targetWardrobe || cached.equippedWardrobe || null,
            isVip: !!cached.isVip,
            vipTier: cached.vipTier || 'none'
          };
        }
      }

      // 5. Fallback for iamjulies founder if not overridden by real profile
      if (uid === 'iamjulies' || cleanHandle === 'iamjulies' || cleanName === 'julies' || cleanName === 'julies (iamjulies)') {
        return {
          uid: 'iamjulies',
          displayName: 'Julies',
          username: 'iamjulies',
          avatar: 'icons/vocaflow_official_avatar.png',
          equippedWardrobe: { frame: 'mythic', nameEffect: 'mythic', title: 'founder' },
          isVip: true,
          vipTier: 'diamond'
        };
      }

      return null;
    }
    window.getLiveUserRegistryEntry = getLiveUserRegistryEntry;

    function getCommunityAuthorAvatar(post) {
      if (!post) return '👤';
      const entry = getLiveUserRegistryEntry(post.authorUid, post.authorName, post.authorHandle);
      if (entry && entry.avatar) return entry.avatar;
      return post.authorAvatar || post.authorName || '👤';
    }
    window.getCommunityAuthorAvatar = getCommunityAuthorAvatar;

    function getCommunityAuthorName(post) {
      if (!post) return 'Flower';
      const entry = getLiveUserRegistryEntry(post.authorUid, post.authorName, post.authorHandle);
      if (entry && entry.displayName) return entry.displayName.trim();
      return (post.authorName || 'Flower').trim();
    }
    window.getCommunityAuthorName = getCommunityAuthorName;

    function getCommunityAuthorHandle(post) {
      if (!post) return 'user';
      const entry = getLiveUserRegistryEntry(post.authorUid, post.authorName, post.authorHandle);
      if (entry && entry.username) return entry.username.replace(/^@/, '');
      return (post.authorHandle || post.authorName || 'user').replace(/^@/, '');
    }
    window.getCommunityAuthorHandle = getCommunityAuthorHandle;

    function getCommunityAuthorIsVip(post) {
      if (!post) return false;
      const entry = getLiveUserRegistryEntry(post.authorUid, post.authorName, post.authorHandle);
      if (entry) return !!entry.isVip;
      return !!post.isVip;
    }
    window.getCommunityAuthorIsVip = getCommunityAuthorIsVip;

    function getCommunityAuthorWardrobe(post) {
      if (!post) return null;
      const entry = getLiveUserRegistryEntry(post.authorUid, post.authorName, post.authorHandle);
      if (entry && entry.equippedWardrobe) return entry.equippedWardrobe;
      if (currentUser && post.authorUid === currentUser.uid) {
        return (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : currentUser.equippedWardrobe;
      }
      return post.equippedWardrobe || null;
    }
    window.getCommunityAuthorWardrobe = getCommunityAuthorWardrobe;

    function getCommunityCommentAuthorName(c) {
      if (!c) return 'Flower';
      const entry = getLiveUserRegistryEntry(c.authorUid, c.authorName, c.authorHandle);
      if (entry && entry.displayName) return entry.displayName.trim();
      return (c.authorName || 'Flower').trim();
    }
    window.getCommunityCommentAuthorName = getCommunityCommentAuthorName;

    function getCommunityCommentAuthorHandle(c) {
      if (!c) return 'user';
      const entry = getLiveUserRegistryEntry(c.authorUid, c.authorName, c.authorHandle);
      if (entry && entry.username) return entry.username.replace(/^@/, '');
      return (c.authorHandle || c.authorName || 'user').replace(/^@/, '');
    }
    window.getCommunityCommentAuthorHandle = getCommunityCommentAuthorHandle;

    function getCommunityCommentAuthorAvatar(c) {
      if (!c) return '👤';
      const entry = getLiveUserRegistryEntry(c.authorUid, c.authorName, c.authorHandle);
      if (entry && entry.avatar) return entry.avatar;
      return c.authorAvatar || c.authorName || '👤';
    }
    window.getCommunityCommentAuthorAvatar = getCommunityCommentAuthorAvatar;

    function getCommunityCommentAuthorIsVip(c) {
      if (!c) return false;
      const entry = getLiveUserRegistryEntry(c.authorUid, c.authorName, c.authorHandle);
      if (entry) return !!entry.isVip;
      return !!c.isVip;
    }
    window.getCommunityCommentAuthorIsVip = getCommunityCommentAuthorIsVip;

    function getCommunityCommentAuthorWardrobe(c) {
      if (!c) return null;
      const entry = getLiveUserRegistryEntry(c.authorUid, c.authorName, c.authorHandle);
      if (entry && entry.equippedWardrobe) return entry.equippedWardrobe;
      if (currentUser && c.authorUid === currentUser.uid) {
        return (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : currentUser.equippedWardrobe;
      }
      return c.equippedWardrobe || null;
    }
    window.getCommunityCommentAuthorWardrobe = getCommunityCommentAuthorWardrobe;

    function highlightAndScrollToPost(postId, context = 'cc') {
      setTimeout(() => {
        const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub' || context === true) ? 'pub-' : '');
        const targetId = `${idPrefix}post-card-${postId}`;
        let el = document.getElementById(targetId);
        if (!el) el = document.getElementById(`post-card-${postId}`) || document.getElementById(`cc-post-card-${postId}`) || document.getElementById(`pub-post-card-${postId}`);
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.transition = 'all 0.5s ease';
        el.style.borderColor = '#6366f1';
        el.style.boxShadow = '0 0 24px rgba(99, 102, 241, 0.6)';
        setTimeout(() => {
          el.style.borderColor = 'var(--border)';
          el.style.boxShadow = '0 4px 14px rgba(0,0,0,0.06)';
        }, 3500);
      }, 350);
    }
    window.highlightAndScrollToPost = highlightAndScrollToPost;

    // MENTION FORMATTER & CLICKABLE PROFILE LINKS (v0.10.10-14 Build 315)
    function renderCommentContentWithMentions(content) {
      if (!content) return '';
      let safe = escapeHtml(content);
      // Replace @followers special tag
      safe = safe.replace(/@followers\b/gi, '<span class="mention-tag mention-special" style="color: #ec4899; font-weight: 700; background: rgba(236,72,153,0.15); padding: 1px 6px; border-radius: 4px;">@followers</span>');
      // Replace @official special tag
      safe = safe.replace(/@official\b/gi, '<span class="mention-tag mention-official" onclick="openPublicProfileByAuthor(\'VocaFlow Chu\u1ea9n\', \'official\'); event.stopPropagation();" style="color: #38bdf8; font-weight: 700; cursor: pointer; text-decoration: underline; background: rgba(56,189,248,0.15); padding: 1px 6px; border-radius: 4px;" title="Xem h\u1ed3 s\u01a1 VocaFlow Chu\u1ea9n">@official</span>');
      // Replace @username with clickable profile link
      safe = safe.replace(/@([a-zA-Z0-9_\.\-]+)/g, (match, handle) => {
        return `<span class="mention-tag" onclick="openPublicProfileByAuthor('${handle}', '', '${handle}'); event.stopPropagation();" style="color: #818cf8; font-weight: 600; cursor: pointer; text-decoration: underline; text-underline-offset: 2px;" title="Xem h\u1ed3 s\u01a1 @${handle}">@${handle}</span>`;
      });
      return safe;
    }
    window.renderCommentContentWithMentions = renderCommentContentWithMentions;

    // UNIFIED POST CARD HTML GENERATOR (v0.10.10-14: Hierarchical Comments & Tombstone Support)
    function buildCommunityPostCardHtml(post, context = 'cc') {
      const myUid = currentUser?.uid;
      const isAuthor = myUid && post.authorUid === myUid;
      const likesMap = post.likes || {};
      const likesCount = Object.keys(likesMap).length;
      const isLiked = myUid && !!likesMap[myUid];

      const commentsMap = post.comments || {};
      const commentsList = Object.values(commentsMap).sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime());
      const commentsCount = commentsList.length;

      // Group comments into root comments and nested replies
      const rootComments = [];
      const repliesByParentId = {};
      commentsList.forEach(c => {
        if (c.replyToCommentId && commentsMap[c.replyToCommentId]) {
          if (!repliesByParentId[c.replyToCommentId]) repliesByParentId[c.replyToCommentId] = [];
          repliesByParentId[c.replyToCommentId].push(c);
        } else {
          rootComments.push(c);
        }
      });

      const postDate = new Date(post.createdAt || Date.now());
      const timeAgo = formatTimeAgo(postDate);
      const fullTimeStr = formatFullExactDateTime(postDate);
      const authorAvatar = getCommunityAuthorAvatar(post);
      const authorName = getCommunityAuthorName(post);
      const authorHandle = getCommunityAuthorHandle(post);
      const isVip = getCommunityAuthorIsVip(post);
      const postImg = post.image || post.imageUrl || '';

      const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub') ? 'pub-' : '');
      const isCommentsOpen = (activePostCommentsMap[context] === post.id);

      // Single comment renderer (used for both root comments & indented replies)
      const renderSingleCommentHtml = (c, isReply = false) => {
        const commentDate = new Date(c.timestamp || Date.now());
        const cAuthorName = getCommunityCommentAuthorName(c);
        const cAuthorHandle = getCommunityCommentAuthorHandle(c);
        const cAuthorAvatar = getCommunityCommentAuthorAvatar(c);
        const isCommentAuthor = myUid && c.authorUid === myUid;
        const isDeleted = !!c.isDeleted;
        const replyAuthorHandleClean = (c.replyToAuthorHandle || '').replace(/^@/, '');

        let commentAuthorWardrobe = (typeof getCommunityCommentAuthorWardrobe === 'function')
          ? getCommunityCommentAuthorWardrobe(c)
          : (c.equippedWardrobe || (typeof getLiveUserRegistryEntry === 'function' ? getLiveUserRegistryEntry(c.authorUid)?.equippedWardrobe : null));
        if (!commentAuthorWardrobe && currentUser && c.authorUid === currentUser.uid) {
          commentAuthorWardrobe = (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : currentUser.equippedWardrobe;
        }
        const cIsSpecialOfficial = c.authorUid === 'official' || cAuthorHandle.toLowerCase().replace(/^@/, '') === 'official' || cAuthorName.toLowerCase().includes('vocaflow chuẩn') || cAuthorName.toLowerCase().includes('vocaflow official');
        const cIsSpecialFounder = c.authorUid === 'iamjulies' || cAuthorHandle.toLowerCase().replace(/^@/, '') === 'iamjulies' || cAuthorName.toLowerCase() === 'julies';
        const cIsVip = isAuthorVipUser(c.authorUid, cAuthorName);
        const cAuthorVipTier = getAuthorVipTier(c.authorUid, cAuthorName);

        const cFrameId = (commentAuthorWardrobe?.frame && commentAuthorWardrobe.frame !== 'default')
          ? commentAuthorWardrobe.frame
          : (cIsSpecialOfficial ? 'mythic' : (cIsSpecialFounder ? 'mythic' : (cIsVip ? (cAuthorVipTier === 'monthly' ? 'vip_monthly' : (cAuthorVipTier === 'yearly' ? 'vip_yearly' : 'vip')) : 'default')));
        const cAvatarHtml = (typeof renderAvatarWithFrameHtml === 'function')
          ? renderAvatarWithFrameHtml(cAuthorAvatar, 22, cFrameId)
          : `<div style="width: 20px; height: 20px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: var(--surface-elevated); font-size: 11px;">${renderAvatarHtml(cAuthorAvatar, 20, 10)}</div>`;

        let cNameHtml = '';
        if (cIsSpecialOfficial) {
          cNameHtml = `<span class="vip-name-wrapper" style="gap: 4px;"><span class="vip-glowing-name" style="font-size: 1.05em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">VocaFlow Chuẩn</span><span style="font-size: 1.1em;" title="Đội ngũ sáng lập & phát triển VocaFlow">👑</span></span>`;
        } else if (cIsSpecialFounder && (!commentAuthorWardrobe || commentAuthorWardrobe.nameEffect === 'default' || commentAuthorWardrobe.nameEffect === 'mythic')) {
          cNameHtml = `<span class="vip-name-wrapper" style="gap: 4px;"><span class="vip-glowing-name" style="font-size: 1.05em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">${escapeHtml(cAuthorName)}</span><span style="font-size: 1.1em;" title="Nhà Sáng Lập & Phát Triển VocaFlow">👑</span></span>`;
        } else {
          const cNameEffectId = (commentAuthorWardrobe?.nameEffect && commentAuthorWardrobe.nameEffect !== 'default')
            ? commentAuthorWardrobe.nameEffect
            : (cIsVip ? 'vip' : 'default');
          cNameHtml = (typeof renderUsernameWithEffectHtml === 'function')
            ? renderUsernameWithEffectHtml(cAuthorName, cNameEffectId)
            : escapeHtml(cAuthorName);
        }

        let cTitleBadgeHtml = '';
        if (commentAuthorWardrobe && commentAuthorWardrobe.title && commentAuthorWardrobe.title !== 'default' && typeof VOCAFLOW_WARDROBE_REGISTRY !== 'undefined') {
          const customTitle = VOCAFLOW_WARDROBE_REGISTRY.titles.find(t => t.id === commentAuthorWardrobe.title);
          if (customTitle) {
            cTitleBadgeHtml = `<span class="badge" style="background: ${customTitle.color}25; color: ${customTitle.color}; font-size: 8.5px; font-weight: 700; padding: 0.5px 4px; border: 1px solid ${customTitle.color}60; border-radius: 4px;">${escapeHtml(customTitle.tag)}</span>`;
          }
        }
        if (!cTitleBadgeHtml) {
          if (cIsSpecialOfficial) {
            cTitleBadgeHtml = `<span class="badge" style="background: linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25)); color: #fbbf24; font-size: 8.5px; font-weight: 800; padding: 0.5px 4px; border: 1px solid rgba(251,191,36,0.5); border-radius: 4px;">👑 Đội Ngũ Phát Triển</span>`;
          } else if (cIsSpecialFounder) {
            cTitleBadgeHtml = `<span class="badge" style="background: linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25)); color: #fbbf24; font-size: 8.5px; font-weight: 800; padding: 0.5px 4px; border: 1px solid rgba(251,191,36,0.5); border-radius: 4px;">👑 Nhà Sáng Lập</span>`;
          }
        }

        return `
          <div class="community-comment-item ${isReply ? 'community-comment-reply' : ''}" id="comment-item-${c.id}" style="${isReply ? 'margin-left: 26px; border-left: 2px solid rgba(99,102,241,0.3); padding-left: 10px; margin-top: 6px;' : 'margin-bottom: 8px;'}">
            <div style="background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font-size: 12.5px; position: relative;">
              <!-- COMMENT HEADER -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                <div style="display: flex; align-items: center; gap: 6px; cursor: pointer; flex-wrap: wrap;" onclick="openPublicProfileByAuthor('${escapeHtml(cAuthorName)}', '${c.authorUid || ''}', '${escapeHtml(cAuthorHandle)}')">
                  <div style="flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
                    ${cAvatarHtml}
                  </div>
                  <div style="font-weight: 700; font-size: 12px; display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap;">
                    ${cNameHtml}
                    ${cTitleBadgeHtml}
                  </div>
                  <span style="color: #38bdf8; font-size: 11px;">@${escapeHtml(cAuthorHandle.replace(/^@/, ''))}</span>
                  <span style="font-size: 10px; color: var(--text-muted); cursor: help; text-decoration: underline dotted; text-underline-offset: 2px;" title="${escapeHtml(formatFullExactDateTime(commentDate))}">${formatTimeAgo(commentDate)}</span>
                  ${c.isEdited ? '<span style="font-size: 9.5px; color: var(--text-muted); font-style: italic;">(đã chỉnh sửa)</span>' : ''}
                </div>

                <!-- ACTION BUTTONS: REPLY + EDIT/DELETE FOR AUTHOR -->
                <div style="display: flex; align-items: center; gap: 4px;">
                  <button type="button" class="btn btn-xs btn-outline" onclick="setReplyingToCommunityPostComment('${post.id}', '${c.id}', '${escapeHtml(cAuthorHandle.replace(/^@/, ''))}', '${context}')" style="font-size: 10px; padding: 1px 5px;" title="Trả lời bình luận này">↩️ Trả lời</button>
                  ${isCommentAuthor && !isDeleted ? `
                    <button type="button" class="btn btn-xs btn-outline" onclick="editCommunityPostComment('${post.id}', '${c.id}', '${context}')" style="font-size: 10px; padding: 1px 5px;" title="Chỉnh sửa bình luận">✏️</button>
                    <button type="button" class="btn btn-xs btn-outline" onclick="deleteCommunityPostComment('${post.id}', '${c.id}', '${context}')" style="font-size: 10px; padding: 1px 5px; color: #f87171; border-color: rgba(248,113,113,0.3);" title="Xóa bình luận">🗑️</button>
                  ` : ''}
                </div>
              </div>

              <!-- COMMENT CONTENT -->
              ${isDeleted ? `
                <div style="color: var(--text-muted); font-style: italic; font-size: 12px; display: flex; align-items: center; gap: 6px; padding: 2px 0;">
                  <span>🪦</span>
                  <span>Bình luận này đã bị xóa</span>
                </div>
              ` : `
                <div style="color: var(--text); line-height: 1.45; word-break: break-word;">
                  ${replyAuthorHandleClean ? `<span class="mention-tag" onclick="openPublicProfileByAuthor('', '', '${escapeHtml(replyAuthorHandleClean)}'); event.stopPropagation();" style="color: #818cf8; font-weight: 600; cursor: pointer; text-decoration: underline; text-underline-offset: 2px;">@${escapeHtml(replyAuthorHandleClean)}</span> ` : ''}
                  ${renderCommentContentWithMentions(c.content)}
                </div>
              `}
            </div>

            <!-- NESTED REPLIES UNDER ROOT COMMENT (v0.10.10-14 Issue 27a) -->
            ${!isReply && repliesByParentId[c.id] && repliesByParentId[c.id].length > 0 ? `
              <div class="community-comment-replies-thread" style="display: flex; flex-direction: column; gap: 4px; margin-top: 4px;">
                ${repliesByParentId[c.id].map(replyComment => renderSingleCommentHtml(replyComment, true)).join('')}
              </div>
            ` : ''}
          </div>
        `;
      };

      let postAuthorWardrobe = (typeof getCommunityAuthorWardrobe === 'function')
        ? getCommunityAuthorWardrobe(post)
        : (post.equippedWardrobe || (typeof getLiveUserRegistryEntry === 'function' ? getLiveUserRegistryEntry(post.authorUid)?.equippedWardrobe : null));
      if (!postAuthorWardrobe && currentUser && post.authorUid === currentUser.uid) {
        postAuthorWardrobe = (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : currentUser.equippedWardrobe;
      }

      const isPostOfficial = post.authorUid === 'official' || (authorHandle && authorHandle.toLowerCase().replace(/^@/, '') === 'official') || (authorName && (authorName.toLowerCase().includes('vocaflow chuẩn') || authorName.toLowerCase().includes('vocaflow official') || authorName.toLowerCase().includes('vocaflow vocavip official')));
      const isPostFounder = (post.authorUid && post.authorUid.toLowerCase() === 'iamjulies') || (authorHandle && authorHandle.toLowerCase().replace(/^@/, '') === 'iamjulies') || (authorName && authorName.toLowerCase() === 'julies');
      const authorVipTier = getAuthorVipTier(post.authorUid, authorName);

      const postFrameId = (postAuthorWardrobe?.frame && postAuthorWardrobe.frame !== 'default')
        ? postAuthorWardrobe.frame
        : (isPostOfficial ? 'mythic' : (isPostFounder ? 'mythic' : (isVip ? (authorVipTier === 'monthly' ? 'vip_monthly' : (authorVipTier === 'yearly' ? 'vip_yearly' : 'vip')) : 'default')));

      let postNameHtml = '';
      if (isPostOfficial) {
        postNameHtml = `<span class="vip-name-wrapper" style="gap: 6px;"><span class="vip-glowing-name" style="font-size: 1.15em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">VocaFlow Chuẩn</span><span style="font-size: 1.25em;" title="Đội ngũ sáng lập & phát triển VocaFlow">👑</span></span>`;
      } else if (isPostFounder && (!postAuthorWardrobe || postAuthorWardrobe.nameEffect === 'default' || postAuthorWardrobe.nameEffect === 'mythic')) {
        postNameHtml = `<span class="vip-name-wrapper" style="gap: 6px;"><span class="vip-glowing-name" style="font-size: 1.15em; background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800;">${escapeHtml(authorName)}</span><span style="font-size: 1.25em;" title="Nhà Sáng Lập & Phát Triển VocaFlow">👑</span></span>`;
      } else {
        const postNameEffectId = (postAuthorWardrobe?.nameEffect && postAuthorWardrobe.nameEffect !== 'default')
          ? postAuthorWardrobe.nameEffect
          : (isVip ? 'vip' : 'default');
        postNameHtml = (typeof renderUsernameWithEffectHtml === 'function')
          ? renderUsernameWithEffectHtml(authorName, postNameEffectId)
          : `<strong style="font-size: 13.5px; color: var(--text);">${escapeHtml(authorName)}</strong>`;
      }

      const postAvatarHtml = (typeof renderAvatarWithFrameHtml === 'function')
        ? renderAvatarWithFrameHtml(authorAvatar, 40, postFrameId)
        : `<div style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: var(--surface); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">${renderAvatarHtml(authorAvatar, 40, 16)}</div>`;

      let postTitleBadgeHtml = '';
      if (postAuthorWardrobe && postAuthorWardrobe.title && postAuthorWardrobe.title !== 'default' && typeof VOCAFLOW_WARDROBE_REGISTRY !== 'undefined') {
        const customTitle = VOCAFLOW_WARDROBE_REGISTRY.titles.find(t => t.id === postAuthorWardrobe.title);
        if (customTitle) {
          postTitleBadgeHtml = `<span class="badge" style="background: ${customTitle.color}25; color: ${customTitle.color}; font-size: 9.5px; font-weight: 700; padding: 1px 6px; border: 1px solid ${customTitle.color}60;">${escapeHtml(customTitle.tag)}</span>`;
        }
      }
      if (!postTitleBadgeHtml) {
        if (isPostOfficial) {
          postTitleBadgeHtml = `<span class="badge" style="background: linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25)); color: #fbbf24; font-size: 9.5px; font-weight: 800; padding: 1px 6px; border: 1px solid rgba(251,191,36,0.5);">👑 Đội Ngũ Phát Triển</span>`;
        } else if (isPostFounder) {
          postTitleBadgeHtml = `<span class="badge" style="background: linear-gradient(135deg, rgba(245,158,11,0.25), rgba(236,72,153,0.25)); color: #fbbf24; font-size: 9.5px; font-weight: 800; padding: 1px 6px; border: 1px solid rgba(251,191,36,0.5);">👑 Nhà Sáng Lập & Phát Triển</span>`;
        } else if (isVip) {
          if (authorVipTier === 'monthly') {
            postTitleBadgeHtml = `<span class="badge" style="background: rgba(253, 224, 71, 0.2); color: #fde047; font-size: 9.5px; font-weight: 700; padding: 1px 6px; border: 1px solid rgba(253, 224, 71, 0.4);">👑 VIP Tháng</span>`;
          } else if (authorVipTier === 'yearly') {
            postTitleBadgeHtml = `<span class="badge" style="background: rgba(245, 158, 11, 0.2); color: #f59e0b; font-size: 9.5px; font-weight: 700; padding: 1px 6px; border: 1px solid rgba(245, 158, 11, 0.4);">👑 VIP Năm</span>`;
          } else {
            postTitleBadgeHtml = `<span class="badge" style="background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; font-size: 9.5px; font-weight: 700; padding: 1px 6px;">👑 VIP</span>`;
          }
        }
      }

      return `
        <div class="community-post-card" id="${idPrefix}post-card-${post.id}" style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 14px; padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); margin-bottom: 12px;">
          <!-- AUTHOR HEADER -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick="openPublicProfileByAuthor('${escapeHtml(authorName)}', '${post.authorUid}')">
              <div style="flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
                ${postAvatarHtml}
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  ${postNameHtml}
                  ${postTitleBadgeHtml}
                </div>
                <div style="font-size: 11.5px; color: var(--text-muted); display: flex; align-items: center; gap: 6px;">
                  <span>@${escapeHtml((authorHandle || 'user').replace(/^@/, ''))}</span>
                  <span>•</span>
                  <span title="${escapeHtml(fullTimeStr)}" style="cursor: help; text-decoration: underline dotted; text-underline-offset: 2px;">${timeAgo}</span>
                </div>
              </div>
            </div>

            <!-- AUTHOR ACTION MENU -->
            ${isAuthor ? `
              <div style="display: flex; gap: 4px;">
                <button type="button" class="btn btn-xs btn-outline" onclick="openEditCommunityPostModal('${post.id}')" title="Chỉnh sửa bài viết toàn diện" style="padding: 2px 6px; font-size: 11px;">✏️</button>
                <button type="button" class="btn btn-xs btn-outline" onclick="deleteCommunityPost('${post.id}')" title="Xóa bài viết" style="padding: 2px 6px; font-size: 11px; color: #f87171; border-color: rgba(248,113,113,0.3);">🗑️</button>
              </div>
            ` : ''}
          </div>

          <!-- POST CONTENT (Rich Text Render) -->
          ${post.content ? `
            <div id="${idPrefix}post-content-text-${post.id}" class="community-post-content" style="font-size: 13.5px; color: var(--text); line-height: 1.55; margin-bottom: 10px; word-break: break-word;">
              ${sanitizePostHtml(post.content)}
            </div>
          ` : ''}

          <!-- ATTACHED BADGE BANNER -->
          ${post.badge ? `
            <div style="margin-bottom: 10px; padding: 10px 14px; border-radius: 10px; background: linear-gradient(135deg, rgba(245,158,11,0.15), rgba(236,72,153,0.15)); border: 1px solid rgba(245,158,11,0.4); display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 26px;">${post.badge.icon || '🏆'}</span>
              <div>
                <div style="font-weight: 800; font-size: 13px; color: #fbbf24;">${escapeHtml(post.badge.name || post.badge.title || 'Danh Hiệu VocaFlow')}</div>
                <div style="font-size: 11.5px; color: var(--text-muted);">${escapeHtml(post.badge.desc || '')}</div>
              </div>
            </div>
          ` : ''}

          <!-- ATTACHED IMAGE (Click to open full Lightbox Modal) -->
          ${postImg ? `
            <div style="margin-bottom: 10px; border-radius: 10px; overflow: hidden; border: 1px solid var(--border); max-height: 360px; background: #000; cursor: zoom-in; position: relative;" onclick="openImageViewerModal('${encodeURI(postImg)}', 'Ảnh bài viết của ${escapeHtml(authorName)}')" title="Nhấp để phóng to / xem toàn màn hình">
              <img src="${escapeHtml(postImg)}" alt="Post image" style="width: 100%; height: auto; max-height: 360px; object-fit: contain; display: block;" onerror="this.parentElement.style.display='none';">
              <div style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); color: #fff; font-size: 11px; padding: 3px 8px; border-radius: 6px; pointer-events: none; display: flex; align-items: center; gap: 4px;">
                <span>🔍 Phóng to</span>
              </div>
            </div>
          ` : ''}

          <!-- INTERACTION ACTION BAR -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 8px; margin-top: 4px;">
            <div style="display: flex; gap: 10px;">
              <!-- LIKE BUTTON -->
              <button type="button" class="btn btn-xs ${isLiked ? 'btn-primary' : 'btn-outline'}" onclick="togglePostLike('${post.id}')" style="font-size: 12px; display: inline-flex; align-items: center; gap: 5px; ${isLiked ? 'background: rgba(239,68,68,0.2); color: #f87171; border-color: rgba(239,68,68,0.5);' : ''}">
                <span>${isLiked ? '❤️' : '🤍'}</span>
                <span>${likesCount}</span>
              </button>

              <!-- COMMENT TOGGLE BUTTON -->
              <button type="button" class="btn btn-xs btn-outline" onclick="toggleCommunityPostCommentsSection('${post.id}', '${context}')" style="font-size: 12px; display: inline-flex; align-items: center; gap: 5px;">
                <span>💬</span>
                <span>${commentsCount} bình luận</span>
              </button>
            </div>

            <!-- SHARE BUTTON -->
            <button type="button" class="btn btn-xs btn-outline" onclick="shareCommunityPost('${post.id}')" title="Chia sẻ liên kết bài viết" style="font-size: 11px;">
              <span>🔗</span>
            </button>
          </div>

          <!-- COMMENTS SECTION (Collapsible) -->
          <div id="${idPrefix}post-comments-section-${post.id}" style="display: ${isCommentsOpen ? 'block' : 'none'}; margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 10px;">
            
            <!-- COMMENTS LIST -->
            <div id="${idPrefix}post-comments-list-${post.id}" style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px;">
              ${commentsList.length === 0 ? `
                <div style="font-size: 11.5px; color: var(--text-muted); font-style: italic; padding: 4px 0;">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</div>
              ` : rootComments.map(c => renderSingleCommentHtml(c, false)).join('')}
            </div>

            <!-- COMMENT INPUT -->
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <div id="${idPrefix}reply-indicator-${post.id}" style="display: none; font-size: 11px; color: #818cf8; background: rgba(99,102,241,0.12); padding: 3px 8px; border-radius: 6px; justify-content: space-between; align-items: center;">
                <span id="${idPrefix}reply-indicator-text-${post.id}">Đang trả lời @user</span>
                <button type="button" onclick="cancelReplyingToCommunityPostComment('${post.id}', '${context}')" style="background:none; border:none; color:var(--text-muted); cursor:pointer;">✕</button>
              </div>
              <div style="display: flex; gap: 6px;">
                <input type="text" id="${idPrefix}post-comment-input-${post.id}" class="form-input" placeholder="Viết bình luận (gõ @ để tag)..." style="font-size: 12px; padding: 6px 10px; flex: 1;" onkeydown="if(event.key === 'Enter') submitCommunityPostComment('${post.id}', '${context}')">
                <button type="button" class="btn btn-primary btn-sm" onclick="submitCommunityPostComment('${post.id}', '${context}')" style="font-size: 12px; padding: 6px 12px; font-weight: 700;">Gửi</button>
              </div>
            </div>

          </div>
        </div>
      `;
    }
    window.buildCommunityPostCardHtml = buildCommunityPostCardHtml;

    // COMMUNITY CENTER FEED RENDERER
    function renderCommunityCenterFeed() {
      const container = document.getElementById('community-center-posts-container');
      if (!container) return;

      const compAv = document.getElementById('community-center-composer-avatar');
      if (compAv) {
        compAv.innerHTML = renderAvatarHtml(getUserAvatar() || currentUser?.displayName || '👤', 38, 16);
      }

      const myUid = currentUser?.uid;

      const isOfficialPost = (p) => {
        if (!p) return false;
        if (p.isOfficialUpdate || p.isOfficialEvent || p.type === 'OFFICIAL_ANNOUNCEMENT') return true;
        const aClean = (p.authorHandle || p.authorName || '').trim().toLowerCase().replace(/^@/, '');
        const aUid = (p.authorUid || '').trim().toLowerCase();
        const aName = (p.authorName || '').trim().toLowerCase();
        return aUid === 'official' || aClean === 'official' || aName === 'vocaflow chuẩn' || aName === 'vocaflow official' || aName.includes('vocaflow chuẩn');
      };

      // Base allowed posts: Self OR Followed users OR Official VocaFlow (@official)
      const baseAllowed = communityPosts.filter(p => {
        if (!p) return false;
        if (isOfficialPost(p)) return true;
        if (myUid && p.authorUid === myUid) return true;
        if (typeof myFollowingMap !== 'undefined' && myFollowingMap && p.authorUid && !!myFollowingMap[p.authorUid]) return true;
        return false;
      });

      let filtered = baseAllowed;
      if (communityCenterCurrentFilter === 'following') {
        filtered = baseAllowed.filter(p => (!myUid || p.authorUid !== myUid) && (!isOfficialPost(p) || (typeof myFollowingMap !== 'undefined' && myFollowingMap && !!myFollowingMap[p.authorUid])));
      } else if (communityCenterCurrentFilter === 'my') {
        filtered = baseAllowed.filter(p => myUid && p.authorUid === myUid);
      } else if (communityCenterCurrentFilter === 'has_image') {
        filtered = baseAllowed.filter(p => !!(p.image || p.imageUrl || (p.imageUrls && p.imageUrls.length > 0)));
      } else if (communityCenterCurrentFilter === 'achievement') {
        filtered = baseAllowed.filter(p => !!(p.badge || p.attachedAchievement || p.type === 'milestone' || p.milestoneType));
      } else {
        // 'all': Always includes official announcements, events, followed posts and self posts
        filtered = baseAllowed;
      }

      if (filtered.length === 0) {
        let emptyHtml = '';
        if (communityCenterCurrentFilter === 'following') {
          emptyHtml = `
            <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">👥🌱</div>
              <strong style="font-size: 14px; color: var(--text);">Chưa có bài viết từ người đang theo dõi</strong>
              <p style="font-size: 12px; color: var(--text-muted); margin: 6px 0 14px 0;">Hãy theo dõi thêm tác giả hoặc người dùng khác để xem bài viết của họ!</p>
              <button type="button" class="btn btn-primary btn-sm" onclick="filterCommunityCenterFeed('all')" style="font-size: 12px; font-weight: 700;">
                🌐 Xem Tất Cả Bài Viết
              </button>
            </div>
          `;
        } else if (communityCenterCurrentFilter === 'my') {
          emptyHtml = `
            <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">📝✨</div>
              <strong style="font-size: 14px; color: var(--text);">Bạn chưa có bài viết nào</strong>
              <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">Hãy chia sẻ suy nghĩ hoặc chiến tích học tập đầu tiên của bạn ở khung soạn thảo phía trên!</p>
            </div>
          `;
        } else if (communityCenterCurrentFilter === 'has_image') {
          emptyHtml = `
            <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">🖼️</div>
              <strong style="font-size: 14px; color: var(--text);">Chưa có bài viết nào chứa hình ảnh</strong>
              <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">Bạn có thể đính kèm ảnh chụp tiến độ học tập khi đăng bài!</p>
            </div>
          `;
        } else if (communityCenterCurrentFilter === 'achievement') {
          emptyHtml = `
            <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">🏆</div>
              <strong style="font-size: 14px; color: var(--text);">Chưa có bài viết khoe thành tích nào</strong>
              <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">Hãy đính kèm danh hiệu đạt được khi hoàn thành các mục tiêu học từ vựng!</p>
            </div>
          `;
        } else {
          emptyHtml = `
            <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">💬✨</div>
              <strong style="font-size: 14px; color: var(--text);">Bảng tin cộng đồng đang trống</strong>
              <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">Hãy là người đầu tiên chia sẻ cảm nghĩ hoặc kết nối với những người dùng khác!</p>
            </div>
          `;
        }
        container.innerHTML = emptyHtml;
        return;
      }

      container.innerHTML = filtered.map(post => buildCommunityPostCardHtml(post, 'cc')).join('');
    }
    window.renderCommunityCenterFeed = renderCommunityCenterFeed;

    // ME / PROFILE COMMUNITY FEED RENDERER (ONLY CURRENT USER'S POSTS)
    function renderCommunityFeed() {
      const container = document.getElementById('community-posts-container');
      if (!container) return;

      const compAv = document.getElementById('community-composer-avatar');
      if (compAv) {
        compAv.innerHTML = renderAvatarHtml(getUserAvatar() || currentUser?.displayName || '👤', 38, 16);
      }

      const myUid = currentUser?.uid;
      const filtered = communityPosts.filter(p => myUid && p.authorUid === myUid);

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
            <div style="font-size: 36px; margin-bottom: 8px;">📝✨</div>
            <strong style="font-size: 14px; color: var(--text);">Bạn chưa có bài viết nào</strong>
            <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 14px 0;">Hãy chia sẻ suy nghĩ hoặc chiến tích học tập đầu tiên của bạn ở khung soạn thảo phía trên!</p>
            <button type="button" class="btn btn-outline btn-sm" onclick="openCommunityCenter('all')" style="font-size: 12px; font-weight: 700;">
              🌐 Khám Phá Trung Tâm Cộng Đồng
            </button>
          </div>
        `;
        return;
      }

      container.innerHTML = filtered.map(post => buildCommunityPostCardHtml(post, 'me')).join('');
    }
    window.renderCommunityFeed = renderCommunityFeed;

    async function togglePostLike(postId) {
      if (isGuest()) {
        alert('🔒 Vui lòng đăng nhập để thả tim bài viết!');
        openAuthModal('login');
        return;
      }
      const myUid = currentUser?.uid;
      if (!myUid) return;

      const post = communityPosts.find(p => p.id === postId);
      if (!post) return;
      if (!post.likes) post.likes = {};

      const isLiked = !!post.likes[myUid];
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
      const authParam = token ? `?auth=${token}` : '';

      try {
        if (isLiked) {
          delete post.likes[myUid];
          await fetch(`${rtdbUrl}/community_posts/${postId}/likes/${myUid}.json${authParam}`, { method: 'DELETE' });
        } else {
          post.likes[myUid] = true;
          await fetch(`${rtdbUrl}/community_posts/${postId}/likes/${myUid}.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(true)
          });

          if (post.authorUid && post.authorUid !== myUid) {
            const notifId = 'notif_like_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
            fetch(`${rtdbUrl}/users/${post.authorUid}/notifications/${notifId}.json${authParam}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: notifId,
                type: 'post_like',
                actionType: 'VIEW_COMMUNITY_POST',
                title: '❤️ Lượt thích mới',
                message: `@${currentUser.username || currentUser.displayName || 'user'} đã thích bài viết của bạn!`,
                postId: postId,
                authorUid: currentUser.uid,
                authorName: currentUser.displayName || 'Flower',
                authorHandle: currentUser.username || 'user',
                timestamp: new Date().toISOString(),
                isRead: false,
                read: false
              })
            }).catch(e => console.warn(e));
          }
        }
        if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
        if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
        if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();
      } catch (err) {
        console.warn('Like toggle sync error:', err);
      }
    }
    window.togglePostLike = togglePostLike;
    window.toggleLikeCommunityPost = togglePostLike;

    function toggleCommunityPostCommentsSection(postId, context = 'cc') {
      if (activePostCommentsMap[context] === postId) {
        activePostCommentsMap[context] = null;
      } else {
        activePostCommentsMap[context] = postId;
      }
      if (context === 'cc' && typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      else if (context === 'me' && typeof renderCommunityFeed === 'function') renderCommunityFeed();
      else if (context === 'pub' && typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      if (activePostCommentsMap[context] === postId) {
        setTimeout(() => {
          const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub') ? 'pub-' : '');
          document.getElementById(`${idPrefix}post-comment-input-${postId}`)?.focus();
        }, 100);
      }
    }
    window.toggleCommunityPostCommentsSection = toggleCommunityPostCommentsSection;
    window.togglePostCommentsSection = (postId) => toggleCommunityPostCommentsSection(postId, 'me');
    window.togglePubPostCommentsSection = (postId) => toggleCommunityPostCommentsSection(postId, 'pub');
    window.toggleCommunityCenterPostCommentsSection = (postId) => toggleCommunityPostCommentsSection(postId, 'cc');

    function setReplyingToCommunityPostComment(postId, commentId, authorHandle, context = 'cc') {
      const cleanHandle = (authorHandle || 'user').replace(/^@/, '');
      activeReplyingCommentMap[context] = { postId, commentId, authorHandle: cleanHandle };
      const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub') ? 'pub-' : '');
      const ind = document.getElementById(`${idPrefix}reply-indicator-${postId}`);
      const txt = document.getElementById(`${idPrefix}reply-indicator-text-${postId}`);
      const inp = document.getElementById(`${idPrefix}post-comment-input-${postId}`);
      if (ind) ind.style.display = 'flex';
      if (txt) txt.textContent = `Đang trả lời @${cleanHandle}`;
      if (inp) {
        // v0.10.10-14 Issue 27b: Do NOT set inp.value to '@' + authorHandle to avoid duplicate '@handle @handle' bug!
        inp.focus();
      }
    }
    window.setReplyingToCommunityPostComment = setReplyingToCommunityPostComment;
    window.setReplyingToComment = (p, c, a) => setReplyingToCommunityPostComment(p, c, a, 'me');
    window.setPubReplyingToComment = (p, c, a) => setReplyingToCommunityPostComment(p, c, a, 'pub');

    function cancelReplyingToCommunityPostComment(postId, context = 'cc') {
      activeReplyingCommentMap[context] = null;
      const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub') ? 'pub-' : '');
      const ind = document.getElementById(`${idPrefix}reply-indicator-${postId}`);
      const inp = document.getElementById(`${idPrefix}post-comment-input-${postId}`);
      if (ind) ind.style.display = 'none';
      if (inp) inp.value = '';
    }
    window.cancelReplyingToCommunityPostComment = cancelReplyingToCommunityPostComment;
    window.cancelReplyingToComment = (p) => cancelReplyingToCommunityPostComment(p, 'me');
    window.cancelPubReplyingToComment = (p) => cancelReplyingToCommunityPostComment(p, 'pub');

    // EDIT COMMENT (v0.10.10-14 Issue 24)
    async function editCommunityPostComment(postId, commentId, context = 'cc') {
      const post = communityPosts.find(p => p.id === postId);
      if (!post || !post.comments || !post.comments[commentId]) return;
      const comment = post.comments[commentId];
      if (comment.authorUid !== currentUser?.uid || comment.isDeleted) return;

      const newText = prompt('Chỉnh sửa bình luận của bạn:', comment.content || '');
      if (newText === null) return;
      const trimmed = newText.trim();
      if (!trimmed) {
        showToast('⚠️ Nội dung bình luận không thể để trống!');
        return;
      }
      if (trimmed === comment.content) return;

      comment.content = trimmed;
      comment.isEdited = true;
      comment.updatedAt = new Date().toISOString();

      if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}/comments/${commentId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(comment)
        });
        showToast('✏️ Đã cập nhật bình luận!');
      } catch (err) {
        console.warn('Edit comment sync error:', err);
      }
    }
    window.editCommunityPostComment = editCommunityPostComment;

    // DELETE COMMENT WITH TOMBSTONE SUPPORT (v0.10.10-14 Issue 24)
    async function deleteCommunityPostComment(postId, commentId, context = 'cc') {
      const post = communityPosts.find(p => p.id === postId);
      if (!post || !post.comments || !post.comments[commentId]) return;
      const comment = post.comments[commentId];
      if (comment.authorUid !== currentUser?.uid) return;

      if (!confirm('Bạn có chắc chắn muốn xóa bình luận này không?')) return;

      // Mark as tombstone to preserve nested reply thread hierarchy
      comment.isDeleted = true;
      comment.content = '[Bình luận này đã bị xóa]';
      comment.deletedAt = new Date().toISOString();

      if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}/comments/${commentId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(comment)
        });
        showToast('🗑️ Đã xóa bình luận!');
      } catch (err) {
        console.warn('Delete comment sync error:', err);
      }
    }
    window.deleteCommunityPostComment = deleteCommunityPostComment;

    // DISPATCH NOTIFICATIONS FOR COMMENTS, REPLIES & MENTIONS (v0.10.10-14 Issue 27c, 27d)
    async function dispatchCommentAndMentionNotifications(post, commentObj, text, postId, commentId) {
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
      const authParam = token ? `?auth=${token}` : '';
      const myUid = currentUser?.uid;
      const myHandle = commentObj.authorHandle || 'user';
      const myName = commentObj.authorName || 'Flower';

      const notifiedUids = new Set();
      if (myUid) notifiedUids.add(myUid); // Don't notify self

      // 1. Notify Post Author (if not self)
      if (post.authorUid && !notifiedUids.has(post.authorUid)) {
        notifiedUids.add(post.authorUid);
        const notifId = 'notif_comment_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
        const notifObj = {
          id: notifId,
          type: 'post_comment',
          actionType: 'VIEW_COMMUNITY_POST',
          title: '💬 Bình luận mới',
          message: `@${myHandle} đã bình luận bài viết của bạn: "${text.slice(0, 60)}"`,
          postId: postId,
          commentId: commentId,
          authorUid: myUid,
          authorName: myName,
          authorHandle: myHandle,
          timestamp: new Date().toISOString(),
          isRead: false,
          read: false
        };
        fetch(`${rtdbUrl}/users/${post.authorUid}/notifications/${notifId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(notifObj)
        }).catch(e => console.warn(e));
      }

      // 2. Notify Reply Target (if replied to comment and target is not self or post author)
      if (commentObj.replyToCommentId && post.comments && post.comments[commentObj.replyToCommentId]) {
        const targetComment = post.comments[commentObj.replyToCommentId];
        if (targetComment && targetComment.authorUid && !notifiedUids.has(targetComment.authorUid)) {
          notifiedUids.add(targetComment.authorUid);
          const replyNotifId = 'notif_reply_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
          const replyNotifObj = {
            id: replyNotifId,
            type: 'post_comment',
            actionType: 'VIEW_COMMUNITY_POST',
            title: '💬 Phản hồi bình luận mới',
            message: `@${myHandle} đã trả lời bình luận của bạn: "${text.slice(0, 60)}"`,
            postId: postId,
            commentId: commentId,
            authorUid: myUid,
            authorName: myName,
            authorHandle: myHandle,
            timestamp: new Date().toISOString(),
            isRead: false,
            read: false
          };
          fetch(`${rtdbUrl}/users/${targetComment.authorUid}/notifications/${replyNotifId}.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(replyNotifObj)
          }).catch(e => console.warn(e));
        }
      }

      // 3. Scan text for @mentions (@followers and @username)
      // Check @followers
      if (/@followers\b/i.test(text)) {
        if (typeof myFollowersMap !== 'undefined' && myFollowersMap) {
          Object.keys(myFollowersMap).forEach(followerUid => {
            if (!notifiedUids.has(followerUid)) {
              notifiedUids.add(followerUid);
              const fNotifId = 'notif_mention_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
              const fNotifObj = {
                id: fNotifId,
                type: 'mention',
                actionType: 'VIEW_COMMUNITY_POST',
                title: '📢 Nhắc đến bạn (@followers)',
                message: `@${myHandle} đã nhắc đến bạn trong một bình luận: "${text.slice(0, 60)}"`,
                postId: postId,
                commentId: commentId,
                authorUid: myUid,
                authorName: myName,
                authorHandle: myHandle,
                timestamp: new Date().toISOString(),
                isRead: false,
                read: false
              };
              fetch(`${rtdbUrl}/users/${followerUid}/notifications/${fNotifId}.json${authParam}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(fNotifObj)
              }).catch(e => console.warn(e));
            }
          });
        }
      }

      // Check specific @username mentions
      const mentionMatches = text.match(/@([a-zA-Z0-9_\.\-]+)/g);
      if (mentionMatches && mentionMatches.length > 0) {
        mentionMatches.forEach(rawTag => {
          const tagHandle = rawTag.replace(/^@/, '').toLowerCase();
          if (tagHandle === 'followers' || tagHandle === 'official') return;

          const entry = getLiveUserRegistryEntry('', '', tagHandle);
          const targetUid = entry?.uid;
          if (targetUid && !notifiedUids.has(targetUid)) {
            notifiedUids.add(targetUid);
            const mNotifId = 'notif_mention_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
            const mNotifObj = {
              id: mNotifId,
              type: 'mention',
              actionType: 'VIEW_COMMUNITY_POST',
              title: '🏷️ Bạn được nhắc đến',
              message: `@${myHandle} đã nhắc đến bạn trong một bình luận: "${text.slice(0, 60)}"`,
              postId: postId,
              commentId: commentId,
              authorUid: myUid,
              authorName: myName,
              authorHandle: myHandle,
              timestamp: new Date().toISOString(),
              isRead: false,
              read: false
            };
            fetch(`${rtdbUrl}/users/${targetUid}/notifications/${mNotifId}.json${authParam}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(mNotifObj)
            }).catch(e => console.warn(e));
          }
        });
      }
    }
    window.dispatchCommentAndMentionNotifications = dispatchCommentAndMentionNotifications;

    async function submitCommunityPostComment(postId, context = 'cc') {
      if (isGuest()) {
        alert('🔒 Vui lòng đăng nhập để bình luận!');
        openAuthModal('login');
        return;
      }
      const idPrefix = (context === 'cc') ? 'cc-' : ((context === 'pub') ? 'pub-' : '');
      const inp = document.getElementById(`${idPrefix}post-comment-input-${postId}`) || document.getElementById(`post-comment-input-${postId}`) || document.getElementById(`pub-post-comment-input-${postId}`);
      let text = (inp?.value || '').trim();
      if (!text) return;

      const post = communityPosts.find(p => p.id === postId);
      if (!post) return;
      if (!post.comments) post.comments = {};

      const replyState = activeReplyingCommentMap[context];
      const commentId = 'c_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const replyHandle = (replyState?.postId === postId && replyState.authorHandle) ? replyState.authorHandle.replace(/^@/, '') : null;
      const replyCommentId = replyState?.postId === postId ? replyState.commentId : null;

      // v0.10.10-14 Issue 27b: If user typed redundant leading `@${replyHandle}`, strip it from content!
      if (replyHandle) {
        const redundantPrefixRegex = new RegExp(`^@${replyHandle}\\s*`, 'i');
        text = text.replace(redundantPrefixRegex, '').trim();
        if (!text) {
          showToast('⚠️ Vui lòng nhập nội dung bình luận!');
          return;
        }
      }

      const commentObj = {
        id: commentId,
        authorUid: currentUser.uid,
        authorName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Flower'),
        authorHandle: currentUser.username || (currentUser.email ? currentUser.email.split('@')[0] : 'user'),
        authorAvatar: getUserAvatar() || currentUser.displayName || '👤',
        content: text,
        replyToCommentId: replyCommentId,
        replyToAuthorHandle: replyHandle,
        timestamp: new Date().toISOString()
      };

      post.comments[commentId] = commentObj;
      if (inp) inp.value = '';
      cancelReplyingToCommunityPostComment(postId, context);

      if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}/comments/${commentId}.json${authParam}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(commentObj)
        });

        // Dispatch instant notifications
        dispatchCommentAndMentionNotifications(post, commentObj, text, postId, commentId);

      } catch (err) {
        console.warn('Comment sync error:', err);
      }
    }
    window.submitCommunityPostComment = submitCommunityPostComment;
    window.submitPostComment = (postId) => submitCommunityPostComment(postId, 'me');

    // =========================================================================
    // MENTION AUTOCOMPLETE & REALTIME NOTIFICATIONS (v0.10.10-14 Build 315)
    // =========================================================================
    let activeMentionInputElement = null;
    let activeMentionQuery = '';
    let activeMentionStartIndex = -1;
    let vocaflowNotifBroadcastChannel = null;
    let realtimeNotificationPollTimer = null;

    function setupMentionAutocompleteListener() {
      document.addEventListener('input', (e) => {
        const target = e.target;
        if (!target) return;
        if (target.classList?.contains('form-input') || target.id?.includes('comment-input') || target.id === 'community-post-content' || target.id === 'community-post-rich-content') {
          handleMentionInput(target);
        }
      });

      document.addEventListener('click', (e) => {
        const popup = document.getElementById('vocaflow-mention-autocomplete-popup');
        if (popup && !popup.contains(e.target) && e.target !== activeMentionInputElement) {
          popup.style.display = 'none';
        }
      });
    }

    function handleMentionInput(inputEl) {
      let val = '';
      let cursorPos = 0;
      if (inputEl.isContentEditable) {
        val = inputEl.textContent || '';
        const sel = window.getSelection();
        cursorPos = sel ? sel.focusOffset : val.length;
      } else {
        val = inputEl.value || '';
        cursorPos = inputEl.selectionStart || val.length;
      }

      const textBeforeCursor = val.slice(0, cursorPos);
      const atMatch = textBeforeCursor.match(/@([a-zA-Z0-9_\.]*)$/);

      if (!atMatch) {
        const popup = document.getElementById('vocaflow-mention-autocomplete-popup');
        if (popup) popup.style.display = 'none';
        return;
      }

      activeMentionInputElement = inputEl;
      activeMentionQuery = atMatch[1].toLowerCase();
      activeMentionStartIndex = atMatch.index;

      showMentionAutocompletePopup(inputEl, activeMentionQuery);
    }

    function showMentionAutocompletePopup(inputEl, query) {
      let popup = document.getElementById('vocaflow-mention-autocomplete-popup');
      if (!popup) {
        popup = document.createElement('div');
        popup.id = 'vocaflow-mention-autocomplete-popup';
        popup.style.position = 'absolute';
        popup.style.zIndex = '99999';
        popup.style.background = 'var(--surface-elevated, #1e293b)';
        popup.style.border = '1px solid var(--border, #334155)';
        popup.style.borderRadius = '10px';
        popup.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)';
        popup.style.padding = '6px';
        popup.style.minWidth = '220px';
        popup.style.maxWidth = '300px';
        popup.style.maxHeight = '200px';
        popup.style.overflowY = 'auto';
        document.body.appendChild(popup);
      }

      const rect = inputEl.getBoundingClientRect();
      popup.style.top = `${window.scrollY + rect.top - Math.min(200, 180)}px`;
      popup.style.left = `${window.scrollX + rect.left}px`;
      popup.style.display = 'block';

      const candidates = [];
      if ('followers'.includes(query)) {
        candidates.push({ handle: 'followers', name: 'Tất cả người theo dõi', avatar: '👥', badge: '📢 Thông báo tất cả' });
      }
      if ('official'.includes(query) || 'vocaflow'.includes(query)) {
        candidates.push({ handle: 'official', name: 'VocaFlow Chuẩn', avatar: 'icons/vocaflow_official_avatar.png', badge: '⭐ Official' });
      }

      if (typeof myFollowingMap !== 'undefined' && myFollowingMap) {
        Object.keys(myFollowingMap).forEach(uid => {
          const entry = getLiveUserRegistryEntry(uid);
          if (entry) {
            const handle = (entry.handle || entry.username || 'user').replace(/^@/, '');
            const name = entry.name || entry.displayName || handle;
            if (handle.toLowerCase().includes(query) || name.toLowerCase().includes(query)) {
              if (!candidates.some(c => c.handle.toLowerCase() === handle.toLowerCase())) {
                candidates.push({ handle, name, avatar: entry.avatar || '👤', uid });
              }
            }
          }
        });
      }

      if (typeof liveUserRegistry !== 'undefined' && liveUserRegistry) {
        Object.values(liveUserRegistry).forEach(entry => {
          if (entry && (entry.handle || entry.username)) {
            const handle = (entry.handle || entry.username).replace(/^@/, '');
            const name = entry.name || entry.displayName || handle;
            if (handle.toLowerCase().includes(query) || name.toLowerCase().includes(query)) {
              if (!candidates.some(c => c.handle.toLowerCase() === handle.toLowerCase())) {
                candidates.push({ handle, name, avatar: entry.avatar || '👤', uid: entry.uid });
              }
            }
          }
        });
      }

      if (candidates.length === 0) {
        popup.innerHTML = `<div style="font-size: 11.5px; color: var(--text-muted); padding: 8px 10px; text-align: center;">Không tìm thấy người dùng phù hợp</div>`;
        return;
      }

      popup.innerHTML = candidates.slice(0, 6).map(c => `
        <div class="mention-autocomplete-item" onclick="insertMentionHandle('${escapeHtml(c.handle)}')" style="display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 6px; cursor: pointer; transition: background 0.15s;" onmouseover="this.style.background='rgba(99,102,241,0.15)'" onmouseout="this.style.background='transparent'">
          <div style="width: 24px; height: 24px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: var(--surface); font-size: 12px; flex-shrink: 0;">
            ${renderAvatarHtml(c.avatar, 24, 12)}
          </div>
          <div style="overflow: hidden; flex: 1;">
            <div style="font-size: 12px; font-weight: 700; color: var(--text); white-space: nowrap; text-overflow: ellipsis; overflow: hidden;">${escapeHtml(c.name)} ${c.badge ? `<span class="badge" style="font-size: 9px; padding: 1px 4px; background: rgba(236,72,153,0.2); color: #f472b6;">${c.badge}</span>` : ''}</div>
            <div style="font-size: 10.5px; color: #818cf8;">@${escapeHtml(c.handle)}</div>
          </div>
        </div>
      `).join('');
    }

    function insertMentionHandle(handle) {
      if (!activeMentionInputElement) return;
      const inputEl = activeMentionInputElement;
      if (inputEl.isContentEditable) {
        const text = inputEl.innerText || '';
        const before = text.slice(0, activeMentionStartIndex);
        const after = text.slice(activeMentionStartIndex + activeMentionQuery.length + 1);
        inputEl.innerText = `${before}@${handle} ${after}`;
      } else {
        const text = inputEl.value;
        const before = text.slice(0, activeMentionStartIndex);
        const after = text.slice(activeMentionStartIndex + activeMentionQuery.length + 1);
        inputEl.value = `${before}@${handle} ${after}`;
        inputEl.focus();
        inputEl.selectionStart = inputEl.selectionEnd = (before + '@' + handle + ' ').length;
      }
      const popup = document.getElementById('vocaflow-mention-autocomplete-popup');
      if (popup) popup.style.display = 'none';
    }
    window.insertMentionHandle = insertMentionHandle;

    function startRealtimeNotificationListener() {
      try {
        if (typeof BroadcastChannel !== 'undefined' && !vocaflowNotifBroadcastChannel) {
          vocaflowNotifBroadcastChannel = new BroadcastChannel('vocaflow_notifications');
          vocaflowNotifBroadcastChannel.onmessage = (event) => {
            if (event.data && event.data.type === 'NEW_NOTIFICATION' && event.data.notif) {
              receiveInstantNotification(event.data.notif);
            }
          };
        }
      } catch (e) {
        console.warn('BroadcastChannel error:', e);
      }

      if (realtimeNotificationPollTimer) clearInterval(realtimeNotificationPollTimer);
      realtimeNotificationPollTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        pullCloudNotificationsSilently();
      }, 60000);
    }
    window.startRealtimeNotificationListener = startRealtimeNotificationListener;

    function dispatchInstantNotification(notif) {
      if (!notif || !notif.id) return;
      receiveInstantNotification(notif);
      if (vocaflowNotifBroadcastChannel) {
        try {
          vocaflowNotifBroadcastChannel.postMessage({ type: 'NEW_NOTIFICATION', notif });
        } catch (e) {}
      }
    }
    window.dispatchInstantNotification = dispatchInstantNotification;

    function receiveInstantNotification(notif) {
      if (typeof userNotifications === 'undefined' || !Array.isArray(userNotifications)) return;
      const exists = userNotifications.some(n => n.id === notif.id);
      if (exists) return;

      userNotifications.unshift(notif);
      if (userNotifications.length > 100) userNotifications = userNotifications.slice(0, 100);
      try {
        localStorage.setItem('vocaflow_notifications', JSON.stringify(userNotifications));
      } catch (e) {}

      if (typeof updateNotificationsUI === 'function') updateNotificationsUI();
      if (typeof renderNotificationsList === 'function') renderNotificationsList();
      if (typeof playVocaSfx === 'function') playVocaSfx('bell');
    }

    async function pullCloudNotificationsSilently() {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_')) return;
      const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
      const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
      const authParam = token ? `auth=${token}` : '';
      const queryParams = [authParam, 'orderBy="$key"', 'limitToLast=15'].filter(Boolean).join('&');
      const url = `${rtdbUrl}/users/${currentUser.uid}/notifications.json${queryParams ? '?' + queryParams : ''}`;

      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!data || typeof data !== 'object') return;

        const cloudNotifs = Object.values(data).filter(n => n && n.id);
        let hasNew = false;
        let newestNotif = null;

        if (typeof userNotifications === 'undefined' || !Array.isArray(userNotifications)) userNotifications = [];

        const existingIds = new Set(userNotifications.map(n => n.id));

        cloudNotifs.forEach(cn => {
          if (!existingIds.has(cn.id)) {
            userNotifications.unshift(cn);
            existingIds.add(cn.id);
            hasNew = true;
            if (!cn.isRead && !newestNotif) newestNotif = cn;
          }
        });

        if (hasNew) {
          userNotifications.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
          if (userNotifications.length > 100) userNotifications = userNotifications.slice(0, 100);
          localStorage.setItem('vocaflow_notifications', JSON.stringify(userNotifications));
          if (typeof updateNotificationsUI === 'function') updateNotificationsUI();
          if (typeof renderNotificationsList === 'function') renderNotificationsList();
          if (newestNotif && typeof showToast === 'function') {
            showToast(`🔔 ${newestNotif.title || 'Thông báo mới'}: ${newestNotif.message || ''}`);
          }
        }
      } catch (e) {
        // Silent fail in background
      }
    }
    window.pullCloudNotificationsSilently = pullCloudNotificationsSilently;

    function navigateToCommunityPost(postId) {
      if (!postId) return;
      if (typeof closeModal === 'function') closeModal('modal-notifications');

      let post = (typeof communityPosts !== 'undefined' && Array.isArray(communityPosts)) ? communityPosts.find(p => p.id === postId) : null;
      const myUid = (typeof currentUser !== 'undefined' && currentUser) ? currentUser.uid : '';

      if (post) {
        if (myUid && post.authorUid && post.authorUid !== myUid) {
          const aName = (typeof getCommunityAuthorName === 'function') ? getCommunityAuthorName(post) : (post.authorName || 'Flower');
          if (typeof openPublicProfileByAuthor === 'function') {
            openPublicProfileByAuthor(aName, post.authorUid);
          } else if (typeof openPublicProfileModal === 'function') {
            openPublicProfileModal(aName, post.authorUid);
          }
          setTimeout(() => {
            if (typeof switchPubProfileTab === 'function') switchPubProfileTab('community');
            if (typeof highlightAndScrollToPost === 'function') highlightAndScrollToPost(postId, 'pub');
          }, 300);
        } else {
          if (typeof openCommunityCenter === 'function') {
            openCommunityCenter('my');
          } else if (typeof openProfileModal === 'function') {
            openProfileModal('community');
          }
          setTimeout(() => {
            activePostCommentsMap.cc = postId;
            if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
            if (typeof highlightAndScrollToPost === 'function') highlightAndScrollToPost(postId, 'cc');
          }, 300);
        }
      } else {
        if (typeof openCommunityCenter === 'function') openCommunityCenter('all');
        else if (typeof openProfileModal === 'function') openProfileModal('community');
        if (typeof fetchAndRenderCommunityCenterFeed === 'function') {
          fetchAndRenderCommunityCenterFeed(true).then(() => {
            setTimeout(() => {
              if (typeof highlightAndScrollToPost === 'function') highlightAndScrollToPost(postId, 'cc');
            }, 400);
          });
        }
      }
    }
    window.navigateToCommunityPost = navigateToCommunityPost;

    async function editCommunityPost(postId) {
      const post = communityPosts.find(p => p.id === postId);
      if (!post || post.authorUid !== currentUser?.uid) return;
      const newText = prompt('Chỉnh sửa nội dung bài viết:', post.content || '');
      if (newText === null) return;
      post.content = newText.trim();
      post.updatedAt = new Date().toISOString();
      if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: post.content, updatedAt: post.updatedAt })
        });
        showToast('✏️ Đã cập nhật bài viết thành công!');
      } catch (err) {
        console.warn('Edit post sync error:', err);
      }
    }
    window.editCommunityPost = editCommunityPost;

    async function deleteCommunityPost(postId) {
      const post = communityPosts.find(p => p.id === postId);
      if (!post || post.authorUid !== currentUser?.uid) return;
      if (!confirm('Bạn có chắc chắn muốn xóa bài viết này không?')) return;

      communityPosts = communityPosts.filter(p => p.id !== postId);
      if (typeof renderCommunityCenterFeed === 'function') renderCommunityCenterFeed();
      if (typeof renderCommunityFeed === 'function') renderCommunityFeed();
      if (typeof renderPubProfileCommunityPosts === 'function') renderPubProfileCommunityPosts();

      try {
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
        const authParam = token ? `?auth=${token}` : '';

        await fetch(`${rtdbUrl}/community_posts/${postId}.json${authParam}`, { method: 'DELETE' });
        showToast('🗑️ Đã xóa bài viết thành công!');
      } catch (err) {
        console.warn('Delete post sync error:', err);
      }
    }
    window.deleteCommunityPost = deleteCommunityPost;

    function shareCommunityPost(postId) {
      const post = communityPosts.find(p => p.id === postId);
      if (!post) return;
      const handle = (post.authorHandle || 'user').replace(/^@/, '').trim();
      let baseUrl = 'https://iamjulies.github.io/VocaFlow';
      try {
        if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
          baseUrl = window.location.origin + (typeof getAppBasePath === 'function' ? getAppBasePath() : (window.location.pathname.includes('/VocaFlow') ? '/VocaFlow' : ''));
          baseUrl = baseUrl.replace(/\/+$/, '');
        }
      } catch (e) {}
      const url = `${baseUrl}/@${handle}/post/${postId}`;
      navigator.clipboard.writeText(url).then(() => {
        showToast('🔗 Đã sao chép liên kết bài viết vào bộ nhớ tạm!');
      }).catch(() => {
        prompt('Sao chép liên kết bài viết:', url);
      });
    }
    window.shareCommunityPost = shareCommunityPost;

    function switchPubProfileTab(tabName = 'decks') {
      const tabs = ['decks', 'stats', 'community'];
      tabs.forEach(t => {
        const btn = document.getElementById(`pub-tab-btn-${t}`);
        const panel = document.getElementById(`pub-tab-panel-${t}`);
        if (btn) {
          if (t === tabName) btn.classList.add('active');
          else btn.classList.remove('active');
        }
        if (panel) {
          panel.style.display = (t === tabName) ? 'block' : 'none';
        }
      });
      if (tabName === 'stats') {
        if (typeof render7DayPerformanceChart === 'function') {
          render7DayPerformanceChart('pub-profile-7day-chart-container', currentPublicProfileAuthor);
        }
      } else if (tabName === 'community') {
        renderPubProfileCommunityPosts();
      }

      // v0.10.9-55: Synchronize Sub-URL for Public Profile
      if (typeof updateAppUrlRoute === 'function' && currentPublicProfileAuthor && currentPublicProfileAuthor.resolvedHandle) {
        const cleanHandle = currentPublicProfileAuthor.resolvedHandle.replace(/^@+/, '');
        const name = currentPublicProfileAuthor.resolvedName || cleanHandle;
        const subRoute = tabName === 'decks' ? '' : `/${tabName}`;
        updateAppUrlRoute(`/@${cleanHandle}${subRoute}`, `${name} (@${cleanHandle}) - VocaFlow`);
      }
    }
    window.switchPubProfileTab = switchPubProfileTab;

    async function renderPubProfileCommunityPosts() {
      const container = document.getElementById('pub-view-community-container');
      if (!container) return;

      if (!currentPublicProfileAuthor) {
        container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">Không tìm thấy thông tin tác giả.</div>';
        return;
      }

      const targetUid = currentPublicProfileAuthor.targetUid;
      const targetName = (currentPublicProfileAuthor.resolvedName || '').trim().toLowerCase();
      const targetHandle = (currentPublicProfileAuthor.resolvedHandle || '').replace(/^@/, '').trim().toLowerCase();

      // Ensure communityPosts is loaded
      if (communityPosts.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">⏳ Đang tải bài viết...</div>';
        try {
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6000);
          const res = await fetch(`${rtdbUrl}/community_posts.json`, { signal: controller.signal });
          clearTimeout(timeoutId);
          if (res.ok) {
            const data = await res.json();
            if (data && typeof data === 'object') {
              communityPosts = Object.values(data).filter(p => p && p.id);
              communityPosts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
              localStorage.setItem('vocaflow_community_posts_cache', JSON.stringify(communityPosts.slice(0, 50)));
            }
          }
        } catch (e) {
          const cached = localStorage.getItem('vocaflow_community_posts_cache');
          if (cached) {
            try { communityPosts = JSON.parse(cached); } catch (err) {}
          }
        }
      }

      // Filter posts belonging to this author
      const authorPosts = communityPosts.filter(p => {
        if (!p) return false;
        if (targetUid && p.authorUid === targetUid) return true;
        if (targetHandle && (p.authorHandle || '').replace(/^@/, '').toLowerCase() === targetHandle) return true;
        if (targetName && (p.authorName || '').trim().toLowerCase() === targetName) return true;
        return false;
      });

      if (authorPosts.length === 0) {
        const displayName = currentPublicProfileAuthor.resolvedName || `@${currentPublicProfileAuthor.resolvedHandle || 'Flower'}`;
        container.innerHTML = `
          <div style="background: var(--surface-elevated); border: 1px solid var(--border); border-radius: 12px; padding: 32px 16px; text-align: center;">
            <div style="font-size: 36px; margin-bottom: 8px;">📭</div>
            <strong style="font-size: 14px; color: var(--text);">Chưa có bài viết nào</strong>
            <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">${escapeHtml(displayName)} chưa đăng bài viết nào trên VocaCommunity.</p>
          </div>
        `;
        return;
      }

      let html = '';
      authorPosts.forEach(post => {
        html += buildCommunityPostCardHtml(post, 'pub');
      });
      container.innerHTML = html;
    }
    window.renderPubProfileCommunityPosts = renderPubProfileCommunityPosts;

    function getStandardProfileUrl(handle) {
      const cleanHandle = (handle || '').replace(/^@/, '').trim();
      let baseUrl = 'https://iamjulies.github.io/VocaFlow/';
      try {
        if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
          baseUrl = window.location.origin + window.location.pathname.replace(/\/index\.html$/, '').replace(/\/vocaflow\.html$/, '');
          if (!baseUrl.endsWith('/')) baseUrl += '/';
        }
      } catch (e) {}
      return `${baseUrl}?user=@${cleanHandle}`;
    }
    window.getStandardProfileUrl = getStandardProfileUrl;

    function sharePublicProfile() {
      if (!currentPublicProfileAuthor) return;
      const name = currentPublicProfileAuthor.resolvedName || 'Flower';
      const handle = (currentPublicProfileAuthor.resolvedHandle || 'member').replace(/^@/, '');
      const profileUrl = getStandardProfileUrl(handle);
      const shareTitle = `Hồ sơ học từ vựng của @${handle} trên VocaFlow`;
      const shareText = `Khám phá hồ sơ học từ vựng của @${handle} (${name}) trên VocaFlow: ${profileUrl}`;

      if (navigator.share) {
        navigator.share({
          title: shareTitle,
          text: shareText,
          url: profileUrl
        }).then(() => {
          showToast(`🔗 Đã chia sẻ liên kết hồ sơ của @${handle}!`);
        }).catch(() => {
          copyProfileLinkFallback(profileUrl, handle);
        });
      } else {
        copyProfileLinkFallback(profileUrl, handle);
      }
    }
    window.sharePublicProfile = sharePublicProfile;

    function shareMyProfile() {
      if (!currentUser || !currentUser.email) {
        showToast('🔒 Hãy đăng nhập tài khoản để chia sẻ hồ sơ cá nhân nhé!');
        return;
      }
      const name = currentUser.displayName || 'Flower';
      const handle = (currentUser.username || currentUser.email.split('@')[0]).replace(/^@/, '');
      const profileUrl = getStandardProfileUrl(handle);
      const shareTitle = `Hồ sơ học từ vựng của @${handle} trên VocaFlow`;
      const shareText = `Khám phá hồ sơ học từ vựng của @${handle} (${name}) trên VocaFlow: ${profileUrl}`;

      if (navigator.share) {
        navigator.share({
          title: shareTitle,
          text: shareText,
          url: profileUrl
        }).then(() => {
          showToast(`🔗 Đã chia sẻ liên kết hồ sơ của bạn!`);
        }).catch(() => {
          copyProfileLinkFallback(profileUrl, handle);
        });
      } else {
        copyProfileLinkFallback(profileUrl, handle);
      }
    }
    window.shareMyProfile = shareMyProfile;

    function copyProfileLinkFallback(shareText, handle) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
          showToast(`🔗 Đã sao chép liên kết hồ sơ của @${handle}!`);
        }).catch(() => {
          showToast(`🔗 Hồ sơ Flower: @${handle}`);
        });
      } else {
        showToast(`🔗 Hồ sơ Flower: @${handle}`);
      }
    }

    function openProfileModal(initialTab = 'decks', communityFilter = null) {
      updateAuthUI();
      if (typeof updateLevelUI === 'function') updateLevelUI();
      if (typeof checkMasteryAchievements === 'function') checkMasteryAchievements();
      if (typeof renderProfilePinnedBadges === 'function') renderProfilePinnedBadges();
      if (typeof switchProfileTab === 'function') switchProfileTab(initialTab, communityFilter);
      openModal('modal-profile');
    }
    window.openProfileModal = openProfileModal;

    function openAuthModal(defaultTab = 'login') {
      openModal('modal-auth');
      switchAuthTab(defaultTab);
    }

    function switchAuthTab(tab) {
      const isLogin = tab === 'login';
      document.getElementById('form-login').style.display = isLogin ? 'block' : 'none';
      document.getElementById('form-register').style.display = isLogin ? 'none' : 'block';

      document.getElementById('tab-btn-login').className = isLogin ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline';
      document.getElementById('tab-btn-register').className = isLogin ? 'btn btn-sm btn-outline' : 'btn btn-sm btn-primary';

      const titleEl = document.getElementById('auth-modal-title');
      if (titleEl) {
        titleEl.textContent = isLogin ? 'Đăng nhập VocaFlow' : 'Tạo tài khoản mới';
      }
    }

    async function handleAuthActionFromProfile() {
      closeModal('modal-profile');
      if (currentUser) {
        await doLogout();
      } else {
        openAuthModal('login');
      }
    }

    async function doLogout() {
      if (!currentUser) return;
      if (!confirm('Bạn có chắc chắn muốn đăng xuất? Mọi dữ liệu của bạn sẽ được đồng bộ lên Cloud an toàn và thiết bị sẽ được đặt lại về trạng thái ban đầu.')) return;

      showToast('⏳ Đang đồng bộ dữ liệu lên Cloud trước khi đăng xuất...');
      try {
        await pushCurrentDatabaseToCloud();
      } catch (e) {
        console.warn('Sync before logout warning:', e);
      }
      closeFirebaseRealtimeSync();
      stopPeriodicBidirectionalSync();

      // 1. Clear all user account data from LocalStorage & Memory ("CHẾT LÀ HẾT")
      currentUser = null;
      localStorage.removeItem(STORAGE_KEY_AUTH);
      localStorage.removeItem('vocaflow_user_ledger');
      userLedger = [];
      localStorage.removeItem('vocaflow_purchased_decks');
      userPurchasedDeckIds = new Set();
      localStorage.removeItem('vocaflow_gemini_api_key');
      geminiApiKey = '';
      const apiInp = document.getElementById('setting-gemini-api-key');
      if (apiInp) apiInp.value = '';

      localStorage.removeItem('vocaflow_user_avatar');
      localStorage.removeItem('vocaflow_avatar_time');
      localStorage.removeItem('vocaflow_user_bio');
      localStorage.removeItem('vocaflow_user_points');
      localStorage.removeItem('vocaflow_user_hints');
      localStorage.removeItem('vocaflow_user_skips');
      localStorage.removeItem('vocaflow_economy_time');
      localStorage.removeItem(STORAGE_KEY_LAST_SYNC);
      localStorage.removeItem('vocaflow_referred_by');
      localStorage.removeItem('vocaflow_user_achievements');
      localStorage.removeItem('vocaflow_pinned_badges');
      userAchievements = {};
      userPinnedBadges = [];
      localStorage.removeItem('vocaflow_referrals_count');
      localStorage.removeItem('vocaflow_deleted_words');
      localStorage.removeItem('vocaflow_deleted_decks');
      deletedWordIds.clear();
      deletedDeckIds.clear();

      // Following & Followers complete wipeout
      myFollowingMap = {};
      myFollowersMap = {};
      localStorage.removeItem('vocaflow_following_map');
      localStorage.removeItem('vocaflow_followers_map');
      localStorage.removeItem('vocaflow_creator_profile_cache');

      // Notifications complete wipeout
      userNotifications = [];
      deletedNotificationIds.clear();
      localStorage.removeItem('vocaflow_user_notifications');
      localStorage.removeItem('vocaflow_deleted_notifications');
      localStorage.removeItem('vocaflow_notifications_cleared_time');
      if (typeof updateNotificationsUI === 'function') updateNotificationsUI();

      // Level & Prestige complete wipeout
      localStorage.removeItem('vocaflow_user_study_exp');
      localStorage.removeItem('vocaflow_user_last_claimed_level');
      localStorage.removeItem('vocaflow_claimed_prestige_chests');
      if (typeof updateLevelUI === 'function') updateLevelUI();

      // AI Mentor Chat & Quota complete wipeout
      aiChatHistory = [];
      aiQuizCache = {};
      aiChatDailyCount = 0;
      aiChatDailyDate = '';
      localStorage.removeItem('vocaflow_ai_chat_history');
      localStorage.removeItem('vocaflow_ai_chat_daily_count');
      localStorage.removeItem('vocaflow_ai_chat_daily_date');
      localStorage.removeItem('vocaflow_gemini_working_model');

      // VIP state complete wipeout
      userIsVip = false;
      userVipTier = 'none';
      userVipExpiresAt = 0;
      adminVipOverride = false;
      localStorage.removeItem('vocaflow_user_is_vip');
      localStorage.removeItem('vocaflow_user_vip_tier');
      localStorage.removeItem('vocaflow_user_vip_expires_at');
      localStorage.removeItem('vocaflow_admin_vip_override');
      localStorage.removeItem('vocaflow_pending_vip_payment');
      if (typeof renderAiChatMessages === 'function') renderAiChatMessages();
      if (typeof updateAiChatQuotaUI === 'function') updateAiChatQuotaUI();

      // Wardrobe & Aesthetics complete wipeout (v0.10.10-46)
      localStorage.removeItem('vocaflow_equipped_wardrobe');
      localStorage.removeItem('vocaflow_unlocked_wardrobe_items');
      if (typeof applyWardrobeToActiveUI === 'function') applyWardrobeToActiveUI();

      // 2. Reset decks & words to clean starter sample data (Trạng thái nguyên thủy)
      seedSampleData();
      saveDatabase(false);

      // 3. Reset points & inventory to guest defaults
      localStorage.setItem('vocaflow_user_points', '0');
      localStorage.setItem('vocaflow_user_hints', '5');
      localStorage.setItem('vocaflow_user_skips', '3');
      updateEconomyUI();

      // 4. Force difficulty to 'easy'
      currentQuizDifficulty = 'easy';
      currentSpellingDifficulty = 'easy';
      localStorage.setItem('vocaflow_quiz_difficulty', 'easy');
      localStorage.setItem('vocaflow_spelling_difficulty', 'easy');

      updateAuthUI();
      refreshActiveScreenData();
      showToast('👋 Đã đăng xuất an toàn. Thiết bị đã được đưa về trạng thái nguyên thủy.');
    }

    async function handleFormLogin(e) {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      // Clear guest/residual state immediately before logging in
      myFollowingMap = {};
      myFollowersMap = {};
      localStorage.removeItem('vocaflow_following_map');
      localStorage.removeItem('vocaflow_followers_map');
      userNotifications = [];
      deletedNotificationIds.clear();
      localStorage.removeItem('vocaflow_user_notifications');
      localStorage.removeItem('vocaflow_deleted_notifications');
      aiChatHistory = [];
      aiQuizCache = {};
      aiChatDailyCount = 0;
      aiChatDailyDate = '';
      localStorage.removeItem('vocaflow_ai_chat_history');
      localStorage.removeItem('vocaflow_ai_chat_daily_count');
      localStorage.removeItem('vocaflow_ai_chat_daily_date');
      localStorage.removeItem('vocaflow_user_ledger');
      userLedger = [];
      localStorage.removeItem(STORAGE_KEY_USER_POINTS);
      localStorage.removeItem(STORAGE_KEY_USER_HINTS);
      localStorage.removeItem(STORAGE_KEY_USER_SKIPS);
      localStorage.removeItem(STORAGE_KEY_ECONOMY_TIME);

      if (firebaseConfig.apiKey) {
        try {
          const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, returnSecureToken: true })
          });
          const data = await res.json();
          if (data.error) {
            alert('Lỗi đăng nhập: ' + (data.error.message || 'Sai email hoặc mật khẩu.'));
            return;
          }

          let finalDisplayName = data.displayName;
          let finalAvatar = '';
          let finalAvatarTime = 0;
          let finalBio = '';
          if (firebaseConfig.databaseURL) {
            try {
              const pRes = await fetch(`${firebaseConfig.databaseURL}/users/${data.localId}.json?auth=${data.idToken}`);
              if (pRes.ok) {
                const uData = await pRes.json();
                if (uData && typeof uData === 'object') {
                  const prof = uData.profile || {};
                  if (prof.displayName) finalDisplayName = prof.displayName;
                  if (prof.bio !== undefined) finalBio = prof.bio;
                  else if (uData.bio !== undefined) finalBio = uData.bio;
                  const av = prof.avatar || uData.avatar;
                  if (av && (av.startsWith('data:image') || av.startsWith('http'))) {
                    finalAvatar = av;
                    finalAvatarTime = parseInt(prof.avatarTime || uData.avatarTime || Date.now().toString(), 10);
                  }
                  // Restore VIP on login with Bulletproof Protection
                  if (prof.isVip !== undefined || uData.isVip !== undefined) {
                    const rIsVip = prof.isVip !== undefined ? !!prof.isVip : !!uData.isVip;
                    const rTier = prof.vipTier || uData.vipTier || 'none';
                    const rExp = prof.vipExpiresAt || uData.vipExpiresAt || 0;
                    applyVipState(rIsVip, rTier, rExp, 'auth_login', false);
                  }
                  // Restore Wardrobe on login (v0.10.10-46)
                  if (prof.equippedWardrobe || uData.equippedWardrobe) {
                    const eq = prof.equippedWardrobe || uData.equippedWardrobe;
                    localStorage.setItem('vocaflow_equipped_wardrobe', JSON.stringify(eq));
                  }
                  if (prof.unlockedWardrobeItems || uData.unlockedWardrobeItems) {
                    const un = prof.unlockedWardrobeItems || uData.unlockedWardrobeItems;
                    localStorage.setItem('vocaflow_unlocked_wardrobe_items', JSON.stringify(un));
                  }
                }
              }
            } catch (pErr) {}
          }
          if (!finalDisplayName) finalDisplayName = email.split('@')[0];

          currentUser = {
            uid: data.localId,
            email: data.email,
            displayName: finalDisplayName,
            bio: finalBio,
            avatar: finalAvatar,
            avatarTime: finalAvatarTime,
            isVip: userIsVip,
            vipTier: userVipTier,
            vipExpiresAt: userVipExpiresAt,
            idToken: data.idToken
          };
          if (finalAvatar) {
            localStorage.setItem('vocaflow_user_avatar', finalAvatar);
            localStorage.setItem('vocaflow_avatar_time', finalAvatarTime.toString());
          }
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        } catch (err) {
          console.warn('Firebase Auth error fallback:', err);
          currentUser = { uid: 'u_' + Date.now(), email: email, displayName: email.split('@')[0] };
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        }
      } else {
        currentUser = { uid: 'u_' + Date.now(), email: email, displayName: email.split('@')[0] };
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
      }

      closeModal('modal-auth');
      if (currentUser && currentUser.uid) {
        ensureUserHandleAssigned(currentUser);
      }
      updateAuthUI();
      showToast('Đăng nhập thành công!');
      handleManualSync();
      startPeriodicBidirectionalSync();
    }

    async function handleFormRegister(e) {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password').value;

      if (password !== confirmPassword) {
        alert('Mật khẩu xác nhận không khớp!');
        return;
      }

      if (firebaseConfig.apiKey) {
        try {
          const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, returnSecureToken: true })
          });
          const data = await res.json();
          if (data.error) {
            alert('Lỗi đăng ký: ' + (data.error.message || 'Không thể tạo tài khoản.'));
            return;
          }

          const finalName = name || email.split('@')[0];
          try {
            await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${firebaseConfig.apiKey}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ idToken: data.idToken, displayName: finalName, returnSecureToken: true })
            });
          } catch (uErr) {
            console.warn('Update displayName note:', uErr);
          }

          currentUser = {
            uid: data.localId,
            email: data.email,
            displayName: finalName,
            idToken: data.idToken
          };
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        } catch (err) {
          currentUser = { uid: 'u_' + Date.now(), email: email, displayName: name || email.split('@')[0] };
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        }
      } else {
        currentUser = { uid: 'u_' + Date.now(), email: email, displayName: name || email.split('@')[0] };
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
      }

      closeModal('modal-auth');
      if (currentUser && currentUser.uid && typeof ensureUserHandleAssigned === 'function') {
        ensureUserHandleAssigned(currentUser);
      }
      updateAuthUI();
      showToast('Tạo tài khoản thành công!');
      handleManualSync();
      startPeriodicBidirectionalSync();
    }

    async function handleForgotPassword() {
      const currentEmailInput = document.getElementById('login-email')?.value || document.getElementById('reg-email')?.value || document.getElementById('auth-email')?.value || '';
      const email = prompt('Nhập địa chỉ email của bạn để nhận liên kết đặt lại mật khẩu:', currentEmailInput);
      if (!email || !email.includes('@')) {
        if (email) showToast('⚠️ Vui lòng nhập địa chỉ email hợp lệ!');
        return;
      }

      showToast('⏳ Đang gửi email khôi phục mật khẩu...');
      try {
        const apiKey = (typeof firebaseConfig !== 'undefined' && firebaseConfig.apiKey) ? firebaseConfig.apiKey : '';
        if (apiKey) {
          const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              requestType: 'PASSWORD_RESET',
              email: email.trim()
            })
          });
          const data = await res.json();
          if (!res.ok) {
            let errDesc = data.error?.message || 'Không thể gửi email đặt lại mật khẩu.';
            if (errDesc.includes('EMAIL_NOT_FOUND')) errDesc = 'Không tìm thấy tài khoản nào gắn với email này!';
            alert('⚠️ ' + errDesc);
            return;
          }
        }
        alert(`📧 ĐÃ GỬI EMAIL THÀNH CÔNG!\n\nMột liên kết đặt lại mật khẩu đã được gửi tới: ${email}.\n\nVui lòng kiểm tra Hộp thư đến (và mục Thư rác / Spam) để bấm vào liên kết tạo mật khẩu mới nhé!`);
        showToast('📧 Đã gửi link đặt lại mật khẩu qua email!');
      } catch (err) {
        console.error('Password reset error:', err);
        showToast('⚠️ Lỗi kết nối gửi email khôi phục: ' + err.message);
      }
    }

    function sanitizeDecks(arr) {
      return (arr || []).map(d => ({
        ...d,
        isPinned: d.isPinned === true,
        isArchived: d.isArchived === true,
        updatedAt: d.updatedAt || d.createdAt || new Date().toISOString()
      }));
    }

    let autoSyncTimer = null;
    function saveDatabase(triggerAutoSync = true) {
      decks = sanitizeDecks(decks);
      localStorage.setItem(STORAGE_KEY_DECKS, JSON.stringify(decks));
      localStorage.setItem(STORAGE_KEY_WORDS, JSON.stringify(words));
      
      if (triggerAutoSync && currentUser && currentUser.uid) {
        if (autoSyncTimer) clearTimeout(autoSyncTimer);
        autoSyncTimer = setTimeout(() => {
          pushCurrentDatabaseToCloud();
        }, 1200);
      }
    }

    let isPushingDatabaseToCloud = false;
    let pendingCloudPushRequest = false;

    async function pushCurrentDatabaseToCloud() {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_') || !firebaseConfig.databaseURL) return;
      if (isPushingDatabaseToCloud) {
        pendingCloudPushRequest = true;
        return;
      }
      isPushingDatabaseToCloud = true;

      const userId = currentUser.uid;
      const rtdbUrl = firebaseConfig.databaseURL;
      const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
      const authParam = token ? `?auth=${token}` : '';

      try {
        // MULTI-DEVICE CONFLICT RESOLUTION (v0.10.10-4):
        // Check if another device synced newer changes to Cloud since our last sync.
        // If so, pull and merge before pushing to prevent race-condition overwrites.
        const lastLocalSync = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
        const lastLocalSyncTime = lastLocalSync ? new Date(lastLocalSync).getTime() : 0;

        if (lastLocalSyncTime > 0) {
          try {
            const syncCheckCtrl = new AbortController();
            const syncCheckTimeout = setTimeout(() => syncCheckCtrl.abort(), 3000);
            const syncCheckRes = await fetch(`${rtdbUrl}/users/${userId}/lastSync.json${authParam}`, { signal: syncCheckCtrl.signal });
            clearTimeout(syncCheckTimeout);

            if (syncCheckRes.ok) {
              const remoteLastSync = await syncCheckRes.json();
              const remoteSyncTime = remoteLastSync ? new Date(remoteLastSync).getTime() : 0;

              if (remoteSyncTime > lastLocalSyncTime + 1000) {
                console.info('[CloudSync] Newer remote data detected from another device. Reconciling before push...');
                const pullCtrl = new AbortController();
                const pullTimeout = setTimeout(() => pullCtrl.abort(), 4000);
                const fullPullRes = await fetch(`${rtdbUrl}/users/${userId}.json${authParam}`, { signal: pullCtrl.signal });
                clearTimeout(pullTimeout);

                if (fullPullRes.ok) {
                  const remoteCloudData = await fullPullRes.json();
                  if (remoteCloudData && typeof remoteCloudData === 'object') {
                    mergeCloudDataIntoLocal(remoteCloudData, false);
                  }
                }
              }
            }
          } catch (checkErr) {
            // If remote check times out or network is flaky, proceed with local push
          }
        }

        decks = sanitizeDecks(decks);
        const currentAv = getUserAvatar();
        const avToSave = (typeof currentAv === 'string' && (currentAv.startsWith('data:image') || currentAv.startsWith('http'))) ? currentAv : '';
        const avTimeToSave = parseInt(localStorage.getItem('vocaflow_avatar_time') || Date.now().toString(), 10);
        const refToSave = localStorage.getItem('vocaflow_referred_by') || (currentUser && currentUser.referredBy) || '';
        const currentStudyExp = (typeof getUserStudyExp === 'function') ? getUserStudyExp() : parseInt(localStorage.getItem('vocaflow_user_study_exp') || '0', 10);
        const currentLvlInfo = (typeof calculateUserLevel === 'function') ? calculateUserLevel(currentStudyExp) : { level: 1 };
        const currentLastClaimedLevel = parseInt(localStorage.getItem('vocaflow_user_last_claimed_level') || '1', 10);
        const currentPrestigeChests = parseInt(localStorage.getItem('vocaflow_claimed_prestige_chests') || '0', 10);

        const payload = {
          profile: {
            displayName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Khách'),
            username: currentUser.username || '',
            lastUsernameChangeTimestamp: currentUser.lastUsernameChangeTimestamp || 0,
            bio: currentUser.bio || '',
            currentBand: currentUser.currentBand || localStorage.getItem('vocaflow_user_current_band') || 'none',
            targetBand: currentUser.targetBand || localStorage.getItem('vocaflow_user_target_band') || '8.0',
            email: currentUser.email || '',
            avatar: avToSave,
            avatarTime: avTimeToSave,
            referredBy: refToSave,
            pinnedBadges: userPinnedBadges,
            achievementsCount: Object.values(userAchievements).filter(a => a && a.unlocked).length,
            studyExp: currentStudyExp,
            level: currentLvlInfo.level,
            lastClaimedLevel: currentLastClaimedLevel,
            claimedPrestigeChests: currentPrestigeChests,
            geminiApiKey: geminiApiKey || '',
            geminiApiKeys: getStoredApiKeys(),
            azureSpeechKey: (typeof getEffectiveAzureSpeechKey === 'function' ? getEffectiveAzureSpeechKey() : localStorage.getItem('vocaflow_azure_speech_key')) || '',
            azureSpeechRegion: (typeof getEffectiveAzureSpeechRegion === 'function' ? getEffectiveAzureSpeechRegion() : localStorage.getItem('vocaflow_azure_speech_region')) || 'japaneast',
            speakingEngineMode: (typeof getSpeakingEngineMode === 'function' ? getSpeakingEngineMode() : localStorage.getItem('vocaflow_speaking_engine_mode')) || 'hybrid',
            followerCount: Math.max(currentUser.followerCount || 0, Object.keys(myFollowersMap || {}).length),
            followingCount: Math.max(currentUser.followingCount || 0, Object.keys(myFollowingMap || {}).length),
            isVip: isUserVip(),
            vipTier: getUserVipTier(),
            vipExpiresAt: userVipExpiresAt,
            lastActiveAt: Date.now(),
            lastSync: new Date().toISOString(),
            equippedWardrobe: (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : { frame: 'default', nameEffect: 'default', title: 'default' },
            unlockedWardrobeItems: (typeof getUnlockedWardrobeItems === 'function') ? getUnlockedWardrobeItems() : { frames: ['default'], nameEffects: ['default'], titles: ['default'] }
          },
          equippedWardrobe: (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : { frame: 'default', nameEffect: 'default', title: 'default' },
          unlockedWardrobeItems: (typeof getUnlockedWardrobeItems === 'function') ? getUnlockedWardrobeItems() : { frames: ['default'], nameEffects: ['default'], titles: ['default'] },
          studyExp: currentStudyExp,
          level: currentLvlInfo.level,
          lastClaimedLevel: currentLastClaimedLevel,
          claimedPrestigeChests: currentPrestigeChests,
          following: myFollowingMap,
          ...(Object.keys(myFollowersMap || {}).length > 0 ? { followers: myFollowersMap } : {}),
          notifications: (() => {
            const nMap = {};
            userNotifications.forEach(n => { if (n && n.id) nMap[n.id] = n; });
            return nMap;
          })(),
          achievements: userAchievements,
          pinnedBadges: userPinnedBadges,
          purchasedDeckIds: Array.from(userPurchasedDeckIds),
          deckSort: currentDeckSort,
          deckTab: currentDeckTab,
          wordFilter: currentWordFilter,
          decks: decks,
          words: words,
          mistakeNotebook: getMistakeWordsList(),
          deletedMistakeWordKeys: Array.from(typeof deletedMistakeWordKeys !== 'undefined' ? deletedMistakeWordKeys : (new Set(JSON.parse(localStorage.getItem('vocaflow_deleted_mistakes') || '[]')))),
          unfollowedUserUids: Array.from(unfollowedUserUids),
          deletedWordIds: Array.from(deletedWordIds),
          deletedDeckIds: Array.from(deletedDeckIds),
          aiChatHistory: sanitizeAiChatHistoryForCloud(aiChatHistory),
          economy: {
            points: getUserPoints(),
            hints: getUserHints(),
            skips: getUserSkips(),
            studyExp: currentStudyExp,
            level: currentLvlInfo.level,
            lastClaimedLevel: currentLastClaimedLevel,
            claimedPrestigeChests: currentPrestigeChests,
            flowFreezes: getUserFlowFreezes(),
            luckySpins: Math.max(0, parseInt(localStorage.getItem('vocaflow_lucky_spins_left') || '0', 10)),
            luckySpinsDate: localStorage.getItem('vocaflow_last_spin_date') || getTodayString(),
            lastVipSpinDate: localStorage.getItem('vocaflow_last_vip_spin_date') || ((typeof formatLocalDateString === 'function') ? formatLocalDateString(new Date()) : getTodayString()),
            lastAdWatchTime: parseInt(localStorage.getItem('vocaflow_last_ad_watch_time') || '0', 10),
            updatedAt: new Date().toISOString()
          },
          aiChatQuota: {
            dailyDate: aiChatDailyDate || getTodayDateString(),
            dailyCount: aiChatDailyCount,
            updatedAt: new Date().toISOString()
          },
          flow: {
            days: calculateCurrentFlow().currentFlow,
            pureDays: calculateCurrentFlow().pureFlow,
            max: calculateCurrentFlow().maxFlow,
            freezes: getUserFlowFreezes(),
            updatedAt: new Date().toISOString()
          },
          flowDates: getFlowDates(),
          flowFreezeDates: getFlowFreezeDates(),
          flowFreezes: getUserFlowFreezes(),
          dailyStudyTime: (typeof getDailyStudyTimeMap === 'function') ? getDailyStudyTimeMap() : {},
          ledger: (() => {
            const lMap = {};
            if (Array.isArray(userLedger)) {
              userLedger.slice(0, 100).forEach(tx => {
                if (tx && tx.id) lMap[tx.id] = tx;
              });
            }
            return lMap;
          })(),
          settings: {
            showReviewQueue: showReviewQueueSetting,
            showFilterPos: showFilterPosSetting,
            showFilterCefr: showFilterCefrSetting,
            showFilterScore: showFilterScoreSetting,
            showTimestamp: showTimestampSetting,
            speechRateEn: currentSpeechRateEn,
            speechRateVi: currentSpeechRateVi,
            sfxEnabled: (typeof sfxEnabled !== 'undefined' ? sfxEnabled : true),
            sfxVolume: (typeof sfxVolume !== 'undefined' ? sfxVolume : 80),
            vipCatMemesEnabled: localStorage.getItem('vocaflow_vip_cat_memes_enabled') !== 'false',
            vipCatMemesDuration: parseFloat(localStorage.getItem('vocaflow_vip_cat_memes_duration') || '2.5') || 2.5,
            updatedAt: new Date().toISOString()
          },
          lastActiveAt: Date.now(),
          lastSync: new Date().toISOString()
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        // Safe PATCH method protects sibling nodes (following, followers, notifications)
        await fetch(`${rtdbUrl}/users/${userId}.json${authParam}`, {
          method: 'PATCH',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        clearTimeout(timeoutId);

        // Keep lightweight VIP index in sync (v0.10.10-3)
        if (isUserVip()) {
          fetch(`${rtdbUrl}/vip_users_index/${userId}.json${authParam}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: userId,
              displayName: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Khách'),
              username: currentUser.username || '',
              avatar: avToSave,
              equippedWardrobe: (typeof getEquippedWardrobe === 'function') ? getEquippedWardrobe() : null,
              isVip: true,
              vipTier: getUserVipTier(),
              vipExpiresAt: userVipExpiresAt,
              updatedAt: new Date().toISOString()
            })
          }).catch(() => {});
        }

        localStorage.setItem(STORAGE_KEY_LAST_SYNC, new Date().toISOString());
      } catch (err) {
        console.warn('Auto background push note:', err);
      } finally {
        isPushingDatabaseToCloud = false;
        if (pendingCloudPushRequest) {
          pendingCloudPushRequest = false;
          setTimeout(() => {
            pushCurrentDatabaseToCloud();
          }, 1000);
        }
      }
    }
    window.pushCurrentDatabaseToCloud = pushCurrentDatabaseToCloud;
    window.mergeCloudDataIntoLocal = mergeCloudDataIntoLocal;

    // =========================================================================
    // FIREBASE REALTIME WEBSOCKET & SSE EVENTSTREAM ENGINE (v0.10.9-alpha-31)
    // =========================================================================
    let rtdbEventSource = null;
    let rtdbEventSourceRetryTimer = null;
    let rtdbActiveSyncUid = null;

    function initFirebaseRealtimeSync(uid, idToken) {
      if (!uid || uid.startsWith('guest_') || !firebaseConfig.databaseURL) return;
      if (rtdbEventSource && rtdbActiveSyncUid === uid) return; // already active for current user

      closeFirebaseRealtimeSync();
      rtdbActiveSyncUid = uid;

      const authParam = idToken ? `?auth=${idToken}` : '';
      const streamUrl = `${firebaseConfig.databaseURL}/users/${uid}.json${authParam}`;

      try {
        if (typeof EventSource !== 'undefined') {
          rtdbEventSource = new EventSource(streamUrl);

          rtdbEventSource.addEventListener('put', (e) => {
            handleRealtimeCloudEvent('put', e.data);
          });

          rtdbEventSource.addEventListener('patch', (e) => {
            handleRealtimeCloudEvent('patch', e.data);
          });

          rtdbEventSource.onerror = () => {
            if (rtdbEventSource) {
              try { rtdbEventSource.close(); } catch (e) {}
              rtdbEventSource = null;
            }
            if (rtdbEventSourceRetryTimer) clearTimeout(rtdbEventSourceRetryTimer);
            rtdbEventSourceRetryTimer = setTimeout(async () => {
              if (currentUser && currentUser.uid && !currentUser.uid.startsWith('guest_')) {
                const freshToken = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser.idToken || '');
                initFirebaseRealtimeSync(currentUser.uid, freshToken);
              }
            }, 15000);
          };
        }
      } catch (err) {
        console.warn('Realtime Stream Init note:', err);
      }
    }

    function closeFirebaseRealtimeSync() {
      if (rtdbEventSourceRetryTimer) {
        clearTimeout(rtdbEventSourceRetryTimer);
        rtdbEventSourceRetryTimer = null;
      }
      if (rtdbEventSource) {
        try { rtdbEventSource.close(); } catch (e) {}
        rtdbEventSource = null;
      }
      rtdbActiveSyncUid = null;
    }

    function handleRealtimeCloudEvent(eventType, rawData) {
      if (!rawData || !currentUser || !currentUser.uid) return;
      try {
        const parsed = JSON.parse(rawData);
        if (!parsed || typeof parsed !== 'object') return;
        const { path, data } = parsed;
        if (data === null || typeof data === 'undefined') return;

        if (path === '/' || path === '') {
          mergeCloudDataIntoLocal(data, false);
        } else if (path === '/economy' || path.startsWith('/economy')) {
          applyCloudEconomyPatch(data, path);
        } else if (path.startsWith('/flow') || path.startsWith('/flowDates') || path.startsWith('/flowFreezeDates')) {
          applyCloudFlowPatch(path, data);
        } else if (path.startsWith('/profile') || path === '/vip') {
          applyCloudProfilePatch(path, data);
        } else if (path.startsWith('/settings') || path === '/settings') {
          applyCloudSettingsPatch(data);
        } else if (path.startsWith('/notifications') || path === '/notifications') {
          applyCloudNotificationsPatch(data);
        } else if (path.startsWith('/following') || path.startsWith('/followers')) {
          applyCloudSocialPatch(path, data);
        }
      } catch (e) {
        console.warn('Realtime event parse note:', e);
      }
    }

    // Zero-latency instant patch for ad cooldown across devices (v0.10.9-33)
    function patchInstantAdCooldownToCloud(timestamp) {
      if (!currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_') || !firebaseConfig.databaseURL) return;
      const authParam = currentUser.idToken ? `?auth=${currentUser.idToken}` : '';
      const nowTs = Number(timestamp) || Date.now();
      try {
        fetch(`${firebaseConfig.databaseURL}/users/${currentUser.uid}/economy.json${authParam}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lastAdWatchTime: nowTs, updatedAt: new Date().toISOString() })
        }).catch(() => {});
      } catch (e) {}
    }
    window.patchInstantAdCooldownToCloud = patchInstantAdCooldownToCloud;

    function applyCloudEconomyPatch(ecoData, path = '') {
      if (ecoData === null || typeof ecoData === 'undefined') return;

      // Handle direct sub-path patch: /economy/lastAdWatchTime
      if (path.includes('lastAdWatchTime') || (typeof ecoData === 'number' && path.includes('lastAdWatchTime'))) {
        const rAd = typeof ecoData === 'number' ? ecoData : parseInt(ecoData, 10);
        const lAd = parseInt(localStorage.getItem('vocaflow_last_ad_watch_time') || '0', 10);
        if (!isNaN(rAd) && rAd > lAd) {
          localStorage.setItem('vocaflow_last_ad_watch_time', rAd.toString());
          if (typeof updateAdButtonCooldownState === 'function') updateAdButtonCooldownState();
          if (typeof updateShopBonusesUI === 'function') updateShopBonusesUI();
        }
        return;
      }

      if (typeof ecoData !== 'object') return;
      const remotePoints = typeof ecoData.points === 'number' ? ecoData.points : parseInt(ecoData.points, 10);
      const remoteHints = typeof ecoData.hints === 'number' ? ecoData.hints : parseInt(ecoData.hints, 10);
      const remoteSkips = typeof ecoData.skips === 'number' ? ecoData.skips : parseInt(ecoData.skips, 10);
      if (!isNaN(remotePoints)) localStorage.setItem(STORAGE_KEY_USER_POINTS, remotePoints.toString());
      if (!isNaN(remoteHints)) localStorage.setItem(STORAGE_KEY_USER_HINTS, remoteHints.toString());
      if (!isNaN(remoteSkips)) localStorage.setItem(STORAGE_KEY_USER_SKIPS, remoteSkips.toString());

      const remoteSpins = typeof ecoData.luckySpins === 'number' ? ecoData.luckySpins : parseInt(ecoData.luckySpins, 10);
      if (!isNaN(remoteSpins)) {
        localStorage.setItem('vocaflow_lucky_spins_left', Math.max(0, remoteSpins).toString());
      }
      if (ecoData.luckySpinsDate) localStorage.setItem('vocaflow_last_spin_date', ecoData.luckySpinsDate);
      if (ecoData.lastVipSpinDate) localStorage.setItem('vocaflow_last_vip_spin_date', ecoData.lastVipSpinDate);
      if (ecoData.lastAdWatchTime) {
        const rAd = parseInt(ecoData.lastAdWatchTime, 10);
        const lAd = parseInt(localStorage.getItem('vocaflow_last_ad_watch_time') || '0', 10);
        if (!isNaN(rAd) && rAd > lAd) localStorage.setItem('vocaflow_last_ad_watch_time', rAd.toString());
      }

      if (ecoData.studyExp !== undefined) {
        const remoteExp = parseInt(ecoData.studyExp, 10);
        const localExp = (typeof getUserStudyExp === 'function') ? getUserStudyExp() : parseInt(localStorage.getItem('vocaflow_user_study_exp') || '0', 10);
        if (!isNaN(remoteExp) && remoteExp > localExp) {
          localStorage.setItem('vocaflow_user_study_exp', remoteExp.toString());
        }
      }
      if (ecoData.lastClaimedLevel !== undefined) {
        const remoteClaimedLvl = parseInt(ecoData.lastClaimedLevel, 10);
        const localClaimedLvl = parseInt(localStorage.getItem('vocaflow_user_last_claimed_level') || '1', 10);
        if (!isNaN(remoteClaimedLvl) && remoteClaimedLvl > localClaimedLvl) {
          localStorage.setItem('vocaflow_user_last_claimed_level', remoteClaimedLvl.toString());
        }
      }
      if (ecoData.claimedPrestigeChests !== undefined) {
        const remotePrestige = parseInt(ecoData.claimedPrestigeChests, 10);
        const localPrestige = parseInt(localStorage.getItem('vocaflow_claimed_prestige_chests') || '0', 10);
        if (!isNaN(remotePrestige) && remotePrestige > localPrestige) {
          localStorage.setItem('vocaflow_claimed_prestige_chests', remotePrestige.toString());
        }
      }

      updateEconomyUI();
      if (typeof updateLevelUI === 'function') updateLevelUI();
      if (typeof updateLuckyWheelUI === 'function') updateLuckyWheelUI();
      if (typeof updateShopBonusesUI === 'function') updateShopBonusesUI();
      if (typeof updateAdButtonCooldownState === 'function') updateAdButtonCooldownState();
    }

    function applyCloudFlowPatch(path, data) {
      if (path === '/flowDates' && Array.isArray(data)) {
        const localFlow = getFlowDates();
        const merged = Array.from(new Set([...localFlow, ...data])).sort();
        localStorage.setItem('vocaflow_flow_dates', JSON.stringify(merged));
        localStorage.setItem('vocaflow_study_dates', JSON.stringify(merged));
      } else if (path === '/flowFreezeDates' && Array.isArray(data)) {
        const localFreeze = getFlowFreezeDates();
        const merged = Array.from(new Set([...localFreeze, ...data])).sort();
        localStorage.setItem('vocaflow_flow_freeze_dates', JSON.stringify(merged));
        localStorage.setItem('vocaflow_streak_freeze_history', JSON.stringify(merged));
      } else if (data && typeof data === 'object') {
        if (Array.isArray(data.dates)) {
          const merged = Array.from(new Set([...getFlowDates(), ...data.dates])).sort();
          localStorage.setItem('vocaflow_flow_dates', JSON.stringify(merged));
        }
        if (data.freezes !== undefined) {
          localStorage.setItem('vocaflow_flow_freezes', String(data.freezes));
        }
      }
      updateFlowUI();
      if (typeof renderFlowCalendar === 'function') renderFlowCalendar();
    }

    function applyCloudProfilePatch(path, data) {
      if (!data || typeof data !== 'object' || !currentUser) return;
      let changed = false;
      if (data.displayName && data.displayName !== currentUser.displayName) {
        currentUser.displayName = data.displayName;
        changed = true;
      }
      if (data.username && data.username !== currentUser.username) {
        currentUser.username = data.username;
        changed = true;
      }
      if (data.bio !== undefined && data.bio !== currentUser.bio) {
        currentUser.bio = data.bio;
        localStorage.setItem('vocaflow_user_bio', data.bio);
        changed = true;
      }
      if (data.isVip !== undefined) {
        applyVipState(!!data.isVip, data.vipTier || 'monthly', Number(data.vipExpiresAt || 0), 'realtime_patch', false);
      }
      if (data.equippedWardrobe && typeof data.equippedWardrobe === 'object') {
        currentUser.equippedWardrobe = data.equippedWardrobe;
        localStorage.setItem('vocaflow_equipped_wardrobe', JSON.stringify(data.equippedWardrobe));
        changed = true;
      }
      if (data.unlockedWardrobeItems && typeof data.unlockedWardrobeItems === 'object') {
        currentUser.unlockedWardrobeItems = data.unlockedWardrobeItems;
        localStorage.setItem('vocaflow_unlocked_wardrobe_items', JSON.stringify(data.unlockedWardrobeItems));
        changed = true;
      }
      if (changed) {
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
      }
    }

    function applyCloudSettingsPatch(settingsData) {
      if (!settingsData || typeof settingsData !== 'object') return;
      if (typeof settingsData.showReviewQueue === 'boolean') {
        showReviewQueueSetting = settingsData.showReviewQueue;
        localStorage.setItem(STORAGE_KEY_SHOW_REVIEW_QUEUE, showReviewQueueSetting.toString());
      }
      if (typeof settingsData.showFilterPos === 'boolean') {
        showFilterPosSetting = settingsData.showFilterPos;
        localStorage.setItem(STORAGE_KEY_SHOW_FILTER_POS, showFilterPosSetting.toString());
      }
      if (typeof settingsData.showFilterCefr === 'boolean') {
        showFilterCefrSetting = settingsData.showFilterCefr;
        localStorage.setItem(STORAGE_KEY_SHOW_FILTER_CEFR, showFilterCefrSetting.toString());
      }
      if (typeof settingsData.showFilterScore === 'boolean') {
        showFilterScoreSetting = settingsData.showFilterScore;
        localStorage.setItem(STORAGE_KEY_SHOW_FILTER_SCORE, showFilterScoreSetting.toString());
      }
      if (typeof settingsData.showTimestamp === 'boolean') {
        showTimestampSetting = settingsData.showTimestamp;
        localStorage.setItem(STORAGE_KEY_SHOW_TIMESTAMP, showTimestampSetting ? 'true' : 'false');
        applyTimestampDisplay();
      }
      if (typeof settingsData.vipCatMemesEnabled === 'boolean') {
        localStorage.setItem('vocaflow_vip_cat_memes_enabled', settingsData.vipCatMemesEnabled ? 'true' : 'false');
        const memeChk = document.getElementById('setting-vip-cat-meme');
        if (memeChk) memeChk.checked = settingsData.vipCatMemesEnabled;
        const durationCont = document.getElementById('setting-vip-cat-meme-duration-container');
        if (durationCont) {
          durationCont.style.opacity = settingsData.vipCatMemesEnabled ? '1' : '0.4';
          durationCont.style.pointerEvents = settingsData.vipCatMemesEnabled ? 'auto' : 'none';
        }
      }
      if (typeof settingsData.vipCatMemesDuration === 'number') {
        const dur = Math.max(1.0, Math.min(4.0, settingsData.vipCatMemesDuration));
        localStorage.setItem('vocaflow_vip_cat_memes_duration', dur.toFixed(1));
        const durationSlider = document.getElementById('setting-vip-cat-meme-duration');
        const durationLabel = document.getElementById('vip-cat-meme-duration-label');
        if (durationSlider) durationSlider.value = dur;
        if (durationLabel) durationLabel.textContent = `${dur.toFixed(1)} giây`;
      }
      applyUiFilterSettings();
    }

    function applyCloudNotificationsPatch(notifsData) {
      if (!notifsData || typeof notifsData !== 'object') return;
      const list = Object.values(notifsData).filter(n => n && n.id && !deletedNotificationIds.has(n.id));
      const map = new Map();
      userNotifications.forEach(n => { if (n && n.id) map.set(n.id, n); });
      list.forEach(n => { map.set(n.id, n); });
      userNotifications = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 100);
      localStorage.setItem('vocaflow_user_notifications', JSON.stringify(userNotifications));
      updateNotificationsUI();
      if (typeof renderNotificationsList === 'function') renderNotificationsList();
    }

    function applyCloudSocialPatch(path, data) {
      if (!data || typeof data !== 'object') return;
      if (path.startsWith('/following')) {
        myFollowingMap = { ...myFollowingMap, ...data };
        if (currentUser && currentUser.uid) delete myFollowingMap[currentUser.uid];
        localStorage.setItem('vocaflow_following_map', JSON.stringify(myFollowingMap));
      } else if (path.startsWith('/followers')) {
        myFollowersMap = { ...myFollowersMap, ...data };
        if (currentUser && currentUser.uid) delete myFollowersMap[currentUser.uid];
        localStorage.setItem('vocaflow_followers_map', JSON.stringify(myFollowersMap));
      }
      if (currentUser) {
        currentUser.followingCount = Object.keys(myFollowingMap).length;
        currentUser.followerCount = Object.keys(myFollowersMap).length;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
      }
    }

    // =========================================================================
    // REALTIME SYNC & NETWORK STATUS UI ENGINE (v0.10.8-alpha-24)
    // =========================================================================
    function updateSyncStatusUI(status = 'online') {
      const syncIcon = document.getElementById('sync-icon');
      const syncText = document.getElementById('sync-text');
      const syncIconMob = document.getElementById('sync-icon-mobile');
      const syncTextMob = document.getElementById('sync-text-mobile');
      const syncBadge = document.getElementById('sync-status-badge');
      const btnCloudSync = document.getElementById('btn-cloud-sync');

      const isOnline = navigator.onLine;

      if (status === 'syncing') {
        if (syncIcon) syncIcon.textContent = '🔄';
        if (syncText) syncText.textContent = 'Đang đồng bộ...';
        if (syncIconMob) syncIconMob.textContent = '🔄';
        if (syncTextMob) syncTextMob.textContent = 'Đang đồng bộ...';
        if (syncBadge) {
          syncBadge.textContent = 'Đang kết nối Cloud...';
          syncBadge.style.color = '#38bdf8';
        }
        if (btnCloudSync) {
          btnCloudSync.style.borderColor = 'rgba(56, 189, 248, 0.5)';
          btnCloudSync.style.color = '#38bdf8';
        }
        return;
      }

      if (!isOnline || status === 'offline') {
        if (syncIcon) syncIcon.textContent = '☁️';
        if (syncText) syncText.textContent = 'Ngoại tuyến';
        if (syncIconMob) syncIconMob.textContent = '☁️';
        if (syncTextMob) syncTextMob.textContent = 'Ngoại tuyến';
        if (syncBadge) {
          syncBadge.textContent = 'Mất kết nối Internet (Ngoại tuyến)';
          syncBadge.style.color = '#ef4444';
        }
        if (btnCloudSync) {
          btnCloudSync.style.borderColor = 'rgba(245, 158, 11, 0.5)';
          btnCloudSync.style.color = '#fbbf24';
          btnCloudSync.title = 'Mất kết nối Internet - Đang lưu dữ liệu ngoại tuyến';
        }
        return;
      }

      // Online status
      const lastSyncTime = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
      let syncTooltip = 'Trực tuyến • Bấm để đồng bộ Cloud';
      if (lastSyncTime) {
        try {
          const syncDate = new Date(lastSyncTime);
          syncTooltip = `Trực tuyến • Đồng bộ lần cuối: ${syncDate.toLocaleTimeString('vi-VN')}`;
        } catch (e) {}
      }

      if (syncIcon) syncIcon.textContent = '☁️';
      if (syncText) syncText.textContent = 'Trực tuyến';
      if (syncIconMob) syncIconMob.textContent = '☁️';
      if (syncTextMob) syncTextMob.textContent = 'Trực tuyến';
      if (syncBadge) {
        syncBadge.textContent = 'Trực tuyến (Đã kết nối Cloud)';
        syncBadge.style.color = '#10b981';
      }
      if (btnCloudSync) {
        btnCloudSync.style.borderColor = 'rgba(16, 185, 129, 0.4)';
        btnCloudSync.style.color = '#34d399';
        btnCloudSync.title = syncTooltip;
      }
    }
    window.updateSyncStatusUI = updateSyncStatusUI;

    window.addEventListener('online', () => {
      console.info('🌐 [Network] Trình duyệt báo: Trực tuyến (Online)');
      updateSyncStatusUI('online');
      showToast('🌐 Đã kết nối mạng trở lại (Trực tuyến)');
      if (currentUser && currentUser.email && !isSyncing) {
        handleManualSync();
      }
    });

    window.addEventListener('offline', () => {
      console.info('🔌 [Network] Trình duyệt báo: Mất kết nối mạng (Offline)');
      updateSyncStatusUI('offline');
      showToast('⚠️ Mất kết nối Internet (Ngoại tuyến)');
    });

    // =========================================================================
    // BIDIRECTIONAL MERGE & GRANULAR SYNC ENGINE (v0.10.9-alpha-31)
    // =========================================================================
    function mergeCloudDataIntoLocal(cloudData, triggerCloudPush = false) {
      if (!cloudData || typeof cloudData !== 'object') return;

      // 1. Profile DisplayName, Username, Bio & ReferredBy
      const remoteProf = cloudData.profile || {};
      const remoteName = remoteProf.displayName || cloudData.displayName;
      const remoteRef = (remoteProf && remoteProf.referredBy) || cloudData.referredBy;
      if (remoteRef && typeof remoteRef === 'string') {
        localStorage.setItem('vocaflow_referred_by', remoteRef);
        if (currentUser) currentUser.referredBy = remoteRef;
      }

      // 2. VIP State with Bulletproof Monotonic Sync
      if (remoteProf.isVip !== undefined || cloudData.isVip !== undefined) {
        const rIsVip = (remoteProf.isVip !== undefined) ? !!remoteProf.isVip : !!cloudData.isVip;
        const rTier = remoteProf.vipTier || cloudData.vipTier || 'none';
        const rExp = Number(remoteProf.vipExpiresAt || cloudData.vipExpiresAt || 0);
        const isRemoteActive = rIsVip && (rTier === 'lifetime' || rExp > getTrustedCurrentTimestamp());
        
        const localExp = parseInt(localStorage.getItem('vocaflow_user_vip_expires_at') || '0', 10);
        const localTier = localStorage.getItem('vocaflow_user_vip_tier') || 'none';
        const isLocalActive = userIsVip && (localTier === 'lifetime' || localExp > getTrustedCurrentTimestamp());
        
        if (isRemoteActive || isLocalActive) {
          let localIsAhead = false;
          if (localExp > rExp && localTier !== 'none' && localTier !== 'lifetime') localIsAhead = true;
          const tierRanks = { 'none': 0, 'monthly': 1, 'yearly': 2, 'lifetime': 3 };
          if (tierRanks[localTier] > tierRanks[rTier]) localIsAhead = true;

          applyVipState(true, localIsAhead ? localTier : rTier, Math.max(localExp, rExp), 'cloud_pull', false);
        } else {
          applyVipState(false, 'none', 0, 'cloud_pull', true);
        }
      }

      const remoteUsername = remoteProf.username || cloudData.username;
      const remoteLastChange = (remoteProf.lastUsernameChangeTimestamp !== undefined) ? remoteProf.lastUsernameChangeTimestamp : cloudData.lastUsernameChangeTimestamp;
      const remoteBio = (remoteProf.bio !== undefined) ? remoteProf.bio : cloudData.bio;
      const remoteCurrentBand = (remoteProf.currentBand !== undefined) ? remoteProf.currentBand : cloudData.currentBand;
      const remoteTargetBand = (remoteProf.targetBand !== undefined) ? remoteProf.targetBand : cloudData.targetBand;

      if (remoteBio !== undefined && remoteBio !== null) {
        localStorage.setItem('vocaflow_user_bio', remoteBio);
        const bioDisplay = document.getElementById('profile-bio-display');
        if (bioDisplay) bioDisplay.textContent = (typeof remoteBio === 'string' && remoteBio.trim()) ? remoteBio : 'Chưa thiết lập mục tiêu cá nhân.';
        const bioInput = document.getElementById('profile-bio-input');
        if (bioInput) bioInput.value = (typeof remoteBio === 'string') ? remoteBio : '';
      }
      if (remoteCurrentBand) {
        localStorage.setItem('vocaflow_user_current_band', remoteCurrentBand);
        const curBandSelect = document.getElementById('profile-current-band-select');
        if (curBandSelect) curBandSelect.value = remoteCurrentBand;
      }
      if (remoteTargetBand) {
        localStorage.setItem('vocaflow_user_target_band', remoteTargetBand);
        const tgtBandSelect = document.getElementById('profile-target-band-select');
        if (tgtBandSelect) tgtBandSelect.value = remoteTargetBand;
      }

      if (currentUser) {
        let profChanged = false;
        if (remoteName && remoteName.trim().length > 0 && remoteName !== currentUser.displayName) {
          currentUser.displayName = remoteName.trim();
          profChanged = true;
        }
        if (remoteUsername && remoteUsername.trim().length >= 3 && remoteUsername !== currentUser.username) {
          currentUser.username = remoteUsername.trim().toLowerCase();
          profChanged = true;
        }
        if (remoteLastChange !== undefined && Number(remoteLastChange) !== currentUser.lastUsernameChangeTimestamp) {
          currentUser.lastUsernameChangeTimestamp = Number(remoteLastChange);
          profChanged = true;
        }
        if (remoteBio !== undefined && remoteBio !== currentUser.bio) {
          currentUser.bio = remoteBio;
          profChanged = true;
        }
        if (remoteCurrentBand && remoteCurrentBand !== currentUser.currentBand) {
          currentUser.currentBand = remoteCurrentBand;
          profChanged = true;
        }
        if (remoteTargetBand && remoteTargetBand !== currentUser.targetBand) {
          currentUser.targetBand = remoteTargetBand;
          profChanged = true;
        }
        if (profChanged) {
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
          updateAuthUI();
        }
      }

      // 3. Gemini API Keys Smart Merge
      function extractKeysList(raw) {
        if (!raw) return [];
        if (Array.isArray(raw)) return raw.map(k => String(k || '').trim()).filter(k => k);
        if (typeof raw === 'object') return Object.values(raw).map(k => String(k || '').trim()).filter(k => k);
        if (typeof raw === 'string' && raw.trim()) return [raw.trim()];
        return [];
      }

      let remoteKeys = extractKeysList(cloudData.geminiApiKeys);
      if (remoteKeys.length === 0 && cloudData.settings) remoteKeys = extractKeysList(cloudData.settings.geminiApiKeys);
      if (remoteKeys.length === 0 && cloudData.profile) remoteKeys = extractKeysList(cloudData.profile.geminiApiKeys);
      if (remoteKeys.length === 0 && cloudData.geminiApiKey) remoteKeys = extractKeysList(cloudData.geminiApiKey);

      const localKeys = getStoredApiKeys(false);
      let mergedKeys = [];
      const combinedKeys = [...remoteKeys, ...localKeys];
      for (const k of combinedKeys) {
        if (k && !mergedKeys.includes(k) && mergedKeys.length < 3) {
          mergedKeys.push(k);
        }
      }

      if (mergedKeys.length > 0) {
        saveApiKeysList(mergedKeys, false);
        updateSettingsApiKeysUI();
      } else if (geminiApiKey) {
        cloudData.geminiApiKey = geminiApiKey;
        cloudData.geminiApiKeys = getStoredApiKeys(false);
      }

      // Sync Azure AI Speech Settings
      const remAzureKey = (cloudData.profile && cloudData.profile.azureSpeechKey) || cloudData.azureSpeechKey;
      if (remAzureKey && !localStorage.getItem(STORAGE_KEY_AZURE_SPEECH_KEY)) {
        localStorage.setItem(STORAGE_KEY_AZURE_SPEECH_KEY, remAzureKey);
      }
      const remAzureRegion = (cloudData.profile && cloudData.profile.azureSpeechRegion) || cloudData.azureSpeechRegion;
      if (remAzureRegion && !localStorage.getItem(STORAGE_KEY_AZURE_SPEECH_REGION)) {
        localStorage.setItem(STORAGE_KEY_AZURE_SPEECH_REGION, remAzureRegion);
      }
      const remSpkMode = (cloudData.profile && cloudData.profile.speakingEngineMode) || cloudData.speakingEngineMode;
      if (remSpkMode && !localStorage.getItem(STORAGE_KEY_SPEAKING_ENGINE_MODE)) {
        localStorage.setItem(STORAGE_KEY_SPEAKING_ENGINE_MODE, remSpkMode);
      }
      if (typeof updateSettingsAzureSpeechUI === 'function') updateSettingsAzureSpeechUI();

      // 4. Decks & Words with Tombstone Guard & Deduplication
      const remoteDecks = Array.isArray(cloudData.decks) ? cloudData.decks : (cloudData.decks ? Object.values(cloudData.decks) : []);
      const remoteWords = Array.isArray(cloudData.words) ? cloudData.words : (cloudData.words ? Object.values(cloudData.words) : []);

      const remoteAvatar = (cloudData.profile && cloudData.profile.avatar) || cloudData.avatar;
      const remoteAvatarTime = parseInt((cloudData.profile && cloudData.profile.avatarTime) || cloudData.avatarTime || '0', 10);
      const localAvatar = localStorage.getItem('vocaflow_user_avatar');
      const localAvatarTime = parseInt(localStorage.getItem('vocaflow_avatar_time') || '0', 10);

      if (remoteAvatar && typeof remoteAvatar === 'string' && (remoteAvatar.startsWith('data:image') || remoteAvatar.startsWith('http'))) {
        if (remoteAvatarTime >= localAvatarTime || localAvatarTime === 0 || !localAvatar) {
          localStorage.setItem('vocaflow_user_avatar', remoteAvatar);
          localStorage.setItem('vocaflow_avatar_time', remoteAvatarTime.toString());
          if (currentUser) {
            currentUser.avatar = remoteAvatar;
            currentUser.avatarTime = remoteAvatarTime;
            localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
          }
          updateAuthUI();
        }
      } else if (localAvatar && (localAvatar.startsWith('data:image') || localAvatar.startsWith('http'))) {
        if (currentUser) {
          currentUser.avatar = localAvatar;
          currentUser.avatarTime = localAvatarTime || Date.now();
          localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        }
      }

      if (cloudData.deckSort) {
        currentDeckSort = cloudData.deckSort;
        localStorage.setItem('vocaflow_deck_sort', currentDeckSort);
        const sortSelect = document.getElementById('deck-sort-select');
        if (sortSelect) sortSelect.value = currentDeckSort;
      }
      if (cloudData.deckTab && (cloudData.deckTab === 'active' || cloudData.deckTab === 'archived')) {
        currentDeckTab = cloudData.deckTab;
        localStorage.setItem('vocaflow_deck_tab', currentDeckTab);
      }
      if (cloudData.wordFilter) {
        currentWordFilter = cloudData.wordFilter;
        localStorage.setItem('vocaflow_word_filter', currentWordFilter);
      }

      // Merge deleted tombstones from cloud
      if (cloudData.deletedWordIds && Array.isArray(cloudData.deletedWordIds)) {
        cloudData.deletedWordIds.forEach(id => deletedWordIds.add(id));
      }
      if (cloudData.deletedDeckIds && Array.isArray(cloudData.deletedDeckIds)) {
        cloudData.deletedDeckIds.forEach(id => deletedDeckIds.add(id));
      }

      if (deletedDeckIds.has('deck-oxford-starter') && (decks.length <= 1 && remoteDecks.length === 0)) {
        deletedDeckIds.delete('deck-oxford-starter');
      }
      saveDeletedTombstones();

      const survivingDecksByNormTitle = new Map();
      decks.forEach(d => {
        if (d && d.id && !deletedDeckIds.has(d.id)) {
          const nt = normalizeDeckTitleForDedupe(d.title);
          if (nt && !survivingDecksByNormTitle.has(nt)) survivingDecksByNormTitle.set(nt, d);
        }
      });
      remoteDecks.forEach(rd => {
        if (rd && rd.id && !deletedDeckIds.has(rd.id)) {
          const nt = normalizeDeckTitleForDedupe(rd.title);
          if (nt && !survivingDecksByNormTitle.has(nt)) survivingDecksByNormTitle.set(nt, rd);
        }
      });

      const allKnownDecksById = new Map();
      decks.forEach(d => { if (d && d.id) allKnownDecksById.set(d.id, d); });
      remoteDecks.forEach(rd => { if (rd && rd.id) allKnownDecksById.set(rd.id, rd); });

      words.forEach(w => {
        if (w && w.deckId && deletedDeckIds.has(w.deckId)) {
          const oldDeck = allKnownDecksById.get(w.deckId);
          if (oldDeck) {
            const nt = normalizeDeckTitleForDedupe(oldDeck.title);
            const surviving = survivingDecksByNormTitle.get(nt);
            if (surviving) {
              w.deckId = surviving.id;
              deletedWordIds.delete(w.id);
            }
          }
        }
      });

      decks = decks.filter(d => !deletedDeckIds.has(d.id));
      words = words.filter(w => !deletedWordIds.has(w.id) && !deletedDeckIds.has(w.deckId));

      if (remoteDecks.length > 0) {
        const viableRemoteDecks = remoteDecks.filter(rd => rd && rd.id && !deletedDeckIds.has(rd.id));
        if (viableRemoteDecks.length === 0 && decks.length === 0) {
          deletedDeckIds.clear();
          saveDeletedTombstones();
        }

        if (decks.length === 1 && decks[0].id === 'deck-oxford-starter' && remoteDecks.some(rd => rd && rd.id && rd.id !== 'deck-oxford-starter')) {
          decks = [];
          words = words.filter(w => w.deckId !== 'deck-oxford-starter');
        }
      }

      for (const remoteDeck of remoteDecks) {
        if (!remoteDeck || !remoteDeck.id || deletedDeckIds.has(remoteDeck.id)) continue;
        const cleanRemote = {
          ...remoteDeck,
          isPinned: remoteDeck.isPinned === true,
          isArchived: remoteDeck.isArchived === true
        };
        const localIdx = decks.findIndex(d => d.id === remoteDeck.id);
        if (localIdx >= 0) {
          const localDeck = decks[localIdx];
          const localTime = new Date(localDeck.updatedAt || localDeck.createdAt || 0).getTime();
          const remoteTime = new Date(remoteDeck.updatedAt || remoteDeck.createdAt || 0).getTime();
          if (remoteTime > localTime) {
            decks[localIdx] = { ...localDeck, ...cleanRemote };
          } else if (localTime > remoteTime) {
            // keep local
          } else {
            decks[localIdx] = {
              ...cleanRemote,
              ...localDeck,
              isPinned: localDeck.isPinned === true,
              isArchived: localDeck.isArchived === true
            };
          }
        } else {
          decks.push(cleanRemote);
        }
      }

      if (remoteWords.length > 0) {
        for (const remoteWord of remoteWords) {
          if (!remoteWord || !remoteWord.id || deletedWordIds.has(remoteWord.id)) continue;
          if (deletedDeckIds.has(remoteWord.deckId)) {
            const oldDeck = allKnownDecksById.get(remoteWord.deckId);
            if (oldDeck) {
              const nt = normalizeDeckTitleForDedupe(oldDeck.title);
              const surviving = survivingDecksByNormTitle.get(nt);
              if (surviving) {
                remoteWord.deckId = surviving.id;
              } else {
                continue;
              }
            } else {
              continue;
            }
          }

          const localIdx = words.findIndex(w => w.id === remoteWord.id);
          if (localIdx >= 0) {
            const localWord = words[localIdx];
            const localTime = new Date(localWord.updatedAt || localWord.createdAt || 0).getTime();
            const remoteTime = new Date(remoteWord.updatedAt || remoteWord.createdAt || 0).getTime();

            if (remoteTime > localTime) {
              words[localIdx] = { ...localWord, ...remoteWord };
            } else if (localTime > remoteTime) {
              // keep local
            } else {
              if (localWord.status === 'mastered' || (localWord.status === 'learning' && remoteWord.status === 'newWord')) {
                // keep local
              } else {
                words[localIdx] = { ...localWord, ...remoteWord };
              }
            }
          } else {
            words.push(remoteWord);
          }
        }
      }

      reconcileAllDuplicateDecks(false);
      autoHealOrphanWords(false);
      if (typeof reconcileDuplicateWordsInDecks === 'function') {
        reconcileDuplicateWordsInDecks(null, false);
      }

      // 5. Economy & Ledger
      if (cloudData.economy && typeof cloudData.economy === 'object') {
        applyCloudEconomyPatch(cloudData.economy);
      }

      // Level & Study EXP Top-Level/Profile Sync (v0.10.10-40)
      const topStudyExp = parseInt((cloudData.profile && cloudData.profile.studyExp) || cloudData.studyExp || '0', 10);
      const curStudyExp = (typeof getUserStudyExp === 'function') ? getUserStudyExp() : parseInt(localStorage.getItem('vocaflow_user_study_exp') || '0', 10);
      if (!isNaN(topStudyExp) && topStudyExp > curStudyExp) {
        localStorage.setItem('vocaflow_user_study_exp', topStudyExp.toString());
      }
      const topLastClaimed = parseInt((cloudData.profile && cloudData.profile.lastClaimedLevel) || cloudData.lastClaimedLevel || '0', 10);
      const curLastClaimed = parseInt(localStorage.getItem('vocaflow_user_last_claimed_level') || '1', 10);
      if (!isNaN(topLastClaimed) && topLastClaimed > curLastClaimed) {
        localStorage.setItem('vocaflow_user_last_claimed_level', topLastClaimed.toString());
      }
      const topPrestige = parseInt((cloudData.profile && cloudData.profile.claimedPrestigeChests) || cloudData.claimedPrestigeChests || '0', 10);
      const curPrestige = parseInt(localStorage.getItem('vocaflow_claimed_prestige_chests') || '0', 10);
      if (!isNaN(topPrestige) && topPrestige > curPrestige) {
        localStorage.setItem('vocaflow_claimed_prestige_chests', topPrestige.toString());
      }
      if (typeof updateLevelUI === 'function') updateLevelUI();

      if (cloudData.ledger && typeof cloudData.ledger === 'object') {
        const cloudEntries = Object.values(cloudData.ledger).filter(e => e && e.timestamp && e.amount !== 0 && e.type !== 'VIP_DAILY_SPIN');
        const map = new Map();
        userLedger.forEach(tx => { if (tx && tx.id && tx.amount !== 0 && tx.type !== 'VIP_DAILY_SPIN') map.set(tx.id, tx); });
        cloudEntries.forEach(tx => { if (tx && tx.id) map.set(tx.id, tx); });
        userLedger = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        if (userLedger.length > 250) userLedger = userLedger.slice(0, 250);
        localStorage.setItem('vocaflow_user_ledger', JSON.stringify(userLedger));
        if (typeof renderLedgerList === 'function') renderLedgerList();
        if (typeof renderStudioDashboard === 'function') renderStudioDashboard();
      }

      // 6. Settings
      if (cloudData.settings && typeof cloudData.settings === 'object') {
        applyCloudSettingsPatch(cloudData.settings);
      }

      // 7. Purchased Decks
      if (cloudData.purchasedDeckIds && Array.isArray(cloudData.purchasedDeckIds)) {
        cloudData.purchasedDeckIds.forEach(id => { if (id) userPurchasedDeckIds.add(id); });
      } else if (cloudData.purchasedDeckIds && typeof cloudData.purchasedDeckIds === 'object') {
        Object.keys(cloudData.purchasedDeckIds).forEach(id => { if (id) userPurchasedDeckIds.add(id); });
      }

      if (Array.isArray(userLedger)) {
        userLedger.forEach(entry => {
          if (entry && entry.type === 'BUY_DECK' && entry.description) {
            const allD = getAllLibraryDecks();
            allD.forEach(ld => {
              if (ld && ld.id && !isDeckAuthor(ld) && (ld.price > 0 || ld.isVip || ld.isVipOnly || ld.id === 'lib_deck_ielts_45_60') && entry.description.includes(ld.title)) {
                userPurchasedDeckIds.add(ld.id);
              }
            });
          }
        });
      }
      if (Array.isArray(decks)) {
        decks.forEach(d => {
          if (d && d.libSourceId && !isDeckAuthor(d)) {
            const matchedLib = getAllLibraryDecks().find(ld => ld.id === d.libSourceId);
            if (matchedLib && (matchedLib.price > 0 || matchedLib.isVip || matchedLib.isVipOnly || matchedLib.id === 'lib_deck_ielts_45_60') && !isDeckAuthor(matchedLib)) {
              userPurchasedDeckIds.add(d.libSourceId);
            }
          }
        });
      }

      const allDecksRef = getAllLibraryDecks();
      allDecksRef.forEach(d => {
        if (isDeckAuthor(d) && userPurchasedDeckIds.has(d.id)) {
          userPurchasedDeckIds.delete(d.id);
        }
      });

      localStorage.setItem('vocaflow_purchased_decks', JSON.stringify(Array.from(userPurchasedDeckIds)));
      localStorage.setItem('vocaflow_purchased_decks_count', userPurchasedDeckIds.size.toString());
      if (typeof renderPurchasedDecksList === 'function') renderPurchasedDecksList();

      // 8. Claimed Gift Codes
      if (currentUser && currentUser.uid && cloudData.claimedGiftCodes && typeof cloudData.claimedGiftCodes === 'object') {
        const key = 'vocaflow_claimed_giftcodes_' + currentUser.uid;
        const localClaimed = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
        Object.keys(cloudData.claimedGiftCodes).forEach(code => {
          if (code) localClaimed.add(code.toUpperCase());
        });
        localStorage.setItem(key, JSON.stringify(Array.from(localClaimed)));
      }

      // 9. Following & Followers (v0.10.9-64: Anti-Resurrect Unfollow Sync)
      if (cloudData.unfollowedUserUids && Array.isArray(cloudData.unfollowedUserUids)) {
        cloudData.unfollowedUserUids.forEach(uid => { if (uid) unfollowedUserUids.add(uid); });
        localStorage.setItem('vocaflow_unfollowed_uids', JSON.stringify(Array.from(unfollowedUserUids)));
      }

      if (cloudData.following && typeof cloudData.following === 'object') {
        const incomingFollowing = { ...cloudData.following };
        unfollowedUserUids.forEach(uid => {
          delete incomingFollowing[uid];
          delete myFollowingMap[uid];
        });
        myFollowingMap = { ...myFollowingMap, ...incomingFollowing };
        if (currentUser && currentUser.uid) delete myFollowingMap[currentUser.uid];
        unfollowedUserUids.forEach(uid => {
          delete myFollowingMap[uid];
        });
        localStorage.setItem('vocaflow_following_map', JSON.stringify(myFollowingMap));
      }
      if (cloudData.followers && typeof cloudData.followers === 'object') {
        myFollowersMap = { ...cloudData.followers };
        if (currentUser && currentUser.uid) delete myFollowersMap[currentUser.uid];
        localStorage.setItem('vocaflow_followers_map', JSON.stringify(myFollowersMap));
      }
      if (currentUser) {
        currentUser.followingCount = Object.keys(myFollowingMap).length;
        currentUser.followerCount = Object.keys(myFollowersMap).length;
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
        updateAuthUI();
      }

      // 10. AI Chat History: Smart merge preserving local base64 images
      if (Array.isArray(cloudData.aiChatHistory) && cloudData.aiChatHistory.length > 0) {
        const localMap = new Map();
        aiChatHistory.forEach(m => { if (m && m.timestamp) localMap.set(m.timestamp, m); });
        aiChatHistory = cloudData.aiChatHistory.slice(-30).map(cm => {
          const lm = localMap.get(cm.timestamp);
          if (lm && Array.isArray(lm.images) && lm.images.some(i => i.base64)) {
            return { ...cm, images: lm.images };
          }
          return cm;
        });
        saveAiChatHistoryToStorage();
        if (typeof renderAiChatMessages === 'function') renderAiChatMessages();
      }

      // 11. AI Chat Quota
      if (cloudData.aiChatQuota && typeof cloudData.aiChatQuota === 'object') {
        const cloudDate = cloudData.aiChatQuota.dailyDate;
        const cloudCount = Number(cloudData.aiChatQuota.dailyCount) || 0;
        const today = getTodayDateString();

        if (cloudDate === today) {
          if (aiChatDailyDate === today) {
            aiChatDailyCount = Math.max(aiChatDailyCount, cloudCount);
          } else {
            aiChatDailyDate = today;
            aiChatDailyCount = cloudCount;
          }
        } else if (cloudDate && cloudDate > (aiChatDailyDate || '')) {
          aiChatDailyDate = cloudDate;
          aiChatDailyCount = (cloudDate === today) ? cloudCount : 0;
        }

        localStorage.setItem('vocaflow_ai_chat_daily_date', aiChatDailyDate);
        localStorage.setItem('vocaflow_ai_chat_daily_count', aiChatDailyCount.toString());
        if (typeof updateAiChatQuotaUI === 'function') updateAiChatQuotaUI();
      }

      // 12. Achievements & Pinned Badges
      if (cloudData.achievements && typeof cloudData.achievements === 'object') {
        Object.keys(cloudData.achievements).forEach(k => {
          const r = cloudData.achievements[k];
          if (r) {
            if (!userAchievements[k]) {
              userAchievements[k] = { ...r };
            } else {
              userAchievements[k].unlocked = userAchievements[k].unlocked || !!r.unlocked;
              userAchievements[k].claimedReward = userAchievements[k].claimedReward || !!r.claimedReward;
              userAchievements[k].progress = Math.max(userAchievements[k].progress || 0, r.progress || 0);
              if (r.unlockedAt && !userAchievements[k].unlockedAt) userAchievements[k].unlockedAt = r.unlockedAt;
              if (r.claimedAt && !userAchievements[k].claimedAt) userAchievements[k].claimedAt = r.claimedAt;
            }
          }
        });
        localStorage.setItem('vocaflow_user_achievements', JSON.stringify(userAchievements));
        renderAchievementsList();
      }

      if (Array.isArray(cloudData.pinnedBadges)) {
        userPinnedBadges = [...cloudData.pinnedBadges].slice(0, 3);
        localStorage.setItem('vocaflow_pinned_badges', JSON.stringify(userPinnedBadges));
        renderProfilePinnedBadges();
      } else if (remoteProf && Array.isArray(remoteProf.pinnedBadges)) {
        userPinnedBadges = [...remoteProf.pinnedBadges].slice(0, 3);
        localStorage.setItem('vocaflow_pinned_badges', JSON.stringify(userPinnedBadges));
        renderProfilePinnedBadges();
      }

      // 13. Flow Streak & Freezes
      const remoteFlowDates = Array.isArray(cloudData.flowDates) 
        ? cloudData.flowDates 
        : ((cloudData.flow && Array.isArray(cloudData.flow.dates)) 
          ? cloudData.flow.dates 
          : (Array.isArray(cloudData.studyDates) ? cloudData.studyDates : []));

      if (remoteFlowDates && remoteFlowDates.length > 0) {
        let localFlowDates = getFlowDates();
        const unionSet = new Set([...localFlowDates, ...remoteFlowDates]);
        const mergedFlowDates = Array.from(unionSet).sort();
        localStorage.setItem('vocaflow_flow_dates', JSON.stringify(mergedFlowDates));
        localStorage.setItem('vocaflow_study_dates', JSON.stringify(mergedFlowDates));
      }

      const remoteFreezeDates = Array.isArray(cloudData.flowFreezeDates)
        ? cloudData.flowFreezeDates
        : ((cloudData.flow && Array.isArray(cloudData.flow.freezeDates))
          ? cloudData.flow.freezeDates
          : (Array.isArray(cloudData.streakFreezeHistory) ? cloudData.streakFreezeHistory : []));

      const localFreezeDates = getFlowFreezeDates();
      const unionFreezeSet = new Set([...localFreezeDates, ...remoteFreezeDates]);
      const mergedFreezeDates = Array.from(unionFreezeSet).sort();
      if (mergedFreezeDates.length > 0) {
        localStorage.setItem('vocaflow_flow_freeze_dates', JSON.stringify(mergedFreezeDates));
        localStorage.setItem('vocaflow_streak_freeze_history', JSON.stringify(mergedFreezeDates));
      }

      const remoteFreezes = (cloudData.flowFreezes !== undefined)
        ? parseInt(cloudData.flowFreezes, 10)
        : ((cloudData.flow && cloudData.flow.freezes !== undefined)
          ? parseInt(cloudData.flow.freezes, 10)
          : ((cloudData.economy && cloudData.economy.flowFreezes !== undefined)
            ? parseInt(cloudData.economy.flowFreezes, 10)
            : (cloudData.streakFreezes !== undefined ? parseInt(cloudData.streakFreezes, 10) : NaN)));

      if (!isNaN(remoteFreezes)) {
        const localFreezes = getUserFlowFreezes();
        const maxCap = getMaxFlowFreezes();
        let syncedFreezes = localFreezes;
        const localSet = new Set(localFreezeDates);
        const remoteSet = new Set(remoteFreezeDates);
        const newFromRemote = remoteFreezeDates.filter(d => !localSet.has(d)).length;
        const newFromLocal = localFreezeDates.filter(d => !remoteSet.has(d)).length;

        if (remoteFreezeDates.length === 0 && localFreezeDates.length > 0) {
          syncedFreezes = Math.max(localFreezes, remoteFreezes);
        } else {
          const adjustedRemote = Math.max(0, remoteFreezes - newFromLocal);
          const adjustedLocal = Math.max(0, localFreezes - newFromRemote);
          syncedFreezes = Math.max(adjustedLocal, adjustedRemote);
        }
        syncedFreezes = Math.min(maxCap, Math.max(0, syncedFreezes));

        localStorage.setItem('vocaflow_flow_freezes', syncedFreezes.toString());
        localStorage.setItem('vocaflow_streak_freezes', syncedFreezes.toString());
      }

      updateFlowUI();
      if (typeof renderFlowCalendar === 'function') renderFlowCalendar();

      // 14. Notifications
      const cloudNotifs = (cloudData.notifications && typeof cloudData.notifications === 'object') ? Object.values(cloudData.notifications).filter(n => n && n.id) : [];
      if (cloudData.deletedNotificationIds && typeof cloudData.deletedNotificationIds === 'object') {
        Object.keys(cloudData.deletedNotificationIds).forEach(id => deletedNotificationIds.add(id));
        saveDeletedNotificationIds();
      }
      const cloudClearedTime = Number(cloudData.notificationsClearedTimestamp) || 0;
      const localClearedTime = parseInt(localStorage.getItem('vocaflow_notifications_cleared_time') || '0', 10);
      const effectiveClearedTime = Math.max(cloudClearedTime, localClearedTime);
      if (cloudClearedTime > localClearedTime) {
        localStorage.setItem('vocaflow_notifications_cleared_time', cloudClearedTime.toString());
      }

      const nMergedMap = new Map();
      userNotifications.forEach(n => {
        if (n && n.id && !deletedNotificationIds.has(n.id)) {
          if (effectiveClearedTime === 0 || new Date(n.timestamp).getTime() > effectiveClearedTime) {
            nMergedMap.set(n.id, { ...n });
          }
        }
      });

      cloudNotifs.forEach(cloudN => {
        if (cloudN && cloudN.id && !deletedNotificationIds.has(cloudN.id)) {
          if (effectiveClearedTime === 0 || new Date(cloudN.timestamp).getTime() > effectiveClearedTime) {
            if (!nMergedMap.has(cloudN.id)) {
              nMergedMap.set(cloudN.id, { ...cloudN });
            } else {
              const localN = nMergedMap.get(cloudN.id);
              localN.isRead = (localN.isRead === true) || (cloudN.isRead === true);
              if (cloudN.timestamp) localN.timestamp = cloudN.timestamp;
            }
          }
        }
      });

      userNotifications = deduplicateUserNotifications(Array.from(nMergedMap.values())).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 100);
      localStorage.setItem('vocaflow_notifications', JSON.stringify(userNotifications));
      updateNotificationsUI();
      renderNotificationsList();

      // 15. Mistake Notebook Two-Way Sync (v0.10.9-64: Anti-Zombie Tombstone Filtering)
      if (cloudData.deletedMistakeWordKeys && Array.isArray(cloudData.deletedMistakeWordKeys)) {
        cloudData.deletedMistakeWordKeys.forEach(k => {
          if (k) {
            const cleanKey = String(k).trim().toLowerCase();
            if (typeof deletedMistakeWordKeys !== 'undefined') deletedMistakeWordKeys.add(cleanKey);
          }
        });
        if (typeof deletedMistakeWordKeys !== 'undefined') {
          localStorage.setItem('vocaflow_deleted_mistakes', JSON.stringify(Array.from(deletedMistakeWordKeys)));
        }
      }

      if (cloudData.mistakeNotebook !== undefined) {
        try {
          const remoteMistakes = Array.isArray(cloudData.mistakeNotebook)
            ? cloudData.mistakeNotebook
            : (cloudData.mistakeNotebook && typeof cloudData.mistakeNotebook === 'object' ? Object.values(cloudData.mistakeNotebook) : []);
          const hasLocalMistakeStorage = localStorage.getItem('vocaflow_mistake_notebook_v1') !== null;
          const localMistakes = getMistakeWordsList();
          const tombstoneSet = typeof deletedMistakeWordKeys !== 'undefined'
            ? deletedMistakeWordKeys
            : new Set(JSON.parse(localStorage.getItem('vocaflow_deleted_mistakes') || '[]'));

          if (!hasLocalMistakeStorage) {
            // Fresh login on new machine: adopt remote mistake notebook directly (filtered by tombstones)
            const filteredRemote = remoteMistakes.filter(item => {
              if (!item) return false;
              const kId = String(item.wordId || item.id || '').trim().toLowerCase();
              const kTerm = String(item.term || '').trim().toLowerCase();
              const normTerm = kTerm.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
              return (!kId || !tombstoneSet.has(kId)) && (!kTerm || !tombstoneSet.has(kTerm)) && (!normTerm || !tombstoneSet.has(normTerm));
            });
            saveMistakeWordsList(filteredRemote, false);
          } else {
            // Existing local session: local is the authoritative working state for resolved/decremented words
            const mergedMap = new Map();
            localMistakes.forEach(item => {
              if (item && (item.wordId || item.term)) {
                const kId = String(item.wordId || item.id || '').trim().toLowerCase();
                const kTerm = String(item.term || '').trim().toLowerCase();
                const normTerm = kTerm.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
                if ((!kId || !tombstoneSet.has(kId)) && (!kTerm || !tombstoneSet.has(kTerm)) && (!normTerm || !tombstoneSet.has(normTerm))) {
                  const key = kId || kTerm;
                  mergedMap.set(key, { ...item });
                }
              }
            });

            remoteMistakes.forEach(item => {
              if (item && (item.wordId || item.term)) {
                const kId = String(item.wordId || item.id || '').trim().toLowerCase();
                const kTerm = String(item.term || '').trim().toLowerCase();
                const normTerm = kTerm.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
                if ((!kId || !tombstoneSet.has(kId)) && (!kTerm || !tombstoneSet.has(kTerm)) && (!normTerm || !tombstoneSet.has(normTerm))) {
                  const key = kId || kTerm;
                  if (mergedMap.has(key)) {
                    const existing = mergedMap.get(key);
                    // Only adopt remote mistakeCount if remote has a strictly newer failure timestamp
                    const isRemoteNewer = (item.lastMistakeAt || 0) > (existing.lastMistakeAt || 0);
                    const finalCount = isRemoteNewer ? (parseInt(item.mistakeCount, 10) || existing.mistakeCount) : existing.mistakeCount;
                    const finalTime = Math.max(existing.lastMistakeAt || 0, item.lastMistakeAt || 0);
                    const mergedModes = Array.from(new Set([...(existing.modesFailed || []), ...(item.modesFailed || [])]));
                    mergedMap.set(key, {
                      ...existing,
                      ...item,
                      mistakeCount: finalCount,
                      lastMistakeAt: finalTime,
                      modesFailed: mergedModes
                    });
                  } else {
                    // v0.10.10-24: Add non-tombstoned remote mistake item so mistakes recorded on other devices sync
                    mergedMap.set(key, { ...item });
                  }
                }
              }
            });

            const finalMistakeList = Array.from(mergedMap.values()).sort((a, b) => (b.lastMistakeAt || 0) - (a.lastMistakeAt || 0));
            saveMistakeWordsList(finalMistakeList, false);
          }
          if (typeof renderMistakeNotebookList === 'function') {
            renderMistakeNotebookList();
          }
        } catch (errMistakeMerge) {
          console.warn('Mistake notebook cloud merge error:', errMistakeMerge);
        }
      }

      // 16. Daily Study Time Two-Way Sync (v0.10.9-61)
      if (cloudData.dailyStudyTime !== undefined && cloudData.dailyStudyTime !== null) {
        try {
          const remoteMap = (typeof cloudData.dailyStudyTime === 'object' && cloudData.dailyStudyTime !== null) ? cloudData.dailyStudyTime : {};
          const localMap = (typeof getDailyStudyTimeMap === 'function') ? getDailyStudyTimeMap() : {};
          const mergedDailyTime = { ...localMap };

          Object.keys(remoteMap).forEach(dateKey => {
            const rVal = Number(remoteMap[dateKey]) || 0;
            const lVal = Number(localMap[dateKey]) || 0;
            if (rVal > 0 || lVal > 0) {
              mergedDailyTime[dateKey] = Math.max(lVal, rVal);
            }
          });

          localStorage.setItem('vocaflow_daily_study_time', JSON.stringify(mergedDailyTime));
          if (currentUser) {
            currentUser.dailyStudyTime = { ...mergedDailyTime };
          }
          if (typeof render7DayPerformanceCard === 'function') {
            render7DayPerformanceCard();
          }
        } catch (errStudyTimeMerge) {
          console.warn('Daily study time cloud merge error:', errStudyTimeMerge);
        }
      }

      // 17. Wardrobe & Aesthetics Two-Way Sync (v0.10.10-46)
      const remoteEquipped = (cloudData.profile && cloudData.profile.equippedWardrobe) || cloudData.equippedWardrobe;
      if (remoteEquipped && typeof remoteEquipped === 'object') {
        const localEquippedRaw = localStorage.getItem('vocaflow_equipped_wardrobe');
        let localEquipped = null;
        try { if (localEquippedRaw) localEquipped = JSON.parse(localEquippedRaw); } catch (e) {}
        
        const finalEquipped = {
          frame: remoteEquipped.frame || localEquipped?.frame || 'default',
          nameEffect: remoteEquipped.nameEffect || localEquipped?.nameEffect || 'default',
          title: remoteEquipped.title || localEquipped?.title || 'default',
          updatedAt: remoteEquipped.updatedAt || localEquipped?.updatedAt || new Date().toISOString()
        };
        localStorage.setItem('vocaflow_equipped_wardrobe', JSON.stringify(finalEquipped));
        if (currentUser) currentUser.equippedWardrobe = finalEquipped;
      }

      const remoteUnlocked = (cloudData.profile && cloudData.profile.unlockedWardrobeItems) || cloudData.unlockedWardrobeItems;
      if (remoteUnlocked && typeof remoteUnlocked === 'object') {
        const localUnlockedRaw = localStorage.getItem('vocaflow_unlocked_wardrobe_items');
        let localUnlocked = { frames: ['default'], nameEffects: ['default'], titles: ['default'] };
        try { if (localUnlockedRaw) localUnlocked = JSON.parse(localUnlockedRaw); } catch (e) {}

        const mergedUnlocked = {
          frames: Array.from(new Set(['default', ...(localUnlocked.frames || []), ...(remoteUnlocked.frames || [])])),
          nameEffects: Array.from(new Set(['default', ...(localUnlocked.nameEffects || []), ...(remoteUnlocked.nameEffects || [])])),
          titles: Array.from(new Set(['default', ...(localUnlocked.titles || []), ...(remoteUnlocked.titles || [])]))
        };
        localStorage.setItem('vocaflow_unlocked_wardrobe_items', JSON.stringify(mergedUnlocked));
        if (currentUser) currentUser.unlockedWardrobeItems = mergedUnlocked;
      }
      if (typeof applyWardrobeToActiveUI === 'function') {
        applyWardrobeToActiveUI();
      }

      saveDatabase(triggerCloudPush);
      refreshActiveScreenData();
    }

    // Bidirectional Cloud Sync Engine (Realtime Cloud Database)
    async function handleManualSync(isSilent = false) {
      if (!currentUser || !currentUser.email) {
        if (!isSilent) {
          showToast('🔒 Bạn cần đăng nhập tài khoản để đồng bộ dữ liệu lên Firebase Cloud!');
          openAuthModal('login');
        }
        return;
      }
      if (isSyncing) return;
      isSyncing = true;

      updateSyncStatusUI('syncing');
      if (!isSilent) {
        showToast('⚡ Đang đồng bộ Cloud siêu tốc...');
      }

      try {
        const userId = currentUser ? currentUser.uid : null;
        const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
        const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser && currentUser.idToken ? currentUser.idToken : '');
        const authParam = token ? `?auth=${token}` : '';

        if (userId && rtdbUrl) {
          // PHASE 1: PULL FROM CLOUD (Lightweight without bulky base64 images)
          try {
            const pullRes = await fetch(`${rtdbUrl}/users/${userId}.json${authParam}`);
            if (pullRes.headers && pullRes.headers.get('date')) {
              syncTrustedServerTimeFromHeader(pullRes.headers.get('date'));
            }
            if (pullRes.ok) {
              const cloudData = await pullRes.json();
              if (cloudData && typeof cloudData === 'object') {
                mergeCloudDataIntoLocal(cloudData, false);
              }
            }
          } catch (pullErr) {
            console.warn('Pull from cloud note:', pullErr);
          }

          // PHASE 2: PUSH SANITIZED STATE TO CLOUD
          try {
            await pushCurrentDatabaseToCloud();
          } catch (pushErr) {
            console.warn('Push error:', pushErr);
          }

          // Ensure Live Realtime EventStream is connected
          initFirebaseRealtimeSync(userId, token);
        }

        const nowIso = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY_LAST_SYNC, nowIso);

        updateSyncStatusUI('online');
        if (!isSilent) {
          showToast('✅ Đồng bộ Cloud thành công!');
        }
      } catch (e) {
        console.error('Sync general error:', e);
        updateSyncStatusUI(navigator.onLine ? 'online' : 'offline');
        if (!isSilent) {
          showToast(navigator.onLine ? 'Đã lưu dữ liệu cục bộ an toàn.' : '⚠️ Mất kết nối Internet (Ngoại tuyến).');
        }
      } finally {
        isSyncing = false;
        updateAuthUI();
      }
    }

    // =========================================================================
    // PERIODIC BANDWIDTH-OPTIMIZED CLOUD SYNC ENGINE (v0.10.10-15)
    // =========================================================================
    let periodicBidirectionalSyncTimer = null;
    function startPeriodicBidirectionalSync() {
      if (periodicBidirectionalSyncTimer) {
        clearInterval(periodicBidirectionalSyncTimer);
        periodicBidirectionalSyncTimer = null;
      }
      periodicBidirectionalSyncTimer = setInterval(async () => {
        if ((typeof document !== 'undefined' && document.hidden) || !currentUser || !currentUser.uid || currentUser.uid.startsWith('guest_') || !navigator.onLine) return;
        if (isSyncing) return;

        // Bandwidth Optimization: Only check tiny lastSync timestamp first (30 bytes vs 2-4MB)
        try {
          const userId = currentUser.uid;
          const rtdbUrl = firebaseConfig.databaseURL || 'https://vocaflow-e866c-default-rtdb.asia-southeast1.firebasedatabase.app';
          const token = typeof getFreshCloudAuthToken === 'function' ? await getFreshCloudAuthToken() : (currentUser?.idToken || '');
          const authParam = token ? `?auth=${token}` : '';

          const lastLocalSync = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
          const lastLocalSyncTime = lastLocalSync ? new Date(lastLocalSync).getTime() : 0;

          const checkRes = await fetch(`${rtdbUrl}/users/${userId}/lastSync.json${authParam}`);
          if (checkRes.ok) {
            const remoteLastSync = await checkRes.json();
            const remoteSyncTime = remoteLastSync ? new Date(remoteLastSync).getTime() : 0;
            if (remoteSyncTime > lastLocalSyncTime + 1000) {
              // Remote device made newer updates, trigger silent pull & sync
              handleManualSync(true);
            }
          }
        } catch (e) {
          // Silent catch
        }
      }, 120000); // Check every 2 minutes
    }

    function stopPeriodicBidirectionalSync() {
      if (periodicBidirectionalSyncTimer) {
        clearInterval(periodicBidirectionalSyncTimer);
        periodicBidirectionalSyncTimer = null;
      }
    }

    // Auto initialize mention autocomplete & realtime notifications
    try {
      if (typeof window !== 'undefined') {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
            if (typeof setupMentionAutocompleteListener === 'function') setupMentionAutocompleteListener();
            if (typeof startRealtimeNotificationListener === 'function') startRealtimeNotificationListener();
          });
        } else {
          if (typeof setupMentionAutocompleteListener === 'function') setupMentionAutocompleteListener();
          if (typeof startRealtimeNotificationListener === 'function') startRealtimeNotificationListener();
        }
      }
    } catch (e) {
      console.warn('Init listeners error:', e);
    }

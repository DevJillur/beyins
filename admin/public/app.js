/* SiteForge admin client */
(function () {
  'use strict';

  /* ---------- toasts ---------- */
  window.toast = function (msg) {
    var stack = document.getElementById('toasts');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  };

  /* ---------- confirm forms ---------- */
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.dataset && form.dataset.confirm) {
      if (!window.confirm(form.dataset.confirm)) e.preventDefault();
    }
  });

  /* ---------- markdown preview in content editor ---------- */
  var mdBtn = document.getElementById('md-preview-btn');
  if (mdBtn) {
    mdBtn.addEventListener('click', function () {
      var out = document.getElementById('md-preview');
      var body = document.getElementById('body').value;
      out.hidden = false;
      out.innerHTML = '<span class="muted">Rendering…</span>';
      fetch('/admin/api/render-md', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdown: body })
      })
        .then(function (r) { return r.json(); })
        .then(function (d) { out.innerHTML = d.html; })
        .catch(function () { out.innerHTML = '<span class="muted">Preview failed.</span>'; });
    });
  }

  /* ---------- code editor: Tab inserts two spaces ---------- */
  var codeTa = document.querySelector('.code-editor-wrap textarea');
  if (codeTa) {
    codeTa.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = this.selectionStart, en = this.selectionEnd;
        this.value = this.value.slice(0, s) + '  ' + this.value.slice(en);
        this.selectionStart = this.selectionEnd = s + 2;
      }
    });
  }

  /* ================= THEME CUSTOMIZER ================= */
  if (!window.SF) return;
  var SF = window.SF;

  SF.state = {
    settings: Object.assign({}, SF.settings),
    sections: {},
    sections_order: SF.order.slice()
  };
  Object.keys(SF.schemas).forEach(function (name) {
    var s = SF.schemas[name];
    SF.state.sections[name] = { settings: Object.assign({}, s.settings), disabled: !!s.disabled };
  });

  var openSection = null;
  var dirty = false;

  /* ----- field builders ----- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fieldHtml(sec, f) {
    var id = sec + ':' + f.id;
    var val = sec === '__theme' ? SF.state.settings[f.id] : (SF.state.sections[sec] || {}).settings[f.id];
    if (val == null) val = f.default != null ? f.default : '';
    var inner = '';
    switch (f.type) {
      case 'textarea':
        inner = '<textarea class="input" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '" style="min-height:80px; font-family:inherit">' + esc(val) + '</textarea>';
        break;
      case 'checkbox':
        inner = '<div class="checkbox-row"><input type="checkbox" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '"' + (val ? ' checked' : '') + '><label style="margin:0">' + esc(f.label) + '</label></div>';
        break;
      case 'select':
        inner = '<select class="input" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '">' +
          (f.options || []).map(function (o) {
            var v = typeof o === 'object' ? o.value : o;
            var l = typeof o === 'object' ? o.label : o;
            return '<option value="' + esc(v) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
          }).join('') + '</select>';
        break;
      case 'range':
        inner = '<div class="flex"><input type="range" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '" min="' + f.min + '" max="' + f.max + '" step="' + (f.step || 1) + '" value="' + esc(val) + '" style="flex:1; accent-color:var(--p-green)">' +
          '<span class="mono small" id="rv-' + esc(id) + '">' + esc(val) + '</span></div>';
        break;
      case 'color':
        inner = '<div class="flex"><input type="color" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '" value="' + esc(val || '#0f766e') + '" style="width:42px;height:32px;padding:2px;border:1px solid var(--p-border);border-radius:6px;background:#fff">' +
          '<input class="input mono" style="flex:1" value="' + esc(val) + '" readonly></div>';
        break;
      default: /* text, image */
        inner = '<input class="input" data-sec="' + esc(sec) + '" data-id="' + esc(f.id) + '" value="' + esc(val) + '"' + (f.type === 'image' ? ' placeholder="https://…"' : '') + '>';
    }
    var label = f.type === 'checkbox' ? '' : '<label>' + esc(f.label) + '</label>';
    return '<div class="field">' + label + inner + '</div>';
  }

  function settingsForm(sec, settings) {
    if (!settings || !settings.length) return '<p class="small muted">This section has no settings.</p>';
    return settings.map(function (f) { return fieldHtml(sec, f); }).join('');
  }

  /* ----- sections panel ----- */
  var ICON = {
    up: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12.5 10 7.5l5 5"/></svg>',
    down: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m5 7.5 5 5 5-5"/></svg>',
    eye: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 10S5.5 5.5 10 5.5 17.5 10 17.5 10 14.5 14.5 10 14.5 2.5 10 2.5 10Z"/><circle cx="10" cy="10" r="2"/></svg>',
    eyeOff: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l12 12"/><path d="M9.9 5.9A7.7 7.7 0 0 1 17.5 10s-1.4 2-3.6 3.2M6.4 6.6C4.2 7.7 2.5 10 2.5 10s3 4.5 7.5 4.5c1 0 2-.2 2.8-.6"/><path d="M8.2 8.2a2.6 2.6 0 0 0 3.6 3.6"/></svg>',
    chev: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m7.5 5 5 5-5 5"/></svg>'
  };

  function renderSectionsPanel() {
    var host = document.getElementById('tab-sections');
    var order = SF.state.sections_order.filter(function (n) { return SF.schemas[n]; });
    host.innerHTML = order.map(function (name, i) {
      var meta = SF.schemas[name] || { name: name, schema: {} };
      var st = SF.state.sections[name];
      var schemaSettings = (meta.schema && meta.schema.settings) || [];
      return '<div class="section-item' + (st.disabled ? ' hidden-section' : '') + (openSection === name ? ' open' : '') + '" data-sec="' + esc(name) + '">' +
        '<div class="section-item-head" data-toggle="' + esc(name) + '">' +
          '<span class="chev">' + ICON.chev + '</span>' +
          '<span class="grow">' + esc(meta.schema.name || name) + '</span>' +
          '<div class="section-tools">' +
            '<button class="tool-btn" data-act="up" data-name="' + esc(name) + '" title="Move up"' + (i === 0 ? ' disabled' : '') + '>' + ICON.up + '</button>' +
            '<button class="tool-btn" data-act="down" data-name="' + esc(name) + '" title="Move down"' + (i === order.length - 1 ? ' disabled' : '') + '>' + ICON.down + '</button>' +
            '<button class="tool-btn" data-act="hide" data-name="' + esc(name) + '" title="' + (st.disabled ? 'Show section' : 'Hide section') + '">' + (st.disabled ? ICON.eyeOff : ICON.eye) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="section-form">' + settingsForm(name, schemaSettings) + '</div>' +
      '</div>';
    }).join('');
  }

  function renderThemePanel() {
    var host = document.getElementById('tab-theme');
    var html = '';
    (SF.globalSchema || []).forEach(function (group) {
      html += '<div class="file-group-title" style="padding:8px 4px 4px">' + esc(group.name || 'Settings') + '</div>' +
        settingsForm('__theme', group.settings || []);
    });
    host.innerHTML = html || '<p class="small muted">No theme settings.</p>';
  }

  /* ----- events ----- */
  document.querySelector('.panel-scroll').addEventListener('input', function (e) {
    var el = e.target;
    if (!el.dataset || el.dataset.id == null) return;
    var sec = el.dataset.sec, id = el.dataset.id;
    var val = el.type === 'checkbox' ? el.checked : el.value;
    if (el.type === 'range') {
      var rv = document.getElementById('rv-' + sec + ':' + id);
      if (rv) rv.textContent = val;
    }
    if (sec === '__theme') SF.state.settings[id] = val;
    else SF.state.sections[sec].settings[id] = val;
    markDirty();
    schedulePreview();
  });

  document.getElementById('tab-sections').addEventListener('click', function (e) {
    var btn = e.target.closest('.tool-btn');
    if (btn && btn.dataset.act) {
      e.stopPropagation();
      var name = btn.dataset.name, act = btn.dataset.act;
      var order = SF.state.sections_order;
      var i = order.indexOf(name);
      if (act === 'up' && i > 0) { order.splice(i, 1); order.splice(i - 1, 0, name); }
      if (act === 'down' && i > -1 && i < order.length - 1) { order.splice(i, 1); order.splice(i + 1, 0, name); }
      if (act === 'hide') { SF.state.sections[name].disabled = !SF.state.sections[name].disabled; }
      markDirty();
      renderSectionsPanel();
      schedulePreview();
      return;
    }
    var head = e.target.closest('[data-toggle]');
    if (head) {
      openSection = openSection === head.dataset.toggle ? null : head.dataset.toggle;
      renderSectionsPanel();
    }
  });

  document.querySelectorAll('.panel-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.panel-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('tab-sections').hidden = tab.dataset.tab !== 'sections';
      document.getElementById('tab-theme').hidden = tab.dataset.tab !== 'theme';
    });
  });

  document.querySelectorAll('.device-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.device-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      document.getElementById('preview').classList.toggle('mobile', b.dataset.device === 'mobile');
    });
  });

  /* ----- preview ----- */
  var previewTimer = null;
  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(updatePreview, 350);
  }
  function markDirty() {
    dirty = true;
    document.getElementById('save-state').textContent = 'Unsaved changes';
  }
  function markSaved() {
    dirty = false;
    document.getElementById('save-state').textContent = 'All changes saved';
  }

  function updatePreview() {
    fetch('/admin/api/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settingsData: SF.state })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.html) document.getElementById('preview').srcdoc = d.html;
      })
      .catch(function () { /* keep last good preview */ });
  }

  /* ----- save / publish ----- */
  function post(url, okMsg) {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(SF.state)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.error) { toast('Error: ' + d.error); return; }
        markSaved();
        toast(okMsg(d));
      })
      .catch(function () { toast('Request failed.'); });
  }

  document.getElementById('btn-save').addEventListener('click', function () {
    post('/admin/customize/save', function () { return 'Customization saved.'; });
  });
  document.getElementById('btn-publish').addEventListener('click', function () {
    post('/admin/customize/publish', function (d) { return 'Published — ' + d.pages + ' static pages built.'; });
  });

  window.addEventListener('beforeunload', function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ----- init ----- */
  renderSectionsPanel();
  renderThemePanel();
  updatePreview();
  markSaved();
})();

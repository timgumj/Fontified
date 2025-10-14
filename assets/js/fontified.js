(function(){
  const init = () => {
    if (window.__JWFP_INIT__) return;

    const launcher = document.getElementById('jwfp-launcher');
    const modal = document.getElementById('jwfp-modal');
    if (!launcher || !modal) {
      window.__JWFP_INIT_TRIES__ = (window.__JWFP_INIT_TRIES__ || 0) + 1;
      if (window.__JWFP_INIT_TRIES__ <= 5) {
        setTimeout(init, 80 * window.__JWFP_INIT_TRIES__);
      }
      return;
    }

    window.__JWFP_INIT_TRIES__ = 0;

    window.__JWFP_INIT__ = true;

    const AJAX_URL = (window.Fontified && window.Fontified.ajax_url) || '';
    const NONCE    = (window.Fontified && window.Fontified.nonce) || '';

    const $  = (s, c=document)=>c.querySelector(s);
    const $$ = (s, c=document)=>Array.from(c.querySelectorAll(s));
    const N  = s => String(s||'').replace(/["']/g,'').trim();

    const closeBtn = $('.jwfp-close', modal);
    const tabs = $$('.jwfp-tabs [role="tab"]', modal), panels = $$('.jwfp-panel', modal);
    const testerPanel = $('#jwfp-panel-tester', modal);
    const catNav = $('#jwfp-cat-nav', modal);
    const catFonts = $('#jwfp-cat-fonts', modal);
    const catEmpty = $('#jwfp-cat-empty', modal);
    const statusBox = $('#jwfp-status', modal);
    const setStatus=s=>statusBox.textContent=s||''; const clearStatus=()=>setStatus('');

    // Tester controls
    const family = $('#jwfp-family', modal), datalist = $('#jwfp-fonts', modal);
    const prevBtn = $('#jwfp-prev', modal), nextBtn = $('#jwfp-next', modal), clearBtn = $('#jwfp-clear', modal);
    const weight = $('#jwfp-weight', modal), weightVal = $('#jwfp-weight-val', modal), italic = $('#jwfp-italic', modal);
    const size = $('#jwfp-size', modal), sizeVal = $('#jwfp-size-val', modal);
    const lh = $('#jwfp-lineheight', modal), lhVal = $('#jwfp-lineheight-val', modal);
    const track = $('#jwfp-tracking', modal), trackVal = $('#jwfp-tracking-val', modal);
    const color = $('#jwfp-color', modal), bgcolor = $('#jwfp-bgcolor', modal);
    const decorType = $('#jwfp-decor-type', modal), decorStyle = $('#jwfp-decor-style', modal), decorThick = $('#jwfp-decor-thick', modal);
    const text = $('#jwfp-text', modal);
    const out = $('#jwfp-output', modal);
    const variantsUI = $('.jwfp-variants', modal), contextsUI = $('.jwfp-contexts', modal);
    const alignUI = $('.jwfp-align', modal), transUI = $('.jwfp-transform', modal);
    const resetBtn = $('#jwfp-reset', modal),
          copyCss = $('#jwfp-copy-css', modal),
          copyClamp = $('#jwfp-copy-clamp', modal),
          shortlistAdd = $('#jwfp-shortlist-add', modal);

    // Compare
    const compareGrid = $('#jwfp-compare-grid', modal);
    const compareAdd  = $('#jwfp-compare-add', modal), compareClear = $('#jwfp-compare-clear', modal);

    const importNow = $('#jwfp-import-now', modal), scanPage = $('#jwfp-scan-page', modal);

  // Clamp panel refs
  const clampPanelEl = $('#jwfp-panel-clamp', modal);
  const clampRoleList = clampPanelEl ? $('#jwfp-clamp-role-list', clampPanelEl) : null;
  const clampFamilyInput = clampPanelEl ? $('#jwfp-clamp-family', clampPanelEl) : null;
  const clampUseTester = clampPanelEl ? $('#jwfp-clamp-use-tester', clampPanelEl) : null;
  const clampRoleTitle = clampPanelEl ? $('#jwfp-clamp-role-title', clampPanelEl) : null;
  const clampLineHeight = clampPanelEl ? $('#jwfp-clamp-line-height', clampPanelEl) : null;
  const clampWeight = clampPanelEl ? $('#jwfp-clamp-weight', clampPanelEl) : null;
  const clampLetter = clampPanelEl ? $('#jwfp-clamp-letter', clampPanelEl) : null;
  const clampTransform = clampPanelEl ? $('#jwfp-clamp-transform', clampPanelEl) : null;
  const clampResetRole = clampPanelEl ? $('#jwfp-clamp-reset-role', clampPanelEl) : null;
  const clampCopyBtn = clampPanelEl ? $('#jwfp-clamp-copy', clampPanelEl) : null;
  const clampPreview = clampPanelEl ? $('#jwfp-clamp-preview', clampPanelEl) : null;
  const clampLoadDefaults = clampPanelEl ? $('#jwfp-clamp-load-defaults', clampPanelEl) : null;
  const clampLoadTheme = clampPanelEl ? $('#jwfp-clamp-load-theme', clampPanelEl) : null;
  const clampDeviceNav = clampPanelEl ? $('#jwfp-clamp-device-nav', clampPanelEl) : null;
  const clampDevicePreset = clampPanelEl ? $('#jwfp-clamp-device-preset', clampPanelEl) : null;
  const clampViewportRange = clampPanelEl ? $('#jwfp-clamp-viewport', clampPanelEl) : null;
  const clampViewportValue = clampPanelEl ? $('#jwfp-clamp-viewport-value', clampPanelEl) : null;
  const clampPreviewText = clampPanelEl ? $('#jwfp-clamp-preview-text', clampPanelEl) : null;
  const clampPreviewFrame = clampPanelEl ? $('#jwfp-clamp-device-frame', clampPanelEl) : null;
  const clampPreviewFootnote = clampPanelEl ? $('#jwfp-clamp-device-footnote', clampPanelEl) : null;
  const clampToggle = clampPanelEl ? $('#jwfp-clamp-enable', clampPanelEl) : null;
  const clampFields = {};
  let clampGlobalActive = !!(window.Fontified && Fontified.clampActive);
  if (clampPanelEl) {
    $$('.jwfp-clamp-field', clampPanelEl).forEach(field=>{
      const bp = field.dataset.breakpoint;
      if (!bp) return;
      clampFields[bp] = {
        container: field,
        range: $('.jwfp-clamp-range', field),
        value: $('.jwfp-clamp-value', field),
        unit: $('.jwfp-clamp-unit', field)
      };
    });
  }

  const open  = ()=> modal.setAttribute('aria-hidden','false');
  const close = ()=> modal.setAttribute('aria-hidden','true');
  launcher?.addEventListener('click', open); closeBtn?.addEventListener('click', close);

  tabs.forEach(t=>t.addEventListener('click',()=>{
    tabs.forEach(x=>x.classList.remove('is-active')); t.classList.add('is-active');
    panels.forEach(p=>p.classList.remove('is-active'));
    $('#jwfp-panel-'+t.dataset.panel, modal).classList.add('is-active');
    if (t.dataset.panel === 'clamp') ensureClampInit();
  }));

  // Range visuals
  const setRange=(el)=>{ const min=+el.min||0,max=+el.max||100,val=+el.value||0; el.style.setProperty('--val', ((val-min)*100)/(max-min)); };
  [weight,size,lh,track].forEach(el=>{ setRange(el); el.addEventListener('input',()=>setRange(el)); });

  // Defaults & Reset
  const DEFAULTS = {weight:400, italic:false, size:20, lh:1.5, track:0, color:'#111111', bgcolor:'#ffffff', decorType:'none', decorStyle:'solid', decorThick:1, align:'left', transform:'none'};
  function resetControls(){
    weight.value=DEFAULTS.weight; weightVal.textContent=DEFAULTS.weight;
    italic.checked=DEFAULTS.italic; size.value=DEFAULTS.size; sizeVal.textContent=DEFAULTS.size+'px';
    lh.value=DEFAULTS.lh; lhVal.textContent=String(DEFAULTS.lh);
    track.value=DEFAULTS.track; trackVal.textContent=DEFAULTS.track+'px';
    color.value=DEFAULTS.color; bgcolor.value=DEFAULTS.bgcolor;
    decorType.value=DEFAULTS.decorType; decorStyle.value=DEFAULTS.decorStyle; decorThick.value=DEFAULTS.decorThick;
    out.style.textAlign=DEFAULTS.align; out.style.textTransform=DEFAULTS.transform;
    $$('.jwfp-variants button', modal).forEach(b=>b.classList.toggle('is-active', b.dataset.w==='400'));
    $$('.jwfp-contexts button', modal).forEach(b=>b.classList.remove('is-active')); $('.jwfp-contexts [data-context="body"]', modal).classList.add('is-active');
    [weight,size,lh,track].forEach(setRange); applyStyles();
  }
  resetBtn?.addEventListener('click', resetControls);

  // Font pool + categories
  let fontPool = [], catMap = {}, cats = {};

  const CLAMP_VIEWPORTS = Object.freeze({ mobile: 360, tablet: 768, desktop: 1280 });
  const CLAMP_SCALES = Object.freeze([
    {
      id: 'body',
      label: 'Body / Paragraph',
      selector: 'body, p, .wp-block-paragraph',
      sizes: { mobile: 16, tablet: 17, desktop: 18 },
      lineHeight: 1.6,
      weight: 400
    },
    {
      id: 'lead',
      label: 'Lead paragraph',
      selector: '.lead, p.has-large-font-size, .has-large-font-size',
      sizes: { mobile: 18, tablet: 20, desktop: 22 },
      lineHeight: 1.55,
      weight: 400
    },
    {
      id: 'h1',
      label: 'Heading 1',
      selector: 'h1, .wp-block-heading.is-style-h1, .wp-block-heading.is-style-default',
      sizes: { mobile: 36, tablet: 48, desktop: 60 },
      lineHeight: 1.1,
      weight: 700
    },
    {
      id: 'h2',
      label: 'Heading 2',
      selector: 'h2, .wp-block-heading.is-style-h2',
      sizes: { mobile: 30, tablet: 36, desktop: 48 },
      lineHeight: 1.15,
      weight: 600
    },
    {
      id: 'h3',
      label: 'Heading 3',
      selector: 'h3, .wp-block-heading.is-style-h3',
      sizes: { mobile: 26, tablet: 32, desktop: 40 },
      lineHeight: 1.2,
      weight: 600
    },
    {
      id: 'h4',
      label: 'Heading 4',
      selector: 'h4, .wp-block-heading.is-style-h4',
      sizes: { mobile: 22, tablet: 28, desktop: 32 },
      lineHeight: 1.25,
      weight: 600
    },
    {
      id: 'h5',
      label: 'Heading 5',
      selector: 'h5, .wp-block-heading.is-style-h5',
      sizes: { mobile: 20, tablet: 24, desktop: 28 },
      lineHeight: 1.3,
      weight: 500
    },
    {
      id: 'h6',
      label: 'Heading 6',
      selector: 'h6, .wp-block-heading.is-style-h6',
      sizes: { mobile: 18, tablet: 20, desktop: 24 },
      lineHeight: 1.35,
      weight: 500
    },
    {
      id: 'small',
      label: 'Small text & captions',
      selector: '.has-small-font-size, small, figcaption',
      sizes: { mobile: 13, tablet: 13, desktop: 14 },
      lineHeight: 1.45,
      weight: 400
    },
    {
      id: 'button',
      label: 'Buttons & CTAs',
      selector: '.wp-block-button .wp-element-button, button, .button, .wp-element-button',
      sizes: { mobile: 15, tablet: 16, desktop: 18 },
      lineHeight: 1.3,
      weight: 600,
      letterSpacing: 0.5,
      textTransform: 'uppercase'
    }
  ]);

  const formatNumber = num => {
    if (!Number.isFinite(num)) return '0';
    const trimmed = num.toFixed(4).replace(/\.?0+$/,'');
    return trimmed === '-0' ? '0' : trimmed;
  };

  const clampPreviewState = {
    deviceType: 'mobile',
    presetId: '',
    width: CLAMP_VIEWPORTS.mobile,
    height: 780
  };

  const DEVICE_BOUNDS = Object.freeze({
    mobile:  { min: 320,  max: 520,  scale: 0.48, frameMin: 220 },
    tablet:  { min: 640,  max: 1200, scale: 0.34, frameMin: 300 },
    desktop: { min: 1024, max: 1600, scale: 0.32, frameMin: 420 }
  });

  const DEVICE_PRESETS = Object.freeze({
    mobile: [
      { id:'iphone-14', label:'iPhone 14 (390px)', width:390, height:844 },
      { id:'pixel-7', label:'Pixel 7 (412px)', width:412, height:915 },
      { id:'galaxy-s22', label:'Galaxy S22 (360px)', width:360, height:780 }
    ],
    tablet: [
      { id:'ipad-pro', label:'iPad Pro 12.9\" (1024px)', width:1024, height:1366 },
      { id:'ipad-mini', label:'iPad Mini (768px)', width:768, height:1024 },
      { id:'surface-go', label:'Surface Go (800px)', width:800, height:1280 }
    ],
    desktop: [
      { id:'macbook-pro', label:'MacBook Pro (1440px)', width:1440, height:900 },
      { id:'surface-laptop', label:'Surface Laptop (1365px)', width:1365, height:912 },
      { id:'desktop-xl', label:'Desktop XL (1600px)', width:1600, height:900 }
    ]
  });

  const populateDevicePresets = (type, reset=true)=>{
    if (!clampDevicePreset) return;
    const options = DEVICE_PRESETS[type] || [];
    clampDevicePreset.innerHTML = '';
    if (!options.length) {
      const opt = document.createElement('option');
      opt.value = '__custom__';
      opt.textContent = 'Custom width';
      clampDevicePreset.appendChild(opt);
      clampDevicePreset.value = '__custom__';
      return;
    }
    options.forEach(preset=>{
      const opt = document.createElement('option');
      opt.value = preset.id;
      opt.textContent = preset.label;
      clampDevicePreset.appendChild(opt);
    });
    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom width';
    clampDevicePreset.appendChild(customOpt);

    let targetPreset = options.find(p=>p.id === clampPreviewState.presetId);
    if (reset || !targetPreset) targetPreset = options[0];
    if (targetPreset) {
      clampPreviewState.presetId = targetPreset.id;
      clampPreviewState.width = targetPreset.width;
      clampPreviewState.height = targetPreset.height;
      clampDevicePreset.value = targetPreset.id;
    } else {
      clampPreviewState.presetId = '';
      clampDevicePreset.value = '__custom__';
    }
  };

  const setClampDeviceType = type=>{
    const normalized = DEVICE_PRESETS[type] ? type : 'mobile';
    clampPreviewState.deviceType = normalized;
    if (clampDeviceNav) {
      $$('.jwfp-clamp-device-nav button', clampPanelEl).forEach(btn=>{
        btn.classList.toggle('is-active', btn.dataset.device === normalized);
      });
    }
    populateDevicePresets(normalized, true);
    renderClampPreview();
  };

  const applyDevicePreset = presetId=>{
    const type = clampPreviewState.deviceType;
    const list = DEVICE_PRESETS[type] || [];
    const preset = list.find(p=>p.id === presetId);
    if (!preset) {
      clampPreviewState.presetId = '';
      return;
    }
    clampPreviewState.presetId = preset.id;
    clampPreviewState.width = preset.width;
    clampPreviewState.height = preset.height;
  };

  const clampState = {
    ready: false,
    font: '',
    selectedRole: 'body',
    roles: {},
    defaults: {},
    rootFont: 16
  };

  const deepClone = obj => JSON.parse(JSON.stringify(obj));

  const clampUnitToPx = (value, unit='px')=>{
    const val = Number(value);
    if (!Number.isFinite(val)) return NaN;
    switch(unit){
      case 'rem':
      case 'em': return val * clampState.rootFont;
      case '%': return (val/100) * clampState.rootFont;
      default: return val;
    }
  };

  const clampPxToUnit = (px, unit='px')=>{
    const val = Number(px);
    if (!Number.isFinite(val)) return 0;
    switch(unit){
      case 'rem':
      case 'em': return val / clampState.rootFont;
      case '%': return (val / clampState.rootFont) * 100;
      default: return val;
    }
  };

  const clampSummary = role=>{
    if (!role) return '';
    const mob = formatNumber(role.mobile?.px ?? 0);
    const tab = formatNumber(role.tablet?.px ?? role.mobile?.px ?? 0);
    const desk = formatNumber(role.desktop?.px ?? tab);
    return `mobile ${mob}px -> tablet ${tab}px -> desktop ${desk}px`;
  };

  const makeClampMeta = role=>{
    if (!role) return null;
    const points = [];
    const mobilePx = Number(role.mobile?.px);
    const tabletPx = Number(role.tablet?.px);
    const desktopPx = Number(role.desktop?.px);
    if (!Number.isFinite(mobilePx) || !Number.isFinite(desktopPx)) return null;
    points.push({ x: CLAMP_VIEWPORTS.mobile, y: mobilePx });
    if (Number.isFinite(tabletPx)) points.push({ x: CLAMP_VIEWPORTS.tablet, y: tabletPx });
    points.push({ x: CLAMP_VIEWPORTS.desktop, y: desktopPx });
    const n = points.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    points.forEach(p=>{
      sumX += p.x;
      sumY += p.y;
      sumXY += p.x * p.y;
      sumXX += p.x * p.x;
    });
    const denom = (n * sumXX) - (sumX * sumX);
    let slopePxPerPx = 0;
    if (Math.abs(denom) > 1e-6) {
      slopePxPerPx = ((n * sumXY) - (sumX * sumY)) / denom;
    }
    if (!Number.isFinite(slopePxPerPx)) slopePxPerPx = 0;
    let interceptPx = (sumY - slopePxPerPx * sumX) / n;
    if (!Number.isFinite(interceptPx)) interceptPx = mobilePx;
    const slopeCss = slopePxPerPx * 100;
    const clampMin = Math.min(mobilePx, desktopPx);
    const clampMax = Math.max(mobilePx, desktopPx);
    return {
      slope: slopeCss,
      intercept: interceptPx,
      min: clampMin,
      max: clampMax
    };
  };

  const buildClampSnippet = ()=>{
    const familyName = N(clampState.font);
    if (!familyName) return '';
    const category = (catMap && catMap[familyName]) || '';
    const fallback = categoryFallback(category);
    const fontValue = fallback ? `"${familyName}", ${fallback}` : `"${familyName}"`;
    const lines = [];
    lines.push(`/* Clamp scale for ${familyName} (${CLAMP_VIEWPORTS.mobile}px -> ${CLAMP_VIEWPORTS.desktop}px) */`);
    lines.push(`/* Adjust values inside Global Styles or module CSS by changing the clamp inputs above. */`);

    let hasRoles = false;
    CLAMP_SCALES.forEach(def=>{
      const role = clampState.roles[def.id];
      if (!role) return;
      const meta = makeClampMeta(role);
      if (!meta) return;
      hasRoles = true;
      const label = def ? def.label : role.label || def.id;
      const selector = role.selector || def.selector || '';
      if (!selector) return;
      const slope = formatNumber(meta.slope);
      const intercept = formatNumber(meta.intercept);
      const minPx = formatNumber(meta.min);
      const maxPx = formatNumber(meta.max);
      const lineHeight = formatNumber(role.lineHeight ?? (def?.lineHeight ?? 1.4));
      const weight = role.weight ?? (def?.weight ?? 400);
      const letter = formatNumber(role.letter ?? (def?.letterSpacing ?? 0));
      const transform = role.transform || def?.textTransform || 'none';
      const fontStyle = role.fontStyle || def?.fontStyle || 'normal';
      const tabletViewport = CLAMP_VIEWPORTS.tablet;
      const explicitTablet = role.tablet?.px;
      const tabletTarget = Number.isFinite(explicitTablet) ? formatNumber(explicitTablet) : formatNumber(computeClampPx(role, tabletViewport) ?? role.mobile.px);
      lines.push(`/* ${label} - target tablet ${tabletTarget}px - ${clampSummary(role)} */`);
      lines.push(`${selector} {`);
      lines.push(`  font-family: ${fontValue};`);
      lines.push(`  font-weight: ${weight};`);
      lines.push(`  font-style: ${fontStyle};`);
      lines.push(`  line-height: ${lineHeight};`);
      lines.push(`  letter-spacing: ${letter}px;`);
      lines.push(`  text-transform: ${transform};`);
      lines.push(`  font-size: clamp(${minPx}px, calc(${intercept}px + ${slope}vw), ${maxPx}px);`);
      lines.push(`}`);
      lines.push('');
    });
    if (!hasRoles) return '';
    lines.push('/* Generated by Fontified Clamp builder */');
    return lines.join('\n').trim();
  };

  const clampRoleButtons = {};
  let clampInitialized = false;

  const roleSummaryText = role=>{
    if (!role) return '';
    return `${formatNumber(role.mobile.px)} -> ${formatNumber(role.desktop.px)}px`;
  };

  const baseClampRole = def=>{
    const sizes = def.sizes || {};
    const mobile = Number(sizes.mobile ?? sizes.tablet ?? sizes.desktop ?? 16);
    const tablet = Number(sizes.tablet ?? mobile);
    const desktop = Number(sizes.desktop ?? tablet);
    return {
      id: def.id,
      label: def.label,
      selector: def.selector,
      mobile: { px: mobile, unit: 'px' },
      tablet: { px: tablet, unit: 'px' },
      desktop: { px: desktop, unit: 'px' },
      lineHeight: def.lineHeight ?? 1.4,
      weight: def.weight ?? 400,
      letter: def.letterSpacing ?? 0,
      transform: def.textTransform || 'none',
      fontStyle: def.fontStyle || 'normal'
    };
  };

  const initClampDefaults = ()=>{
    const defaults = {};
    CLAMP_SCALES.forEach(def=>{ defaults[def.id] = baseClampRole(def); });
    clampState.defaults = deepClone(defaults);
    clampState.roles = deepClone(defaults);
    clampState.selectedRole = clampState.selectedRole || 'body';
  };

  const updateClampRoleSummary = roleId=>{
    const entry = clampRoleButtons[roleId];
    const role = clampState.roles[roleId];
    if (entry && entry.summary) entry.summary.textContent = roleSummaryText(role);
  };

  const setClampRoleActive = roleId=>{
    Object.values(clampRoleButtons).forEach(entry=>{
      entry.btn.classList.toggle('is-active', entry.id === roleId);
    });
  };

  const refreshClampField = (bp, role)=>{
    const field = clampFields[bp];
    if (!field || !role || !role[bp]) return;
    const unit = role[bp].unit || 'px';
    const px = Number(role[bp].px) || 0;
    if (field.unit) field.unit.value = unit;
    if (field.range){
      let min = Number(field.range.min) || 0;
      let max = Number(field.range.max) || 0;
      if (px < min){
        min = Math.max(0, Math.floor(px * 0.6));
        field.range.min = String(min);
      }
      if (px > max){
        max = Math.ceil(px * 1.3);
        field.range.max = String(max);
      }
      field.range.value = String(Math.round(px));
    }
    if (field.value) field.value.value = formatNumber(clampPxToUnit(px, unit));
  };

  const computeClampPx = (role, viewport)=>{
    const meta = makeClampMeta(role);
    if (!meta) return null;
    const minViewport = CLAMP_VIEWPORTS.mobile;
    const maxViewport = CLAMP_VIEWPORTS.desktop;
    if (viewport <= minViewport) return meta.min;
    if (viewport >= maxViewport) return meta.max;
    const raw = meta.intercept + meta.slope * (viewport / 100);
    return Math.min(meta.max, Math.max(meta.min, raw));
  };

  async function persistClampIntegration(enabled, css){
    const body = new URLSearchParams();
    body.append('action', 'fontified_toggle_clamp');
    body.append('_ajax_nonce', NONCE);
    body.append('enabled', enabled ? '1' : '0');
    if (enabled) body.append('css', css);
    const res = await fetch(Fontified.ajax_url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    if (!res.ok || !data?.success) {
      throw new Error(data?.data?.message || 'Clamp update failed');
    }
    return data;
  }

  const renderClampPreview = ()=>{
    if (!clampPanelEl || !clampPreviewText || !clampPreviewFrame) return;
    const role = clampState.roles[clampState.selectedRole];
    const def = CLAMP_SCALES.find(r=>r.id===clampState.selectedRole);
    const sample = typeof getSampleText === 'function' ? getSampleText() : 'The quick brown fox jumps over the lazy dog.';
    const familyName = N(clampState.font);
    const category = familyName ? (catMap && catMap[familyName]) || '' : '';
    const fallback = category ? categoryFallback(category) : '';
    const fontStack = familyName ? `"${familyName}"${fallback ? `, ${fallback}` : ''}` : 'inherit';
    const lineHeight = role?.lineHeight ?? def?.lineHeight ?? 1.4;
    const weight = role?.weight ?? (def?.weight ?? 400);
    const letter = role?.letter ?? (def?.letterSpacing ?? 0);
    const transform = role?.transform || def?.textTransform || 'none';
    const fontStyle = role?.fontStyle || def?.fontStyle || 'normal';
    const deviceType = clampPreviewState.deviceType;
    const bounds = DEVICE_BOUNDS[deviceType] || DEVICE_BOUNDS.mobile;
    const presetId = clampPreviewState.presetId;

    let width = clampPreviewState.width || bounds.min;
    let height = clampPreviewState.height || (deviceType === 'desktop' ? 900 : width * (deviceType === 'mobile' ? 2.05 : 1.3));
    width = Math.max(bounds.min, Math.min(bounds.max, width));
    if (!Number.isFinite(height) || height <= 0) {
      height = deviceType === 'desktop' ? 900 : width * (deviceType === 'mobile' ? 2.05 : 1.3);
    }
    clampPreviewState.width = width;
    clampPreviewState.height = height;

    const sizePx = role ? computeClampPx(role, width) : null;
    clampPreviewText.textContent = sample;
    clampPreviewText.style.fontFamily = fontStack;
    clampPreviewText.style.fontWeight = weight;
    clampPreviewText.style.fontStyle = fontStyle;
    clampPreviewText.style.textTransform = transform;
    clampPreviewText.style.lineHeight = lineHeight;
    clampPreviewText.style.letterSpacing = `${letter}px`;
    clampPreviewText.style.fontSize = sizePx && Number.isFinite(sizePx) ? `${formatNumber(sizePx)}px` : '';

    const scale = bounds.scale || 0.4;
    const frameWidth = Math.max(bounds.frameMin || 220, width * scale);
    const aspect = height / width;
    const frameHeight = Math.max(deviceType === 'desktop' ? 260 : 280, frameWidth * aspect);
    clampPreviewFrame.dataset.device = deviceType;
    clampPreviewFrame.style.setProperty('--device-width', `${Math.round(frameWidth)}px`);
    clampPreviewFrame.style.setProperty('--device-height', `${Math.round(frameHeight)}px`);

    if (clampDevicePreset) {
      const desired = clampPreviewState.presetId || '__custom__';
      clampDevicePreset.value = clampDevicePreset.querySelector(`option[value="${desired}"]`) ? desired : '__custom__';
    }

    if (clampViewportRange) {
      clampViewportRange.min = String(bounds.min);
      clampViewportRange.max = String(bounds.max);
      clampViewportRange.value = String(Math.round(width));
    }
    if (clampViewportValue) clampViewportValue.textContent = `${Math.round(width)}px`;

    if (clampPreviewFootnote) {
      const sizeLabel = sizePx && Number.isFinite(sizePx) ? `${formatNumber(sizePx)}px` : 'n/a';
      const label = deviceType.charAt(0).toUpperCase() + deviceType.slice(1);
      const presetList = DEVICE_PRESETS[deviceType] || [];
      const presetLabel = presetList.find(p=>p.id===presetId)?.label || 'Custom width';
      clampPreviewFootnote.textContent = `${label} - ${presetLabel} - ${Math.round(width)}px viewport - renders at ${sizeLabel}`;
    }
  };

  const updateClampOutputs = ()=>{
    if (!clampPreview) return;
    const css = buildClampSnippet();
    if (!css) {
      clampPreview.textContent = 'Pick a font and tweak the sizes above to generate clamp CSS.';
      if (clampCopyBtn) clampCopyBtn.disabled = true;
    } else {
      clampPreview.textContent = css;
      if (clampCopyBtn) clampCopyBtn.disabled = false;
    }
    renderClampPreview();
  };

  const selectClampRole = roleId=>{
    if (!clampPanelEl || !clampState.roles[roleId]) return;
    clampState.selectedRole = roleId;
    setClampRoleActive(roleId);
    const def = CLAMP_SCALES.find(r=>r.id===roleId);
    const role = clampState.roles[roleId];
    if (clampRoleTitle) clampRoleTitle.textContent = def ? def.label : role?.label || roleId;
    Object.keys(clampFields).forEach(bp=>refreshClampField(bp, role));
    if (clampLineHeight) clampLineHeight.value = formatNumber(role.lineHeight ?? (def?.lineHeight ?? 1.4));
    if (clampWeight) clampWeight.value = role.weight ?? (def?.weight ?? 400);
    if (clampLetter) clampLetter.value = formatNumber(role.letter ?? (def?.letterSpacing ?? 0));
    if (clampTransform) clampTransform.value = role.transform || def?.textTransform || 'none';
    updateClampOutputs();
  };

  const buildClampRoleButtons = ()=>{
    if (!clampRoleList) return;
    clampRoleList.innerHTML = '';
    Object.keys(clampRoleButtons).forEach(k=>delete clampRoleButtons[k]);
    CLAMP_SCALES.forEach(def=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.role = def.id;
      const labelSpan = document.createElement('span');
      labelSpan.textContent = def.label;
      const summarySpan = document.createElement('span');
      summarySpan.className = 'jwfp-clamp-role-size';
      summarySpan.textContent = roleSummaryText(clampState.roles[def.id]);
      btn.appendChild(labelSpan);
      btn.appendChild(summarySpan);
      btn.addEventListener('click', ()=>selectClampRole(def.id));
      clampRoleButtons[def.id] = { id:def.id, btn, summary:summarySpan };
      clampRoleList.appendChild(btn);
    });
    setClampRoleActive(clampState.selectedRole);
  };

  const attachClampFieldListeners = ()=>{
    Object.entries(clampFields).forEach(([bp, field])=>{
      field?.range?.addEventListener('input', ()=>{
        const role = clampState.roles[clampState.selectedRole];
        if (!role) return;
        const px = Number(field.range.value);
        if (!Number.isFinite(px)) return;
        role[bp].px = px;
        const unit = role[bp].unit || 'px';
        if (field.value) field.value.value = formatNumber(clampPxToUnit(px, unit));
        updateClampRoleSummary(clampState.selectedRole);
        updateClampOutputs();
      });
      field?.value?.addEventListener('input', ()=>{
        const role = clampState.roles[clampState.selectedRole];
        if (!role) return;
        const raw = Number(field.value.value);
        if (!Number.isFinite(raw)) return;
        const unit = field.unit?.value || role[bp].unit || 'px';
        const px = clampUnitToPx(raw, unit);
        if (!Number.isFinite(px)) return;
        role[bp].px = px;
        role[bp].unit = unit;
        if (field.range){
          let min = Number(field.range.min) || 0;
          let max = Number(field.range.max) || 0;
          if (px < min){
            min = Math.max(0, Math.floor(px * 0.6));
            field.range.min = String(min);
          }
          if (px > max){
            max = Math.ceil(px * 1.3);
            field.range.max = String(max);
          }
          field.range.value = String(Math.round(px));
        }
        updateClampRoleSummary(clampState.selectedRole);
        updateClampOutputs();
      });
      field?.unit?.addEventListener('change', ()=>{
        const role = clampState.roles[clampState.selectedRole];
        if (!role) return;
        const newUnit = field.unit.value || 'px';
        role[bp].unit = newUnit;
        if (field.value){
          field.value.value = formatNumber(clampPxToUnit(role[bp].px, newUnit));
        }
        updateClampOutputs();
      });
    });
  };

  const applyClampDefaultsToAll = ()=>{
    clampState.roles = deepClone(clampState.defaults);
    buildClampRoleButtons();
    selectClampRole(clampState.selectedRole);
    Object.keys(clampRoleButtons).forEach(updateClampRoleSummary);
    updateClampOutputs();
  };

  const themeSelectors = {
    body: ['body', '.entry-content', '.wp-block-post-content'],
    lead: ['.lead', 'p.has-large-font-size', '.wp-block-paragraph.has-large-font-size'],
    h1: ['h1', '.entry-content h1', '.wp-block-heading h1'],
    h2: ['h2', '.entry-content h2', '.wp-block-heading h2'],
    h3: ['h3', '.entry-content h3', '.wp-block-heading h3'],
    h4: ['h4', '.entry-content h4', '.wp-block-heading h4'],
    h5: ['h5', '.entry-content h5', '.wp-block-heading h5'],
    h6: ['h6', '.entry-content h6', '.wp-block-heading h6'],
    small: ['small', 'figcaption', '.has-small-font-size'],
    button: ['.wp-block-button .wp-element-button', 'button', '.button']
  };

  const pullThemeClampValues = ()=>{
    const baseFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || clampState.rootFont;
    clampState.rootFont = baseFont;
    Object.entries(themeSelectors).forEach(([roleId, selectors])=>{
      const role = clampState.roles[roleId];
      const defaults = clampState.defaults[roleId];
      if (!role || !defaults) return;
      let el = null;
      for (const sel of selectors){
        el = document.querySelector(sel);
        if (el) break;
      }
      if (!el) return;
      const cs = getComputedStyle(el);
      const fontSizePx = parseFloat(cs.fontSize) || null;
      if (!fontSizePx) return;
      const ratioTablet = defaults.tablet.px / defaults.mobile.px;
      const ratioDesktop = defaults.desktop.px / defaults.mobile.px;
      role.mobile.px = fontSizePx;
      role.tablet.px = fontSizePx * ratioTablet;
      role.desktop.px = fontSizePx * ratioDesktop;
      role.mobile.unit = role.tablet.unit = role.desktop.unit = 'px';
      const lhRaw = cs.lineHeight;
      let lineHeight = defaults.lineHeight;
      if (lhRaw && lhRaw !== 'normal'){
        const lhPx = parseFloat(lhRaw);
        if (Number.isFinite(lhPx) && fontSizePx){
          const calc = lhPx / fontSizePx;
          if (calc > 0.5 && calc < 4) lineHeight = formatNumber(calc);
        }
      }
      role.lineHeight = Number(lineHeight);
      const weight = parseInt(cs.fontWeight, 10);
      if (Number.isFinite(weight)) role.weight = weight;
      const letter = cs.letterSpacing;
      if (letter && letter !== 'normal'){
        const letterPx = parseFloat(letter);
        if (Number.isFinite(letterPx)) role.letter = letterPx;
      }
      role.transform = cs.textTransform && cs.textTransform !== 'none' ? cs.textTransform : defaults.transform;
      role.fontStyle = cs.fontStyle && cs.fontStyle !== 'normal' ? cs.fontStyle : defaults.fontStyle;
      role.selector = defaults.selector;
      role.label = defaults.label;
      updateClampRoleSummary(roleId);
      if (!clampState.font && roleId === 'body'){
        const ffRaw = (cs.fontFamily || '').split(',')[0] || '';
        const cleaned = ffRaw.replace(/["']/g,'').trim();
        if (cleaned) {
          clampState.font = cleaned;
          if (clampFamilyInput) clampFamilyInput.value = cleaned;
          if (!fontPool.includes(cleaned)) pushFonts([cleaned]);
        }
      }
    });
    selectClampRole(clampState.selectedRole);
    updateClampOutputs();
  };

  function ensureClampInit(){
    if (clampInitialized || !clampPanelEl) return;
    clampInitialized = true;
    clampState.rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    initClampDefaults();
    buildClampRoleButtons();
    attachClampFieldListeners();
    const testerFont = N(family?.value);
    if (testerFont) {
      clampState.font = testerFont;
      if (clampFamilyInput) clampFamilyInput.value = testerFont;
    }
    if (clampToggle) clampToggle.checked = clampGlobalActive;
    setClampDeviceType(clampPreviewState.deviceType || 'mobile');
    selectClampRole(clampState.selectedRole);
    updateClampOutputs();
  }

  clampFamilyInput?.addEventListener('input', ()=>{
    clampState.font = N(clampFamilyInput.value);
    updateClampOutputs();
  });
  clampFamilyInput?.addEventListener('change', ()=>{
    clampState.font = N(clampFamilyInput.value);
    updateClampOutputs();
  });

  clampUseTester?.addEventListener('click', ()=>{
    const fam = N(family?.value);
    if (!fam) { alert('Pick a font in the tester tab first.'); return; }
    clampState.font = fam;
    if (clampFamilyInput) clampFamilyInput.value = fam;
    updateClampOutputs();
  });

  clampLoadDefaults?.addEventListener('click', ()=>{
    ensureClampInit();
    applyClampDefaultsToAll();
  });

  clampLoadTheme?.addEventListener('click', ()=>{
    ensureClampInit();
    pullThemeClampValues();
    alert('Theme font sizes loaded where available. Review and adjust before copying.');
  });

  clampResetRole?.addEventListener('click', ()=>{
    ensureClampInit();
    const roleId = clampState.selectedRole;
    const defaults = clampState.defaults[roleId];
    if (!defaults) return;
    clampState.roles[roleId] = deepClone(defaults);
    selectClampRole(roleId);
    updateClampRoleSummary(roleId);
    updateClampOutputs();
  });

  clampDeviceNav?.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-device]');
    if (!btn) return;
    e.preventDefault();
    ensureClampInit();
    setClampDeviceType(btn.dataset.device || 'mobile');
  });

  clampDevicePreset?.addEventListener('change', ()=>{
    ensureClampInit();
    const val = clampDevicePreset.value;
    if (val === '__custom__') {
      clampPreviewState.presetId = '';
    } else {
      applyDevicePreset(val);
    }
    renderClampPreview();
  });

  clampLineHeight?.addEventListener('input', ()=>{
    const role = clampState.roles[clampState.selectedRole];
    if (!role) return;
    const val = parseFloat(clampLineHeight.value);
    if (Number.isFinite(val)) {
      role.lineHeight = Math.max(0.5, val);
      updateClampOutputs();
    }
  });

  clampWeight?.addEventListener('input', ()=>{
    const role = clampState.roles[clampState.selectedRole];
    if (!role) return;
    const val = parseInt(clampWeight.value, 10);
    if (Number.isFinite(val)) {
      role.weight = Math.min(900, Math.max(100, val));
      updateClampOutputs();
    }
  });

  clampLetter?.addEventListener('input', ()=>{
    const role = clampState.roles[clampState.selectedRole];
    if (!role) return;
    const val = parseFloat(clampLetter.value);
    if (Number.isFinite(val)) {
      role.letter = val;
      updateClampOutputs();
    }
  });

  clampTransform?.addEventListener('change', ()=>{
    const role = clampState.roles[clampState.selectedRole];
    if (!role) return;
    role.transform = clampTransform.value || 'none';
    updateClampOutputs();
  });

  clampViewportRange?.addEventListener('input', ()=>{
    ensureClampInit();
    const type = clampPreviewState.deviceType;
    const bounds = DEVICE_BOUNDS[type] || DEVICE_BOUNDS.mobile;
    const val = Number(clampViewportRange.value);
    const sanitized = Math.max(bounds.min, Math.min(bounds.max, Number.isFinite(val) ? val : bounds.min));
    const aspect = (clampPreviewState.width && clampPreviewState.height)
      ? clampPreviewState.height / clampPreviewState.width
      : (type === 'desktop' ? 0.62 : type === 'mobile' ? 2.05 : 1.3);
    clampPreviewState.width = sanitized;
    clampPreviewState.height = Math.max(200, sanitized * aspect);
    clampPreviewState.presetId = '';
    if (clampDevicePreset && clampDevicePreset.querySelector('option[value="__custom__"]')) {
      clampDevicePreset.value = '__custom__';
    }
    renderClampPreview();
  });

  clampCopyBtn?.addEventListener('click', ()=>{
    ensureClampInit();
    const css = buildClampSnippet();
    if (!css) return alert('Pick a font and adjust the clamp values before copying.');
    const original = clampCopyBtn.dataset.label || clampCopyBtn.textContent || 'Copy clamp CSS';
    clampCopyBtn.dataset.label = original;
    const onSuccess = ()=>{
      clampCopyBtn.textContent = 'Copied!';
      setTimeout(()=>{ clampCopyBtn.textContent = clampCopyBtn.dataset.label || original; }, 1400);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(css).then(onSuccess).catch(()=>alert(css));
    } else {
      alert(css);
    }
  });
  let activeCategory = '';
  const uniq = a=>Array.from(new Set(a)).filter(Boolean).sort((x,y)=>x.localeCompare(y));
  const fillDatalist=()=>{ datalist.innerHTML=''; uniq(fontPool).forEach(f=>{ const o=document.createElement('option'); o.value=f; datalist.appendChild(o); }); };
  const pushFonts=(arr)=>{ if(!Array.isArray(arr)) return; fontPool = uniq(fontPool.concat(arr.map(N))); fillDatalist(); try{ localStorage.setItem('JWFP_FONT_POOL', JSON.stringify(fontPool.slice(0,7000))); }catch(e){} };
  try{ const c=JSON.parse(localStorage.getItem('JWFP_FONT_POOL')||'[]'); if (c.length) pushFonts(c); }catch(e){}

  // Server catalog (families + categories)
  async function hydrateGoogleViaServer(){
    if (!AJAX_URL) return;
    try{
      setStatus('Loading Google catalog…');
      const url = `${AJAX_URL}?action=jwfp_fonts_catalog&_ajax_nonce=${encodeURIComponent(NONCE)}`;
      const r=await fetch(url,{credentials:'same-origin'});
      if(!r.ok) throw 0; const j=await r.json();
      if (j?.success && j.data) {
        if (Array.isArray(j.data.families)) pushFonts(j.data.families);
        cats   = j.data.categories || {};
        catMap = j.data.cat_map    || {};
        setStatus('Google: '+(j.data.families?.length||'')); renderCategoryNav();
      }
      clearStatus();
    }catch(e){ clearStatus(); }
  }

  // Discover fonts
  function discoverFromGutenberg(){
    try{ const cs=getComputedStyle(document.documentElement), arr=[]; for (let i=0;i<cs.length;i++){ const p=cs[i];
      if (p && p.indexOf('--wp--preset--font-family--')===0){ const v=N(cs.getPropertyValue(p)); if(v) arr.push(v);} } pushFonts(arr);}catch(e){}
    try{ const sel=window.wp?.data?.select; const s=sel && (sel('core/block-editor')?.getSettings?.() || sel('core/editor')?.getEditorSettings?.()); const fams=s?.fontFamilies;
      if(Array.isArray(fams)) pushFonts(fams.map(f=>N(f.name||f.fontFamily||f.slug))); }catch(e){}
  }
  function discoverFromBuildersGlobals(){
    try{ const dA=window.ETBuilderAPI?.Utils?.fonts, dB=window.et_gf_families; if(dA&&typeof dA==='object') pushFonts(Object.keys(dA)); if(Array.isArray(dB)) pushFonts(dB);}catch(e){}
  }
  function discoverFromStyleSheets(){
    const found=[]; for(const ss of Array.from(document.styleSheets)){ try{ for(const rule of Array.from(ss.cssRules||[])){
      if(rule.type===CSSRule.FONT_FACE_RULE){ const f=N(rule.style.getPropertyValue('font-family')); if(f) found.push(f); }
      else if(rule.type===CSSRule.STYLE_RULE){ const ff=rule.style?.getPropertyValue?.('font-family'); if(ff) ff.split(',').map(N).forEach(x=>found.push(x)); }
    }}catch(e){} }
    const bodyFF=getComputedStyle(document.body).fontFamily||''; bodyFF.split(',').map(N).forEach(x=>found.push(x)); pushFonts(found);
  }
  async function discoverFromGoogleLinksAndCss(){
    const links=Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l=>l.href).filter(h=>/fonts\.googleapis\.com\/css/i.test(h));
    const names=new Set();
    links.forEach(href=>{ try{ const u=new URL(href); const fams=u.searchParams.getAll('family'); if(fams.length) fams.forEach(p=>names.add(p.split(':')[0].replace(/\+/g,' ').trim()));
      else href.split('family=').slice(1).forEach(seg=>names.add(seg.split(':')[0].split('&')[0].replace(/\+/g,' ').trim())); }catch(e){} });
    await Promise.all(links.map(async href=>{ try{ const r=await fetch(href,{mode:'cors',credentials:'omit'}); const css=await r.text();
      css.split('\n').forEach(line=>{ const m=line.match(/font-family:\s*'([^']+)'/i); if(m&&m[1]) names.add(m[1]); }); }catch(e){} }));
    if (names.size) pushFonts(Array.from(names));
  }
  function discoverFromComputed(){
    const els=Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,button,a,li,blockquote,code,pre,span,div')).slice(0,1000);
    const s=new Set(); els.forEach(el=>{ const ff=getComputedStyle(el).fontFamily||''; ff.split(',').map(N).forEach(f=>s.add(f)); }); if(s.size) pushFonts(Array.from(s));
  }

  // Hydrate on first open
  launcher?.addEventListener('click', async ()=>{
    if (launcher.dataset.init==='1') return;
    setStatus('Starting…');
    await hydrateGoogleViaServer();
    discoverFromGutenberg(); discoverFromBuildersGlobals(); discoverFromStyleSheets();
    await discoverFromGoogleLinksAndCss(); discoverFromComputed();
    clearStatus(); launcher.dataset.init='1';
  }, { once:true });

  // Buttons
  scanPage?.addEventListener('click', async ()=>{ setStatus('Scanning…'); discoverFromGutenberg(); discoverFromBuildersGlobals(); discoverFromStyleSheets(); await discoverFromGoogleLinksAndCss(); discoverFromComputed(); clearStatus(); alert('Deep scan done.'); });
  importNow?.addEventListener('click', async ()=>{ try{ setStatus('Reading builder…');
    if(window.ETBuilderAPI||document.body.classList.contains('et-fb')){ const c=await importDiviFontsProgrammatically(); clearStatus(); return alert('Imported '+c+' fonts from Divi.'); }
    discoverFromBuildersGlobals(); clearStatus(); alert('Tried builder globals. If nothing added, open the builder UI and retry.');
  }catch(e){ clearStatus(); alert(e.message);} });

  // WebFont
  function loadFont(fam, weights=['300','400','500','600','700','800','900']){
    if (!fam) return applyStyles();
    const variants=[]; weights.forEach(w=>{ variants.push(w); variants.push(w+'italic'); });
    if (window.WebFont) WebFont.load({ google:{ families:[`${fam}:${variants.join(',')}`] }, active:applyStyles, inactive:applyStyles });
    else applyStyles();
  }

  // ===== Sample text utilities (shared by Preview & Compare) =====
  function getSampleText(){
    const fallback = 'The quick brown fox jumps over the lazy dog. 0123456789 ÄÖÜ äöü ß';
    return (text && text.value && text.value.trim()) ? text.value : fallback;
  }
  function categorySampleText(){
    const base = getSampleText().trim() || 'The quick brown fox jumps over the lazy dog.';
    return base.length>80 ? base.slice(0,77)+'…' : base;
  }
  function updateCategorySamples(){
    const snippet = categorySampleText();
    $$('.jwfp-cat-card-sample', modal).forEach(el=>{ el.textContent = snippet; });
  }
  function categoryLabel(cat=''){
    return cat.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  }
  function categoryFallback(cat=''){
    switch(cat){
      case 'serif': return 'serif';
      case 'display':
      case 'handwriting': return 'cursive';
      case 'monospace': return 'monospace';
      default: return 'sans-serif';
    }
  }
  function availableCategories(){
    const keys = new Set();
    Object.entries(cats||{}).forEach(([cat,list])=>{ if (Array.isArray(list) && list.length) keys.add(cat); });
    Object.entries(catMap||{}).forEach(([,cat])=>{ if (cat) keys.add(cat); });
    return Array.from(keys).filter(Boolean).sort((a,b)=>{
      const order=['sans-serif','serif','display','handwriting','monospace','other'];
      const ai=order.indexOf(a); const bi=order.indexOf(b);
      if (ai!==-1 || bi!==-1){
        return (ai===-1?order.length:ai) - (bi===-1?order.length:bi);
      }
      return a.localeCompare(b);
    });
  }
  function fontsForCategory(cat){
    const base = Array.isArray(cats?.[cat]) ? cats[cat] : [];
    const extras = Object.entries(catMap||{}).filter(([,v])=>v===cat).map(([font])=>font);
    return uniq(base.concat(extras));
  }
  function selectCategory(cat){
    if (!catNav || !catFonts || !catEmpty) return;
    activeCategory = cat;
    $$('#jwfp-cat-nav button', modal).forEach(btn=>btn.classList.toggle('is-active', btn.dataset.cat === cat));
    const fonts = fontsForCategory(cat);
    catFonts.innerHTML='';
    if (!fonts.length){
      catEmpty.textContent = 'No fonts tagged for this category yet.';
      catEmpty.hidden = false;
      return;
    }
    catEmpty.hidden = true;
    const frag = document.createDocumentFragment();
    const sampleText = categorySampleText();
    fonts.slice(0,200).forEach(name=>{
      if (!name) return;
      const card = document.createElement('button');
      card.type='button';
      card.className='jwfp-cat-card';
      card.dataset.font = name;

      const title = document.createElement('strong');
      title.textContent = name;

      const meta = document.createElement('small');
      meta.textContent = categoryLabel(cat);

      const sample = document.createElement('span');
      sample.className='jwfp-cat-card-sample';
      sample.textContent = sampleText;
      sample.style.fontFamily = `'${name}', ${categoryFallback(cat)}`;

      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(sample);

      card.addEventListener('click', ()=>{
        if (family){
          family.value = name;
          maybeLoadCurrentFont(true);
          tabs.forEach(x=>x.classList.remove('is-active'));
          panels.forEach(p=>p.classList.remove('is-active'));
          const testerTab = $('[data-panel="tester"]', modal);
          testerTab?.classList.add('is-active');
          testerPanel?.classList.add('is-active');
        }
      });

      frag.appendChild(card);
    });
    catFonts.appendChild(frag);
  }
  function renderCategoryNav(){
    if (!catNav) return;
    const categories = availableCategories();
    catNav.innerHTML = '';
    if (!categories.length){
      if (catFonts) catFonts.innerHTML='';
      if (catEmpty){
        catEmpty.textContent = 'Load the catalog to see grouped fonts.';
        catEmpty.hidden = false;
      }
      activeCategory='';
      return;
    }
    categories.forEach(cat=>{
      const btn = document.createElement('button');
      btn.type='button';
      btn.dataset.cat = cat;
      btn.textContent = categoryLabel(cat);
      if (cat === activeCategory) btn.classList.add('is-active');
      btn.addEventListener('click', ()=>selectCategory(cat));
      catNav.appendChild(btn);
    });
    if (!activeCategory || !categories.includes(activeCategory)){
      selectCategory(categories[0]);
    } else {
      selectCategory(activeCategory);
    }
  }
  renderCategoryNav();

  function updateAllSamples(){
    const s = getSampleText();
    // Update compare card samples
    $$('.jwfp-card-sample', modal).forEach(el=>{ el.textContent = s; });
    updateCategorySamples();
  }

  // Sample Text drives the preview
  function applyStyles(){
    out.textContent = getSampleText();

    out.style.fontFamily   = family.value || 'inherit';
    out.style.fontWeight   = weight.value;
    out.style.fontStyle    = italic.checked ? 'italic' : 'normal';
    out.style.fontSize     = size.value + 'px';
    out.style.lineHeight   = lh.value;
    out.style.letterSpacing= track.value + 'px';
    out.style.color        = color.value || '#111';
    out.style.background   = bgcolor.value || '#fff';

    const dt = decorType.value, ds = decorStyle.value, th = Math.max(1, +decorThick.value || 1);
    out.style.textDecoration = dt==='none' ? 'none' : `${dt} ${th}px ${ds}`;
    out.style.textShadow     = 'none';

    weightVal.textContent = weight.value;
    sizeVal.textContent   = size.value+'px';
    lhVal.textContent     = lh.value;
    trackVal.textContent  = track.value+'px';

    $$('.jwfp-variants button', modal).forEach(b => b.classList.toggle('is-active', b.dataset.w === weight.value));

    // keep compare samples in sync with pasted text
    updateAllSamples();
    updateClampOutputs();
  }

  function maybeLoadCurrentFont(reset=true){
    if (reset) resetControls();
    const fam = N(family.value); if (!fam) return applyStyles();
    loadFont(fam); if (!fontPool.includes(fam)) pushFonts([fam]);
    if (!clampState.font && fam){
      clampState.font = fam;
      if (clampFamilyInput && !N(clampFamilyInput.value)) clampFamilyInput.value = fam;
      updateClampOutputs();
    }
  }

  family?.addEventListener('change', ()=>maybeLoadCurrentFont(true));
  family?.addEventListener('keydown', e=>{ if (e.key==='Enter'){ e.preventDefault(); maybeLoadCurrentFont(true); }});
  family?.addEventListener('input', ()=>maybeLoadCurrentFont(false));

  const datalistValues = ()=> $$('#jwfp-fonts option', modal).map(o=>o.value).filter(Boolean);
  function cycleFont(dir){ const vals=datalistValues(); if (!vals.length) return; const cur=family.value.trim(); let idx=Math.max(0, vals.indexOf(cur)); idx=(idx+dir+vals.length)%vals.length; family.value=vals[idx]; maybeLoadCurrentFont(true); }
  prevBtn?.addEventListener('click', ()=>cycleFont(-1));
  nextBtn?.addEventListener('click', ()=>cycleFont(1));
  clearBtn?.addEventListener('click', ()=>{ family.value=''; family.focus(); });

  alignUI?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; out.style.textAlign=b.dataset.align||'left'; $$('.jwfp-align .jwfp-btn', modal).forEach(x=>x.classList.toggle('is-active', x===b)); });
  transUI?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; out.style.textTransform=b.dataset.transform||'none'; $$('.jwfp-transform .jwfp-btn', modal).forEach(x=>x.classList.toggle('is-active', x===b)); });

  [weight, italic, size, lh, track, text, color, bgcolor, decorType, decorStyle, decorThick].forEach(el=>el?.addEventListener('input', applyStyles));

  variantsUI?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.w){ weight.value=b.dataset.w; weight.dispatchEvent(new Event('input')); }
    if(b.dataset.italic){ italic.checked=!italic.checked; italic.dispatchEvent(new Event('input')); }
  });

  const contexts={ hero:{size:64,lh:1.1,track:-0.5,weight:700}, subhead:{size:32,lh:1.3,track:0,weight:600}, body:{size:18,lh:1.6,track:0,weight:400}, button:{size:16,lh:1.2,track:0.5,weight:600}, quote:{size:22,lh:1.5,track:0.2,weight:400,italic:true} };
  contextsUI?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; const c=contexts[b.dataset.context]; if(!c) return; size.value=c.size; lh.value=c.lh; track.value=c.track; weight.value=c.weight; italic.checked=!!c.italic; [size,lh,track,weight,italic].forEach(el=>el.dispatchEvent(new Event('input'))); $$('.jwfp-contexts button', modal).forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active'); });

  // Presets
  (function attachPresets(){
    const presetsWrap = $('.jwfp-presets', modal);
    if (!presetsWrap) return;
    const PRESETS = {
      pangram:   'The quick brown fox jumps over the lazy dog. 0123456789 ÄÖÜ äöü ß',
      headline:  'Design that sparks action',
      paragraph: 'Good typography guides the eye, clarifies hierarchy, and builds trust. Great typography disappears.',
      button:    'Get Started'
    };
    presetsWrap.addEventListener('click', (e)=>{
      const btn = e.target.closest('button[data-preset]'); if (!btn) return;
      const key = btn.getAttribute('data-preset');
      text.value = PRESETS[key] || PRESETS.pangram;
      applyStyles();
    });
  })();

  // Copy CSS
  copyCss?.addEventListener('click', ()=>{
    const css=[
      `font-family: "${family.value || ''}";`,
      `font-weight: ${weight.value};`,
      `font-style: ${italic.checked ? 'italic' : 'normal'};`,
      `font-size: ${size.value}px;`,
      `line-height: ${lh.value};`,
      `letter-spacing: ${track.value}px;`,
      `color: ${color.value};`,
      `background: ${bgcolor.value};`,
      (decorType.value!=='none' ? `text-decoration: ${decorType.value} ${Math.max(1,+decorThick.value||1)}px ${decorStyle.value};` : ''),
      `text-align: ${out.style.textAlign || 'left'};`,
      `text-transform: ${out.style.textTransform || 'none'};`
    ].filter(Boolean).join('\n');
    if (navigator.clipboard?.writeText) { navigator.clipboard.writeText(css); copyCss.textContent='Copied!'; setTimeout(()=>copyCss.textContent='Copy CSS',1200); } else alert(css);
  });

  copyClamp?.addEventListener('click', ()=>{
    ensureClampInit();
    const clampTab = tabs.find(t=>t.dataset.panel==='clamp');
    clampTab?.click();
    setTimeout(()=>{ clampCopyBtn?.focus?.(); }, 80);
  });

  // Shortlist
  let shortlist = []; try{ shortlist = JSON.parse(localStorage.getItem('JWFP_SHORTLIST')||'[]'); }catch(e){}
  function saveShortlist(){ localStorage.setItem('JWFP_SHORTLIST', JSON.stringify(uniq(shortlist))); }
  shortlistAdd?.addEventListener('click', ()=>{ const f=N(family.value); if(!f) return alert('Pick a font first.'); shortlist.push(f); shortlist=uniq(shortlist); saveShortlist(); alert('Added to shortlist.'); });

  // ===== Compare grid: adaptive columns (1 -> 1col, 2 -> 2col, 3+ -> 3col) =====
  function updateCompareCols(){
    if (!compareGrid) return;
    const count = compareGrid.querySelectorAll('.jwfp-card').length;
    let cols = '1fr';
    if (count <= 1) cols = '1fr';
    else if (count === 2) cols = 'repeat(2, minmax(320px, 1fr))';
    else cols = 'repeat(3, minmax(320px, 1fr))';
    compareGrid.style.display = 'grid';
    compareGrid.style.gridTemplateColumns = cols;
  }

  // Compare cards
  function makeCompareCard(initialFamily,label=''){
    const card=document.createElement('div'); card.className='jwfp-card';
    card.innerHTML=`
      <div class="jwfp-card-head">
        <input class="jwfp-card-family" list="jwfp-fonts" value="${initialFamily?initialFamily:''}" placeholder="Font family…"/>
        ${label?`<span class="jwfp-tag" style="font-size:12px;border:1px solid #eee;padding:3px 6px;border-radius:999px;background:#fafafa">${label}</span>`:''}
        <button type="button" class="jwfp-card-like jwfp-btn ghost" title="Add to shortlist">♥</button>
        <button type="button" class="jwfp-card-remove jwfp-btn ghost" title="Remove">✕</button>
      </div>
      <div class="jwfp-card-sample"></div>
      <div class="jwfp-card-controls">
        <div><label>Size</label><input type="range" class="jwfp-card-size" min="12" max="96" step="1" value="20"></div>
        <div><label>Weight</label><input type="range" class="jwfp-card-weight" min="100" max="900" step="100" value="400"></div>
        <div><label>Line-height</label><input type="range" class="jwfp-card-lh" min="1" max="2" step="0.05" value="1.5"></div>
        <div><label>Tracking</label><input type="range" class="jwfp-card-tr" min="-2" max="6" step="0.1" value="0"></div>
      </div>`;
    const fam=$('.jwfp-card-family', card), like=$('.jwfp-card-like', card), remove=$('.jwfp-card-remove', card);
    const sample=$('.jwfp-card-sample', card);
    const s=$('.jwfp-card-size', card), w=$('.jwfp-card-weight', card), l=$('.jwfp-card-lh', card), tr=$('.jwfp-card-tr', card);

    function apply(){ sample.textContent = sample.textContent; sample.style.fontFamily=fam.value||'inherit'; sample.style.fontSize=s.value+'px'; sample.style.fontWeight=w.value; sample.style.lineHeight=l.value; sample.style.letterSpacing=tr.value+'px'; }
    function load(){ const f=N(fam.value); if(!f){apply();return;} if(window.WebFont) WebFont.load({google:{families:[`${f}:300,400,500,600,700,800,900,300italic,400italic,700italic`]}, active:apply, inactive:apply}); else apply(); }

    // initial sample uses pasted text
    sample.textContent = getSampleText();

    fam.addEventListener('change', ()=>{ s.value=20; w.value=400; l.value=1.5; tr.value=0; apply(); load(); updateCompareCols(); });
    fam.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); fam.blur(); fam.dispatchEvent(new Event('change')); }});
    [s,w,l,tr].forEach(el=>el.addEventListener('input', apply));
    like.addEventListener('click', ()=>{ const f=N(fam.value); if(!f) return; shortlist.push(f); shortlist=uniq(shortlist); saveShortlist(); like.textContent='♥✓'; setTimeout(()=>like.textContent='♥',800); });

    remove.addEventListener('click', ()=>{ card.remove(); updateCompareCols(); });

    apply(); if (initialFamily) load();
    return card;
  }
  function seedCompare(){
    compareGrid.innerHTML='';
    const seeds = shortlist.length ? shortlist.slice(0,4) : (datalistValues().slice(0,4));
    (seeds.length?seeds:['Inter','Roboto','Lora','Poppins']).forEach(f=>compareGrid.appendChild(makeCompareCard(f)));
    updateCompareCols();
  }
  compareAdd?.addEventListener('click', ()=>{ compareGrid.appendChild(makeCompareCard(shortlist[0]||'')); updateCompareCols(); });
  compareClear?.addEventListener('click', ()=>{ compareGrid.innerHTML=''; updateCompareCols(); });

  // ===== Single dropdown with hover-to-preview, trimmed snippet (one word) =====
  (function setupSingleDropdown(){
    if (!family) return;

    const combo = family.closest('.jwfp-combo') || family.parentElement;
    if (!combo) return;
    if (getComputedStyle(combo).position === 'static') combo.style.position = 'relative';

    // Caret toggle
    let toggle = combo.querySelector('.jwfp-dd-toggle');
    if (!toggle) {
      const btns = combo.querySelector('.jwfp-combo-buttons');
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'jwfp-btn ghost jwfp-dd-toggle';
      toggle.title = 'Show all fonts';
      toggle.setAttribute('aria-label','Show all fonts');
      toggle.textContent = '▾';
      if (btns) btns.prepend(toggle); else combo.appendChild(toggle);
    }

    // Dropdown panel
    let panel = combo.querySelector('.jwfp-dd');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'jwfp-dd';
      Object.assign(panel.style, {
        position:'absolute', left:'0', right:'0', top:'calc(100% + 6px)',
        maxHeight:'56vh', overflow:'auto', background:'#fff',
        border:'1px solid #e5e5e5', borderRadius:'8px',
        boxShadow:'0 12px 30px rgba(0,0,0,.12)', zIndex:'999999', display:'none'
      });
      combo.appendChild(panel);
    }

    let isOpen = false;
    let lastCommittedFont = N(family.value);
    let restoreTimer = null;
    const loadedFonts = new Set();
    let hoverJob = null;

    // Make native datalist & custom panel mutually exclusive
    const originalListId = family.getAttribute('list') || '';
    const suspendNative = ()=>{
      if (originalListId && family.getAttribute('list')) family.removeAttribute('list');
      try { family.blur(); } catch(e){}
    };
    const restoreNative = ()=>{
      if (originalListId && !family.getAttribute('list')) family.setAttribute('list', originalListId);
    };
    family.addEventListener('mouseenter', ()=>{ if (isOpen) closePanel(); });
    panel.addEventListener('mouseenter', ()=>{ suspendNative(); });
    panel.addEventListener('mouseleave', ()=>{ restoreNative(); });

    const valuesAll = ()=> {
      const list = datalistValues();
      return (list.length ? list : fontPool).slice(0);
    };

    function openPanel(){
      if (isOpen) return;
      buildRows(valuesAll());
      panel.style.display = 'block';
      isOpen = true;
      suspendNative();
    }
    function closePanel(){
      if (!isOpen) return;
      panel.style.display = 'none';
      panel.innerHTML = '';
      isOpen = false;
      restoreNative();
      out.style.fontFamily = lastCommittedFont || family.value || 'inherit';
    }

    // One-word snippet from user text
    function firstWordSample(){
      const base = getSampleText();
      const m = base.match(/^\s*([^\s]+)/);
      return m ? m[1] : 'Sample';
    }

    function loadPreviewFont(name){
      if (!name) return;
      if (loadedFonts.has(name)){ out.style.fontFamily = name; return; }
      if (hoverJob){ clearTimeout(hoverJob); hoverJob = null; }
      hoverJob = setTimeout(()=>{
        if (window.WebFont) {
          WebFont.load({
            google:{ families:[`${name}:300,400,500,600,700,800,900,300italic,400italic`] },
            active: ()=>{ loadedFonts.add(name); out.style.fontFamily = name; },
            inactive: ()=>{ out.style.fontFamily = name; }
          });
        } else {
          out.style.fontFamily = name;
        }
      }, 40);
    }

    function buildRows(items){
      panel.innerHTML = '';
      if (!items.length) {
        const empty = document.createElement('div');
        empty.textContent = 'No fonts found';
        empty.style.padding = '8px 10px';
        panel.appendChild(empty);
        return;
      }
      const frag = document.createDocumentFragment();
      const shortWord = firstWordSample();

      items.forEach(name=>{
        const row = document.createElement('div');
        row.className = 'jwfp-dd-item';

        const left = document.createElement('span');
        left.textContent = name;
        left.style.fontSize = '14px';

        const right = document.createElement('span');
        right.textContent = shortWord;   // only ONE word
        right.style.opacity = '0.7';
        right.style.fontSize = '13px';

        row.appendChild(left);
        row.appendChild(right);

        row.addEventListener('mouseenter', ()=>{
          if (restoreTimer){ clearTimeout(restoreTimer); restoreTimer = null; }
          loadPreviewFont(name);
        });
        row.addEventListener('mouseleave', ()=>{
          restoreTimer = setTimeout(()=>{
            out.style.fontFamily = lastCommittedFont || family.value || 'inherit';
          }, 80);
        });
        row.addEventListener('click', ()=>{
          family.value = name;
          lastCommittedFont = name;
          maybeLoadCurrentFont(true);
          closePanel();
          family.blur();
        });

        frag.appendChild(row);
      });
      panel.appendChild(frag);
    }

    toggle.addEventListener('click', ()=> isOpen ? closePanel() : openPanel());
    family.addEventListener('focus', ()=>{ if (!isOpen) openPanel(); });
    family.addEventListener('keydown', (e)=>{
      if (e.key === 'ArrowDown' && !isOpen){ e.preventDefault(); openPanel(); }
      if (e.key === 'Escape' && isOpen){ e.preventDefault(); closePanel(); }
    });
    family.addEventListener('input', ()=>{
      if (!isOpen) return;
      const q = N(family.value).toLowerCase();
      const pool = valuesAll().filter(v=>v.toLowerCase().includes(q));
      buildRows(pool);
    });
    family.addEventListener('change', ()=>{ lastCommittedFont = N(family.value); });
    document.addEventListener('mousedown', (e)=>{
      if (!isOpen) return;
      if (!panel.contains(e.target) && !toggle.contains(e.target) && !family.contains(e.target)) closePanel();
    });
    document.addEventListener('keydown', (e)=>{
      if (isOpen && e.key === 'Escape') closePanel();
    });
  })();

  // ===== Quickbar on the RIGHT (under preview) =====
  (function setupQuickbarRight(){
    const previewCol = $('.jwfp-preview', modal);
    const frame = previewCol && $('.jwfp-frame', previewCol);
    if (!previewCol || !frame) return;

    const wrap = document.createElement('div');
    wrap.className = 'jwfp-quickbar';
    wrap.innerHTML = `
      <div class="jwfp-quickbar-row" id="jwfp-q-row1"></div>
      <div class="jwfp-quickbar-row" id="jwfp-q-row2"></div>
    `;
    previewCol.appendChild(wrap);

    // Row 1: Presets
    const row1 = $('#jwfp-q-row1', wrap);
    const presetsWrap = $('.jwfp-presets', modal);
    if (presetsWrap) row1.appendChild(presetsWrap);

    // Row 2: actions (shortlist / reset / copy css + compare add/clear)
    const row2 = $('#jwfp-q-row2', wrap);
    const actionGroup = document.createElement('div');
    actionGroup.className = 'jwfp-inline-buttons';
    [shortlistAdd, resetBtn, copyCss, copyClamp].forEach(btn=>{ if(btn) actionGroup.appendChild(btn); });
    row2.appendChild(actionGroup);

    const compareGroup = document.createElement('div');
    compareGroup.className = 'jwfp-inline-buttons';
    [compareAdd, compareClear].forEach(btn=>{ if(btn) compareGroup.appendChild(btn); });
    row2.appendChild(compareGroup);
  })();

  // INIT
  if (text) text.value='The quick brown fox jumps over the lazy dog. 0123456789 ÄÖÜ äöü ß';
  seedCompare(); applyStyles();

  // Keep compare layout correct if cards change externally
  if (compareGrid){
    const mo = new MutationObserver(()=>updateCompareCols());
    mo.observe(compareGrid, { childList:true, subtree:false });
    updateCompareCols();
  }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

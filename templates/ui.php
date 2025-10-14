<?php if (!defined('ABSPATH')) exit; ?>
<div id="jwfp-launcher" title="Font Previewer">Aa</div>

<div id="jwfp-modal" aria-hidden="true">
  <div class="jwfp-dialog" role="dialog" aria-modal="true" aria-labelledby="jwfp-title">
    <div class="jwfp-header">
      <div class="jwfp-left">
        <h2 id="jwfp-title">Font Previewer</h2>
        <div class="jwfp-tabs" role="tablist">
          <button role="tab" data-panel="tester" class="is-active">Tester</button>
          <button role="tab" data-panel="compare">Compare</button>
          <button role="tab" data-panel="categories">Categories</button>
        </div>
      </div>
      <div class="jwfp-actions">
        <span id="jwfp-status" class="jwfp-status" aria-live="polite"></span>
        <button type="button" id="jwfp-import-now" class="jwfp-btn ghost">Import builder fonts</button>
        <button type="button" id="jwfp-scan-page" class="jwfp-btn ghost">Deep scan</button>
        <button type="button" class="jwfp-close" aria-label="Close">✕</button>
      </div>
    </div>

    <div class="jwfp-body">
      <!-- TESTER -->
      <section id="jwfp-panel-tester" class="jwfp-panel is-active" role="tabpanel">
        <div class="jwfp-controls">
          <div class="jwfp-row">
            <label>Font family</label>
            <div class="jwfp-combo" id="jwfp-font-wrap">
              <input id="jwfp-family" list="jwfp-fonts" placeholder="Full Google + WP/Builder fonts" />
              <datalist id="jwfp-fonts"></datalist>
              <div id="jwfp-font-dropdown"></div> <!-- custom dropdown for hover preview -->
              <div class="jwfp-combo-buttons">
                <button type="button" id="jwfp-prev" class="jwfp-btn ghost">‹</button>
                <button type="button" id="jwfp-next" class="jwfp-btn ghost">›</button>
                <button type="button" id="jwfp-clear" class="jwfp-btn ghost">✕</button>
              </div>
            </div>
            <small class="jwfp-help">Hover items to preview. Click to select.</small>
          </div>

          <div class="jwfp-row">
            <label>Weight</label>
            <input class="jwfp-range" id="jwfp-weight" type="range" min="100" max="900" step="100" value="400" />
            <span id="jwfp-weight-val">400</span>
            <label class="jwfp-inline"><input id="jwfp-italic" type="checkbox" /> Italic</label>
          </div>
          <div class="jwfp-row">
            <label>Size</label>
            <input class="jwfp-range" id="jwfp-size" type="range" min="12" max="96" step="1" value="20" />
            <span id="jwfp-size-val">20px</span>
          </div>
          <div class="jwfp-row">
            <label>Line height</label>
            <input class="jwfp-range" id="jwfp-lineheight" type="range" min="1" max="2" step="0.05" value="1.5" />
            <span id="jwfp-lineheight-val">1.5</span>
          </div>
          <div class="jwfp-row">
            <label>Letter spacing</label>
            <input class="jwfp-range" id="jwfp-tracking" type="range" min="-2" max="6" step="0.1" value="0" />
            <span id="jwfp-tracking-val">0px</span>
          </div>

          <div class="jwfp-row">
            <label>Text color & background</label>
            <div class="jwfp-grid-2">
              <input id="jwfp-color" type="color" value="#111111" />
              <input id="jwfp-bgcolor" type="color" value="#ffffff" />
            </div>
          </div>

          <div class="jwfp-row">
            <label>Decoration</label>
            <div class="jwfp-grid-3">
              <select id="jwfp-decor-type">
                <option value="none">None</option>
                <option value="underline">Underline</option>
                <option value="overline">Overline</option>
                <option value="line-through">Line-through</option>
              </select>
              <select id="jwfp-decor-style">
                <option value="solid">Solid</option>
                <option value="dotted">Dotted</option>
                <option value="dashed">Dashed</option>
                <option value="double">Double</option>
                <option value="wavy">Wavy</option>
              </select>
              <input id="jwfp-decor-thick" type="number" min="1" max="6" value="1" />
            </div>
          </div>

          <div class="jwfp-row">
            <label>Align & transform</label>
            <div class="jwfp-align">
              <button type="button" data-align="left" class="jwfp-btn ghost">L</button>
              <button type="button" data-align="center" class="jwfp-btn ghost">C</button>
              <button type="button" data-align="right" class="jwfp-btn ghost">R</button>
              <button type="button" data-align="justify" class="jwfp-btn ghost">J</button>
            </div>
            <div class="jwfp-transform">
              <button type="button" data-transform="none" class="jwfp-btn ghost">Aa</button>
              <button type="button" data-transform="uppercase" class="jwfp-btn ghost">AA</button>
              <button type="button" data-transform="lowercase" class="jwfp-btn ghost">aa</button>
              <button type="button" data-transform="capitalize" class="jwfp-btn ghost">Aa.</button>
            </div>
          </div>

          <div class="jwfp-row">
            <label>Sample text</label>
            <textarea id="jwfp-text" rows="2"></textarea>
            <div class="jwfp-presets">
              <button type="button" data-preset="pangram" class="jwfp-small">Pangram</button>
              <button type="button" data-preset="headline" class="jwfp-small">Headline</button>
              <button type="button" data-preset="paragraph" class="jwfp-small">Paragraph</button>
              <button type="button" data-preset="button" class="jwfp-small">Button</button>
            </div>
          </div>

          <div class="jwfp-row">
            <button type="button" id="jwfp-shortlist-add" class="jwfp-btn">Add to shortlist</button>
            <button type="button" id="jwfp-reset" class="jwfp-btn ghost">Reset</button>
            <button type="button" id="jwfp-copy-css" class="jwfp-btn alt">Copy CSS</button>
          </div>
        </div>

        <div class="jwfp-preview">
          <div class="jwfp-frame">
            <div id="jwfp-output">The quick brown fox jumps over the lazy dog.</div>
            <div class="jwfp-variants">
              <button type="button" data-w="300">300</button>
              <button type="button" data-w="400" class="is-active">400</button>
              <button type="button" data-w="500">500</button>
              <button type="button" data-w="600">600</button>
              <button type="button" data-w="700">700</button>
              <button type="button" data-w="800">800</button>
              <button type="button" data-w="900">900</button>
              <button type="button" data-italic="1">Italic</button>
            </div>
            <div class="jwfp-contexts">
              <button type="button" data-context="hero">Hero</button>
              <button type="button" data-context="subhead">Subhead</button>
              <button type="button" data-context="body" class="is-active">Body</button>
              <button type="button" data-context="button">Button</button>
              <button type="button" data-context="quote">Quote</button>
            </div>
          </div>
          <div class="jwfp-tip">Use “Add to shortlist”, then switch to Compare or Categories.</div>
        </div>
      </section>

      <!-- COMPARE -->
      <section id="jwfp-panel-compare" class="jwfp-panel" role="tabpanel">
        <div class="jwfp-row">
          <button type="button" id="jwfp-compare-add" class="jwfp-btn">Add card</button>
          <button type="button" id="jwfp-compare-clear" class="jwfp-btn ghost">Clear cards</button>
          <small class="jwfp-help">Uses your shortlist first; each card can pick any font.</small>
        </div>
        <div id="jwfp-compare-grid" class="jwfp-compare-grid"></div>
      </section>

      <!-- CATEGORIES -->
      <section id="jwfp-panel-categories" class="jwfp-panel" role="tabpanel">
        <div class="jwfp-categories">
          <div class="jwfp-categories-head">
            <strong>Browse by family</strong>
            <small class="jwfp-help">Pick a category to narrow the catalog, then click a font to load it in the tester.</small>
          </div>
          <div id="jwfp-cat-nav" class="jwfp-cat-nav"></div>
          <div id="jwfp-cat-fonts-wrap" class="jwfp-cat-fonts-wrap">
            <p id="jwfp-cat-empty" class="jwfp-help">Load the catalog to see grouped fonts.</p>
            <div id="jwfp-cat-fonts" class="jwfp-cat-fonts" aria-live="polite"></div>
          </div>
        </div>
      </section>


    </div>
  </div>
</div>

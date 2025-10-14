import os
import textwrap
from typing import Iterable, Tuple

from PIL import Image, ImageDraw, ImageFont


WIDTH, HEIGHT = 1600, 900
BACKGROUND = (243, 244, 246)
DARK = (17, 24, 39)
ACCENT = (99, 102, 241)
ACCENT_LIGHT = (196, 203, 255)
MUTED = (75, 85, 99)
WHITE = (255, 255, 255)
OUTLINE = (209, 213, 219)

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "marketing"))
os.makedirs(BASE_DIR, exist_ok=True)


def load_font(kind: str, size: int) -> ImageFont.FreeTypeFont:
    """Attempt to load a system font for a polished look, fallback to default."""
    windir = os.environ.get("WINDIR", "C:\\Windows")
    candidates = []
    if kind == "bold":
        candidates = [
            os.path.join(windir, "Fonts", "arialbd.ttf"),
            os.path.join(windir, "Fonts", "segoeuib.ttf"),
            os.path.join(windir, "Fonts", "calibrib.ttf"),
        ]
    elif kind == "semibold":
        candidates = [
            os.path.join(windir, "Fonts", "arialbd.ttf"),
            os.path.join(windir, "Fonts", "segoeuib.ttf"),
        ]
    else:
        candidates = [
            os.path.join(windir, "Fonts", "arial.ttf"),
            os.path.join(windir, "Fonts", "segoeui.ttf"),
            os.path.join(windir, "Fonts", "calibri.ttf"),
        ]

    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except OSError:
                continue
    return ImageFont.load_default()


def text_size(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont) -> Tuple[int, int]:
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


TITLE_FONT = load_font("bold", 72)
SUBTITLE_FONT = load_font("semibold", 40)
BODY_FONT = load_font("regular", 32)
SMALL_FONT = load_font("regular", 24)
HERO_FONT = load_font("bold", 96)


def draw_bullets(draw: ImageDraw.ImageDraw, lines: Iterable[str], start_y: int) -> int:
    y = start_y
    for line in lines:
        wrapped = textwrap.wrap(line, width=46)
        if not wrapped:
            continue
        bullet = f"• {wrapped[0]}"
        draw.text((120, y), bullet, font=BODY_FONT, fill=MUTED)
        y += int(BODY_FONT.size * 1.1)
        for continuation in wrapped[1:]:
            draw.text((165, y), continuation, font=BODY_FONT, fill=MUTED)
            y += int(BODY_FONT.size * 1.1)
        y += 18
    return y


def rounded_rectangle(draw: ImageDraw.ImageDraw, box: Tuple[int, int, int, int], radius: int, fill, outline=None, width: int = 1) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def base_canvas() -> Tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGB", (WIDTH, HEIGHT), BACKGROUND)
    draw = ImageDraw.Draw(img)
    # Soft vignette blocks
    draw.ellipse((WIDTH - 420, -180, WIDTH + 220, 400), fill=ACCENT_LIGHT)
    draw.ellipse((-260, HEIGHT - 360, 260, HEIGHT + 120), fill=(221, 226, 238))
    return img, draw


def floating_previewer():
    img, draw = base_canvas()

    draw.text((120, 100), "Floating Font Previewer", font=TITLE_FONT, fill=DARK)
    draw.text((120, 190), "Launch the floating toolkit anywhere you work in Divi.", font=SUBTITLE_FONT, fill=ACCENT)

    bullets = [
        "Floating \"Aa\" button follows you across Divi builder and WP admin.",
        "Tabbed modal keeps Tester, Compare, and Categories one click away.",
        "Status actions trigger Deep Scan and Divi font import instantly.",
    ]
    draw_bullets(draw, bullets, 260)

    # Floating launcher
    launcher_box = (140, 520, 300, 680)
    draw.ellipse(launcher_box, fill=DARK)
    label = "Aa"
    w, h = text_size(draw, label, HERO_FONT)
    label_x = launcher_box[0] + (launcher_box[2] - launcher_box[0] - w) / 2
    label_y = launcher_box[1] + (launcher_box[3] - launcher_box[1] - h) / 2
    draw.text((label_x, label_y), label, font=HERO_FONT, fill=WHITE)

    draw.text((120, 710), "One-click launcher stays visible while editing.", font=SMALL_FONT, fill=MUTED)

    # Modal mockup
    modal_x, modal_y = 820, 150
    modal_w, modal_h = 660, 620
    rounded_rectangle(draw, (modal_x, modal_y, modal_x + modal_w, modal_y + modal_h), radius=36, fill=WHITE, outline=OUTLINE, width=4)

    header_h = 120
    rounded_rectangle(draw, (modal_x + 24, modal_y + 24, modal_x + modal_w - 24, modal_y + header_h), radius=26, fill=(249, 250, 251))
    # Tabs
    tab_y = modal_y + 48
    tab_x = modal_x + 48
    tabs = [("Tester", True), ("Compare", False), ("Categories", False)]
    for name, active in tabs:
        tab_w = 150
        rect = (tab_x, tab_y, tab_x + tab_w, tab_y + 54)
        rounded_rectangle(draw, rect, radius=18, fill=(17, 24, 39) if active else WHITE, outline=OUTLINE, width=2)
        text_color = WHITE if active else MUTED
        tw, th = text_size(draw, name, BODY_FONT)
        draw.text((tab_x + (tab_w - tw) / 2, tab_y + (54 - th) / 2), name, font=BODY_FONT, fill=text_color)
        tab_x += tab_w + 20

    # Status buttons
    actions = ["Import fonts", "Deep scan", "Close"]
    action_x = modal_x + modal_w - 24
    for name in reversed(actions):
        pill_w = 150 if name != "Close" else 90
        rect = (action_x - pill_w, tab_y, action_x, tab_y + 54)
        rounded_rectangle(draw, rect, radius=18, fill=ACCENT if name != "Close" else WHITE, outline=OUTLINE, width=2)
        color = WHITE if name != "Close" else MUTED
        tw, th = text_size(draw, name, BODY_FONT)
        draw.text((rect[0] + (pill_w - tw) / 2, rect[1] + (54 - th) / 2), name, font=BODY_FONT, fill=color)
        action_x -= pill_w + 14

    # Body layout
    body_rect = (modal_x + 32, modal_y + header_h + 20, modal_x + modal_w - 32, modal_y + modal_h - 32)
    rounded_rectangle(draw, body_rect, radius=28, fill=(248, 250, 252))

    left = (body_rect[0] + 24, body_rect[1] + 24, body_rect[0] + 280, body_rect[3] - 24)
    rounded_rectangle(draw, left, radius=22, fill=WHITE, outline=OUTLINE)

    right = (left[2] + 24, body_rect[1] + 24, body_rect[2] - 24, body_rect[3] - 24)
    rounded_rectangle(draw, right, radius=22, fill=WHITE, outline=OUTLINE)

    # Quick slider lines
    slider_x = left[0] + 32
    slider_y = left[1] + 60
    for label in ["Weight", "Size", "Line height", "Letter spacing"]:
        draw.text((left[0] + 24, slider_y - 40), label, font=SMALL_FONT, fill=MUTED)
        draw.line((slider_x, slider_y, left[2] - 40, slider_y), fill=ACCENT, width=6)
        draw.ellipse((slider_x + 220, slider_y - 12, slider_x + 244, slider_y + 12), fill=ACCENT)
        slider_y += 120

    # Preview text block
    preview = (right[0] + 36, right[1] + 80, right[2] - 36, right[3] - 80)
    rounded_rectangle(draw, preview, radius=18, fill=(251, 252, 255))
    sample_text = "The quick brown fox jumps over the lazy dog."
    draw.text((preview[0] + 20, preview[1] + 40), sample_text, font=load_font("semibold", 42), fill=DARK)

    output_path = os.path.join(BASE_DIR, "fontified-floating-previewer.png")
    img.save(output_path, format="PNG", optimize=True)


def tester_controls():
    img, draw = base_canvas()

    draw.text((120, 100), "Fine-Tune Every Detail", font=TITLE_FONT, fill=DARK)
    draw.text((120, 190), "Experiment with typography before touching a module.", font=SUBTITLE_FONT, fill=ACCENT)

    bullets = [
        "Type any Google, Divi, or uploaded font and preview live.",
        "Dial in weight, size, line height, letter spacing, and decorations.",
        "Swap context presets (Hero, Body, Quote) to see responsive variants.",
    ]
    draw_bullets(draw, bullets, 260)

    panel = (900, 140, 1480, 760)
    rounded_rectangle(draw, panel, radius=40, fill=WHITE, outline=OUTLINE, width=4)

    # Font selector block
    selector = (panel[0] + 60, panel[1] + 60, panel[0] + 520, panel[1] + 160)
    rounded_rectangle(draw, selector, radius=18, fill=(249, 250, 251), outline=OUTLINE)
    draw.text((selector[0] + 24, selector[1] + 28), "Font family", font=SMALL_FONT, fill=MUTED)
    draw.text((selector[0] + 240, selector[1] + 28), "Poppins", font=load_font("semibold", 34), fill=DARK)

    # Slider rows
    row_y = selector[3] + 40
    for name, value in [("Weight", "500"), ("Size", "48px"), ("Line height", "1.6"), ("Letter spacing", "0.2px")]:
        label_font = SMALL_FONT
        draw.text((selector[0], row_y), name, font=label_font, fill=MUTED)
        bar_top = row_y + 48
        rounded_rectangle(draw, (selector[0], bar_top, selector[2], bar_top + 24), radius=12, fill=(229, 231, 235))
        fill_end = selector[0] + 280
        rounded_rectangle(draw, (selector[0], bar_top, fill_end, bar_top + 24), radius=12, fill=ACCENT)
        draw.ellipse((fill_end - 8, bar_top - 10, fill_end + 40, bar_top + 34), fill=WHITE, outline=ACCENT, width=4)
        draw.text((selector[2] + 24, bar_top - 6), value, font=SMALL_FONT, fill=ACCENT)
        row_y += 120

    # Color pickers
    colors_box = (selector[0], row_y, selector[0] + 320, row_y + 120)
    rounded_rectangle(draw, colors_box, radius=20, fill=(249, 250, 251), outline=OUTLINE)
    draw.text((colors_box[0] + 20, colors_box[1] + 20), "Colors", font=SMALL_FONT, fill=MUTED)
    draw.rectangle((colors_box[0] + 24, colors_box[1] + 64, colors_box[0] + 104, colors_box[1] + 144), fill=DARK)
    draw.rectangle((colors_box[0] + 124, colors_box[1] + 64, colors_box[0] + 204, colors_box[1] + 144), fill=(255, 255, 255), outline=OUTLINE)

    # Quick controls stack
    controls = [
        ("Decoration", ["Underline", "Overline", "Wavy"]),
        ("Alignment", ["Left", "Center", "Right", "Justify"]),
        ("Transform", ["None", "UPPER", "lower", "Title"]),
    ]
    stack_y = colors_box[1] + 160
    for title, options in controls:
        box = (selector[0], stack_y, selector[2], stack_y + 120)
        rounded_rectangle(draw, box, radius=20, fill=(249, 250, 251), outline=OUTLINE)
        draw.text((box[0] + 20, box[1] + 20), title, font=SMALL_FONT, fill=MUTED)
        opt_x = box[0] + 20
        for opt in options:
            opt_w = text_size(draw, opt, SMALL_FONT)[0] + 36
            rounded_rectangle(draw, (opt_x, box[1] + 56, opt_x + opt_w, box[1] + 96), radius=16,
                              fill=ACCENT if opt == options[0] else WHITE, outline=OUTLINE, width=2)
            draw.text((opt_x + 18, box[1] + 62), opt, font=SMALL_FONT, fill=WHITE if opt == options[0] else MUTED)
            opt_x += opt_w + 12
        stack_y += 140

    # Preset buttons
    presets = ["Hero", "Body", "Quote", "Button"]
    preset_y = panel[3] - 140
    preset_x = panel[0] + 60
    draw.text((preset_x, preset_y - 50), "Context presets", font=SMALL_FONT, fill=MUTED)
    for preset in presets:
        width = text_size(draw, preset, SMALL_FONT)[0] + 36
        rounded_rectangle(draw, (preset_x, preset_y, preset_x + width, preset_y + 56), radius=16,
                          fill=ACCENT if preset == "Hero" else WHITE, outline=OUTLINE, width=2)
        draw.text((preset_x + 18, preset_y + 12), preset, font=SMALL_FONT,
                  fill=WHITE if preset == "Hero" else MUTED)
        preset_x += width + 16

    output_path = os.path.join(BASE_DIR, "fontified-tester-controls.png")
    img.save(output_path, format="PNG", optimize=True)


def shortlist_and_catalog():
    img, draw = base_canvas()

    draw.text((120, 100), "Shortlist, Compare & Categorize", font=TITLE_FONT, fill=DARK)
    draw.text((120, 190), "Organize candidate fonts before committing changes.", font=SUBTITLE_FONT, fill=ACCENT)

    bullets = [
        "Save interesting fonts to a shortlist while scanning the catalog.",
        "Build comparison cards with your copy for side-by-side judgment.",
        "Filter by category to narrow results before loading the tester.",
    ]
    draw_bullets(draw, bullets, 260)

    board = (860, 120, 1500, 760)
    rounded_rectangle(draw, board, radius=40, fill=WHITE, outline=OUTLINE, width=4)

    # Category chips
    chip_y = board[1] + 48
    chip_x = board[0] + 48
    for cat in ["Sans-serif", "Serif", "Display", "Handwritten", "Monospace"]:
        w = text_size(draw, cat, SMALL_FONT)[0] + 40
        rounded_rectangle(draw, (chip_x, chip_y, chip_x + w, chip_y + 52), radius=18,
                          fill=ACCENT if cat == "Sans-serif" else WHITE, outline=OUTLINE, width=2)
        draw.text((chip_x + 20, chip_y + 12), cat, font=SMALL_FONT,
                  fill=WHITE if cat == "Sans-serif" else MUTED)
        chip_x += w + 14

    shortlist_box = (board[0] + 48, chip_y + 90, board[0] + 460, board[3] - 48)
    rounded_rectangle(draw, shortlist_box, radius=24, fill=(248, 250, 252), outline=OUTLINE)
    draw.text((shortlist_box[0] + 24, shortlist_box[1] + 24), "Shortlist", font=SMALL_FONT, fill=MUTED)
    for idx, name in enumerate(["Inter", "Poppins", "Playfair Display", "Space Mono"]):
        y = shortlist_box[1] + 80 + idx * 70
        rounded_rectangle(draw, (shortlist_box[0] + 24, y, shortlist_box[2] - 24, y + 56), radius=16,
                          fill=WHITE, outline=OUTLINE)
        draw.text((shortlist_box[0] + 48, y + 12), name, font=SMALL_FONT, fill=DARK)
        draw.text((shortlist_box[2] - 120, y + 12), "Load ▶", font=SMALL_FONT, fill=ACCENT)

    # Compare grid
    grid_x = shortlist_box[2] + 32
    grid_top = shortlist_box[1]
    card_w, card_h = 240, 240
    samples = [
        ("Inter", "Clean sans-serif for UI and body text."),
        ("Playfair", "Elegant serif that shines in headlines."),
        ("Space Mono", "Technical monospace for code accents."),
        ("Poppins", "Geometric sans with friendly curves."),
    ]
    for idx, (name, desc) in enumerate(samples):
        row = idx // 2
        col = idx % 2
        x1 = grid_x + col * (card_w + 28)
        y1 = grid_top + row * (card_h + 32)
        rounded_rectangle(draw, (x1, y1, x1 + card_w, y1 + card_h), radius=24, fill=(251, 252, 255), outline=OUTLINE)
        draw.text((x1 + 20, y1 + 20), name, font=load_font("semibold", 30), fill=DARK)
        wrapped = textwrap.wrap(desc, width=18)
        text_y = y1 + 80
        for line in wrapped:
            draw.text((x1 + 20, text_y), line, font=SMALL_FONT, fill=MUTED)
            text_y += SMALL_FONT.size + 6
        draw.text((x1 + 20, y1 + card_h - 50), "Use card", font=SMALL_FONT, fill=ACCENT)

    output_path = os.path.join(BASE_DIR, "fontified-shortlist-catalog.png")
    img.save(output_path, format="PNG", optimize=True)


def upload_and_sync():
    img, draw = base_canvas()

    draw.text((120, 100), "Upload Fonts & Sync to Divi", font=TITLE_FONT, fill=DARK)
    draw.text((120, 190), "Keep your brand fonts centralized inside WordPress.", font=SUBTITLE_FONT, fill=ACCENT)

    bullets = [
        "Upload TTF, OTF, WOFF, or WOFF2 files straight into WordPress.",
        "Fontified generates @font-face CSS and registers fonts in Divi automatically.",
        "Use Import Builder Fonts & Deep Scan to push selections into live modules.",
    ]
    draw_bullets(draw, bullets, 260)

    panel = (880, 140, 1500, 760)
    rounded_rectangle(draw, panel, radius=40, fill=WHITE, outline=OUTLINE, width=4)

    # Admin sidebar
    sidebar = (panel[0] + 30, panel[1] + 40, panel[0] + 210, panel[3] - 40)
    rounded_rectangle(draw, sidebar, radius=26, fill=(249, 250, 251), outline=OUTLINE)
    menu_items = ["Dashboard", "Posts", "Media", "Fontified", "Divi Builder"]
    for idx, item in enumerate(menu_items):
        y1 = sidebar[1] + 30 + idx * 70
        fill = ACCENT if item == "Fontified" else WHITE
        text_color = WHITE if item == "Fontified" else MUTED
        rounded_rectangle(draw, (sidebar[0] + 12, y1, sidebar[2] - 12, y1 + 54), radius=16,
                          fill=fill, outline=OUTLINE, width=2)
        draw.text((sidebar[0] + 30, y1 + 14), item, font=SMALL_FONT, fill=text_color)

    # Content area
    content = (sidebar[2] + 24, panel[1] + 40, panel[2] - 30, panel[3] - 40)
    rounded_rectangle(draw, content, radius=30, fill=(248, 250, 252), outline=OUTLINE)
    draw.text((content[0] + 32, content[1] + 32), "Font upload wizard", font=load_font("semibold", 42), fill=DARK)
    steps = [
        ("Choose files", "Drop in TTF, OTF, WOFF, WOFF2"),
        ("Set label & slug", "Controls how fonts appear inside Divi."),
        ("Finalize styles", "Define weights, italics, and categories."),
        ("Sync to Divi", "Flushes builder cache and exposes fonts."),
    ]
    step_y = content[1] + 120
    for idx, (title, desc) in enumerate(steps, 1):
        badge = (content[0] + 32, step_y, content[0] + 32 + 56, step_y + 56)
        rounded_rectangle(draw, badge, radius=18, fill=ACCENT, outline=None)
        draw.text((badge[0] + 18, badge[1] + 10), str(idx), font=load_font("bold", 32), fill=WHITE)
        draw.text((badge[2] + 24, step_y + 6), title, font=load_font("semibold", 36), fill=DARK)
        draw.text((badge[2] + 24, step_y + 52), desc, font=SMALL_FONT, fill=MUTED)
        step_y += 110

    footer_box = (content[0] + 32, content[3] - 120, content[2] - 32, content[3] - 40)
    rounded_rectangle(draw, footer_box, radius=20, fill=WHITE, outline=OUTLINE)
    draw.text((footer_box[0] + 24, footer_box[1] + 24), "Quick actions", font=SMALL_FONT, fill=MUTED)
    actions = ["Import builder fonts", "Deep scan page", "Copy CSS"]
    action_x = footer_box[0] + 24
    for action in actions:
        w = text_size(draw, action, SMALL_FONT)[0] + 36
        rounded_rectangle(draw, (action_x, footer_box[1] + 60, action_x + w, footer_box[1] + 108), radius=18,
                          fill=ACCENT if action == "Import builder fonts" else WHITE, outline=OUTLINE, width=2)
        draw.text((action_x + 18, footer_box[1] + 72), action, font=SMALL_FONT,
                  fill=WHITE if action == "Import builder fonts" else MUTED)
        action_x += w + 20

    output_path = os.path.join(BASE_DIR, "fontified-upload-sync.png")
    img.save(output_path, format="PNG", optimize=True)


def main():
    floating_previewer()
    tester_controls()
    shortlist_and_catalog()
    upload_and_sync()


if __name__ == "__main__":
    main()

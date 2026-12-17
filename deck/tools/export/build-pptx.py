# Builds the PowerPoint version of the deck from tools/export/capture.mjs output.
# Each slide is the rendered slide image, full-bleed, plus what the image can't do on its own:
# the real recording on demo slides (a bookmark per step, where the player had pins), clickable sources,
# a slide title and alt text for screen readers and search, and the speaker notes rewritten for a reader.
# Usage (from the deck root): python tools/export/build-pptx.py [framesDir] [out.pptx]
import datetime
import json
import os
import re
import sys

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

FRAMES = sys.argv[1] if len(sys.argv) > 1 else 'exports/frames'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'exports/deck.pptx'
P14 = 'http://schemas.microsoft.com/office/powerpoint/2010/main'
W, H = 12192000, 6858000  # 13.333 x 7.5 in, 16:9
DAY = 'December 11'

manifest = json.load(open(os.path.join(FRAMES, 'manifest.json'), encoding='utf-8'))

ABOUT = (f'About this deck: exported from the interactive version presented on {DAY}, 2026. '
         'The interactive version is at https://msft-tkendrick.github.io/GitHub-ADLC/deck/. '
         f'These notes are that day\'s talk track with presenter cues removed; "today", "this morning" and "right now" mean {DAY}. '
         'Demo slides embed the real recording: click the video to play it, and use the bookmarks on its playback bar to jump '
         'between the steps listed beside it. Each small source number is a link: click it in Slide Show, or Ctrl+click it '
         'while editing. The last slide lists every source. Slides that switched between two states live appear twice, once per state.')

# Presenter cues mean nothing to a reader. Each is removed or rewritten; everything else in the notes stays as presented.
CUES = [
    (r'Click once per stage\.\s*', ''),
    (r'Click through the reviews of #17\.\s*', ''),
    (r'Vote, then reveal\.\s*', ''),
    (r'Keep this brief\.\s*', ''),
    (r'Step through\.\s*', ''),
    (r'(?m)^Questions\.\s*', ''),
    (r'\s*Say that out loud\.', ''),
    (r'Pause on step (\d+):', r'Step \1:'),
    (r'Three clicks:', 'Three parts:'),
    (r'hover for the address', 'click one to open it'),
    (r'shown on screen', 'shown in the recording'),
    (r'Point out: ', 'It shows '),
    (r'Be honest about the queue: ', 'About the queue: '),
    (r"This is ours, honestly\. Click: what's missing\.", "This is ours, honestly, with what's missing."),
    (r'\bAsk: ', 'The question: '),
    (r"(?i)this morning's failing test", f'the failing test from the morning of {DAY}'),
]
PROPER = {'Copilot', 'GitHub', 'Vally', 'Linux', 'Windows', 'Actions', 'Automations', 'AC6'}


def lower_word(w):
    return w[0].lower() + w[1:] if re.fullmatch(r"[A-Z][a-z']*[,.]?", w) and w.rstrip(',.') not in PROPER else w


def label_click(m):
    # "Click: optional versus required. When #61 merged" -> "Optional versus required: when #61 merged".
    # A long label, or a next sentence with its own colon, keeps the full stop instead.
    label, nxt, rest = m.group(1), m.group(2), m.group(3)
    if len(label.split()) > 6 or ':' in rest:
        return label[0].upper() + label[1:] + '. ' + nxt
    return label[0].upper() + label[1:] + ': ' + lower_word(nxt)


def date_time_words(t):
    for word in ('this morning', 'right now', 'today'):
        t = re.sub(rf"\b({word})\b(?!'s)", rf'\1 ({DAY})', t, count=1, flags=re.I)
    return t


def reader_notes(md):
    t = md.strip()
    t = re.sub(r'\*\*(.+?)\*\*', r'\1', t)
    t = re.sub(r'`([^`]+)`', r'\1', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'\1 (\2)', t)
    for pat, rep in CUES:
        t = re.sub(pat, rep, t)
    t = re.sub(r'Click(?: \d+)?: #(\d+)\. (\S+)', lambda m: f'Pull request #{m.group(1)}: {lower_word(m.group(2))}', t)
    t = re.sub(r'Click(?: \d+)?: ([^.\n]+?)\. (\S+)(?=([^.\n]*))', label_click, t)
    t = re.sub(r'\b(?:Click(?: \d+)?|Ask the room): (\S)', lambda m: m.group(1).upper(), t)
    t = date_time_words(t)
    return re.sub(r'[ \t]+\n', '\n', t).strip()


def clock(s):
    s = round(s)
    return f'{s // 60}:{s % 60:02d}'


def emu(f, total):
    return int(round(f * total))


def set_descr(shape, text):
    text = text.strip()
    shape._element.xpath('./*[1]/p:cNvPr')[0].set('descr', text if len(text) <= 2000 else text[:1999] + '…')


def transparent(shape):
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor(0, 0, 0)
    clr = shape.fill._xPr.find(qn('a:solidFill')).find(qn('a:srgbClr'))
    etree.SubElement(clr, qn('a:alpha')).set('val', '0')  # fully transparent, still clickable in a slide show
    shape.line.fill.background()
    shape.shadow.inherit = False


def padded(links, px=3 / 1280, py=3 / 720):
    # Pad each link box to make small source numbers easier to hit, but never past half the gap to a neighbour,
    # so two adjacent numbers can't cover each other.
    out = []
    for i, r in enumerate(links):
        left, right, top, bottom = px, px, py, py
        for j, o in enumerate(links):
            if i == j:
                continue
            if o['y'] < r['y'] + r['h'] and r['y'] < o['y'] + o['h']:  # same row
                if o['x'] + o['w'] <= r['x']:
                    left = min(left, (r['x'] - o['x'] - o['w']) / 2)
                elif o['x'] >= r['x'] + r['w']:
                    right = min(right, (o['x'] - r['x'] - r['w']) / 2)
            if o['x'] < r['x'] + r['w'] and r['x'] < o['x'] + o['w']:  # same column
                if o['y'] + o['h'] <= r['y']:
                    top = min(top, (r['y'] - o['y'] - o['h']) / 2)
                elif o['y'] >= r['y'] + r['h']:
                    bottom = min(bottom, (o['y'] - r['y'] - r['h']) / 2)
        x, y = max(0, r['x'] - left), max(0, r['y'] - top)
        out.append((x, y, min(1 - x, r['w'] + left + right), min(1 - y, r['h'] + top + bottom)))
    return out


def alt_text(s):
    body = [ln.strip() for ln in s['text'].split('\n')
            if ln.strip() and not re.match(r'^(AI-DRIVEN SDLC|\d+ / \d+$)', ln.strip())]
    if s['layout'] == 'sources':
        return f"Sources: {len(s['links'])} numbered sources. Each one is a link on this slide, named by its title."
    if s['video']:
        v = s['video'][0]
        return f"{s['title']}. {v['pill']}: a {clock(v['durationSec'])} recording in {len(v['steps'])} steps, listed beside it; the video's description repeats them."
    return '\n'.join(body)


prs = Presentation()
prs.slide_width, prs.slide_height = W, H
title_only = prs.slide_layouts[5]
stats = {'slides': 0, 'videos': 0, 'bookmarks': 0, 'links': 0, 'notes': 0}

for s in manifest['slides']:
    slide = prs.slides.add_slide(title_only)
    title = f"{s['title']} ({s['state']})" if s.get('state') else s['title']
    slide.shapes.title.text = title  # sits under the image: navigation, search and screen readers use it
    pic = slide.shapes.add_picture(s['image'], 0, 0, W, H)
    pic.name = f"Slide {s['n']}" + (f" ({s['state']})" if s.get('state') else '')
    set_descr(pic, alt_text(s))

    extra = []
    for v in s['video']:
        mv = slide.shapes.add_movie(v['file'], emu(v['x'], W), emu(v['y'], H), emu(v['w'], W), emu(v['h'], H),
                                    poster_frame_image=v['poster'], mime_type='video/mp4')
        mv.name = f"Recording: {s['title']}"
        steps = v['steps']
        set_descr(mv, f"Recording, {clock(v['durationSec'])}, {len(steps)} steps: " +
                  ' '.join(f"{i}. {st['caption']}" for i, st in enumerate(steps, 1)))
        media = next(mv._element.iter(f'{{{P14}}}media'))
        lst = etree.SubElement(media, f'{{{P14}}}bmkLst')
        for i, st in enumerate(steps):
            # Like the live player's pins: land just after a step's crossfade, on its settled frame.
            end = steps[i + 1]['t'] if i + 1 < len(steps) else v['durationSec']
            cue = 0 if i == 0 else min(st['t'] + 0.32, end - 0.1)
            b = etree.SubElement(lst, f'{{{P14}}}bmk')
            b.set('name', f"Step {i + 1}: {st['caption']}"[:250])
            b.set('time', str(int(round(cue * 1000))))
            stats['bookmarks'] += 1
        stats['videos'] += 1
        extra.append(f"About this recording: {v['pill']}. " + ' '.join(v.get('disclosure') or []) +
                     (f" {v['limits']}" if v.get('limits') else '') +
                     f"\nSteps ({clock(v['durationSec'])}):\n" +
                     '\n'.join(f"{clock(st['t'])}  {i}. {st['caption']}" for i, st in enumerate(steps, 1)))

    for i, (l, (x, y, w, h)) in enumerate(zip(s['links'], padded(s['links'])), 1):
        hs = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, emu(x, W), emu(y, H), emu(w, W), emu(h, H))
        transparent(hs)
        hs.click_action.hyperlink.address = l['url']
        label = re.sub(r'^\d+(?=\D)', '', (l['label'] or '').strip()).strip() or l['url']  # drop the source number
        hs._element.xpath('.//a:hlinkClick')[0].set('tooltip', label[:250])
        hs.name = f'Link {i}'
        set_descr(hs, f'Link: {label}')
        stats['links'] += 1

    if s.get('part'):
        notes = f"The same slide after the switch to “{s['state']}”. The notes on the previous slide cover both states."
    else:
        notes = reader_notes(s['note'])
    if s['n'] == 1:
        notes = ABOUT + '\n\n' + notes
    if extra:
        notes = notes + '\n\n' + '\n'.join(e.strip() for e in extra)
    slide.notes_slide.notes_text_frame.text = notes
    stats['notes'] += bool(notes)
    stats['slides'] += 1

cp = prs.core_properties
cp.title = manifest['title']
cp.subject = 'An AI-driven SDLC on GitHub, with a check deciding every handoff'
cp.author = cp.last_modified_by = 'Tyler Kendrick'
cp.keywords = 'GitHub; Copilot; evals; agentic SDLC; rulesets; GitHub Actions'
cp.comments = f'Exported from the interactive deck presented on {DAY}, 2026.'
cp.created = cp.modified = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
cp.revision = 1

os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
prs.save(OUT)
print(json.dumps(stats), f'{os.path.getsize(OUT) / 1e6:.1f} MB', OUT)

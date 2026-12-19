import os, subprocess, textwrap, json

OUT_DIR = "tmp/joan_work/cards"
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 1080, 1920
BG = "#0A0A07"
GOLD = "#D0B379"
GOLD_LINE = "#615030"
BORDER_COLOR = "#463B27"
FRAME_BORDER = "#6A5837"
IVORY = "#F7F2E8"
IVORY_SOFT = "#E9E1D2"
MUTED = "#A79C87"
COUNTER_COLOR = "#C8BEA9"

FONT_DISPLAY = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf"
FONT_ITAL = "/usr/share/fonts/truetype/noto/NotoSerif-Italic.ttf"
MASTHEAD = "public/images/soul-sanctum-masthead-gold.png"

VID_X, VID_Y, VID_W, VID_H = 70, 508, 940, 528

BEATS = [
    (1, 0.00, 12.50, "01 / 12",
     "EUCHARISTIC MIRACLE OF 1251  ·  CATALONIA, SPAIN",
     ["THE INCORRUPT HOST OF", "SANT JOAN DE LES ABADESSES"], 46,
     "The Most Holy Mystery  ·  Girona, Spain",
     "Monastery Church of Sant Joan de les Abadesses  ·  Pyrenees",
     "In the foothills of the Pyrenees, in the town of Sant Joan de les Abadesses, Spain, a small monastery church preserves the memory of an extraordinary discovery.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (2, 12.50, 23.07, "02 / 12",
     "CHAPTER I  ·  THE YEAR 1251",
     ["A SACRED SECRET"], 56,
     "A Hidden Work of Devotion",
     "Carved Wooden Sanctuary Retable  ·  Sant Joan de les Abadesses",
     "Its story begins in the year 1251, with a work of sacred art and a secret that would remain hidden for generations.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (3, 23.07, 29.17, "03 / 12",
     "CHAPTER II  ·  SACRED CRAFTSMANSHIP",
     ["THE DESCENT", "FROM THE CROSS"], 52,
     "Carved by Medieval Artisans",
     "Sculpted Deposition Group  ·  Monastery Workshop Study",
     "Artisans carved a group of wooden figures depicting the descent of Jesus from the Cross.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (4, 29.17, 35.17, "03 / 12",
     "CHAPTER II  ·  SACRED CRAFTSMANSHIP",
     ["THE DESCENT", "FROM THE CROSS"], 52,
     "A Recess in the Forehead of Christ",
     "Circular Cavity Carved Within the Wooden Image",
     "Within the forehead of the image of Christ, they made a small circular cavity.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (5, 35.17, 45.07, "04 / 12",
     "CHAPTER III  ·  THE CONCEALED HOST",
     ["SEALED IN SILVER"], 56,
     "Hidden Within the Sacred Image",
     "Consecrated Host Enclosed Beneath a Silver Plaque",
     "According to the traditional account, a consecrated Host was placed inside and the opening was closed with a small silver plaque.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (6, 45.07, 53.87, "05 / 12",
     "CHAPTER IV  ·  CATHOLIC FAITH",
     ["THE REAL PRESENCE"], 56,
     "Body and Blood Under Bread and Wine",
     "The Blessed Sacrament Upon the Monastery Altar",
     "In Catholic belief, the Eucharist is the Body and Blood of Christ, given under the appearances of bread and wine.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (7, 53.87, 63.00, "05 / 12",
     "CHAPTER IV  ·  CATHOLIC FAITH",
     ["THE REAL PRESENCE"], 56,
     "A Devotion Beyond Its Century",
     "Sant Joan de les Abadesses  ·  Medieval Catalan Sanctuary",
     "For the people of Sant Joan, this hidden Host became part of a devotional story that would reach far beyond its own century.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (8, 63.00, 73.57, "06 / 12",
     "CHAPTER V  ·  PASSING GENERATIONS",
     ["LOST TO MEMORY"], 56,
     "Centuries of Silence",
     "The Carved Figures Remaining Silent Through the Ages",
     "As years passed, memory of the concealed sacrament faded. Generations came and went, while the wooden figures remained in the church.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251", False, False),

    (9, 73.57, 81.27, "07 / 12",
     "CHAPTER VI  ·  THE YEAR 1426",
     ["RESTORATION", "& DISCOVERY"], 52,
     "A Forgotten Recess Brought to Light",
     "Fifteenth-Century Restoration Work  ·  AD 1426",
     "Then, in 1426, restoration work brought the forgotten recess to light.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1426", False, False),

    (10, 81.27, 92.20, "07 / 12",
     "CHAPTER VI  ·  THE YEAR 1426",
     ["RESTORATION", "& DISCOVERY"], 52,
     "Nearly 175 Years Later",
     "Linen Cloth & Uncorrupted Host Discovered in 1426",
     "When the workers opened it, they found a linen cloth and, inside, the Host placed there nearly 175 years earlier.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1426", False, False),

    (11, 92.20, 100.07, "07 / 12",
     "CHAPTER VI  ·  THE YEAR 1426",
     ["RESTORATION", "& DISCOVERY"], 52,
     "Found Intact Without Corruption",
     "Witnesses Beholding the Preserved Sacred Host",
     "Witnesses reported that it remained intact, without the corruption they might have expected after so long.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1426", False, False),

    (12, 100.07, 111.30, "08 / 12",
     "CHAPTER VII  ·  ECCLESIASTICAL WITNESS",
     ["THE MOST HOLY", "MYSTERY"], 52,
     "Examined by Church Authorities",
     "Canonical Examination  ·  Diocese of Girona",
     "Church authorities examined the Host, and the discovery entered local religious memory as the Most Holy Mystery of Sant Joan de les Abadesses.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1426", False, False),

    (13, 111.30, 116.87, "08 / 12",
     "CHAPTER VII  ·  ECCLESIASTICAL WITNESS",
     ["THE MOST HOLY", "MYSTERY"], 52,
     "Venerated as a Eucharistic Miracle",
     "Sanctuary Altar  ·  Sant Joan de les Abadesses",
     "Its preservation came to be venerated as a Eucharistic miracle.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1426", False, False),

    (14, 116.87, 130.57, "09 / 12",
     "CHAPTER VIII  ·  HISTORICAL TESTIMONY",
     ["TESTIMONY", "OF THE CHURCH"], 52,
     "Ecclesiastical & Historical Witness",
     "Monastery Church Interior  ·  Preserved in Sacred Memory",
     "The account is a matter of historical and ecclesiastical testimony; the sources presented here do not establish a modern forensic explanation for the Host’s condition.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251–1426", False, False),

    (15, 130.57, 137.13, "10 / 12",
     "CHAPTER IX  ·  THROUGH UPHEAVAL",
     ["ENDURING", "DEVOTION"], 52,
     "Preserved Across Turbulent Centuries",
     "Candlelight Amid the Spanish Civil War",
     "The relic’s history continued through periods of upheaval, including the Spanish Civil War.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251–PRESENT", False, False),

    (16, 137.13, 144.17, "10 / 12",
     "CHAPTER IX  ·  THROUGH UPHEAVAL",
     ["ENDURING", "DEVOTION"], 52,
     "The Holy Mystery Endured",
     "Monastery Church of Sant Joan de les Abadesses",
     "The local tradition recounts that it survived, and devotion to the Holy Mystery endured.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  AD 1251–PRESENT", False, False),

    (17, 144.17, 155.17, "11 / 12",
     "CHAPTER X  ·  LIVING PILGRIMAGE",
     ["STILL VENERATED", "TODAY"], 52,
     "A Spiritual Heritage in Girona",
     "Pilgrims Visiting Sant Joan de les Abadesses  ·  Catalonia",
     "Today, pilgrims and visitors still come to the monastery church in Girona, where the story remains part of the community’s spiritual heritage.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  CATALONIA", False, False),

    (18, 155.17, 164.43, "11 / 12",
     "CHAPTER X  ·  LIVING PILGRIMAGE",
     ["STILL VENERATED", "TODAY"], 52,
     "Saint Carlo Acutis Exhibition",
     "International Exhibition of Eucharistic Miracles",
     "It is also included in the international exhibition of Eucharistic miracles associated with Saint Carlo Acutis.",
     "SANT JOAN DE LES ABADESSES  ·  DIOCESE OF GIRONA  ·  CATALONIA", False, False),

    (19, 164.43, 173.00, "12 / 12",
     "EPILOGUE  ·  FAITH & MEMORY",
     ["AN INVITATION", "TO PRAYER"], 52,
     "History, Tradition & Eucharistic Awe",
     "Crucifix Above the Nave  ·  Sant Joan de les Abadesses",
     "Whether encountered as history, sacred tradition, or an invitation to prayer, the story begins with something small:",
     "SOUL SANCTUM  ·  EUCHARISTIC MIRACLES OF THE WORLD", True, False),

    (20, 173.00, 180.17, "12 / 12",
     "EPILOGUE  ·  FAITH & MEMORY",
     ["AN INVITATION", "TO PRAYER"], 52,
     "Hidden, Lost, and Found Again",
     "Carved Wooden Christ  ·  Sant Joan de les Abadesses",
     "a Host placed within a carved image, hidden from sight, and found again centuries later.",
     "SOUL SANCTUM  ·  EUCHARISTIC MIRACLES OF THE WORLD", True, False),

    (21, 180.17, 190.50, "12 / 12",
     "EPILOGUE  ·  FAITH & MEMORY",
     ["THE MYSTERY", "OF THE EUCHARIST"], 52,
     "Sant Joan de les Abadesses  ·  Girona, Spain",
     "Sunlit Nave  ·  Monastery Church of Sant Joan de les Abadesses",
     "In Sant Joan de les Abadesses, that discovery continues to invite reflection on faith, memory, and the mystery of the Eucharist.",
     "SOUL SANCTUM  ·  EUCHARISTIC MIRACLES OF THE WORLD", True, False),

    (22, 190.50, 193.50, "12 / 12",
     "", [], 0, "", "", "",
     "SOUL SANCTUM  ·  EUCHARISTIC MIRACLES OF THE WORLD", False, True),
]

def wrap_balanced(text, max_chars=44):
    if len(text) <= max_chars:
        return [text]
    lines = textwrap.wrap(text, width=max_chars, break_long_words=False)
    if len(lines) >= 2 and len(lines[-1].split()) == 1 and len(lines[-2].split()) >= 3:
        prev_words = lines[-2].split()
        last_words = lines[-1].split()
        last_words.insert(0, prev_words.pop())
        lines[-2] = " ".join(prev_words)
        lines[-1] = " ".join(last_words)
    return lines

def render_card(b):
    idx, start, end, counter, eyebrow, title_lines, title_size, subtitle, scene_cap, narration, footer, is_epilogue, is_closing = b
    out = os.path.join(OUT_DIR, f"card_{idx:02d}.png")

    if is_closing:
        args = [
            "-size", f"{W}x{H}", "radial-gradient:#1b150b-#0A0A07",
            "-fill", "none", "-stroke", BORDER_COLOR, "-strokewidth", "2",
            "-draw", f"rectangle 26,26 {W-26},{H-26}",
            "(", MASTHEAD, "-resize", "740x", ")", "-gravity", "Center", "-geometry", "+0-50", "-compose", "Over", "-composite",
            "-stroke", GOLD_LINE, "-strokewidth", "2",
            "-draw", "line 410,1006 670,1006",
            "-stroke", "none", "-font", FONT_REG, "-pointsize", "22", "-kerning", "5.5",
            "-fill", GOLD, "-gravity", "North", "-annotate", "+0+1040", "EUCHARISTIC MIRACLES OF THE WORLD",
            "-font", FONT_ITAL, "-pointsize", "26", "-kerning", "0.4",
            "-fill", IVORY_SOFT, "-gravity", "North", "-annotate", "+0+1098", "The Most Holy Mystery  ·  Sant Joan de les Abadesses, 1251",
            "-font", FONT_REG, "-pointsize", "17", "-kerning", "4.0",
            "-fill", MUTED, "-gravity", "North", "-annotate", "+0+1842", footer,
            "-depth", "8", f"PNG24:{out}"
        ]
        subprocess.run(["convert", *args], check=True)
        return out

    args = [
        "-size", f"{W}x{H}", f"xc:{BG}",
        "-fill", "none", "-stroke", BORDER_COLOR, "-strokewidth", "2",
        "-draw", f"rectangle 26,26 {W-26},{H-26}",
        "(", MASTHEAD, "-resize", "252x", ")", "-gravity", "NorthWest", "-geometry", "+58+58", "-compose", "Over", "-composite",
        "-stroke", "none", "-font", FONT_REG, "-pointsize", "22", "-kerning", "3.5",
        "-fill", COUNTER_COLOR, "-gravity", "NorthEast", "-annotate", "+60+60", counter,
        "-font", FONT_REG, "-pointsize", "19", "-kerning", "4.4",
        "-fill", GOLD, "-gravity", "North", "-annotate", "+0+164", eyebrow,
    ]

    if len(title_lines) == 1:
        args += [
            "-font", FONT_DISPLAY, "-pointsize", str(title_size), "-kerning", "1.4",
            "-fill", IVORY, "-gravity", "North", "-annotate", "+0+242", title_lines[0],
            "-stroke", GOLD_LINE, "-strokewidth", "1.5",
            "-draw", "line 486,338 594,338",
            "-stroke", "none",
            "-font", FONT_ITAL, "-pointsize", "27", "-kerning", "0.3",
            "-fill", IVORY_SOFT, "-gravity", "North", "-annotate", "+0+370", subtitle,
        ]
    else:
        t1_y = 216 if title_size >= 50 else 224
        gap = 64 if title_size >= 50 else 58
        args += [
            "-font", FONT_DISPLAY, "-pointsize", str(title_size), "-kerning", "1.1",
            "-fill", IVORY, "-gravity", "North", "-annotate", f"+0+{t1_y}", title_lines[0],
            "-annotate", f"+0+{t1_y + gap}", title_lines[1],
            "-stroke", GOLD_LINE, "-strokewidth", "1.5",
            "-draw", "line 486,374 594,374",
            "-stroke", "none",
            "-font", FONT_ITAL, "-pointsize", "27", "-kerning", "0.3",
            "-fill", IVORY_SOFT, "-gravity", "North", "-annotate", "+0+402", subtitle,
        ]

    args += [
        "-fill", "#000000", "-stroke", FRAME_BORDER, "-strokewidth", "1.5",
        "-draw", f"rectangle {VID_X-1},{VID_Y-1} {VID_X+VID_W},{VID_Y+VID_H}",
        "-stroke", "none",
        "-font", FONT_ITAL, "-pointsize", "22", "-kerning", "0.3",
        "-fill", MUTED, "-gravity", "North", "-annotate", "+0+1068", scene_cap,
        "-stroke", GOLD_LINE, "-strokewidth", "1.5",
        "-draw", "line 498,1120 582,1120",
        "-stroke", "none",
    ]

    n_len = len(narration)
    if n_len > 145:
        n_size, max_c, lh = 33, 48, 52
    elif n_len > 115:
        n_size, max_c, lh = 35, 46, 55
    else:
        n_size, max_c, lh = 36, 44, 56

    lines = wrap_balanced(narration, max_chars=max_c)
    total_h = len(lines) * lh
    zone_center = 1300 if is_epilogue else 1345
    y0 = zone_center - total_h // 2

    args += ["-font", FONT_REG, "-pointsize", str(n_size), "-kerning", "0.2", "-fill", IVORY, "-gravity", "North"]
    for i, line in enumerate(lines):
        args += ["-annotate", f"+0+{y0 + i * lh}", line]

    if is_epilogue:
        args += [
            "-stroke", BORDER_COLOR, "-strokewidth", "1.5",
            "-draw", "line 138,1508 942,1508",
            "-draw", "line 138,1592 942,1592",
            "-stroke", "none",
            "-font", FONT_REG, "-pointsize", "21", "-kerning", "4.0",
            "-fill", GOLD, "-gravity", "North", "-annotate", "+0+1538",
            "BLESSED BE JESUS IN THE MOST HOLY SACRAMENT.",
        ]

    args += [
        "-font", FONT_REG, "-pointsize", "17", "-kerning", "3.8",
        "-fill", MUTED, "-gravity", "North", "-annotate", "+0+1842", footer,
        "-depth", "8", f"PNG24:{out}"
    ]

    subprocess.run(["convert", *args], check=True)
    return out

for b in BEATS:
    render_card(b)
print("Rendered all 22 cards!")

# Build concat list for beats 01..21 (0.00 -> 190.50s)
lines = []
for b in BEATS:
    if b[12]:
        continue
    idx, start, end = b[0], b[1], b[2]
    dur = end - start
    p = os.path.abspath(f"{OUT_DIR}/card_{idx:02d}.png")
    lines.append(f"file '{p}'")
    lines.append(f"duration {dur:.4f}")
lines.append(f"file '{os.path.abspath(f'{OUT_DIR}/card_21.png')}'")
with open("tmp/joan_work/bg_concat.txt", "w") as f:
    f.write("\n".join(lines) + "\n")

# Build cover poster JPG from Beat 01 + frame at t=3.0s
vid_tmp = "tmp/joan_work/poster_vid.png"
subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-ss", "3.0",
    "-i", "public/assets/aistudio/SANT_JOAN_DE_LES_ABADESSES_8d7c4992.mp4",
    "-frames:v", "1", "-vf", f"crop=712:400:4:440,scale={VID_W}:{VID_H}:flags=lanczos", vid_tmp
], check=True)
subprocess.run([
    "convert", f"{OUT_DIR}/card_01.png",
    vid_tmp, "-geometry", f"+{VID_X}+{VID_Y}", "-composite",
    "-quality", "93", "public/downloads/sant-joan-eucharistic-miracle-poster.jpg"
], check=True)
print("Cover poster saved!")

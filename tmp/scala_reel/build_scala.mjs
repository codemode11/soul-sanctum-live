let activeReject = null;
process.on('uncaughtException', (err) => {
  if (/Stream closed before|WebSocket|turn\.end/i.test(String(err))) {
    if (activeReject) {
      const r = activeReject;
      activeReject = null;
      r(err);
    }
    return;
  }
  throw err;
});

import { MsEdgeTTS, OUTPUT_FORMAT } from '/app/applet/node_modules/msedge-tts/dist/index.js';
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';

const SLUG = 'scala-eucharistic-miracle-reel';
const MP4_NAME = 'scala-eucharistic-miracle-reel.mp4';
const POSTER_NAME = 'scala-eucharistic-miracle-poster.jpg';
const MUSIC = '/app/applet/.eucharistic_hymns/bruckner_locus_iste.ogg';
const WORK = '/tmp/scala_reel/work';
fs.mkdirSync(WORK, { recursive: true });

const FONT_BOLD = '/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf';
const FONT_REG  = '/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf';
const FONT_ITAL = '/usr/share/fonts/truetype/noto/NotoSerif-Italic.ttf';

const FPS = 24;
const XFADE_DUR = 0.9;

const SLIDES = [
  {
    id: 's1',
    img: '/app/applet/src/assets/images/scala_monastery_adoration_1797583758766.jpg',
    zoomDir: 'in',
    panX: 0.015,
    eyebrow: 'THE EUCHARISTIC MIRACLES OF THE WORLD',
    heading: 'SCALA, ITALY',
    headingSize: 64,
    sub: 'MONASTERY OF THE MOST HOLY REDEEMER  •  1732',
    caption: 'In September 1732, Saint Alphonsus Liguori and the nuns of Scala knelt in adoration before the exposed Host.',
    padBefore: 0.9,
    padAfter: 1.0,
    narration: 'In September 1732, high above the Amalfi Coast in the mountain town of Scala, Saint Alphonsus Liguori, Bishop Tommaso Falcoia, and the Redemptoristine nuns knelt in silent adoration before the exposed Blessed Sacrament.'
  },
  {
    id: 's2',
    img: '/app/applet/src/assets/images/scala_host_passion_light_1797583760565.jpg',
    zoomDir: 'out',
    panX: -0.012,
    eyebrow: 'SIGNS OF THE PASSION',
    heading: 'THE LIVING HOST',
    headingSize: 58,
    sub: 'WITNESSED FOR THREE MONTHS  •  SEPTEMBER 11, 1732',
    caption: 'Within the crystal lunette, the Cross and instruments of Christ’s Passion appeared glowing inside the Host.',
    padBefore: 0.7,
    padAfter: 1.1,
    narration: 'Suddenly, within the golden monstrance, the consecrated Host grew radiant, and the unmistakable signs of Christ’s Passion—the Cross, the crown of thorns, and His sacred wounds—appeared clearly to every worshipper in the chapel.'
  },
  {
    id: 's3',
    img: '/app/applet/src/assets/images/scala_alphonsus_testimony_1797583761974.jpg',
    zoomDir: 'in',
    panX: 0.012,
    eyebrow: 'DOCTOR OF THE CHURCH',
    heading: 'SWORN TESTIMONY',
    headingSize: 56,
    sub: 'ST. ALPHONSUS MARIA DE’ LIGUORI  •  1732',
    caption: 'Saint Alphonsus Liguori personally recorded the repeated apparitions in sworn letters preserved to this day.',
    padBefore: 0.7,
    padAfter: 1.1,
    narration: 'Over three months, priests, nuns, and visiting faithful beheld the wonder again and again. Saint Alphonsus himself recorded the miracle in sworn letters, testifying that the Lord revealed His Passion to inflame hearts with Eucharistic love.'
  },
  {
    id: 's4',
    img: '/app/applet/src/assets/images/scala_altar_sanctuary_prayer_1797583758726.jpg',
    cropInnerFrame: true,
    zoomDir: 'out',
    panX: 0,
    eyebrow: 'MONASTERY OF THE MOST HOLY REDEEMER  •  SCALA',
    heading: 'CLOSING PRAYER',
    headingSize: 52,
    isPrayer: true,
    sub: 'ANTON BRUCKNER — LOCUS ISTE (WAB 23)',
    caption: 'Look upon the wounds of love hidden in the Host, and remain steadfast before the altar of Christ.',
    padBefore: 0.8,
    padAfter: 4.5,
    narration: 'Let us pray. Lord Jesus Christ, who revealed the signs of Your Passion in the consecrated Host at Scala before Saint Alphonsus Liguori, awaken in our hearts a burning love for Your Real Presence, and keep us faithful at Your altar. Amen.'
  }
];

function runAsync(cmd, args, timeoutMs = 240000) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    p.stderr.on('data', (d) => { stderr += d.toString(); if (stderr.length > 4000) stderr = stderr.slice(-4000); });
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error(`${cmd} timeout`)); }, timeoutMs);
    p.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited ${code}: ${stderr.slice(-600)}`));
    });
    p.on('error', (err) => { clearTimeout(timer); reject(err); });
  });
}

async function synthChunk(text, outPath) {
  for (let attempt = 1; attempt <= 10; attempt++) {
    let tts = null;
    try {
      tts = new MsEdgeTTS();
      await tts.setMetadata('en-US-AndrewMultilingualNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { rate: '-10%', pitch: '-2Hz' });
      const chunks = [];
      await new Promise((resolve, reject) => {
        const doneReject = (err) => { activeReject = null; clearTimeout(timer); reject(err); };
        activeReject = doneReject;
        const timer = setTimeout(() => doneReject(new Error('TTS chunk timeout')), 15000);
        audioStream.on('data', (c) => chunks.push(c));
        let done = false;
        audioStream.on('end', () => { done = true; activeReject = null; clearTimeout(timer); resolve(); });
        audioStream.on('close', () => { if (!done) doneReject(new Error('stream closed early')); });
        audioStream.on('error', (e) => doneReject(e));
      });
      const buf = Buffer.concat(chunks);
      if (buf.length < 1000) throw new Error('Short TTS buffer');
      fs.writeFileSync(outPath, buf);
      try { tts.close(); } catch {}
      return;
    } catch (err) {
      activeReject = null;
      try { tts?.close(); } catch {}
      if (attempt === 10) throw err;
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
}

async function synthTTS(text, outPath) {
  const spokenText = text
    .replace(/\bBlessed(?=\s+(?:Sacrament|Virgin|Mother|Trinity|Host|Altar|Eucharist|Carlo|Fulton|Mary|Body|Blood))/gi, 'blessid');
  const rawSentences = spokenText.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()).filter(Boolean) || [spokenText];
  const chunks = [];
  for (const s of rawSentences) {
    if (s.length <= 155) { chunks.push(s); continue; }
    const mid = Math.floor(s.length / 2);
    let best = -1, bestDist = 1e9;
    for (let i = 30; i < s.length - 30; i++) {
      if (s[i] === ',' || s[i] === ';' || s[i] === '—') {
        const d = Math.abs(i - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      }
    }
    if (best > 0) {
      chunks.push(s.slice(0, best + 1).trim());
      chunks.push(s.slice(best + 1).trim());
    } else {
      chunks.push(s);
    }
  }
  if (chunks.length <= 1) return synthChunk(chunks[0], outPath);
  const parts = [];
  for (let i = 0; i < chunks.length; i++) {
    const p = `${outPath}.part${i}.mp3`;
    if (!fs.existsSync(p) || fs.statSync(p).size < 1000) {
      await synthChunk(chunks[i], p);
    }
    parts.push(p);
  }
  const concatArg = parts.map((_, i) => `[${i}:a]`).join('') + `concat=n=${parts.length}:v=0:a=1[a]`;
  const ffArgs = ['-y'];
  for (const p of parts) ffArgs.push('-i', p);
  ffArgs.push('-filter_complex', concatArg, '-map', '[a]', '-c:a', 'libmp3lame', '-b:a', '96k', outPath);
  execFileSync('ffmpeg', ffArgs, { stdio: 'ignore', timeout: 30000 });
  for (const p of parts) try { fs.unlinkSync(p); } catch {}
}

function getDuration(filePath) {
  return parseFloat(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath
  ]).toString().trim());
}

function wrapText(str, maxChars) {
  const words = str.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) cur = (cur + ' ' + w).trim();
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.join('\n');
}

function prepImage(slide, outPath, geom = '1080x1920') {
  const [w, h] = geom.split('x').map(Number);
  const insetX = Math.round(w * 0.065);
  const insetY = Math.round(h * 0.075);
  const rad = Math.round(w * 0.13);
  const blurSigma = Math.round(w * 0.062);
  const prepped = `${outPath}.raw.png`;
  const args = [slide.img, '-auto-orient'];
  if (slide.cropInnerFrame) {
    // Trim the outer gilded museum picture frame cleanly so only the inner sacred painting fills the canvas
    args.push('-gravity', 'center', '-crop', '76%x80%+0+0', '+repage');
  }
  args.push('-resize', `${geom}^`, '-gravity', 'center', '-extent', geom);
  args.push('-modulate', '95,106,100', '-sigmoidal-contrast', '3,48%');
  args.push(prepped);
  execFileSync('convert', args);

  execFileSync('convert', [
    '-size', geom, 'xc:#080706',
    '(',
      prepped,
      '(',
        '-size', geom, 'xc:black',
        '-fill', 'white',
        '-draw', `roundrectangle ${insetX},${insetY} ${w - insetX},${h - insetY} ${rad},${rad}`,
        '-blur', `0x${blurSigma}`,
      ')',
      '-alpha', 'off', '-compose', 'CopyOpacity', '-composite',
    ')',
    '-compose', 'Over', '-composite',
    '-quality', '94', outPath
  ]);
  try { fs.unlinkSync(prepped); } catch {}
}

// Generate subtle golden candle-ember particle texture (seamless vertical scroll)
function makeEmberTexture(outPath) {
  const args = ['-size', '1080x1920', 'xc:black'];
  // Deterministic soft warm-gold glowing bokeh motes
  let seed = 1732;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 48; i++) {
    const x = Math.round(70 + rand() * 940);
    const y = Math.round(60 + rand() * 1800);
    const r = (1.8 + rand() * 3.8).toFixed(1);
    const alpha = (0.22 + rand() * 0.42).toFixed(2);
    const color = rand() > 0.4 ? `rgba(248,214,132,${alpha})` : `rgba(255,236,184,${alpha})`;
    args.push('-fill', color, '-draw', `circle ${x},${y} ${x},${(y + Number(r)).toFixed(1)}`);
  }
  args.push('-blur', '0x2.6', outPath);
  execFileSync('convert', args);
}

const t0 = Date.now();
const meta = [];

// 1. Synthesize TTS narration per slide
for (let i = 0; i < SLIDES.length; i++) {
  const s = SLIDES[i];
  const rawMp3 = `${WORK}/tts_${s.id}.mp3`;
  if (!fs.existsSync(rawMp3) || fs.statSync(rawMp3).size < 1500) {
    await synthTTS(s.narration, rawMp3);
  }
  const speechDur = getDuration(rawMp3);
  // Add XFADE_DUR tail overlap for all slides except the last so visual xfade never cuts speech
  const extraOverlap = i < SLIDES.length - 1 ? XFADE_DUR : 0;
  const clipDur = Number((s.padBefore + speechDur + s.padAfter + extraOverlap).toFixed(2));
  const audioDur = Number((s.padBefore + speechDur + s.padAfter).toFixed(2));
  const totalFrames = Math.ceil(clipDur * FPS);
  const padWav = `${WORK}/aud_${s.id}.wav`;
  execFileSync('ffmpeg', [
    '-y', '-i', rawMp3,
    '-af', `adelay=${Math.round(s.padBefore * 1000)}|${Math.round(s.padBefore * 1000)},apad`,
    '-t', String(audioDur), '-ar', '44100', '-ac', '2', padWav
  ], { stdio: 'ignore', timeout: 45000 });
  meta.push({ ...s, padWav, clipDur, audioDur, totalFrames });
}
console.log(`[${SLUG}] TTS done (${meta.length} slides) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

// 2. Museum Poster Cover (1080x1920) using Scene 2 (the dramatic monstrance with Cross & crown of thorns)
const posterBase = `${WORK}/poster_base.jpg`;
prepImage(SLIDES[1], posterBase, '1080x1920');
const posterOut = `/app/applet/public/downloads/${POSTER_NAME}`;
execFileSync('convert', [
  posterBase,
  '(', '-size', '1080x620', 'gradient:rgba(8,7,6,0.92)-rgba(8,7,6,0)', ')', '-gravity', 'north', '-composite',
  '(', '-size', '1080x620', 'gradient:rgba(8,7,6,0)-rgba(8,7,6,0.94)', ')', '-gravity', 'south', '-composite',
  '-fill', 'none', '-stroke', 'rgba(212,178,112,0.55)', '-strokewidth', '2', '-draw', 'rectangle 42,42 1038,1878',
  '-stroke', 'rgba(212,178,112,0.28)', '-strokewidth', '1', '-draw', 'rectangle 54,54 1026,1866',
  '-stroke', 'none', '-gravity', 'north',
  '-font', FONT_REG, '-pointsize', '25', '-kerning', '4.5', '-fill', '#d8b97a', '-annotate', '+0+108', 'THE EUCHARISTIC MIRACLES OF THE WORLD',
  '-fill', 'rgba(212,178,112,0.55)', '-draw', 'rectangle 370,158 710,160',
  '-font', FONT_BOLD, '-pointsize', '82', '-kerning', '1', '-fill', '#ffffff', '-annotate', '+0+180', 'SCALA, ITALY',
  '-font', FONT_REG, '-pointsize', '30', '-kerning', '6', '-fill', '#e3c78a', '-annotate', '+0+305', 'ST. ALPHONSUS LIGUORI  •  1732',
  '-gravity', 'south',
  '(', '/app/applet/public/images/soul-sanctum-masthead-gold.png', '-resize', '310x', ')', '-geometry', '+0+78', '-compose', 'Over', '-composite',
  '-fill', 'rgba(212,178,112,0.55)', '-draw', 'rectangle 400,1782 680,1784',
  '-font', FONT_ITAL, '-pointsize', '36', '-kerning', '0.5', '-fill', '#f5efe0', '-annotate', '+0+184', 'The Signs of the Passion in the Host',
  '-quality', '93', posterOut
]);

// 3. Per-slide transparent 1080x1920 overlays + prepped 1080x1920 canvases + ember texture
const emberPng = `${WORK}/embers.png`;
makeEmberTexture(emberPng);

for (const m of meta) {
  const bgPath = `${WORK}/bg_${m.id}.jpg`;
  prepImage(m, bgPath, '1080x1920');
  const ovPath = `${WORK}/ov_${m.id}.png`;
  const capWrapped = wrapText(m.caption, 42);
  const subY = m.isPrayer ? '+0+242' : (m.headingSize <= 54 ? '+0+246' : '+0+268');
  const args = [
    '-size', '1080x1920', 'xc:none',
    '(', '-size', '1080x440', 'gradient:rgba(8,7,6,0.90)-rgba(8,7,6,0)', ')', '-gravity', 'north', '-composite',
    '(', '-size', '1080x580', 'gradient:rgba(8,7,6,0)-rgba(8,7,6,0.94)', ')', '-gravity', 'south', '-composite',
    '-fill', 'none', '-stroke', 'rgba(212,178,112,0.44)', '-strokewidth', '2', '-draw', 'rectangle 38,38 1042,1882',
    '-stroke', 'rgba(212,178,112,0.20)', '-strokewidth', '1', '-draw', 'rectangle 50,50 1030,1870',
    '-stroke', 'none', '-gravity', 'north',
    '-font', FONT_REG, '-pointsize', '23', '-kerning', '4', '-fill', '#d8b97a', '-annotate', '+0+92', m.eyebrow,
    '-fill', 'rgba(212,178,112,0.48)', '-draw', 'rectangle 390,138 690,140',
    '-font', FONT_BOLD, '-pointsize', String(m.headingSize), '-kerning', '1', '-fill', '#ffffff', '-annotate', '+0+164', m.heading,
    '-font', FONT_REG, '-pointsize', m.isPrayer ? '20' : '24', '-kerning', m.isPrayer ? '3' : '4', '-fill', '#e3c78a', '-annotate', subY, m.sub,
    '-gravity', 'south',
    '-font', FONT_REG, '-pointsize', '20', '-kerning', '4.5', '-fill', 'rgba(216,185,122,0.85)', '-annotate', '+0+72', 'SOUL SANCTUM  •  THE EUCHARISTIC MIRACLES OF THE WORLD',
    '-fill', 'rgba(212,178,112,0.45)', '-draw', 'rectangle 420,1804 660,1806',
    '-font', FONT_ITAL, '-pointsize', '33', '-kerning', '0.4', '-fill', '#f6f0e2', '-annotate', '+0+156', capWrapped,
    ovPath
  ];
  execFileSync('convert', args);
}

// 4. Render each 24fps continuous-motion slide (smooth Ken Burns zoom+drift + drifting golden embers + overlay)
async function buildClip(m) {
  const bgPath = `${WORK}/bg_${m.id}.jpg`;
  const ovPath = `${WORK}/ov_${m.id}.png`;
  const outClip = `${WORK}/clip_${m.id}.mp4`;
  const zExpr = m.zoomDir === 'in'
    ? `min(1.0+0.10*on/${m.totalFrames},1.10)`
    : `max(1.10-0.10*on/${m.totalFrames},1.0)`;
  const panExpr = m.panX === 0
    ? 'iw/2-(iw/zoom/2)'
    : `iw/2-(iw/zoom/2)+${(m.panX * 1080).toFixed(1)}*(on/${m.totalFrames}-0.5)`;
  // Tile embers vertically and scroll gently upward for continuous candle-mote motion
  const vf = [
    `[0:v]zoompan=z='${zExpr}':x='${panExpr}':y='ih/2-(ih/zoom/2)':d=${m.totalFrames}:s=1080x1920:fps=${FPS},format=rgba[bg]`,
    `[2:v]loop=loop=-1:size=1:start=0,fps=${FPS},split[e1][e2]`,
    `[e1][e2]vstack=inputs=2,crop=1080:1920:0:'mod(n*2.2,1920)',format=rgba[emb]`,
    `[bg][emb]blend=all_mode=screen:all_opacity=0.65[lit]`,
    `[lit][1:v]overlay=0:0,format=yuv420p[v]`
  ].join(';');

  await runAsync('ffmpeg', [
    '-y', '-i', bgPath, '-i', ovPath, '-i', emberPng,
    '-filter_complex', vf,
    '-map', '[v]', '-t', String(m.clipDur), '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-threads', '2',
    outClip
  ], 240000);
}

const queue = [...meta];
await Promise.all([0, 1].map(async () => {
  while (queue.length) {
    await buildClip(queue.shift());
  }
}));
console.log(`[${SLUG}] ${meta.length} 24fps animated clips ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

// 5. Stitch clips with seamless 0.9s xfade dissolves + opening fade-in & closing fade-out
const vAll = `${WORK}/video_all.mp4`;
let offset = 0;
const xfadeParts = [];
let prevLabel = '[0:v]';
for (let i = 1; i < meta.length; i++) {
  offset = Number((offset + meta[i - 1].clipDur - XFADE_DUR).toFixed(3));
  const outLabel = i === meta.length - 1 ? '[vx]' : `[x${i}]`;
  xfadeParts.push(`${prevLabel}[${i}:v]xfade=transition=fade:duration=${XFADE_DUR}:offset=${offset}${outLabel}`);
  prevLabel = outLabel;
}
const totalVideoDur = Number((offset + meta[meta.length - 1].clipDur).toFixed(2));
const fadeOutStart = Math.max(1, Number((totalVideoDur - 1.9).toFixed(2)));
xfadeParts.push(`[vx]fade=t=in:st=0:d=1.0,fade=t=out:st=${fadeOutStart}:d=1.85,format=yuv420p[vout]`);

const xfadeArgs = ['-y'];
for (const m of meta) xfadeArgs.push('-i', `${WORK}/clip_${m.id}.mp4`);
xfadeArgs.push(
  '-filter_complex', xfadeParts.join(';'),
  '-map', '[vout]', '-r', String(FPS),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p',
  vAll
);
execFileSync('ffmpeg', xfadeArgs, { stdio: 'ignore', timeout: 180000 });

// 6. Concat voice + mix broadcast-loud narration (-15 LUFS) with Bruckner Locus Iste (-31 LUFS + closing swell)
const aList = meta.map((m) => `file '${m.padWav}'`).join('\n');
fs.writeFileSync(`${WORK}/alist.txt`, aList);
const voiceAll = `${WORK}/voice_all.wav`;
execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', `${WORK}/alist.txt`, '-c:a', 'pcm_s16le', voiceAll], { stdio: 'ignore', timeout: 60000 });

const totalDur = getDuration(vAll);
const swellStart = Math.max(2, Number((totalDur - 4.4).toFixed(2)));
const swellPeak = Number((swellStart + 1.7).toFixed(2));
const musFadeOut = Number((totalDur - 2.4).toFixed(2));
const finalMp4 = `/app/applet/public/downloads/${MP4_NAME}`;

const volExpr = `if(lt(t,${swellStart}),1,if(lt(t,${swellPeak}),1+2.2*((t-${swellStart})/${(swellPeak - swellStart).toFixed(2)}),3.2))`;

execFileSync('ffmpeg', [
  '-y', '-i', vAll, '-i', voiceAll, '-i', MUSIC,
  '-filter_complex',
  `[1:a]apad,atrim=0:${totalDur.toFixed(2)},loudnorm=I=-15:TP=-1.5:LRA=9,aresample=44100[v1];` +
  `[2:a]atrim=0:${totalDur.toFixed(2)},asetpts=PTS-STARTPTS,loudnorm=I=-31:TP=-6:LRA=11,volume='${volExpr}':eval=frame,afade=t=in:st=0:d=1.6,afade=t=out:st=${musFadeOut}:d=2.3:curve=hsin,aresample=44100[m1];` +
  `[v1][m1]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.95[aout]`,
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
  finalMp4
], { stdio: 'ignore', timeout: 120000 });

// Extract 4 spot-check PNG frames (1 per scene) to visually inspect rendering quality
let tAcc = 0;
for (let i = 0; i < meta.length; i++) {
  const sampleT = Number((tAcc + Math.min(4.0, meta[i].audioDur * 0.45)).toFixed(2));
  execFileSync('ffmpeg', ['-y', '-ss', String(sampleT), '-i', finalMp4, '-frames:v', '1', `${WORK}/check_${i + 1}.jpg`], { stdio: 'ignore', timeout: 20000 });
  tAcc += meta[i].audioDur;
}

const mb = (fs.statSync(finalMp4).size / 1024 / 1024).toFixed(2);
const mins = Math.floor(totalDur / 60);
const secs = Math.round(totalDur % 60);
console.log(`DONE ${SLUG} | duration=${totalDur.toFixed(2)}s (${mins}m ${String(secs).padStart(2, '0')}s) | size=${mb} MB | elapsed=${((Date.now() - t0) / 1000).toFixed(1)}s`);

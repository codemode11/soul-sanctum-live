import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const BASE = '/tmp/regensburg_miracle';
const FPS = 24;
const XFADE_FRAMES = 18; // 0.75s seamless crossfade
const HALF_XFADE = XFADE_FRAMES / 2; // 9 frames
const XFADE_DUR = (XFADE_FRAMES / FPS).toFixed(6);

const manifest = JSON.parse(fs.readFileSync(`${BASE}/tts/manifest.json`, 'utf8'));

function ffprobeDur(p) {
  const out = execFileSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    p
  ], { encoding: 'utf8' }).trim();
  return parseFloat(out);
}

const musicPath = `${BASE}/music/ave_verum.mp3`;
const musicDur = ffprobeDur(musicPath);
console.log(`Music duration: ${musicDur.toFixed(3)}s`);

// Frame-quantized timeline F[0..12]
const F = [0];
const slots = manifest.map((m, i) => {
  const wavPath = `${BASE}/tts/${m.id}_trim.wav`;
  const vDur = ffprobeDur(wavPath);
  const preFrames = Math.round(m.padPre * FPS);
  const vFrames = Math.round(vDur * FPS);
  const postFrames = Math.round(m.padPost * FPS);
  const slotFrames = preFrames + vFrames + postFrames;
  const startFrame = F[F.length - 1];
  F.push(startFrame + slotFrames);
  return {
    ...m,
    idx: i,
    wavPath,
    vDur,
    preSec: preFrames / FPS,
    slotFrames,
    slotSec: slotFrames / FPS,
    startFrame,
  };
});

const totalFrames = F[F.length - 1];
const totalSec = totalFrames / FPS;
console.log(`Total video frames: ${totalFrames} (${totalSec.toFixed(3)}s = ${Math.floor(totalSec / 60)}m ${Math.round(totalSec % 60)}s)`);
if (totalSec > musicDur) {
  throw new Error(`Video (${totalSec.toFixed(2)}s) exceeds music (${musicDur.toFixed(2)}s)!`);
}

// 1. Normalize each voice clip and pad to exact slot duration, then concat -> voice_full.wav
console.log('1. Building voice track...');
const slotWavs = [];
for (const s of slots) {
  const outWav = `${BASE}/tts/slot_${s.id}.wav`;
  const delayMs = Math.round(s.preSec * 1000);
  const af = [
    'highpass=f=80',
    'loudnorm=I=-16:TP=-1.5:LRA=8',
    `adelay=${delayMs}|${delayMs}`,
    `apad=whole_dur=${s.slotSec.toFixed(6)}`,
    `atrim=0:${s.slotSec.toFixed(6)}`
  ].join(',');
  execFileSync('ffmpeg', [
    '-y', '-i', s.wavPath,
    '-af', af,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
    outWav
  ], { stdio: 'inherit' });
  slotWavs.push(outWav);
}

const concatList = slotWavs.map(p => `file '${p}'`).join('\n');
fs.writeFileSync(`${BASE}/tts/voice_concat.txt`, concatList);
const voiceFull = `${BASE}/voice_full.wav`;
execFileSync('ffmpeg', [
  '-y', '-f', 'concat', '-safe', '0',
  '-i', `${BASE}/tts/voice_concat.txt`,
  '-c:a', 'pcm_s16le',
  voiceFull
], { stdio: 'inherit' });

// 2. Mix voice_full.wav + Mozart Ave Verum Corpus with smooth sidechain ducking -> full_audio.m4a
console.log('2. Mixing narration + Mozart Ave Verum Corpus...');
const fullAudio = `${BASE}/full_audio.m4a`;
const musicFadeOutStart = Math.max(0, totalSec - 3.6).toFixed(3);
const filterAudio = [
  `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asplit=2[voice_sc][voice_mix]`,
  `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:${totalSec.toFixed(6)},asetpts=PTS-STARTPTS,volume=0.60,afade=t=in:st=0:d=1.4,afade=t=out:st=${musicFadeOutStart}:d=3.6[mus]`,
  `[mus][voice_sc]sidechaincompress=threshold=0.020:ratio=3.2:attack=110:release=720:makeup=1[mus_ducked]`,
  `[voice_mix][mus_ducked]amix=inputs=2:duration=first:weights=1.0 0.85:normalize=0,alimiter=limit=0.95[aout]`
].join(';');

execFileSync('ffmpeg', [
  '-y',
  '-i', voiceFull,
  '-i', musicPath,
  '-filter_complex', filterAudio,
  '-map', '[aout]',
  '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
  fullAudio
], { stdio: 'inherit' });

// 3. Render 12 individual subtle Ken Burns video clips with exact crossfade padding
console.log('3. Rendering 12 individual subtle Ken Burns clips...');
fs.mkdirSync(`${BASE}/clips`, { recursive: true });
const rawClips = [];

for (let i = 0; i < slots.length; i++) {
  const s = slots[i];
  const cardPng = `${BASE}/cards/card_${s.id}.png`;
  const rawClip = `${BASE}/clips/raw_${s.id}.mp4`;

  let clipFrames;
  if (i === 0) {
    clipFrames = s.slotFrames + HALF_XFADE;
  } else if (i === slots.length - 1) {
    clipFrames = s.slotFrames + HALF_XFADE;
  } else {
    clipFrames = s.slotFrames + XFADE_FRAMES;
  }

  // Gentle 1.000 -> 1.022 zoom centered (2.2% keeps 28px hairline border well inside frame)
  const zoomStep = (0.020 / clipFrames).toFixed(8);
  const vfParts = [
    'scale=2160:3840:flags=lanczos',
    `zoompan=z='min(1+${zoomStep}*on,1.020)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${clipFrames}:s=1080x1920:fps=${FPS}`,
    'format=yuv420p'
  ];
  if (i === 0) {
    vfParts.push('fade=t=in:st=0:d=0.45');
  }
  if (i === slots.length - 1) {
    const fadeOutSt = ((clipFrames - Math.round(2.4 * FPS)) / FPS).toFixed(3);
    vfParts.push(`fade=t=out:st=${fadeOutSt}:d=2.4`);
  }

  console.log(`   Clip ${s.id}: ${clipFrames} frames (${(clipFrames / FPS).toFixed(3)}s)`);
  execFileSync('ffmpeg', [
    '-y', '-i', cardPng,
    '-vf', vfParts.join(','),
    '-frames:v', String(clipFrames),
    '-r', String(FPS),
    '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-g', String(FPS),
    rawClip
  ], { stdio: 'inherit' });
  rawClips.push(rawClip);
}

// 4. Chain seamless crossfades in two halves -> final encode
console.log('4. Stitching seamless crossfades (halfA + halfB -> final)...');
const halfA = `${BASE}/clips/halfA.mp4`;
const halfB = `${BASE}/clips/halfB.mp4`;

// halfA: rawClips[0..5]
const filterA = [];
let prevA = '[0:v]';
for (let k = 1; k <= 5; k++) {
  const offset = ((F[k] - HALF_XFADE) / FPS).toFixed(6);
  const outLabel = k === 5 ? '[vA]' : `[va${k}]`;
  filterA.push(`${prevA}[${k}:v]xfade=transition=fade:duration=${XFADE_DUR}:offset=${offset}${outLabel}`);
  prevA = outLabel;
}
execFileSync('ffmpeg', [
  '-y',
  '-i', rawClips[0], '-i', rawClips[1], '-i', rawClips[2],
  '-i', rawClips[3], '-i', rawClips[4], '-i', rawClips[5],
  '-filter_complex', filterA.join(';'),
  '-map', '[vA]',
  '-c:v', 'libx264', '-crf', '19', '-preset', 'fast', '-pix_fmt', 'yuv420p',
  halfA
], { stdio: 'inherit' });

// halfB: rawClips[6..11]
const filterB = [];
let prevB = '[0:v]';
for (let k = 1; k <= 5; k++) {
  const offset = ((F[6 + k] - F[6]) / FPS).toFixed(6);
  const outLabel = k === 5 ? '[vB]' : `[vb${k}]`;
  filterB.push(`${prevB}[${k}:v]xfade=transition=fade:duration=${XFADE_DUR}:offset=${offset}${outLabel}`);
  prevB = outLabel;
}
execFileSync('ffmpeg', [
  '-y',
  '-i', rawClips[6], '-i', rawClips[7], '-i', rawClips[8],
  '-i', rawClips[9], '-i', rawClips[10], '-i', rawClips[11],
  '-filter_complex', filterB.join(';'),
  '-map', '[vB]',
  '-c:v', 'libx264', '-crf', '19', '-preset', 'fast', '-pix_fmt', 'yuv420p',
  halfB
], { stdio: 'inherit' });

// Join halfA + halfB + full_audio.m4a -> final MP4
const finalMp4 = '/app/applet/public/downloads/regensburg-eucharistic-miracle-reel.mp4';
const finalPoster = '/app/applet/public/downloads/regensburg-eucharistic-miracle-poster.jpg';
const joinOffset = ((F[6] - HALF_XFADE) / FPS).toFixed(6);

console.log(`5. Joining halfA + halfB at offset ${joinOffset}s and muxing audio -> ${finalMp4}`);
execFileSync('ffmpeg', [
  '-y',
  '-i', halfA,
  '-i', halfB,
  '-i', fullAudio,
  '-filter_complex', `[0:v][1:v]xfade=transition=fade:duration=${XFADE_DUR}:offset=${joinOffset}[vout]`,
  '-map', '[vout]',
  '-map', '2:a',
  '-c:v', 'libx264', '-profile:v', 'high', '-level:v', '4.1',
  '-crf', '24', '-maxrate', '1000k', '-bufsize', '2000k',
  '-preset', 'medium', '-g', '72', '-pix_fmt', 'yuv420p',
  '-c:a', 'copy',
  '-movflags', '+faststart',
  '-shortest',
  finalMp4
], { stdio: 'inherit' });

// Convert card_01.png -> poster jpg
execFileSync('ffmpeg', [
  '-y', '-i', `${BASE}/cards/card_01.png`,
  '-q:v', '2',
  finalPoster
], { stdio: 'inherit' });

const outDur = ffprobeDur(finalMp4);
const outSizeMB = (fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(1);
console.log(`DONE! Output: ${finalMp4} (${outDur.toFixed(2)}s, ${outSizeMB} MB)`);

// Extract verification samples for ear & eye inspection
const midXfade1 = (F[1] / FPS).toFixed(3);
const midXfade6 = (F[6] / FPS).toFixed(3);
execFileSync('ffmpeg', ['-y', '-ss', '0', '-t', '26', '-i', finalMp4, '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', '/app/applet/_tmp_reg_audio_start.mp3'], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-y', '-ss', Math.max(0, outDur - 28).toFixed(2), '-i', finalMp4, '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', '/app/applet/_tmp_reg_audio_end.mp3'], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-y', '-ss', midXfade1, '-i', finalMp4, '-vframes', '1', '-q:v', '2', '/app/applet/_tmp_reg_xfade1.jpg'], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-y', '-ss', midXfade6, '-i', finalMp4, '-vframes', '1', '-q:v', '2', '/app/applet/_tmp_reg_xfade6.jpg'], { stdio: 'inherit' });
console.log(`Extracted verification samples at t=0..26s, t=${Math.max(0, outDur - 28).toFixed(1)}s..end, xfade1=${midXfade1}s, xfade6=${midXfade6}s.`);

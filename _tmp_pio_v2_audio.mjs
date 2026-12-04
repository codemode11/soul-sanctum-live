import fs from 'fs';
import { execFileSync } from 'child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

fs.mkdirSync('/tmp/pio_v2/tts', { recursive: true });

// Slow, contemplative, unhurried documentary pacing (-16% rate + natural breath pauses)
const SCENES = [
  {
    id: '01_intro',
    padPre: 0.95,
    padPost: 1.20,
    rate: '-16%',
    text: 'In the quiet mountain town of Sahn Joe-vahn-ee Ro-tohn-doh... a humble Capuchin friar became one of the greatest spiritual witnesses of the modern age. Saint Pah-dray Pee-oh of Pee-eh-trel-chee-nah bore the visible wounds of Christ for fifty years... and drew millions of souls back to God.',
  },
  {
    id: '02_early_life',
    padPre: 0.70,
    padPost: 1.15,
    rate: '-15%',
    text: 'Born Frahn-chess-koh For-joh-nay on May twenty-fifth, eighteen eighty-seven, in Pee-eh-trel-chee-nah, Italy... he consecrated himself to God even as a boy. At fifteen, he entered the Capuchin Franciscans. In nineteen ten, he was ordained a priest. And in nineteen sixteen, he arrived at the hillside friary of Sahntah Mah-ree-ah del-lay Graht-see-ay... his home until death.',
  },
  {
    id: '03_stigmata',
    padPre: 0.70,
    padPost: 1.20,
    rate: '-16%',
    text: 'On the morning of September twentieth, nineteen eighteen, while kneeling before the choir crucifix after Mass... Pah-dray Pee-oh was mystically pierced with the five wounds of Christ, on his hands, feet, and side. Examined by independent physicians, including Doctors Luigi Romanelli and Jor-jo Festa... the bleeding lesions resisted every natural explanation, and remained free from infection for fifty years.',
  },
  {
    id: '04_fifty_years_mass',
    padPre: 0.70,
    padPost: 1.20,
    rate: '-16%',
    text: 'For half a century, Pah-dray Pee-oh hid his pierced hands beneath simple brown mittens... uniting his daily agony to the Cross. His celebration of Holy Mass often lasted hours, as witnesses beheld him weep before the altar... radiating a mysterious heavenly fragrance of violets and incense, while offering every pain for the conversion of sinners.',
  },
  {
    id: '05_spiritual_enemies',
    padPre: 0.75,
    padPost: 1.20,
    rate: '-16%',
    text: 'Yet extraordinary holiness provoked fierce opposition. Throughout his life, Pah-dray Pee-oh was visited by spiritual enemies... enduring violent nightly assaults, terrifying apparitions, and relentless temptations in his monastic cell. His brother friars often heard shattering crashes behind his door... yet he stood unshaken in obedience, humility, and the Sign of the Cross.',
  },
  {
    id: '06_rosary_weapon',
    padPre: 0.75,
    padPost: 1.25,
    rate: '-16%',
    text: 'In every spiritual battle, Pah-dray Pee-oh held fast to his unfailing shield... the Holy Rosary. Praying dozens of Rosaries each day, he urged the faithful across the world: Love the Madonna and pray the Rosary... for her Rosary is the weapon against the evils of the world today. Even on his deathbed, the Rosary never left his hands.',
  },
  {
    id: '07_confessional_holiness',
    padPre: 0.70,
    padPost: 1.20,
    rate: '-15%',
    text: 'A profoundly holy man of God, Pah-dray Pee-oh spent ten to fourteen hours a day inside the wooden confessional. Gifted with the charism of reading hearts, he recalled forgotten sins with piercing clarity and tender mercy... transforming hardened skeptics, soldiers, and scholars into weeping penitents reconciled to Christ.',
  },
  {
    id: '08_charity_hospital',
    padPre: 0.70,
    padPost: 1.20,
    rate: '-15%',
    text: 'His holiness bore visible fruit in charity for the suffering. Built through the offerings of the faithful, his great hospital... Kah-sah Sol-lee-eh-vo del-lah Sof-feh-rent-sah, the Home for the Relief of Suffering... opened in nineteen fifty-six, uniting the finest modern medicine with the compassionate love of the Gospel.',
  },
  {
    id: '09_spiritual_influence',
    padPre: 0.75,
    padPost: 1.20,
    rate: '-16%',
    text: 'Pah-dray Pee-oh’s spiritual influence reshaped the twentieth-century Church. He founded worldwide Prayer Groups that still unite millions in Eucharistic adoration and the Rosary. In nineteen forty-seven, a young Polish priest, Father Kah-rol Voy-tee-wah, traveled to make his confession to him. Fifty-five years later, as Pope John Paul the Second, he canonized Pah-dray Pee-oh before hundreds of thousands in Saint Peter’s Square.',
  },
  {
    id: '10_closing',
    padPre: 0.80,
    padPost: 2.60,
    rate: '-17%',
    text: 'On September twenty-third, nineteen sixty-eight... fifty years after receiving the stigmata... his wounds vanished completely without a single scar, and he passed peacefully whispering, Jesus, Mary. His counsel still echoes across the world: Pray, hope, and don’t worry. Worry is useless. God is merciful, and will hear your prayer.',
  },
];

function probeDur(p) {
  return parseFloat(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', p], { encoding: 'utf8' }).trim()
  );
}

function getMeanVolume(p) {
  try {
    const res = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${p}" -af volumedetect -f null - 2>&1 | grep mean_volume`], { encoding: 'utf8' });
    const m = /mean_volume:\s*(-?[0-9.]+)\s*dB/.exec(res);
    return m ? parseFloat(m[1]) : -22.0;
  } catch {
    return -22.0;
  }
}

async function synthClip(sc) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-GB-RyanNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const rawMp3 = `/tmp/pio_v2/tts/${sc.id}_raw.mp3`;
  const { audioStream } = tts.toStream(sc.text, { rate: sc.rate, pitch: '+0Hz' });
  const chunks = [];
  await new Promise((resolve, reject) => {
    audioStream.on('data', (c) => chunks.push(c));
    audioStream.on('end', resolve);
    audioStream.on('error', reject);
  });
  fs.writeFileSync(rawMp3, Buffer.concat(chunks));

  const trimmedWav = `/tmp/pio_v2/tts/${sc.id}_trim.wav`;
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', rawMp3,
    '-af', 'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB:stop_periods=-1:stop_silence=0.15:stop_threshold=-45dB,aresample=48000',
    '-ac', '2', '-ar', '48000', trimmedWav,
  ]);
  const meanDb = getMeanVolume(trimmedWav);
  const gainDb = (-18.5 - meanDb).toFixed(2);
  const leveledWav = `/tmp/pio_v2/tts/${sc.id}.wav`;

  const preMs = Math.round(sc.padPre * 1000);
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', trimmedWav,
    '-af', `highpass=f=85,equalizer=f=260:width_type=o:width=1.2:g=1.4,equalizer=f=3200:width_type=o:width=1.4:g=1.2,volume=${gainDb}dB,alimiter=limit=0.88:level=disabled,adelay=${preMs}|${preMs},apad=pad_dur=${sc.padPost.toFixed(3)}`,
    '-ac', '2', '-ar', '48000', leveledWav,
  ]);
  const dur = probeDur(leveledWav);
  console.log(`Synth ${sc.id}: mean=${meanDb}dB -> gain=${gainDb}dB, dur=${dur.toFixed(3)}s`);
  return dur;
}

const FPS = 24;
const XDUR_FRAMES = 18; // 0.75s extra-silky contemplative crossfade
const XDUR = XDUR_FRAMES / FPS;

const sceneFrameCounts = [];
const clipStarts = [];
let cursorSec = 0;

for (let i = 0; i < SCENES.length; i++) {
  const sc = SCENES[i];
  const dur = await synthClip(sc);
  const frames = Math.ceil(dur * FPS);
  sceneFrameCounts.push(frames);
  clipStarts.push(cursorSec);
  cursorSec += frames / FPS - (i < SCENES.length - 1 ? XDUR : 0);
}

const totalFrames = sceneFrameCounts.reduce((a, b) => a + b, 0) - (SCENES.length - 1) * XDUR_FRAMES;
const totalDur = totalFrames / FPS;
fs.writeFileSync('/tmp/pio_v2/timing.json', JSON.stringify({
  ALL_IDS: SCENES.map((s) => s.id),
  sceneFrameCounts,
  clipStarts,
  totalFrames,
  totalDur,
  XDUR_FRAMES,
  XDUR,
}, null, 2));

console.log(`Total v2 slower timeline: ${totalDur.toFixed(2)}s (${totalFrames} frames)`);

const voiceInputs = [];
const filterParts = [];
for (let i = 0; i < SCENES.length; i++) {
  voiceInputs.push('-i', `/tmp/pio_v2/tts/${SCENES[i].id}.wav`);
  const delayMs = Math.round(clipStarts[i] * 1000);
  filterParts.push(`[${i}:a]adelay=${delayMs}|${delayMs}[v${i}]`);
}
const mixLabels = SCENES.map((_, i) => `[v${i}]`).join('');
filterParts.push(`${mixLabels}amix=inputs=${SCENES.length}:duration=longest:normalize=0,apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)}[voice]`);

execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y',
  ...voiceInputs,
  '-filter_complex', filterParts.join(';'),
  '-map', '[voice]',
  '-ac', '2', '-ar', '48000',
  '/tmp/pio_v2/voice_timeline.wav',
]);

// Constant-power warm sacred organ/strings pad (-33.5 dBFS)
const SR = 48000;
const totalSamples = Math.ceil(totalDur * SR);
const bufL = new Float32Array(totalSamples);
const bufR = new Float32Array(totalSamples);
const chords = [
  [146.83, 220.00, 293.66, 349.23, 440.00],
  [116.54, 174.61, 233.08, 293.66, 349.23],
  [130.81, 196.00, 261.63, 329.63, 392.00],
  [146.83, 220.00, 293.66, 349.23, 440.00],
  [174.61, 220.00, 261.63, 349.23, 440.00],
  [196.00, 233.08, 293.66, 392.00, 466.16],
  [110.00, 164.81, 220.00, 277.18, 329.63],
  [146.83, 220.00, 293.66, 369.99, 440.00],
];
const chordDur = 8.0;
const xfadeSec = 1.6;
function synthChordSample(chord, t, stereoDetune) {
  let sum = 0;
  for (let k = 0; k < chord.length; k++) {
    const f = chord[k] * (1 + stereoDetune * (k % 2 === 0 ? 1 : -1));
    const w = k === 0 ? 0.34 : k === 1 ? 0.24 : k === 2 ? 0.20 : k === 3 ? 0.13 : 0.09;
    sum += w * (
      0.72 * Math.sin(2 * Math.PI * f * t) +
      0.20 * Math.sin(2 * Math.PI * f * 2 * t + 0.3) +
      0.08 * Math.sin(2 * Math.PI * f * 3 * t + 0.7)
    );
  }
  return sum;
}
for (let n = 0; n < totalSamples; n++) {
  const t = n / SR;
  const idx = Math.floor(t / chordDur) % chords.length;
  const nextIdx = (idx + 1) % chords.length;
  const localT = t % chordDur;
  let l = 0, r = 0;
  if (localT > chordDur - xfadeSec) {
    const p = (localT - (chordDur - xfadeSec)) / xfadeSec;
    const gA = Math.cos(p * Math.PI * 0.5);
    const gB = Math.sin(p * Math.PI * 0.5);
    l = gA * synthChordSample(chords[idx], t, 0.0012) + gB * synthChordSample(chords[nextIdx], t, 0.0012);
    r = gA * synthChordSample(chords[idx], t, -0.0012) + gB * synthChordSample(chords[nextIdx], t, -0.0012);
  } else {
    l = synthChordSample(chords[idx], t, 0.0012);
    r = synthChordSample(chords[idx], t, -0.0012);
  }
  let env = 1.0;
  if (t < 1.8) env = t / 1.8;
  else if (t > totalDur - 2.8) env = Math.max(0, (totalDur - t) / 2.8);
  bufL[n] = l * env;
  bufR[n] = r * env;
}
const pcmBuf = Buffer.alloc(totalSamples * 4);
for (let n = 0; n < totalSamples; n++) {
  pcmBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, bufL[n] * 0.25)) * 32767), n * 4);
  pcmBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, bufR[n] * 0.25)) * 32767), n * 4 + 2);
}
const wavHdr = Buffer.alloc(44);
wavHdr.write('RIFF', 0);
wavHdr.writeUInt32LE(36 + pcmBuf.length, 4);
wavHdr.write('WAVEfmt ', 8);
wavHdr.writeUInt32LE(16, 16);
wavHdr.writeUInt16LE(1, 20);
wavHdr.writeUInt16LE(2, 22);
wavHdr.writeUInt32LE(SR, 24);
wavHdr.writeUInt32LE(SR * 4, 28);
wavHdr.writeUInt16LE(4, 32);
wavHdr.writeUInt16LE(16, 34);
wavHdr.write('data', 36);
wavHdr.writeUInt32LE(pcmBuf.length, 40);
fs.writeFileSync('/tmp/pio_v2/pad_raw.wav', Buffer.concat([wavHdr, pcmBuf]));

execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-i', '/tmp/pio_v2/pad_raw.wav',
  '-af', 'lowpass=f=1800,highpass=f=60',
  '-ac', '2', '-ar', '48000', '/tmp/pio_v2/pad_filt.wav',
]);
const padMean = getMeanVolume('/tmp/pio_v2/pad_filt.wav');
const padGain = (-33.5 - padMean).toFixed(2);

execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-i', '/tmp/pio_v2/voice_timeline.wav',
  '-i', '/tmp/pio_v2/pad_filt.wav',
  '-filter_complex', `[1:a]volume=${padGain}dB[bed];[0:a][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[out]`,
  '-map', '[out]',
  '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2',
  '/tmp/pio_v2/master_audio.m4a',
]);

execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-i', '/tmp/pio_v2/master_audio.m4a', '-t', '22',
  '-c:a', 'libmp3lame', '-b:a', '128k', 'public/downloads/_pio_v2_audio_chk.mp3',
]);
console.log('Slower contemplative v2 audio master ready!');

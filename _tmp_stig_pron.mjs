import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'fs';
import { execSync } from 'child_process';

const lines = [
  "Saint Francis of Assisi on Mount La Verna in twelve twenty-four.",
  "Saint Catherine of Siena at the Church of Santa Cristina in Pisa.",
  "Saint Rita of Cascia bore a thorn wound on her forehead.",
  "Saint Gemma Gahl-gah-nee of Look-kah.",
  "Saint Pahdreh Peeoh of Pia-trel-cheena in San Giovanni Rotondo, examined by Doctors Luigi Romanelli and Giorgio Festa.",
  "Saint Veronica Joo-lee-ah-nee, Saint Fow-stee-nah Ko-vahl-skah, and Blessed Anne Catherine Emmerich."
];

fs.mkdirSync('/tmp/stig/pron', { recursive: true });
const files = [];
for (let i = 0; i < lines.length; i++) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-GB-RyanNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(lines[i], { rate: '-16%', pitch: '-2Hz' });
  const chunks = [];
  for await (const chunk of audioStream) chunks.push(chunk);
  const p = `/tmp/stig/pron/p${i}.mp3`;
  fs.writeFileSync(p, Buffer.concat(chunks));
  const clean = `/tmp/stig/pron/c${i}.wav`;
  execSync(`ffmpeg -y -i "${p}" -af "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-48dB,areverse,apad=pad_dur=0.80" -ar 44100 -ac 1 "${clean}"`, { stdio: 'ignore' });
  files.push(clean);
}
fs.writeFileSync('/tmp/stig/pron/list.txt', files.map(f => `file '${f}'`).join('\n'));
execSync(`ffmpeg -y -f concat -safe 0 -i /tmp/stig/pron/list.txt -c:a libmp3lame -b:a 128k public/downloads/_stig_pron.mp3`, { stdio: 'ignore' });
console.log('STIG PRON READY');

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'fs';
import { execSync } from 'child_process';

const lines = [
  "Saint Cecilia, resting beneath the Basilica of Santa Cecilia in Trastevere.",
  "Cardinal Paolo Emilio Sfondrati opened her tomb, and sculptor Stefano Maderno carved her exact posture in marble.",
  "Saint Bernadette Soubirous of Lourdes rests in a crystal reliquary in Nevers, France.",
  "Saint John Vianney, the Cure of Ars, rests in Ars-sur-Formans.",
  "Saint Pahdreh Peeoh of Pia-trel-cheena rests in San Giovanni Rotondo.",
  "Saint Catherine Laboure rests in the Chapel of the Miraculous Medal on the Rue du Bac in Paris.",
  "Saint Rita of Cascia and Saint Francis Xavier."
];

fs.mkdirSync('/tmp/incorr/pron', { recursive: true });
const files = [];
for (let i = 0; i < lines.length; i++) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-GB-RyanNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(lines[i], { rate: '-16%', pitch: '-2Hz' });
  const chunks = [];
  for await (const chunk of audioStream) chunks.push(chunk);
  const p = `/tmp/incorr/pron/p${i}.mp3`;
  fs.writeFileSync(p, Buffer.concat(chunks));
  const clean = `/tmp/incorr/pron/c${i}.wav`;
  execSync(`ffmpeg -y -i "${p}" -af "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-48dB,areverse,apad=pad_dur=0.85" -ar 44100 -ac 1 "${clean}"`, { stdio: 'ignore' });
  files.push(clean);
}
const list = files.map(f => `file '${f}'`).join('\n');
fs.writeFileSync('/tmp/incorr/pron/list.txt', list);
execSync(`ffmpeg -y -f concat -safe 0 -i /tmp/incorr/pron/list.txt -c:a libmp3lame -b:a 128k public/downloads/_incorr_pron.mp3`, { stdio: 'ignore' });
console.log('PRON AUDIT READY');

import { archive } from './archive.ts';
import { buses, layers, midi, rate, readSong, validSong, wav, type Song } from './music.ts';

// Preserve the original storage format. Only musical values cross the file
// boundary, including when a legacy document includes additional properties.
export function cleanSong(song: Song): Song {
  if (!validSong(song)) throw Error('Invalid loop');
  const { bars, bpm, swing, kit, muted } = song;
  return { bars: bars.map((bar) => [...bar]), bpm, swing, kit, muted };
}
export function songText(song: Song) {
  return JSON.stringify(cleanSong(song), null, 2) + '\n';
}
export function parseLoop(raw: string) {
  if (typeof raw !== 'string' || raw.length > 16384) return null;
  try {
    const restored = readSong(JSON.parse(raw.replace(/^\uFEFF/, '')));
    return restored ? cleanSong(restored) : null;
  } catch {
    return null;
  }
}

export function printTapes(song: Song, date = new Date()) {
  const loop = cleanSong(song);
  const { stems, mix } = layers(loop);
  const utf8 = new TextEncoder();
  const files = new Map<string, Uint8Array>();
  for (let i = 0; i < buses.length; i++)
    files.set('LoopDeck/' + buses[i] + '.wav', new Uint8Array(wav(stems[i])));
  files.set('LoopDeck/mix.wav', new Uint8Array(wav(mix)));
  files.set('LoopDeck/pattern.mid', midi(loop));
  files.set('LoopDeck/pattern.json', utf8.encode(songText(loop)));
  const readme = [
    '# Loop Deck',
    '',
    '## Slovensky',
    '',
    'Všetky štyri stopy majú rovnaký začiatok a dĺžku. Spusti ich naraz a nechaj ich bežať v slučke. Podľa diania v hre meň iba hlasitosť.',
    '',
    '1. bed.wav · tri nižšie tóny',
    '2. kick.wav · veľký bubon',
    '3. lead.wav · tri vyššie tóny',
    '4. hat.wav · činel',
    '',
    'V súbore mix.wav je celý mix pri pôvodnej hlasitosti. Pri prehrávaní vrstiev ho vypni. Prázdne alebo stíšené stopy obsahujú ticho. Neodstraňuj ho ani nenormalizuj jednotlivé stopy.',
    '',
    'Na ďalšie úpravy otvor pattern.json v nástroji Loop Deck. V súbore pattern.mid je časovanie a výber tónov pre hudobný editor.',
    '',
    '## English',
    '',
    'Start bed.wav, kick.wav, lead.wav and hat.wav together and loop all four. Adjust only their gains as the game changes. The first file contains the lower voices and the third contains the upper voices.',
    '',
    'Use mix.wav as a separate reference. Playing it alongside the stems doubles the level. An empty or muted part contains silence. Keep its length. Disable automatic trimming, normalisation and fades when importing.',
    '',
    'Open pattern.json in Loop Deck to edit the sequence again. Use pattern.mid for the timing and note events in a DAW.',
    '',
    '## PCM',
    '',
    '44.1 kHz · mono · 16-bit · ' +
      mix.length +
      ' samples · ' +
      (mix.length / rate).toFixed(6) +
      ' s',
    loop.bars.length + ' × 4/4 · ' + loop.bpm + ' BPM · swing ' + loop.swing + '%',
    '',
    '[Loop Deck](https://ivan-beneda.vezen.chatgpt.site/?p=tune)',
    '[Engine examples](https://github.com/Ivan-Beneda/portfolio/blob/main/docs/LOOP-DECK.md)',
    '',
  ].join('\n');
  files.set('LoopDeck/README.md', utf8.encode(readme));
  return archive(files, date, 8);
}

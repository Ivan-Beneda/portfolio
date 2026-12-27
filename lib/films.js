// An alternate cut shares the player with its project, but has its own poster and caption tracks.
export const footage = {
  priehrada: [
    ['priehrada', 'Denná hliadka', 'Day patrol'],
    ['priehrada-night', 'Nočná smena', 'Night Watch'],
  ],
  'snowline-47': [
    ['snowline-47', 'Na hvezdáreň', 'To the observatory'],
    ['snowline-dawn', 'Návrat za svitania', 'Return at dawn'],
    ['snowline-switch', 'Červená výhybka', 'Red Switch'],
  ],
  copperwake: [
    ['copperwake', 'Priama trasa · SK', 'Direct route · SK'],
    ['copperwake-all', 'Všetky svetlá · EN', 'All lights · EN'],
    ['copperwake-whale', 'Cesta veľryby', 'The Whale Trail'],
    ['copperwake-skies', 'Finále · prezrádza dej', 'Finale · spoilers'],
  ],
};

// Larger optional films live at a reviewed commit in the public portfolio.
// Posters, subtitles, gallery previews and the playable game stay first-party.
export const masters = {
  ember: [
    'fbc400a2727822d88b6c0894c4555e4a6409611f',
    13465729,
    'sha256-gCuSYOpNIXvZhK29YaUxd1M1YVcSmwkveMXTRS8My4o=',
  ],
  luna: [
    'fbc400a2727822d88b6c0894c4555e4a6409611f',
    3503842,
    'sha256-ZmgMZZlVhXw2f9NsZ3pFZ2P87isfO7WhMLKd1fNYGW4=',
  ],
};

export function browserFilm(id) {
  const film = Object.hasOwn(masters, id) && masters[id];
  const stem = '/' + id + '.mp4';
  const video = film
    ? 'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + film[0] + '/public' + stem
    : stem;
  return {
    video,
    master: film || null,
    webFilm: true,
    captions: true,
    clip: '/' + id + '-loop.mp4',
  };
}

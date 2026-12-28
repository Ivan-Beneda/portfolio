// Verified playback files shared with the public repository. Amber Circuit
// uses its only recording. The other eight have a higher-resolution option.
const revision = '3e92d47a59da447c68411711d5b2411fe3cba198';
export const smaller = {
  '/copperwake-whale.mp4': [2471302, 'sha256-VppX0G9GAclKNsVLkt/5UDYE1sUhWrX0KXT+w9RgPhA='],
  '/copperwake-all.mp4': [3925180, 'sha256-vUI/6z8ohE2NxnfqMpNZFlLswuEBfOGhfNyMCh8IcyU='],
  '/copperwake-skies.mp4': [4130750, 'sha256-F6rB1oUhNA91zxi5S7hZr+0eb+E6MIIlEgL3RTAyDo0='],
  '/snowline-47.mp4': [6570834, 'sha256-xc0FmYa+R+4cLZDdoFGSb1i0cMxtu8Sju3s8gqndBtA='],
  '/snowline-dawn.mp4': [2726298, 'sha256-uFWJW7WgtuNU2S3fY+rywzvVts86KxGqSrIWIZPk4EQ='],
  '/snowline-switch.mp4': [3043499, 'sha256-dbkv47WIQ8AilbHec8gVXny0o9Jx59mP1HPmtswFSos='],
  '/priehrada-night.mp4': [4494023, 'sha256-HiumCxK4msRKk4EJyGIqexppmBYeQElELVTNajD4eQ4='],
  '/harbor-shift.mp4': [2455709, 'sha256-8fw/FvAr+EIroNoO3Opu1GuHkmR3FsNiAwoszDh+EVE='],
  '/amber-circuit.mp4': [3584750, 'sha256-OlP4AvQnlwvm/HGaealFyUHV0Jj0xDN4qhSO/jFw+jc='],
};

export function smallEdition(path) {
  const match = Object.entries(smaller).find(([name]) => name === path);
  if (!match) return null;
  const [name, [bytes, integrity]] = match;
  return {
    url:
      'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' +
      revision +
      '/public/editions' +
      name,
    file: [revision, bytes, integrity],
  };
}

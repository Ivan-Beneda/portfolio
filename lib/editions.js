// Compact playback files shared with the public repository. Apart from
// the Amber Cup recording, the entries in smaller also offer a larger copy.
// Keep the URL of an unchanged recording stable across catalogue updates.
const collection = '0ca6635239490e431b127d3cdeb32b5f711a146a';
const revisions = {
  '/frame.mp4': '4ef31a00362ce70740dec763577c287bc52b714b',
  '/frame-en.mp4': '4ef31a00362ce70740dec763577c287bc52b714b',
  '/vetrisko-light.mp4': '86b419a0812ce235eb45b3d5ec3e84a270b7a7d1',
  '/medznik.mp4': 'f540464e8bbb18406eb6cdbb8712a59757d0a510',
  '/medznik-en.mp4': 'f540464e8bbb18406eb6cdbb8712a59757d0a510',
  '/amber-endurance.mp4': '2ff50546b8a3f48f000e76be3b8db66c4c62262b',
  '/vetrisko.mp4': '4f355f06cce0203a8748bf45af3c691ed7ff5ce2',
};
export const smaller = {
  '/frame.mp4': [3401958, 'sha256-gy/2Kce/AF/btfrQe7UpN3Q20IsBEX9dEAUdz1DHMYw='],
  '/frame-en.mp4': [3412241, 'sha256-K0x9DDsaETA5/g07nmtwQYWKzl+M4Ksz/GnCPWGJhhc='],
  '/vetrisko-light.mp4': [4286687, 'sha256-Z3fYUyg0yto+KNjnRVTfsMwcbHJTAdcDqzyXfLuuDvc='],
  '/medznik.mp4': [7434247, 'sha256-vJ+nP38RAd9cki6FretZhotGK/fYbKsyb0EHR2O9fws='],
  '/medznik-en.mp4': [7433557, 'sha256-DXmzWGK7wWX9oG+/R44Ijg3nELc0s7R5TelUgLRpkvQ='],
  '/amber-endurance.mp4': [6217588, 'sha256-nTo2w0kFpZJ/9SFjnjLumg5s+OpmljfZbK8VORYHkms='],
  '/vetrisko.mp4': [4313442, 'sha256-P76LVCr79BS3OWz8PTk/gS0sGa56DOhz5NJTj8cgGng='],
  '/priehrada-mail.mp4': [4439177, 'sha256-gmMShUToOTfGQQeecXJN+3D0k+eEF6Oi1g+HDM7AX6k='],
  '/protisvit.mp4': [7197628, 'sha256-NY5E3DG3v7FH7FunjdU9CIMV3o9ENy/fpjVwul0s7mU='],
  '/protisvit-en.mp4': [7194162, 'sha256-UkvA6yTYLXVJHMHN+mUH4HkeHT/Q/bhHalX3HKtj3Ho='],
  '/vetrisko-landing.mp4': [1754332, 'sha256-qGbElzBLSCvbqbF4QaubwxnwT/eXaXH+8acJqhfWslw='],
  '/copperwake.mp4': [4476533, 'sha256-AqhTIMlgG4ZRsUYTYtmIOUNkklI34I/0Mq9XeuLuXMM='],
  '/priehrada.mp4': [5736021, 'sha256-RXAz14sid/F5mDq5682acJG4n1WMfMQaItLdchciYYI='],
  '/sachta.mp4': [4706565, 'sha256-P/aiFHigPa7O2RpAcZyDsyHCSC6nXY36jb2OyoNuntA='],
  '/tideglass.mp4': [3263661, 'sha256-XvlcTkTe2trVqesp36nfwjGTR9eaOL7YicziIjyM3kQ='],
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

// These six screen recordings were published directly at their playback
// resolution. A copy remains in both source trees, with no second encode.
const sourceCommit = '739ab05aaa00e8a150d1a662e3081b8daa44872f';
export const singles = {
  '/economy-limits-en.mp4': [1258447, 'sha256-lhiEgYbmki5DvY65n8N/m44geGJhnFA2Ff93bwXfTdQ='],
  '/economy-limits.mp4': [1251967, 'sha256-uGFvL+5RSr3D6G+dscPwpETB9IGxq/zenUqp1ilea/I='],
  '/montio-reconcile-en.mp4': [1980567, 'sha256-U7269IjQyK0swEGERyXm1o4r+zcFmMgOYOBNlSEGJCM='],
  '/montio-reconcile.mp4': [2045078, 'sha256-9BrNTaoLNLkWebfFbNZ5ylZz2lh9BMAfDFHMqJTQVj4='],
  '/prestup-choice-en.mp4': [1075519, 'sha256-psQCzEd7lTnasNuWZbhe+Ue2kwdtVXqKVi0baeNmdxI='],
  '/prestup-choice.mp4': [1075004, 'sha256-pdL05l0fNOCxY1oz+5VOsLK4gqIsYdJMjrLPwJl4OX4='],
};

export function smallEdition(path) {
  if (typeof path !== 'string') return null;
  if (Object.hasOwn(singles, path)) {
    const [bytes, integrity] = singles[path];
    return {
      url: 'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + sourceCommit + '/public' + path,
      file: [sourceCommit, bytes, integrity],
    };
  }
  const match = Object.entries(smaller).find(([name]) => name === path);
  if (!match) return null;
  const [name, [bytes, integrity]] = match;
  const revision = Object.hasOwn(revisions, name) ? revisions[name] : collection;
  return {
    url:
      'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' +
      revision +
      '/public/editions' +
      name,
    file: [revision, bytes, integrity],
  };
}

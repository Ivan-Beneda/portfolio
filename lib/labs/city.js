// Public additions to the independent Trnava studies.
export const cityProjects = ['minitrnava-lab', 'mestsky-servis', 'rozpocet-trnavy'];
export const townChapters = (t) => [
  [0, t('Mesto detí', 'The city')],
  [3, t('Prihláška', 'Registration')],
  [8, t('QR vstup', 'QR pass')],
  [14, t('Zmena v záhrade', 'Garden shift')],
  [24, t('Výplata', 'Payment')],
  [29, t('Objednávka', 'Lunch order')],
  [37, t('Výdaj jedla', 'Pickup')],
  [42, t('Prehľad rodiča', 'Parent timeline')],
  [47, t('Vyskúšaj si hru', 'Try the game')],
];
export const townNarrative = (t) =>
  t(
    'Neoficiálny model miniTrnavy. Rodič vyberie postavu Líšky, priloží vzor preukazu a vytvorí QR vstup. Líška sa prihlási na mobile a v záhradníctve splní dve úlohy. Z výplaty 30 trniek minie 12 na polievku. Obsluha potvrdí výdaj a rodina vidí čas odchodu. Hudba bez hovoreného slova. QR kódy vo videu otvárajú novú ukážku.',
    'Independent miniTrnava simulation. A parent chooses Fox, attaches a sample card and creates a QR pass. On a phone, Fox checks in and completes two gardening tasks. She spends 12 of her 30 tokens on soup. Staff confirm pickup and the family sees her checkout time. Instrumental music with English subtitles. QR codes in the film open a fresh demo.',
  );
export function cityFile(id, en, t) {
  if (id === 'minitrnava-lab')
    return [
      t('Šesť kariet na tlač', 'Six printable cards'),
      '/Trnky-karty-' + (en ? 'en' : 'sk') + '.pdf',
    ];
  if (id === 'rozpocet-trnavy')
    return [t('Výdavky 2025', '2025 spending (SK)'), '/Trnava-vydavky-2025.pdf'];
  return [
    t('Mestské projekty', 'City projects'),
    en ? '/Ivan-Beneda-Trnava-en.pdf' : '/Ivan-Beneda-Trnava-sk.pdf',
  ];
}

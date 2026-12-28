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
  [47, t('Hlasovanie a fontána', 'Vote and fountain')],
  [52.5, t('Odchod a pohľadnica', 'Checkout and postcard')],
];
export const townNarrative = (t) =>
  t(
    'Líška po vstupe do herného mesta poleje rastlinu a zaseje dvanásť semienok. Za zmenu získa 30 trniek, z nich 12 minie na polievku. Rodič vidí priebeh dňa. Po hlasovaní pribudne na mape fontána a rodine ostane pohľadnica. Video ukazuje dve skutočné okná hry s vymyslenými údajmi a zvukmi úkonov. Vstupný kód zostáva mimo záberu.',
    'After checking in, Fox waters a plant and sows twelve seeds. The shift earns 30 tokens and soup costs 12. A parent follows the timeline. After the vote, a fountain appears on the map and the family keeps a postcard. The video shows two real game windows with fictional data and game sound effects. The admission code stays off screen.',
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

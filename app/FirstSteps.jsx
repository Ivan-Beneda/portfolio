import { ChevronDown } from 'lucide-react';
import { starts } from '../lib/first-steps.js';

// Captions are editorial text. Only key caps and labels need special treatment.
function Action({ text }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((token, i) => {
    if (token.startsWith('**')) return <strong key={i}>{token.slice(2, -2)}</strong>;
    if (token.startsWith('`')) return <kbd key={i}>{token.slice(1, -1)}</kbd>;
    return token;
  });
}

export function FirstSteps({ p, t, en }) {
  const page = starts[p.id]?.[en ? 1 : 0];
  if (!page) return null;
  const title = p.companion?.title;
  return (
    <details className="gameLead" data-for={p.id} key={p.id}>
      <summary>
        <ChevronDown aria-hidden="true" />
        <span>
          <strong>{title || t('Prvé kroky', 'First steps')}</strong>
          <span>{page.goal}</span>
        </span>
        {p.id === 'vetrisko' && <small>{t('Web približne 23 MB', 'Web about 23 MB')}</small>}
      </summary>
      <div>
        {page.setup && (
          <p>
            <Action text={page.setup} />
          </p>
        )}
        {p.id === 'medznik' && (
          <p>
            <strong>
              {t(
                'Nová výprava nahradí uloženú pozíciu. Ak už máš rozohranú hru, vyber Pokračovať.',
                'A new expedition replaces your save. Choose Continue to keep your current journey.',
              )}
            </strong>
          </p>
        )}
        <ol>
          {page.steps.map((text, i) => (
            <li key={i}>
              <Action text={text} />
            </li>
          ))}
        </ol>
        {p.embed && p.guide && (
          <p className="gameControls">
            <strong>{t('Ďalšie tipy', 'More tips')}</strong> <Action text={p.guide} />
          </p>
        )}
      </div>
    </details>
  );
}

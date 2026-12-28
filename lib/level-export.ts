// Self-contained Level Kit export for Godot 4.7. The scene uses only
// validated grid symbols, directions, a bounded index and one boolean.
import { decode } from './crates.ts';
import { toXSB } from './trails.ts';
import { readMoves } from './level-options.ts';

const project = `; Source project for Godot 4.7. Open Main.tscn and press F5.
config_version=5

[application]
config/name="Crate Trail - Level Kit"
run/main_scene="res://Main.tscn"
config/features=PackedStringArray("4.7", "GL Compatibility")

[display]
window/size/viewport_width=1120
window/size/viewport_height=772
window/stretch/mode="disabled"

[input_devices]
pointing/emulate_mouse_from_touch=true

[rendering]
renderer/rendering_method="gl_compatibility"
renderer/rendering_method.mobile="gl_compatibility"
environment/defaults/default_clear_color=Color(0.043, 0.188, 0.176, 1)
`;
const scene = `[gd_scene load_steps=2 format=3]

[ext_resource type="Script" path="res://Depot.gd" id="1_board"]

[node name="Depot" type="Control"]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2
script = ExtResource("1_board")
`;
const manual = `# Lesná dráha · Timber Line

Rozbaľ archív do prázdneho priečinka a v správcovi projektov Godot 4.7 otvor project.godot. Po načítaní grafiky stlač F5. Cieľom je dostať všetky debny na značky s plusom. Hráč smie tlačiť iba jednu debnu naraz.

Unzip into an empty folder. Import project.godot in the Godot 4.7 Project Manager and press F5 after the art has loaded. Push the crates onto the marked squares. You can push only one crate at a time.

| Kláves | Slovensky | English |
| --- | --- | --- |
| WASD, ↑ → ↓ ← | Pohyb a posun debny | Move and push |
| Z, R | Vrátiť ťah, začať odznova | Undo, restart |
| Q, E | Vybrať záznam | Select a recording |
| Space | Prehrať alebo pozastaviť | Watch or pause |
| Esc | Späť k vlastnej hre | Return to your run |
| M | Zapnúť alebo stíšiť zvuk | Toggle sound |
| Tab, Enter | Vybrať a stlačiť tlačidlo | Focus and activate a control |

Ťukni na voľné pole alebo na susednú debnu. Záznam prebieha osobitne, po jeho zavretí sa vrátiš na pôvodné miesto.
Tap an open tile to walk, or tap an adjacent crate to push it. Watching a route preserves your own position.

## Súbory · Files

- Main.tscn keeps the starting grid and recordings in its Inspector. The game checks every recording before offering it. After changing a map, supply matching routes or leave the list empty.
- Freight.gd handles movement and undo. Depot.gd draws the board, generates short impact sounds and fits the controls to the viewport.
- level.xsb and selected.lurd are exchange copies. Reopen them in Level Kit. Each route in routes/ uses lowercase letters for walks and uppercase letters for pushes. The game reads the values embedded in Main.tscn, so a standard Godot export works without additional file filters.
- Progress is held in memory. No account, server or tracking.

## Pôvod · Credits

[Level Kit](https://ivan-beneda.vezen.chatgpt.site/?p=editor) and [Crate Trail](https://ivan-beneda.vezen.chatgpt.site/?p=crates). The yard and pieces were modelled for this project in Blender. AI assistance included code, modelling, layout, sound effects and testing. [Art sources and build scripts](https://github.com/Ivan-Beneda/portfolio/blob/main/docs/TIMBER-LINE.md).

This archive contains a source project. [Godot Engine](https://godotengine.org/license/) is distributed separately under the MIT license. When distributing a compiled game, retain this attribution and review the [engine and third-party notices](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html).
`;

export const assets = {
  'level-kit/Depot.gd': [18402, 'b5e88e67c700ec1990347c2c31694ae1840aef63a3410036276195e5d088018f'],
  'level-kit/Freight.gd': [
    3121,
    '48730dc0e438dd5085e60bda0427f83d658822e3a77ec4d0a42a29dac303980b',
  ],
  'freight/classic.webp': [
    145124,
    '21c4375004bf3183928e583d7db3e30472371dff7b6ccbe6aee622946db302bc',
  ],
  'freight/pieces.webp': [
    310648,
    'af1908ac70585ec58b856832e475e8544ca7345773c2ddbcb36240daf12c4e03',
  ],
} as const;

const utf8 = new TextEncoder();
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  let v = i;
  for (let n = 0; n < 8; n++) v = (v >>> 1) ^ (v & 1 ? 0xedb88320 : 0);
  return v >>> 0;
});
function checksum(data: Uint8Array) {
  let v = 0xffffffff;
  for (const byte of data) v = table[(v ^ byte) & 255] ^ (v >>> 8);
  return (v ^ 0xffffffff) >>> 0;
}

// Stored ZIP entries, with UTF-8 filenames and no data descriptors.
// The art is already WebP. This keeps the packer small and portable.
function archive(entries: Map<string, Uint8Array>, date: Date) {
  const members = [...entries].map(([key, data]) => ({
    name: utf8.encode(key),
    data,
    crc: checksum(data),
  }));
  const size = members.reduce((n, f) => n + 76 + 2 * f.name.length + f.data.length, 22);
  if (size > 4 * 1024 * 1024 || members.length > 256) throw Error('Large package');
  const bytes = new Uint8Array(size);
  const buffer = new DataView(bytes.buffer);
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day =
    ((Math.max(1980, Math.min(2107, date.getFullYear())) - 1980) << 9) |
    ((date.getMonth() + 1) << 5) |
    date.getDate();
  let at = 0;
  const word = (v: number) => {
    buffer.setUint16(at, v, true);
    at += 2;
  };
  const dword = (v: number) => {
    buffer.setUint32(at, v, true);
    at += 4;
  };
  function put(input: Uint8Array) {
    bytes.set(input, at);
    at += input.length;
  }
  function info(f: (typeof members)[number]) {
    word(20);
    word(0x0800);
    word(0);
    word(time);
    word(day);
    dword(f.crc);
    dword(f.data.length);
    dword(f.data.length);
    word(f.name.length);
    word(0);
  }
  const offsets = members.map((member) => {
    const start = at;
    dword(0x04034b50);
    info(member);
    put(member.name);
    put(member.data);
    return start;
  });
  const start = at;
  members.forEach((f, i) => {
    dword(0x02014b50);
    word(20);
    info(f);
    word(0);
    word(0);
    word(0);
    dword(0);
    dword(offsets[i]);
    put(f.name);
  });
  const directory = at - start;
  dword(0x06054b50);
  word(0);
  word(0);
  word(members.length);
  word(members.length);
  dword(directory);
  dword(start);
  word(0);
  if (at !== size) throw Error('Package length');
  return bytes;
}

async function source(name: keyof typeof assets) {
  const result = await fetch('/' + name, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(15000),
  });
  if (!result.ok) throw Error('Source unavailable');
  return new Uint8Array(await result.arrayBuffer());
}

export async function godotPackage(
  map: string,
  solutions: string[],
  selected: number,
  english: boolean,
  load = source,
  date = new Date(),
) {
  const board = decode(map);
  if (
    !board ||
    !solutions.length ||
    solutions.length > 200 ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected >= solutions.length ||
    solutions.some(
      (solution) =>
        typeof solution !== 'string' ||
        !/^[urdlURDL]+$/.test(solution) ||
        readMoves(board, solution) === null,
    )
  )
    throw Error('Invalid map or solution');
  const option = solutions.map((s) => JSON.stringify(s)).join(', ');
  const setup =
    scene +
    'level = "' +
    map +
    '"\nroutes = PackedStringArray(' +
    option +
    ')\nselected = ' +
    selected +
    '\nenglish = ' +
    (english ? 'true' : 'false') +
    '\n';
  const entries = new Map<string, Uint8Array>();
  entries.set('project.godot', utf8.encode(project));
  entries.set('Main.tscn', utf8.encode(setup));
  entries.set('README.md', utf8.encode(manual));
  entries.set('level.xsb', utf8.encode(toXSB(map)));
  entries.set('selected.lurd', utf8.encode(solutions[selected] + '\n'));
  solutions.forEach((s, i) =>
    entries.set('routes/route-' + String(i + 1).padStart(2, '0') + '.lurd', utf8.encode(s + '\n')),
  );
  const names = Object.keys(assets) as (keyof typeof assets)[];
  const files = await Promise.all(
    names.map(async (name) => {
      const bytes = await load(name);
      const data = name.endsWith('.gd')
        ? utf8.encode(
            new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/\r\n/g, '\n'),
          )
        : bytes;
      const [length, hash] = assets[name];
      if (data.length !== length) throw Error('Asset length');
      const digest = await crypto.subtle.digest('SHA-256', data);
      const actual = Array.from(new Uint8Array(digest), (n) =>
        n.toString(16).padStart(2, '0'),
      ).join('');
      if (actual !== hash) throw Error('Asset checksum');
      return data;
    }),
  );
  names.forEach((path, i) => entries.set(path.split('/').pop()!, files[i]));
  return archive(entries, date);
}

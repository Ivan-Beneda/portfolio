# Loop Deck Players 1.0.0

[Otvoriť editor](https://ivan-beneda.vezen.chatgpt.site/?p=tune) · [Open the editor](https://ivan-beneda.vezen.chatgpt.site/?p=tune&lang=en) · [Examples and test results](https://github.com/Ivan-Beneda/portfolio/blob/main/docs/LOOP-DECK.md)

## Po slovensky

Tu sú tri prehrávače pre rovnaký export. Vyber si jeden podľa enginu. V editore spusti **Ostrovy**, vyskúšaj štyri úrovne a zvoľ **Štyri vrstvy · ZIP**. Tento druhý ZIP obsahuje tvoju slučku. Nechaj ho zabalený. Prehrávače načítavajú priamo pôvodný balík.

1. **Unity** · Pridaj [LoopDeckPlayer.cs](Unity/LoopDeckPlayer.cs) do Assets. Export slučky skopíruj ako `Assets/Loop.bytes`. Na nový objekt pridaj `LoopDeckPlayer`. V inšpektore priraď súbor do poľa Bank. Pri zapnutí začne hrať podklad. Po udalosti v hre zavolaj `player.SetLayers(2)`. Scéna potrebuje jeden aktívny AudioListener.
2. **Godot** · Pripoj [loop_deck.gd](Godot/loop_deck.gd) k uzlu AudioStreamPlayer. Balík so slučkou ulož napríklad do `res://audio/Loop.zip` a vyber ho v poli Bank. Skús `$Deck.set_layers(3)` na prehrávači s názvom Deck. Pri exporte hry zahrň aj nezávislé súbory typu `*.zip`.
3. **Unreal Engine** · V C++ projekte použi iba [Plugins/LoopDeck](Unreal/Plugins/LoopDeck). Skopíruj ho do priečinka Plugins, povoľ modul a znova zostav editor. Slučku ulož do `Content/LoopDeck/Loop.zip`. V komponente Loop Deck zavolaj `LoadLoop("Loop")`. Ak vráti true, zavolaj `Start`. Po udalosti vyber `SetLayers(4)`. Do balenia hry zahrň adresár LoopDeck ako UFS.

Pri prechode medzi úrovňami prehrávanie nezastavuj. Postupne sa pridáva bubon, melódia a činel. Stíšený riadok v editore môže nechať vrstvu úplne tichú. K stopám už nepridávaj celý mix. Počas hrania by sa tak tá istá hudba zdvojila.

## In English

This is the source kit. Make a separate audio bank with **Four stems · ZIP** in the editor. Keep the downloaded audio ZIP intact. The engines use the same four layers in order, from the bed alone to the full arrangement. Do the file read once during loading. Start once and change the layer count from 1 to 4 as play progresses.

| Engine | Copy into the game | First run | During play |
| --- | --- | --- | --- |
| Unity 6000.7.1f1 | [Player](Unity/LoopDeckPlayer.cs) and a copy of the audio ZIP named `Assets/Loop.bytes` | Add `LoopDeck.LoopDeckPlayer` to an object. Assign Bank, leave Play On Enable on and check that one AudioListener is active. The output mixer group is optional. | `player.SetLayers(2)` |
| Godot 4.7.2 | [Script](Godot/loop_deck.gd) and the original audio ZIP under `res://` | Attach the script to an AudioStreamPlayer named Deck. Choose Bank and leave Start On Ready on. Include `*.zip` in the non-resource export filter. | `$Deck.set_layers(3)` |
| Unreal Engine 5.9.0 | [Runtime plugin](Unreal/Plugins/LoopDeck) in `Plugins/LoopDeck` of an existing C++ project | Enable the plugin, compile the editor and add a Loop Deck component. Put the bank at `Content/LoopDeck/Loop.zip`. In BeginPlay, call `LoadLoop("Loop")`, branch on success and call `Start`. | `SetLayers(4)` |

For a packaged Unreal game, add `LoopDeck` to **Additional Non-Asset Directories to Package**. The resulting entry under `[/Script/UnrealEd.ProjectPackagingSettings]` is `+DirectoriesToAlwaysStageAsUFS=(Path="LoopDeck")`. Keep the game's own renderer, audio settings and project files. The rest of the [Unreal folder](Unreal) is a dedicated editor test project. The Godot project and [Unity checks](Checks/Unity) are also test-only.

When replacing a bank, stop first in Unity and Unreal. Use `Load` or `LoadLoop`, check the return value and start again. In Godot, `load_bank(path)` resumes a playing stream after a successful change. The player keeps the old stream if decoding fails.

## Check a downloaded bank

Use an unmodified Loop Deck export. From this folder, run the following with Python 3 and a fresh destination name.

~~~sh
python Checks/fixtures.py Loop-Deck-92.zip Fixtures
godot --headless --path Godot --script check.gd -- "/absolute/path/to/Fixtures"
~~~

The [fixture tool](Checks/fixtures.py) checks the stored ZIP, WAV headers, independent sample sums and lengths. It writes one good bank, four reference signals and nine deliberately damaged files into a new test folder. Keep the damaged files outside the game. The [full guide](https://github.com/Ivan-Beneda/portfolio/blob/main/docs/LOOP-DECK.md#repeat-the-engine-checks) covers Windows and Unreal checks.

The source kit contains no audio banks, engine binaries, customer files or account data. Its readers are deliberately limited to this export format. They read samples in memory without extracting member paths. Developed with AI assistance. Tested on Windows on 28 December 2026.

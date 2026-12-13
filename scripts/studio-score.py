"""Render the 48-second score for the studio film. Requires Python 3 and NumPy."""
import argparse
import io
from pathlib import Path
import wave

import numpy as np

RATE = 48_000
TAU = np.pi * 2
LENGTH = 48
BAR = 2.0
# Bass and four upper voices, in MIDI note numbers.
VOICES = {
    'D': (38, 57, 62, 66, 76),
    'G': (31, 55, 62, 71, 74),
    'B': (35, 54, 62, 69, 74),
    'A': (33, 57, 61, 64, 71),
    'E': (40, 55, 62, 67, 71),
    'F': (30, 54, 61, 69, 76),
    'S': (33, 57, 62, 64, 74),
}
CHART = 'DGB AEG BGA GDE BAG FGS BAGS DD'.split()
# Durations are in beats. A dotted figure returns in the last phrase an octave up.
MOTIF = [
    [(0, 74, 1.35), (1.5, 76, .35), (2, 78, .7), (3, 81, .85)],
    [(.5, 83, .4), (1, 81, .7), (2, 79, 1.4)],
    [(0, 78, .8), (1, 74, .6), (2.5, 71, .8)],
    [(.5, 73, .5), (1.5, 76, .6), (2.5, 81, 1)],
    [(0, 79, 1.5), (2, 76, 1.4)],
    [],
    [(0, 71, .6), (1.5, 74, .5), (2.5, 78, .5), (3.5, 81, .4)],
    [(0, 83, 1.75), (2.5, 81, .45), (3, 79, .55)],
    [(0, 76, 1), (2, 73, .4), (2.5, 74, .4), (3, 76, .6)],
    [(0, 79, 1.5), (2, 74, 1.4)],
    [(0, 78, 1.3), (2, 76, .75), (3, 74, .7)],
    [(0, 71, 1.1), (2.5, 67, .9)],
    [(0, 66, 1.55), (2, 71, 1)],
    [(1, 69, 1.75), (3, 73, .6)],
    [(0, 74, 2.3)],
    [(0, 73, .7), (1, 76, .5), (2.5, 78, .55), (3.5, 81, .3)],
    [(0, 79, .7), (1, 74, .55), (2, 83, 1.5)],
    [(0, 81, 1.2), (1.5, 76, .45), (2, 74, 1.3)],
    [(0, 78, 1.35), (1.5, 81, .35), (2, 83, .7), (3, 86, .8)],
    [(0, 85, 1.5), (2, 81, 1.1)],
    [(0, 83, 1.5), (2, 79, .65), (3, 78, .7)],
    [(0, 76, .7), (1.5, 81, .4), (2, 74, 1.5)],
    [(0, 74, 3.2), (1, 81, 2.2), (2, 86, 2.9)],
    [],
]


def time_axis(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def phase(t, key):
    return TAU * 440 * 2 ** ((key - 69) / 12) * t


def render():
    mix = np.zeros((RATE * LENGTH, 2))
    room = np.zeros_like(mix)
    rng = np.random.default_rng(20261213)

    def put(start, signal, gain, pan=0.0, wet=.12):
        at = round(start * RATE)
        end = min(len(mix), at + len(signal))
        if end <= at:
            return
        angle = (1 + pan) * np.pi / 4
        stereo = signal[:end-at, None] * gain * np.array([np.cos(angle), np.sin(angle)])
        mix[at:end] += stereo
        room[at:end] += wet * stereo

    def pad(start, key, gain, pan, hold):
        t = time_axis(hold + .55)
        a = phase(t, key)
        env = np.minimum(1, t / .22) * np.clip(1 - (t - hold + .08) / .63, 0, 1)
        wave1 = np.sin(a) + .36 * np.sin(.996 * a + .2) + .27 * np.sin(2.003 * a)
        put(start, wave1 * env, gain, pan, .18)

    def mallet(start, key, gain, pan):
        t = time_axis(1.05)
        a = phase(t, key)
        env = (1 - np.exp(-370*t)) * np.exp(-5.4*t) * np.clip((1.05-t)*15, 0, 1)
        wood = np.sin(a + 1.2*np.exp(-26*t)*np.sin(2*a)) + .25*np.sin(3.017*a)*np.exp(-17*t)
        put(start, wood * env, gain, pan, .35)

    def lead(start, key, gain, sustain):
        t = time_axis(sustain + .47)
        a = phase(t, key) + .07 * np.sin(TAU * 5.3 * t) * (1 - np.exp(-6*t))
        env = (1 - np.exp(-80*t)) * (.56 + .44*np.exp(-5*t))
        env *= np.clip(1 - (t-sustain) / .47, 0, 1) ** 2
        reed = np.sin(a + .32*np.sin(a)) + .22*np.sin(2.006*a)*np.exp(-3.2*t)
        put(start, reed * env, gain, .08, .35)
        mallet(start, key, .50*gain, -.11)

    def bass(start, key, duration, level):
        t = time_axis(duration)
        a = phase(t, key)
        env = np.minimum(t*70, 1) * np.clip((duration-t)*10, 0, 1) * np.exp(-.9*t)
        put(start, (np.sin(a) + .42*np.sin(a*2) + .17*np.sin(a*3))*env, level, 0, .012)

    def drum(start, strength):
        t = time_axis(.41)
        thud = np.sin(TAU*(50*t + 1.78*(1 - np.exp(-48*t))))
        put(start, thud * np.exp(-13*t) * np.minimum(1,t*900), strength, 0, .015)

    def brush(start, strength, snare=False):
        t = time_axis(.24 if snare else .095)
        n = rng.standard_normal(t.size+1)
        a = (n[1:] + .44*n[:-1]) if snare else np.diff(n)
        sound = (.36*a+.72*np.sin(TAU*190*t)*np.exp(-15*t)) if snare else .31*a
        put(start, sound*np.exp((-28 if snare else -65)*t)*np.minimum(1,t*720),
            strength, -.19 if snare else .34, .17)

    chart = ''.join(CHART)
    assert len(chart) == len(MOTIF) == 24
    for bar, chord in enumerate(chart):
        key, *notes = VOICES[chord]
        start = bar * BAR
        quiet = bar in (3, 4, 9, 12, 13, 14, 21, 22, 23)
        if bar == 23:
            continue
        final = bar == 22
        for i, note in enumerate(notes):
            pad(start, note, .041 if quiet else .036, [-.62, .18, -.07, .64][i], 3.6 if final else BAR)
        bass(start, key, 3.72 if final else 1.96 if quiet else .71, .21)
        if not quiet:
            bass(start+.752, key+12, .23, .114)
            bass(start+1.01, key, .72, .179)
            bass(start+1.752, key+7, .23, .091)
        if not final:
            for j, i in enumerate([0, 1, 2, 1, 3, 2, 1, 2]):
                if quiet and j not in (0, 3, 6):
                    continue
                mallet(start + j*.25 + (j%2)*.009, notes[i], .062 if j%2 else .081,
                       -.42 if (j+bar)%2 else .46)
        for beat, note, hold in MOTIF[bar]:
            lead(start+beat*.5, note, .111 if final else .124, hold*.5)
        if not quiet:
            for i in [0, 2, 3.5] if bar % 3 == 2 else [0, 2]:
                drum(start+i/2, .40 if i == 0 else .30)
            for i in [.506, 1.513]:
                brush(start+i, .18, True)
            for i in range(8):
                brush(start+i*.25 + (i%2)*.012, .04 if i%2 else .016)
        elif bar in (3, 9, 12, 22):
            drum(start, .24)

    for seconds, gain, reverse in [(.086, .34, False), (.142, .24, True), (.375, .66, True),
                                    (.75, .32, False), (1.125, .13, True)]:
        n = round(seconds * RATE)
        mix[n:] += gain * (room[:-n, ::-1] if reverse else room[:-n])
    t = time_axis(LENGTH)
    mix *= (np.minimum(1, t/.032)*np.clip((LENGTH-t)/1.52, 0, 1)**1.35)[:, None]
    mix = np.tanh(mix * 1.55)
    return (mix * 28000).round().astype('<i2').tobytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path)
    target = parser.parse_args().file
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as out:
        out.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        out.writeframes(render())
    with target.open('xb') as f:
        f.write(buf.getvalue())
    assert target.read_bytes() == buf.getvalue()
    print('Stereo score verified', LENGTH, 'seconds')


if __name__ == '__main__':
    main()

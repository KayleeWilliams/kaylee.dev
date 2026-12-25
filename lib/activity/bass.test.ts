import { expect, test } from "bun:test";
import { renderBass } from "./bass";
import { bassLine, clock, DAY_SECONDS, duration, score } from "./score";

test("a busier day raises its note within the same phrase", () => {
  const quiet = score([2, 5, 0, 12, 500]);
  const busy = score([2, 300, 0, 12, 500]);
  expect(busy[1].midi).toBeGreaterThan(quiet[1].midi);
  expect(busy[1].name).not.toBe(quiet[1].name);
  expect(busy[2].name).toBe("Rest");
});

test("a rest keeps its time and can't trigger a slap", () => {
  const line = bassLine(score([2, 0, 500, 0]));
  expect(line.some(({ touch }) => touch === "thumb" || touch === "pop")).toBe(
    false
  );
  expect(line[1].at).toBe(2 * DAY_SECONDS);
  const { left, right } = renderBass([0, 0, 0]);
  expect(left.some(Boolean) || right.some(Boolean)).toBe(false);
});

test("nearby leaps get a single thumb and pop pair", () => {
  const counts = [2, 500, 0, 0, 2, 500, 0, 0, 2, 500, 0];
  const accents = bassLine(score(counts)).filter(
    ({ touch }) => touch === "thumb" || touch === "pop"
  );
  expect(accents.map(({ touch }) => touch)).toEqual(["thumb", "pop"]);
  expect(accents[1].at - accents[0].at).toBeCloseTo(DAY_SECONDS);
});

test("the first 10 ms of a slap stay close to the volume of the string", () => {
  const { left, sampleRate } = renderBass([2, 500, 0, 0]);
  const peak = (samples: Float32Array) => Math.max(...samples.map(Math.abs));
  for (const beat of [0, DAY_SECONDS]) {
    const start = Math.round(beat * sampleRate);
    const attack = start + Math.round(0.01 * sampleRate);
    const end = start + Math.round(0.05 * sampleRate);
    const body = peak(left.subarray(attack, end));
    expect(body).toBeGreaterThan(0);
    // Keep the attack within 2 dB of the next 40 ms.
    expect(peak(left.subarray(start, attack))).toBeLessThan(body * 10 ** 0.1);
  }
});

test("the stereo audio fits the chart clock and fades out without clipping", () => {
  const counts = Array.from({ length: 180 }, (_, i) => (i * 37) % 113);
  const { left, right, sampleRate } = renderBass(counts);
  expect(clock(duration(counts.length))).toBe("0:33");
  for (const channel of [left, right]) {
    expect(channel.length / sampleRate).toBeCloseTo(duration(counts.length), 4);
    expect(channel.some((v) => Math.abs(v) > 0.1)).toBe(true);
    expect(channel.every((v) => Math.abs(v) < 1)).toBe(true);
    expect(channel.at(-1)).toBeCloseTo(0, 5);
  }
});

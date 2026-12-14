import { clock, DAY_SECONDS, duration } from "@/lib/activity/score";
import { createPlayback } from "./playback";

const navigationKey = /^(Arrow|Home|End|Page)/;

export function connectPlot(plot: HTMLElement) {
  const section = plot.closest("section");
  const input = plot.querySelector("input");
  const readout = section?.querySelector<HTMLElement>("[data-summary]");
  const button = section?.querySelector<HTMLButtonElement>(".listen");
  const timer = button?.querySelector(".remaining");
  const bars = [...plot.querySelectorAll("time")];
  if (!(section && input && readout && bars.length)) {
    return;
  }

  const counts: number[] = JSON.parse(plot.dataset.counts ?? "[]");
  const events = new AbortController();
  const { signal } = events;
  const summary = readout.textContent;
  const total = duration(bars.length);
  let selected = -1;
  let hover = -1;
  let playing = false;
  let dragging = false;

  const cursor = (index: number) => {
    input.valueAsNumber = index;
    input.setAttribute("aria-valuetext", bars[index].dataset.readout ?? "");
  };

  // Hover previews a day without moving the playback position.
  const show = (index = -1) => {
    bars[hover]?.removeAttribute("data-selected");
    hover = index;
    bars[hover]?.setAttribute("data-selected", "");
    const inspected = bars[hover] ?? (playing ? undefined : bars[selected]);
    readout.removeAttribute("role");
    readout.textContent = inspected?.dataset.readout ?? summary;
  };

  const setPlaying = (active: boolean) => {
    playing = active;
    section.toggleAttribute("data-playing", active);
    if (button) {
      button.title = `${active ? "Pause" : "Play"} GitHub activity on bass`;
      button.setAttribute("aria-label", button.title);
    }
  };

  const update = (seconds: number | null, active: boolean) => {
    const day =
      seconds === null
        ? -1
        : Math.min(bars.length - 1, Math.floor(seconds / DAY_SECONDS + 1e-8));
    const moved = day !== selected;
    if (moved) {
      bars[selected]?.removeAttribute("data-now");
      selected = day;
      bars[day]?.setAttribute("data-now", "");
    }
    // A focused slider shouldn't announce six different dates per second.
    if (!active || (moved && document.activeElement !== input)) {
      cursor(Math.max(0, day));
    }
    const remaining = clock(total - (seconds ?? 0));
    if (timer && timer.textContent !== remaining) {
      timer.textContent = remaining;
    }
    if (active && playing) {
      return;
    }
    if (active !== playing) {
      setPlaying(active);
    }
    show();
  };

  const available =
    button &&
    typeof AudioContext !== "undefined" &&
    typeof Worker !== "undefined";
  const player = available
    ? createPlayback(counts, update, () => {
        readout.setAttribute("role", "status");
        readout.textContent = "Audio unavailable. Try playing again.";
      })
    : undefined;
  if (button && player) {
    button.hidden = false;
    button.addEventListener("click", player.toggle, { signal });
    input.setAttribute(
      "aria-description",
      "Choose a day with the arrow keys. Press Space to play or pause."
    );
  }
  cursor(player ? 0 : bars.length - 1);
  const seek = (index: number) => {
    if (!player) {
      cursor(index);
      show(index);
      return;
    }
    if (playing) {
      cursor(index);
      show();
    }
    player.seek(index * DAY_SECONDS);
  };
  const dayAt = (x: number) => {
    const { left, width } = input.getBoundingClientRect();
    return Math.min(
      bars.length - 1,
      Math.max(0, Math.floor(((x - left) / width) * bars.length))
    );
  };

  input.addEventListener("input", () => seek(input.valueAsNumber), { signal });
  input.addEventListener(
    "focus",
    () => {
      if (playing) {
        cursor(Math.max(0, selected));
      } else {
        show(input.valueAsNumber);
      }
    },
    { signal }
  );
  input.addEventListener("blur", () => show(), { signal });
  input.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) {
        return;
      }
      event.preventDefault();
      input.setPointerCapture(event.pointerId);
      dragging = true;
      show(dayAt(event.clientX));
    },
    { signal }
  );
  input.addEventListener(
    "pointermove",
    (event) => {
      if (!(event.isPrimary && (dragging || event.pointerType === "mouse"))) {
        return;
      }
      const index = dayAt(event.clientX);
      if (hover !== index) {
        show(index);
      }
    },
    { signal }
  );
  input.addEventListener(
    "pointerleave",
    () => {
      if (!(dragging || input.matches(":focus-visible"))) {
        show();
      }
    },
    { signal }
  );
  input.addEventListener(
    "pointerup",
    (event) => {
      if (!(event.isPrimary && dragging)) {
        return;
      }
      dragging = false;
      input.focus({ preventScroll: true });
      seek(dayAt(event.clientX));
    },
    { signal }
  );
  input.addEventListener(
    "pointercancel",
    () => {
      dragging = false;
      show();
    },
    { signal }
  );
  input.addEventListener(
    "keydown",
    (event) => {
      if (!player) {
        return;
      }
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) {
          player.toggle();
        }
      } else if (event.key === "Escape") {
        player.pause(true);
      } else if (playing && navigationKey.test(event.key)) {
        cursor(Math.max(0, selected));
      }
    },
    { signal }
  );
  function pause() {
    if (playing) {
      player?.pause();
    }
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        pause();
      }
    },
    { signal }
  );
  window.addEventListener("pagehide", pause, { signal });
  return () => {
    events.abort();
    player?.dispose();
    update(null, false);
  };
}

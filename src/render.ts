import { type Palette, type Profile, type RGB, BALANCED, MUTED, risk, riskColor, thresholdRisk, zone } from "./smart-color.ts";

export interface Window {
	/** Short label shown before the bar, e.g. "5h", "7d", "wk". */
	label: string;
	/** Used fraction 0..1. */
	used: number;
	/** Unix seconds when the window resets. Omit for threshold-only gauges. */
	resetsAt?: number;
	/** Window length in seconds. Required with resetsAt. */
	windowSecs?: number;
}

export interface RenderOptions {
	/** Bar cells per window; 0 leaves the bar out. */
	width?: number;
	/** Columns available to `renderLine`. It drops detail until the line fits. */
	maxWidth?: number;
	/** Show the time to reset. Default true. */
	countdown?: boolean;
	palette?: Palette;
	profile?: Profile;
	now?: number; // unix seconds
	color?: boolean; // emit ANSI truecolor
}

const BAR = 10;
/** Below this a bar says less than the countdown it would make room for. */
const MIN_BAR = 4;
const ESC = "\x1b[";
const RST = `${ESC}0m`;
const DIM = `${ESC}2m`;
const fg = ([r, g, b]: RGB) => `${ESC}38;2;${r};${g};${b}m`;

export function elapsedFraction(resetsAt: number, windowSecs: number, now: number): number {
	const e = 1 - (resetsAt - now) / windowSecs;
	return e < 0 ? 0 : e > 1 ? 1 : e;
}

export function formatReset(resetsAt: number, now: number): string {
	let d = Math.max(0, resetsAt - now);
	if (d >= 86400) return `${Math.floor(d / 86400)}d${Math.floor((d % 86400) / 3600)}h`;
	return `${Math.floor(d / 3600)}h${String(Math.floor((d % 3600) / 60)).padStart(2, "0")}m`;
}

/** Render one quota window: `5h ████░░│░░░  42% ● 1h30m` */
export function renderWindow(w: Window, o: RenderOptions = {}): string {
	const width = o.width ?? BAR;
	const pal = o.palette ?? MUTED;
	const prof = o.profile ?? BALANCED;
	const now = o.now ?? Math.floor(Date.now() / 1000);
	const color = o.color ?? true;
	const used = Math.max(0, Math.min(1, w.used));
	const pct = Math.round(used * 100);

	let r: number;
	let tick = -1;
	let glyph = "";
	let reset = "";
	if (w.resetsAt !== undefined && w.windowSecs) {
		const e = elapsedFraction(w.resetsAt, w.windowSecs, now);
		r = risk(used, e, prof);
		tick = Math.min(width - 1, Math.floor(e * width));
		const z = zone(r, prof);
		glyph = z === "warning" || z === "hot" ? " ▲" : " ●";
		if (o.countdown ?? true) reset = ` ${formatReset(w.resetsAt, now)}`;
	} else {
		r = thresholdRisk(used);
	}
	const rgb = riskColor(r, pal);
	const filled = Math.min(width, Math.floor(pct * width / 100));

	let bar = "";
	let cur = "";
	for (let i = 0; i < width; i++) {
		const ch = i === tick ? "│" : i < filled ? "█" : "░";
		if (color) {
			const want = i < filled ? "f" : "e";
			if (want !== cur) {
				bar += want === "f" ? fg(rgb) : DIM;
				cur = want;
			}
		}
		bar += ch;
	}
	const pctStr = `${String(pct).padStart(3)}%${glyph}`;
	const gauge = width > 0 ? `${bar}${color ? RST : ""} ` : "";
	return color ? `${w.label} ${gauge}${fg(rgb)}${pctStr}${RST}${reset}` : `${w.label} ${gauge}${pctStr}${reset}`;
}

/** Cut to `max` columns, keeping every color code so styles still get reset. */
function cut(line: string, max: number): string {
	let left = max;
	return line.split(/(\x1b\[[0-9;]*m)/).map((part) => {
		if (part.startsWith(ESC)) return part;
		const text = part.slice(0, left);
		left -= text.length;
		return text;
	}).join("");
}

/**
 * Render a full line: `<name>  5h …  7d …`. With `maxWidth` it stays on one row:
 * bars shrink first, then countdowns go, then the bars, and only then is text cut.
 */
export function renderLine(name: string, windows: Window[], o: RenderOptions = {}): string {
	const draw = (opts: RenderOptions) => {
		const head = opts.color ?? true ? `${ESC}1m${name}${RST}` : name;
		return [head, ...windows.map((w) => renderWindow(w, opts))].join("  ");
	};
	if (o.maxWidth === undefined) return draw(o);
	for (const countdown of [true, false]) {
		const withoutBars = draw({ ...o, width: 1, countdown, color: false }).length - windows.length;
		const width = Math.min(o.width ?? BAR, Math.floor((o.maxWidth - withoutBars) / windows.length));
		if (width >= MIN_BAR) return draw({ ...o, width, countdown });
	}
	return cut(draw({ ...o, width: 0, countdown: false }), o.maxWidth);
}

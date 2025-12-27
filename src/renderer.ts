import { TimeTask } from "./parser";
import { TimeCircleSettings } from "./settings";

function minutesSinceMidnight(d: Date): number {
	return d.getHours() * 60 + d.getMinutes();
}

function toAngle(minutes: number): number {
	return (minutes / 1440) * Math.PI * 2 - Math.PI / 2;
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
	const x0 = cx + r * Math.cos(a0);
	const y0 = cy + r * Math.sin(a0);
	const x1 = cx + r * Math.cos(a1);
	const y1 = cy + r * Math.sin(a1);
	const large = a1 - a0 > Math.PI ? 1 : 0;

	return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

function resolveEnd(
	task: TimeTask,
	next: TimeTask | undefined,
	minutes: number
): Date {
	if (next) return next.start;
	const d = new Date(task.start);
	d.setMinutes(d.getMinutes() + minutes);
	return d;
}

export function renderCircle(
	el: HTMLElement,
	tasks: TimeTask[],
	settings: TimeCircleSettings,
	onAdd: (date: Date) => void
) {
	const size = 260;
	const r = 100;
	const c = size / 2;

	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
	svg.classList.add("time-circle");

	tasks.forEach((t, i) => {
		const end = resolveEnd(
			t,
			tasks[i + 1],
			settings.defaultDurationMinutes
		);
		const a0 = toAngle(minutesSinceMidnight(t.start));
		const a1 = toAngle(minutesSinceMidnight(end));

		const path = document.createElementNS(svg.namespaceURI, "path");
		path.setAttribute("d", arcPath(c, c, r, a0, a1));
		path.classList.add(t.checked ? "done" : "pending");

		path.addEventListener("click", (e) => {
			e.stopPropagation();
			onAdd(t.start);
		});

		svg.appendChild(path);
	});

	svg.addEventListener("click", (e) => {
		const rect = svg.getBoundingClientRect();
		const x = e.clientX - rect.left - c;
		const y = e.clientY - rect.top - c;
		const angle = Math.atan2(y, x) + Math.PI / 2;
		const minutes = Math.round((angle / (Math.PI * 2)) * 1440);

		const d = new Date();
		d.setHours(0, minutes, 0, 0);
		onAdd(d);
	});

	el.empty();
	el.appendChild(svg);
}

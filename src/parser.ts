export interface TimeTask {
	checked: boolean;
	start: Date;
	label: string;
}

export function parseTasks(source: string): TimeTask[] {
	return source
		.split("\n")
		.map((l) => l.trim())
		.filter((l) => /^- \[[ x]\]/.test(l))
		.map((line) => {
			const checked = line.startsWith("- [x]");
			const parts = line.split(" - ");
			const time = new Date(parts[1]);
			const label = parts.slice(2).join(" - ");

			return { checked, start: time, label };
		})
		.filter((t) => !isNaN(t.start.getTime()))
		.sort((a, b) => a.start.getTime() - b.start.getTime());
}

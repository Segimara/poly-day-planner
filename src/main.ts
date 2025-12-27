import { Plugin, MarkdownPostProcessorContext, TFile } from "obsidian";
import { TimeCircleSettings, DEFAULT_SETTINGS } from "./settings";
import { parseTasks } from "./parser";
import { renderCircle } from "./renderer";
import { TimeCircleSettingTab } from "./settings";
import { AddTaskModal } from "./modal";

export default class TimeCirclePlugin extends Plugin {
	settings: TimeCircleSettings;

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new TimeCircleSettingTab(this.app, this));

		this.registerMarkdownCodeBlockProcessor(
			"time-circle",
			(source, el, ctx) => this.processBlock(source, el, ctx)
		);

		this.registerEvent(
			this.app.vault.on("modify", (file) => {
				if (
					file instanceof TFile &&
					file === this.app.workspace.getActiveFile()
				) {
					this.app.workspace.trigger("markdown-render");
				}
			})
		);
	}

	async processBlock(
		source: string,
		el: HTMLElement,
		ctx: MarkdownPostProcessorContext
	) {
		const tasks = parseTasks(source);
		if (!tasks.length) return;

		renderCircle(el, tasks, this.settings, (date) => {
			new AddTaskModal(this.app, ctx.sourcePath, date).open();
		});
	}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			await this.loadData()
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

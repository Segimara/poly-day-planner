import { App, PluginSettingTab, Setting } from "obsidian";
import TimeCirclePlugin from "./main";

export interface TimeCircleSettings {
	defaultDurationMinutes: number;
	renderMode: "block" | "day";
}

export const DEFAULT_SETTINGS: TimeCircleSettings = {
	defaultDurationMinutes: 30,
	renderMode: "block",
};

export class TimeCircleSettingTab extends PluginSettingTab {
	plugin: TimeCirclePlugin;

	constructor(app: App, plugin: TimeCirclePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Default task duration (minutes)")
			.addText((t) =>
				t
					.setValue(
						String(this.plugin.settings.defaultDurationMinutes)
					)
					.onChange(async (v) => {
						this.plugin.settings.defaultDurationMinutes =
							Number(v) || 30;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl).setName("Render mode").addDropdown((d) =>
			d
				.addOption("block", "Per block")
				.addOption("day", "Per day")
				.setValue(this.plugin.settings.renderMode)
				.onChange(async (v) => {
					this.plugin.settings.renderMode = v as any;
					await this.plugin.saveSettings();
				})
		);
	}
}

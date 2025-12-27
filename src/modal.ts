import { App, Modal, Setting, TFile, Notice } from "obsidian";

export class AddTaskModal extends Modal {
	private text = "";

	constructor(app: App, private path: string, private date: Date) {
		super(app);
	}

	onOpen() {
		this.setTitle("Add task");

		new Setting(this.contentEl)
			.setName("Task description")
			.addText((t) => t.onChange((v) => (this.text = v)));

		new Setting(this.contentEl).addButton((b) =>
			b
				.setButtonText("Add")
				.setCta()
				.onClick(() => this.submit())
		);
	}

	async submit() {
		const file = this.app.vault.getAbstractFileByPath(this.path);
		if (!(file instanceof TFile)) return;

		const content = await this.app.vault.read(file);
		const line = `- [ ] - ${this.date.toISOString().slice(0, 16)} - ${
			this.text
		}`;

		const updated = content.replace(
			/```time-circle([\s\S]*?)```/,
			(match) => match.replace(/```$/, `${line}\n\`\`\``)
		);

		await this.app.vault.modify(file, updated);
		new Notice("Task added");
		this.close();
	}
}

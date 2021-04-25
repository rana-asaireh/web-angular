import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-checkbox-buttons',
	templateUrl: './checkbox-buttons.component.html',
	styleUrls: ['./checkbox-buttons.component.scss'],
})
export class CheckboxButtonsComponent implements OnInit {
	@Input() model: any = {
		option: { label: '', value: true },
	};
	@Output() modelChanged: EventEmitter<any> = new EventEmitter<any>();
	modelKeys: string[] = [];

	constructor() {}

	ngOnInit(): void {
		this.modelKeys = Object.keys(this.model);
	}

	modelChange(selectedKey: any): void {
		if (this.model[selectedKey].value) {
			this.modelKeys.forEach(key => {
				if (key !== selectedKey && this.model[key].value) {
					this.model[key].value = false;
				}
			});
		}
		this.modelChanged.emit(this.model);
	}
}

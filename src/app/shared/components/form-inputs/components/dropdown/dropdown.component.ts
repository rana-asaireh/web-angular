import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';

@Component({
	selector: 'hyr-dropdown',
	templateUrl: './dropdown.component.html',
	styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit {
	menuModel: null;
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dropdownChanged = new EventEmitter<any>();
	@Output() dropdownOpened = new EventEmitter<any>();
	@Output() dropdownCleared = new EventEmitter<any>();
	@Output() dropdownRemove = new EventEmitter<any>();
	@Output() dropdownSearch = new EventEmitter<any>();
	@Output() dropdownScrolledToEnd = new EventEmitter<any>();
	@Input() tagsList: any[] = [];
	@Input() controlName: any;

	constructor() {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
			subLabel: '',
		};
	}

	search(event: any): any {
		this.dropdownSearch.emit({ data: event, input: this.input });
	}

	changed(id: string): void {
		// TODO :: should update dependent components
		this.dropdownChanged.emit({ id, input: this.input });
	}

	remove(id: string): void {
		this.dropdownRemove.emit({ id });
	}

	cleared(id: string): void {
		this.dropdownCleared.emit({ id, input: this.input });
	}

	opened(id: string): void {
		this.dropdownOpened.emit({ id, input: this.input });
	}

	// for tags menu
	addNewTag(name: string): any {
		return name;
	}

	ngOnInit(): void {}
}

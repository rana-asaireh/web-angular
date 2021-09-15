import { Component, EventEmitter, Input, OnInit, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';

@Component({
	selector: 'hyr-dropdown',
	templateUrl: './dropdown.component.html',
	styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit, OnChanges {
	menuModel: null | string = null;
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dropdownChanged = new EventEmitter<any>();
	@Output() dropdownOpened = new EventEmitter<any>();
	@Output() dropdownCleared = new EventEmitter<any>();
	@Output() dropdownRemove = new EventEmitter<any>();
	@Output() dropdownSearch = new EventEmitter<any>();
	@Output() dropdownScrolledToEnd = new EventEmitter<any>();
	@Output() dropdownScrolled = new EventEmitter<any>();
	@Input() tagsList: any[] = [];
	@Input() controlName: any;
	@ViewChild('select') select!: any;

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
			config: {
				// pass current option to populate option item if the selected option not in first page
				currentOption: {},
			},
			subLabel: '',
		};
	}

	searched(event: any): any {
		// scroll all the way up before firing the dropdownSearch event

		const scrollContainer = this.select.element.querySelector('.ng-dropdown-panel-items');
		scrollContainer?.scrollTo({
			left: 0,
			top: 0,
			behavior: 'auto',
		});
		this.dropdownSearch.emit({ data: event, input: this.input });
	}

	changed(id: string): void {
		// TODO :: should update dependent components
		this.dropdownChanged.emit({ id, input: this.input });
	}

	removed(id: string): void {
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

	scrolledToEnd(): void {
		this.dropdownScrolledToEnd.emit({ input: this.input });
	}

	scrolled(event: any): void {
		const scrollContainer = this.select.element.querySelector('.ng-dropdown-panel-items');
		this.dropdownScrolled.emit({ event, input: this.input, scrollContainer });
	}

	ngOnInit(): void {
		// init the value
		if (this.input.value) {
			this.menuModel = this.input.value;
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		// if currentOption property available in config and the current value not available in options list , then will push it
		if (changes.input && changes.input.currentValue.config && changes.input.currentValue.config.currentOption) {
			let currentOptions: any = [];
			if (Array.isArray(changes.input.currentValue.config.currentOption)) {
				currentOptions = changes.input.currentValue.config.currentOption;
			} else {
				currentOptions.push(changes.input.currentValue.config.currentOption);
			}
			currentOptions?.forEach((currentOption: any) => {
				if (!this.input.options?.find((option: any) => option.key === currentOption.key)) {
					this.input.options?.splice(
						0,
						this.input.options.length,
						...this.input.options.concat(currentOptions),
					);
				}
			});
		}
	}
}

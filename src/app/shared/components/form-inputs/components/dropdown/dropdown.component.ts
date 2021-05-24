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
	@Output() dropdownScrolledNearEnd = new EventEmitter<any>();
	@Input() tagsList: any[] = [];
	@Input() controlName: any;
	lastScroll = 0;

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
		// scroll all the way up before firing the dropdownSearch event
		const scrollContainer = document.querySelector('.ng-dropdown-panel-items');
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

	scrolledToEnd(): void {
		this.dropdownScrolledToEnd.emit({ input: this.input });
	}

	scrolled(event: any): void {
		const scrollContainer = document.querySelector('.ng-dropdown-panel-items');
		if (scrollContainer?.scrollTop && scrollContainer?.scrollHeight) {
			if (scrollContainer?.scrollTop < this.lastScroll) {
				// scrolled up, do not fire event
				this.lastScroll = scrollContainer?.scrollTop;
				return;
			}
			this.lastScroll = scrollContainer?.scrollTop;
			if (scrollContainer?.scrollHeight - scrollContainer?.scrollTop <= 370) {
				// here we're somewhere near the end, fire the event
				this.dropdownScrolledNearEnd.emit({ event, input: this.input });
			}
		}
	}

	ngOnInit(): void {}
}

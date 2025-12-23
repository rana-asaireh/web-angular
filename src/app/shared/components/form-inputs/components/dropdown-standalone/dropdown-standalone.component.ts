import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import { formInputSize } from '@shared/models/form-input.model';

@Component({
	selector: 'hyr-dropdown-standalone',
	templateUrl: './dropdown-standalone.component.html',
	styleUrls: ['./dropdown-standalone.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownStandaloneComponent {
	@Input() input!: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() controlName: any;
	@Input() size: formInputSize = 'md';
	@Input() tagsList: any[] = [];

	@Output() dropdownChanged = new EventEmitter<any>();
	@Output() dropdownOpened = new EventEmitter<any>();
	@Output() dropdownCleared = new EventEmitter<any>();
	@Output() dropdownRemove = new EventEmitter<any>();
	@Output() dropdownSearch = new EventEmitter<any>();
	@Output() dropdownScrolledToEnd = new EventEmitter<any>();
	@Output() dropdownScrolled = new EventEmitter<any>();
	@Output() dropdownValueAssignedOnLoad = new EventEmitter<any>();
	@Output() addTag = new EventEmitter<any>();

	onSearchDropDown(event: any): void {
		this.dropdownSearch.emit(event);
	}

	dropdownScrolledToEndUpdated(event: any): void {
		this.dropdownScrolledToEnd.emit(event);
	}
}

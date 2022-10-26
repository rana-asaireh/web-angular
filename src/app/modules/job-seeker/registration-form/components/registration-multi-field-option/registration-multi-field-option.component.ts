import { Component, ContentChild, Output, TemplateRef, EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-registration-multi-field-option',
	templateUrl: './registration-multi-field-option.component.html',
	styleUrls: ['./registration-multi-field-option.component.scss'],
})
export class RegistrationMultiFieldOptionComponent {
	@Output() deleteField = new EventEmitter();
	@ContentChild('fieldTemplate') fieldTemplate!: TemplateRef<any>;
	@ContentChild('levelsTemplate') levelsTemplate!: TemplateRef<any>;

	constructor() {}
}

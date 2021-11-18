import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-form-builder-steps-container',
	templateUrl: './form-builder-steps-container.component.html',
	styleUrls: ['./form-builder-steps-container.component.scss'],
})
export class FormBuilderStepsContainerComponent implements OnInit {
	// TODO:: give a type
	@Input() templateSections: any;
	@Input() activeStepNumber = 1;
	@Input() formStepsNumbers: number[] = [];
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}

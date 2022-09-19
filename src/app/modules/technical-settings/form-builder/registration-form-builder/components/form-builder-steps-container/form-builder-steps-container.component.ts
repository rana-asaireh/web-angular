import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { RegistrationFormStep } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-form-builder-steps-container',
	templateUrl: './form-builder-steps-container.component.html',
	styleUrls: ['./form-builder-steps-container.component.scss'],
})
export class FormBuilderStepsContainerComponent implements OnInit {
	@Input() formSteps: RegistrationFormStep[] = [];
	@Input() formSectionArray!: FormArray;
	@Input() mainRegistrationFormGroup: FormGroup = new FormGroup({});
	@Input() activeStepNumber = 0;
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	@Output() addNewSectionButtonClicked = new EventEmitter<any>();
	@Output() removeSectionClicked = new EventEmitter<any>();
	@Output() removeStepClicked = new EventEmitter<any>();
	@Output() moveUpSectionClicked = new EventEmitter<any>();
	@Output() moveDownSectionClicked = new EventEmitter<any>();
	@Output() sectionUpdated = new EventEmitter<any>();
	@Output() dragStarted = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';

@Component({
	selector: 'hyr-form-builder-step-template',
	templateUrl: './form-builder-step-template.component.html',
	styleUrls: ['./form-builder-step-template.component.scss'],
})
export class FormBuilderStepTemplateComponent implements OnInit {
	// TODO:: give a type
	@Input() formStepSections: any;
	@Input() mainRegistrationFormGroup: FormGroup = new FormGroup({});
	@Input() formSectionArray!: FormArray;
	@Input() activeStepNumber = 1;
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	@Output() addNewSectionButtonClicked = new EventEmitter<any>();
	@Output() removeSectionClicked = new EventEmitter<any>();
	@Output() moveUpSectionClicked = new EventEmitter<any>();
	@Output() moveDownSectionClicked = new EventEmitter<any>();

	sectionTitle: DynamicInput = {
		key: 'sectionTitle',
		label: '',
		placeholder: 'settings.form_builder.section_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			minLength: 2,
		},
		config: {
			hideTopLabel: true,
		},
	};

	constructor(public modalService: NgbModal) {}

	ngOnInit(): void {
		console.log(this.formSectionArray);
	}

	showInputConfigModal(): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.showValidations = true;
	}

	// showSectionConfigModal(): void {
	// 	this.modalService.open(InputBuilderModalComponent, {
	// 		size: 'lg',
	// 		centered: true,
	// 		backdrop: 'static',
	// 	});
	// }
}

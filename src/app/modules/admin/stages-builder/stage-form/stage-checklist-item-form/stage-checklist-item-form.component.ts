import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-stage-checklist-item-form',
	templateUrl: './stage-checklist-item-form.component.html',
	styleUrls: ['./stage-checklist-item-form.component.scss'],
})
export class StageChecklistItemFormComponent implements OnInit {
	@Input() categoryObject: any = {};
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.category_name',
		placeholder: 'settings.stages_builder.enter_category_name',
		validation: {
			required: true,
		},
	});
	documentUpload: InputBase<boolean> = new Checkbox({
		key: 'document',
		label: 'settings.stages_builder.document_upload',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	twoWayUpload: InputBase<boolean> = new Checkbox({
		key: 'twoWayUpload',
		label: 'settings.stages_builder.two_way_upload',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromRecruiter: InputBase<boolean> = new Checkbox({
		key: 'twoWayUpload',
		label: 'settings.stages_builder.recruiter',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromAgency: InputBase<boolean> = new Checkbox({
		key: 'twoWayUpload',
		label: 'settings.stages_builder.agency',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromCandidate: InputBase<boolean> = new Checkbox({
		key: 'twoWayUpload',
		label: 'settings.stages_builder.candidate',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.buildForm();
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.documentUpload,
			this.twoWayUpload,
			this.uploadFromRecruiter,
			this.uploadFromAgency,
			this.uploadFromCandidate,
		]);
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close({
				name: this.form.value.name,
				documentUpload: this.form.value.twoWayUpload,
				twoWayUpload: this.form.value.twoWayUpload,
				uploadFromRecruiter: this.form.value.uploadFromRecruiter,
				uploadFromAgency: this.form.value.uploadFromAgency,
				uploadFromCandidate: this.form.value.uploadFromCandidate,
			});
		}
	}
}

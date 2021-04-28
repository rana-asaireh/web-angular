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
		key: 'documentUpload',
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
		this.form = this.inputsGeneratorService.generateFormGroup([this.name, this.documentUpload]);
	}

	documentUploadUpdated($event: any): void {
		if ($event.control.value) {
			this.form?.addControl(
				this.twoWayUpload.key,
				this.inputsGeneratorService.generateFormControl(this.twoWayUpload),
			);
			this.form?.addControl(
				this.uploadFromRecruiter.key,
				this.inputsGeneratorService.generateFormControl(this.uploadFromRecruiter),
			);
			this.form?.addControl(
				this.uploadFromAgency.key,
				this.inputsGeneratorService.generateFormControl(this.uploadFromAgency),
			);
			this.form?.addControl(
				this.uploadFromCandidate.key,
				this.inputsGeneratorService.generateFormControl(this.uploadFromCandidate),
			);
		} else {
			this.form?.removeControl(this.twoWayUpload.key);
			this.form?.removeControl(this.uploadFromRecruiter.key);
			this.form?.removeControl(this.uploadFromAgency.key);
			this.form?.removeControl(this.uploadFromCandidate.key);
		}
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

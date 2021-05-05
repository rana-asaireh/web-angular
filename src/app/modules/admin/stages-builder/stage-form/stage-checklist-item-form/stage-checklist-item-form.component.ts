import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CheckListItem } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-stage-checklist-item-form',
	templateUrl: './stage-checklist-item-form.component.html',
	styleUrls: ['./stage-checklist-item-form.component.scss'],
})
export class StageChecklistItemFormComponent implements OnInit, OnChanges {
	@Input() itemObject: CheckListItem | null = null;
	@Input() editMode = false;
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.item_name',
		placeholder: 'settings.stages_builder.enter_item_name',
		validation: {
			required: true,
		},
	});
	documentUpload: InputBase<boolean> = new Checkbox({
		key: 'document',
		label: 'settings.stages_builder.document_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	twoWayUpload: InputBase<boolean> = new Checkbox({
		key: 'two_way_upload',
		label: 'settings.stages_builder.two_way_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromRecruiter: InputBase<boolean> = new Checkbox({
		key: 'uploadFromRecruiter',
		label: 'settings.stages_builder.recruiter',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromAgency: InputBase<boolean> = new Checkbox({
		key: 'uploadFromAgency',
		label: 'settings.stages_builder.agency',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromCandidate: InputBase<boolean> = new Checkbox({
		key: 'uploadFromCandidate',
		label: 'settings.stages_builder.candidate',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.buildForm();
		Promise.resolve().then(() => {
			if (this.itemObject) {
				this.form?.patchValue({
					name: this.itemObject.name,
					document: this.itemObject.document,
					two_way_upload: this.itemObject.two_way_upload,
					uploadFromRecruiter: !!this.itemObject.incharge.find(inCharge => inCharge.includes('Recruiter')),
					uploadFromAgency: !!this.itemObject.incharge.find(inCharge => inCharge.includes('Agency')),
					uploadFromCandidate: !!this.itemObject.incharge.find(inCharge => inCharge.includes('Candidate')),
				});
			}
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (this.itemObject && simpleChanges.itemObject?.currentValue) {
			this.form?.patchValue({
				name: this.itemObject.name,
				document: this.itemObject.document,
				two_way_upload: this.itemObject.two_way_upload,
				uploadFromRecruiter: !!this.itemObject.incharge?.find(inCharge => inCharge.includes('Recruiter')),
				uploadFromAgency: !!this.itemObject.incharge?.find(inCharge => inCharge.includes('Agency')),
				uploadFromCandidate: !!this.itemObject.incharge?.find(inCharge => inCharge.includes('Candidate')),
			});
		}
	}

	buildForm(): void {
		if (this.itemObject?.document) {
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.twoWayUpload,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
			]);
		} else {
			this.form = this.inputsGeneratorService.generateFormGroup([this.name, this.documentUpload]);
		}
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

	/* inChargeCheckBoxUpdated(): void {
		const formValue = this.form?.value;
		if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromAgency.key]) {
			this.form?.get(this.uploadFromCandidate.key)?.disable();
		} else if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromCandidate.key]) {
			this.form?.get(this.uploadFromAgency.key)?.disable();
		} else if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
			this.form?.get(this.uploadFromRecruiter.key)?.disable();
		} else {
			this.form?.get(this.uploadFromCandidate.key)?.enable();
			this.form?.get(this.uploadFromAgency.key)?.enable();
			this.form?.get(this.uploadFromRecruiter.key)?.enable();
		}
	}
 */
	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close({
				name: this.form.value.name,
				document: !!this.form.value.document,
				two_way_upload: !!this.form.value.two_way_upload,
				incharge: this.getInCharge(this.form.value),
			});
		}
	}

	getInCharge(checkListItem: any): string[] {
		const inCharge = [];
		if (checkListItem.uploadFromRecruiter) {
			inCharge.push('Recruiter');
		}
		if (checkListItem.uploadFromAgency) {
			inCharge.push('Agency');
		}
		if (checkListItem.uploadFromCandidate) {
			inCharge.push('Candidate');
		}
		return inCharge;
	}
}

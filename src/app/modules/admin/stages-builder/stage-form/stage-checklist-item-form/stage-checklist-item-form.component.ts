import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { IN_CHARGE } from '@shared/constants';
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
	inChargeRequiredError = false;
	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.buildForm();
		Promise.resolve().then(() => {
			if (this.itemObject) {
				this.fillFormWithCheckListItem(this.itemObject);
			}
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (this.itemObject && simpleChanges.itemObject?.currentValue) {
			this.fillFormWithCheckListItem(this.itemObject);
		}
	}

	fillFormWithCheckListItem(itemObject: CheckListItem): void {
		this.form?.patchValue({
			name: itemObject.name,
			document: itemObject.document,
			two_way_upload: itemObject.two_way_upload,
			uploadFromRecruiter: !!itemObject.incharge.find(inCharge => inCharge.includes('Recruiter')),
			uploadFromAgency: !!itemObject.incharge.find(inCharge => inCharge.includes('Agency')),
			uploadFromCandidate: !!itemObject.incharge.find(inCharge => inCharge.includes('Candidate')),
		});
		this.twoWayUploadChanged();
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
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
			]);
		}
	}

	documentUploadUpdated($event: any): void {
		if ($event.control.value) {
			this.form?.addControl(
				this.twoWayUpload.key,
				this.inputsGeneratorService.generateFormControl(this.twoWayUpload),
			);
		} else {
			this.form?.removeControl(this.twoWayUpload.key);
		}
		this.inChargeCheckBoxUpdated();
	}

	twoWayUploadChanged(): void {
		const formValue = this.form?.getRawValue();
		if (formValue[this.twoWayUpload.key]) {
			// we need to check recruiter by default, and uncheck others, and disable recruiter
			this.form?.get(this.uploadFromRecruiter.key)?.disable();
			this.form?.patchValue({
				[this.uploadFromRecruiter.key]: true,
			});
			// uncheck candidate if all checked
			if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.patchValue({
					[this.uploadFromCandidate.key]: false,
				});
			}
		}
		this.inChargeCheckBoxUpdated();
	}

	inChargeCheckBoxUpdated(): void {
		const formValue = this.form?.getRawValue();
		// enable if not two way uploads
		if (!formValue[this.twoWayUpload.key]) {
			this.form?.get(this.uploadFromRecruiter.key)?.enable();
		}
		this.form?.get(this.uploadFromAgency.key)?.enable();
		this.form?.get(this.uploadFromCandidate.key)?.enable();
		if (formValue[this.twoWayUpload.key]) {
			if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromAgency.key]) {
				this.form?.get(this.uploadFromCandidate.key)?.disable();
			} else if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromAgency.key)?.disable();
			} else if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromRecruiter.key)?.disable();
			}
		}
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		this.inChargeRequiredError = !this.isInChargeValid();
		if (this.form?.valid && !this.inChargeRequiredError) {
			const formValue = this.form.getRawValue();
			this.modal.close({
				_id: this.itemObject?._id,
				name: formValue.name,
				document: !!formValue.document,
				two_way_upload: !!formValue.two_way_upload,
				incharge: this.getInCharge(formValue),
			});
		}
	}

	isInChargeValid(): boolean {
		const incharge = this.getInCharge(this.form?.getRawValue());
		// if we have two way upload checked, then we need it to be exactly two incharge
		if (incharge && this.form?.getRawValue()[this.twoWayUpload.key]) {
			return incharge.length === 2;
		}
		// else one incharge at least required
		return !!incharge.length;
	}

	getInCharge(checkListItem: any): string[] {
		const inCharge = [];
		if (checkListItem.uploadFromRecruiter) {
			inCharge.push(IN_CHARGE.RECRUITER);
		}
		if (checkListItem.uploadFromAgency) {
			inCharge.push(IN_CHARGE.AGENCY);
		}
		if (checkListItem.uploadFromCandidate) {
			inCharge.push(IN_CHARGE.CANDIDATE);
		}
		return inCharge;
	}
}

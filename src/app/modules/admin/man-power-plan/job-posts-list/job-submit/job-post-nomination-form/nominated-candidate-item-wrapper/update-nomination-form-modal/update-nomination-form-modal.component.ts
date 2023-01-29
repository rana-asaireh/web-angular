import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DOC_EXTENSIONS, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';

@Component({
	selector: 'hyr-update-nomination-form-modal',
	templateUrl: './update-nomination-form-modal.component.html',
	styleUrls: ['./update-nomination-form-modal.component.scss'],
})
export class UpdateNominationFormModalComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	formGroup: FormGroup = new FormGroup({});
	schemas: InputBase<string>[] = [
		new TextBox({
			key: 'first_name',
			value: '',
			label: 'man_power_plan.first_name',
			validation: {
				required: true,
			},
		}),
		new TextBox({
			key: 'last_name',
			value: '',
			label: 'man_power_plan.last_name',
			validation: {
				required: true,
			},
		}),
		new PhoneInput({
			key: 'phone_number',
			type: 'phone-input',
			label: 'man_power_plan.phone_number',
			value: '',
			validation: { required: true },
		}),
		new TextBox({
			key: 'email',
			type: 'email',
			label: 'man_power_plan.email',
			validation: { required: true },
		}),
		new FileUpload({
			key: 'cv',
			label: '',
			value: '',
			config: {
				hideTopLabel: true,
				accept: '.pdf,.doc,.docx',
				extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
				icon: 'upload_file',
				classes: 'text-primary fs-40',
				mainHint: 'man_power_plan.upload_cv',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
				disableDeleteButton: false,
				showPreviewContainer: true,
			},
		}),
	];

	constructor(private inputsGeneratorService: InputsGeneratorService, public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGeneratorService.generateFormGroup(this.schemas);
		this.initFormValues();
	}

	initFormValues(): void {
		this.schemas.forEach(item => {
			item.value = this.nominatedCandidate?.[item.key];
			this.formGroup.controls?.[item.key].patchValue(this.nominatedCandidate?.[item.key]);
			if (item.key === 'email' && this.nominatedCandidate.invited) {
				item.config = { ...item.config, isReadOnly: true };
			}
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.value) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}

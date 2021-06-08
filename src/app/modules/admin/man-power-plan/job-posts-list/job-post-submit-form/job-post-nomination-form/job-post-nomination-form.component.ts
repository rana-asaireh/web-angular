import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-job-post-nomination-form',
	templateUrl: './job-post-nomination-form.component.html',
	styleUrls: ['./job-post-nomination-form.component.scss'],
})
export class JobPostNominationFormComponent implements OnInit, OnChanges {
	@Input() form: FormGroup = new FormGroup({});
	@Input() formInitialValue: any;
	nominatedCandidatesInitialValue: any;
	nominatedCandidatesFormArray: FormArray = new FormArray([]);
	schemas: InputBase<string>[] = [
		new TextBox({
			key: 'first_name',
			value: '',
			label: 'man_power_plan.first_name',
			validation: {
				required: false,
			},
		}),
		new TextBox({
			key: 'last_name',
			value: '',
			label: 'man_power_plan.last_name',
			validation: {
				required: false,
			},
		}),
		new PhoneInput({
			key: 'phone_number',
			type: 'phone-input',
			label: 'man_power_plan.phone_number',
			value: '',
			validation: { required: false },
		}),
		new TextBox({
			key: 'email',
			type: 'email',
			label: 'man_power_plan.email',
			validation: { required: false },
		}),
		new FileUpload({
			key: 'cv',
			label: '',
			value: '',
			config: {
				hideTopLabel: true,
				accept: '.pdf',
				icon: 'upload_file',
				classes: 'text-primary fs-40',
				mainHint: 'man_power_plan.upload_cv',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
			},
			validation: { required: false },
		}),
	];

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initNominatedCandidatesFormArray();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.formInitialValue && this.formInitialValue && this.formInitialValue.nominated_candidates.length) {
			console.log(this.formInitialValue.nominated_candidates);
			this.formInitialValue.nominated_candidates.forEach((nominatedCandidateFormValue: any) => {
				this.addNewNominateCandidateForm(nominatedCandidateFormValue);
			});
		}
	}

	initNominatedCandidatesFormArray(): void {
		this.form.addControl('nominated_candidates', this.nominatedCandidatesFormArray);
		// this.addNewNominateCandidateForm();
	}

	addNewNominateCandidateForm(formValue?: any): void {
		const formGroup = this.inputGeneratorService.generateFormGroup(this.schemas);
		if (formValue) {
			formGroup.patchValue(formValue);
		}
		this.nominatedCandidatesFormArray.push(formGroup);
	}

	removeNominateCandidateForm(index: number): void {
		this.nominatedCandidatesFormArray.removeAt(index);
	}

	inputUpdated(event: any, nominatedCandidateFormGroup: FormGroup): void {
		console.log(event);
		console.log(nominatedCandidateFormGroup);
	}

	fileRemoved(event: any): void {
		console.log(event);
	}
}

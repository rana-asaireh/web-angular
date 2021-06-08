import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';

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
				accept: '.pdf',
				icon: 'upload_file',
				classes: 'text-primary fs-40',
				mainHint: 'man_power_plan.upload_cv',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
				disableDeleteButton: false,
			},
			validation: { required: true },
		}),
	];

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		public modalService: NgbModal,
		private translateService: TranslateService,
	) {}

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
	}

	addNewNominateCandidateForm(formValue?: any): void {
		const formGroup = this.inputGeneratorService.generateFormGroup(this.schemas);
		if (formValue) {
			const cvSchema = this.schemas.find(schema => schema.key === 'cv');
			if (cvSchema && cvSchema.config) {
				cvSchema.value = formValue.cv;
				cvSchema.config.disableDeleteButton = true;
			}
			formGroup.patchValue(formValue);
			formGroup.disable();
		}
		this.nominatedCandidatesFormArray.push(formGroup);
	}

	removeNominateCandidateForm(index: number): void {
		console.log(this.nominatedCandidatesFormArray.at(index));
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('man_power_plan.remove_nominee_confirmation');
		modal.result
			.then(
				() => {
					this.nominatedCandidatesFormArray.removeAt(index);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	inputUpdated(event: any, nominatedCandidateFormGroup: FormGroup): void {
		console.log(event);
		console.log(nominatedCandidateFormGroup);
	}

	fileRemoved(event: any): void {
		console.log(event);
	}
}

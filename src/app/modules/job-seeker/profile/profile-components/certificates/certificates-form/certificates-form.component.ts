import { ProfileCertificate } from '@shared/models/profile.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup, FormBuilder, FormArray } from '@angular/forms';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { PDF_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-certificates-form',
	templateUrl: './certificates-form.component.html',
	styleUrls: ['./certificates-form.component.scss'],
})
export class CertificatesFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() sectionData: { value: ProfileCertificate[] } | undefined;
	@Input() extendedFields: DynamicInput[] = [];
	startDates: InputBase<string>[] = [];
	endDates: InputBase<string>[] = [];
	documentLink = {
		name: '',
		link: '',
	};
	startDate: InputBase<string> = new Datepicker({
		key: 'start_date',
		label: 'job_seeker.start_date',
		value: '',
		type: 'date',
		validation: {
			required: true,
		},
	});
	endDate: InputBase<string> = new Datepicker({
		key: 'end_date',
		label: 'job_seeker.end_date',
		value: '',
		type: 'date',
		validation: {
			required: true,
		},
	});

	certificateName: InputBase<string> = new TextBox({
		key: 'certificate',
		type: 'text',
		label: 'job_seeker.certificate',
		validation: { required: true },
	});
	instituteName: InputBase<string> = new TextBox({
		key: 'institute_name',
		type: 'text',
		label: 'job_seeker.institute_name',
		validation: { required: true },
	});

	document: InputBase<string> = new FileUpload({
		key: 'document',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			showPreviewContainer: true,
			accept: '.pdf',
			extensions: PDF_EXTENSIONS,
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.document',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
		},
		validation: { required: true },
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.ref.detectChanges();
		if (this.sectionData && this.sectionData.value) {
			const value = this.sectionData.value.map((item: any) => {
				this.addNewForm(item.start_date, item.end_date);

				return {
					...item,
					start_date: generateDateObject(item.start_date),
					end_date: generateDateObject(item.end_date),
				};
			});
			this.ref.detectChanges();
			this.formGroup.get('certificates')?.patchValue(value);
		} else {
			this.addNewForm();
		}
	}

	initializeForm(): void {
		this.formGroup.addControl('certificates', this.fb.array([]));
	}

	// get certificates group control
	get certificatesForms(): FormArray {
		return this.formGroup.get('certificates') as FormArray;
	}

	certificatesFormGroup(index: number): FormGroup {
		return this.certificatesForms.controls[index] as FormGroup;
	}

	addNewForm(startDateString?: string, endDateString?: string): void {
		const startDate = startDateString ? new Date(startDateString) : new Date();
		const endDate = endDateString ? new Date(endDateString) : new Date();
		startDate.setDate(startDate.getDate() + 1);
		endDate.setDate(endDateString ? endDate.getDate() - 1 : endDate.getDate());

		this.startDates.push({
			...this.startDate,
			validation: {
				...this.startDate.validation,
				max: generateDateObject(endDate),
			},
		});

		this.endDates.push({
			...this.endDate,
			value: generateDateObject(startDate),
			validation: { ...this.endDate.validation, min: generateDateObject(startDate) },
		});
		this.certificatesForms.push(this.generateNewGroup());
	}

	generateNewGroup(): FormGroup {
		return new FormGroup({
			start_date: this.inputsGenerator.generateFormControl(this.startDate),
			end_date: this.inputsGenerator.generateFormControl(this.endDate),
			institute_name: this.inputsGenerator.generateFormControl(this.instituteName),
			certificate: this.inputsGenerator.generateFormControl(this.certificateName),
			document: this.inputsGenerator.generateFormControl(this.document),
		});
	}

	removeCertificate(index: number): void {
		this.certificatesForms.removeAt(index);
		this.startDates.splice(index, 1);
		this.endDates.splice(index, 1);
	}

	dateUpdated(event: any, index: number): void {
		const date = new Date(fromNgbDateToDate(event.date));
		// update min max for start / end dates
		if (event.input.key === 'start_date') {
			date.setDate(date.getDate() + 2);
			this.endDates[index].validation = { min: generateDateObject(date) };
		} else if (event.input.key === 'end_date') {
			date.setDate(date.getDate());
			this.startDates[index].validation = { max: generateDateObject(date) };
		}
	}

	// for populate dynamic fields
	getInputData(field: DynamicInput, formGroupIndex: number): DynamicInput {
		if (this.sectionData?.value?.[formGroupIndex]?.[field.key]?._id) {
			field.value = this.sectionData?.value?.[formGroupIndex]?.[field.key]?._id;
			field.answer = [this.sectionData?.value?.[formGroupIndex]?.[field.key]?._id];
			this.formGroup.patchValue({ [field.key]: this.sectionData?.value?.[formGroupIndex]?.[field.key]?._id });
		} else {
			field.value = this.sectionData?.value?.[formGroupIndex]?.[field.key];
			field.answer = this.sectionData?.value?.[formGroupIndex]?.[field.key];
		}

		return field;
	}
}

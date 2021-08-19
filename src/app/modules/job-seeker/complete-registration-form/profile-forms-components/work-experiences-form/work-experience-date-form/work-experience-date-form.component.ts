import { AfterViewInit, Component, Input, OnChanges, OnInit } from '@angular/core';
import { SchemaGeneratorService } from '../../../services/schema-generator.service';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { CompleteRegistrationFormService } from '../../../services/complete-registration-form.service';

@Component({
	selector: 'hyr-work-experience-date-form',
	templateUrl: './work-experience-date-form.component.html',
	styleUrls: ['./work-experience-date-form.component.scss'],
})
export class WorkExperienceDateFormComponent implements OnInit, AfterViewInit, OnChanges {
	constructor(
		private schemaGeneratorService: SchemaGeneratorService,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	@Input() form!: FormGroup;
	@Input() workExperiencesForms!: FormArray;
	@Input() startDateValue!: NgbDate;
	@Input() endDateValue!: NgbDate;
	@Input() fieldsList: any;
	@Input() currentlyWorking = this.schemaGeneratorService.generateSchema('currently_working');
	@Input() index = 0;
	startDateInputSchema = this.schemaGeneratorService.generateSchema('start_date');
	endDateInputSchema = this.schemaGeneratorService.generateSchema('end_date');

	ngOnInit(): void {
		this.initDatesSchema();
	}

	initDatesSchema(): void {
		let startDate = {};
		if (this.completeRegistrationFormService.getFieldValidation('start_date', this.fieldsList).exists) {
			startDate = {
				year: new Date().getFullYear(),
				month: new Date().getMonth() + 1,
				day: new Date().getDate() - 2,
			};
		}

		this.startDateInputSchema = this.schemaGeneratorService.generateSchema(
			'start_date',
			this.completeRegistrationFormService.getFieldValidation('start_date', this.fieldsList).exists || false,
			startDate,
		);
		this.endDateInputSchema = this.schemaGeneratorService.generateSchema(
			'end_date',
			this.completeRegistrationFormService.getFieldValidation('end_date', this.fieldsList).exists || false,
			this.completeRegistrationFormService.getFieldValidation('start_date', this.fieldsList).exists
				? generateDateObject(new Date())
				: {},
		);
	}

	ngOnChanges(): void {
		this.validateDates();
	}

	ngAfterViewInit(): void {
		this.validateDates();
	}

	validateDates(): void {
		if (this.startDateInputSchema.validation && !isNaN(this.endDateValue.day)) {
			const endDate = new Date(fromNgbDateToDate(this.endDateValue));
			endDate.setDate(endDate.getDate());
			this.startDateInputSchema.validation.max = generateDateObject(endDate);
		}

		if (this.endDateInputSchema.validation && !isNaN(this.endDateValue.day)) {
			const startDate = new Date(fromNgbDateToDate(this.startDateValue));
			startDate.setDate(startDate.getDate() + 2);
			this.endDateInputSchema.validation.min = generateDateObject(startDate);
		}
	}

	workExperiencesFormGroup(index: number): FormGroup {
		return this.workExperiencesForms.controls[index] as FormGroup;
	}

	dateUpdated(event: any): void {
		const date = new Date(fromNgbDateToDate(event.date));

		// update min max for start / end dates
		if (event.input.key === 'start_date') {
			date.setDate(date.getDate() + 2);
			if (this.endDateInputSchema.validation) {
				this.endDateInputSchema.validation.min = generateDateObject(date);
				this.endDateInputSchema.validation.max = generateDateObject(new Date());
			}
		} else if (event.input.key === 'end_date') {
			date.setDate(date.getDate());
			this.startDateInputSchema.validation = { max: generateDateObject(date) };
		}
	}

	currentlyWorkingUpdated(index: number): void {
		if (this.workExperiencesFormGroup(index).controls.currently_working.value) {
			// fill end date value with date of today
			this.workExperiencesFormGroup(index).controls.end_date.patchValue({
				year: new Date().getFullYear(),
				month: new Date().getMonth() + 1,
				day: new Date().getDate(),
			});

			// add max validation to start date
			if (this.startDateInputSchema && this.startDateInputSchema.validation) {
				this.startDateInputSchema.validation.max = {
					year: new Date().getFullYear(),
					month: new Date().getMonth() + 1,
					day: new Date().getDate() - 1,
				};
			}

			// add max validation to end date
			if (this.endDateInputSchema && this.endDateInputSchema.validation) {
				this.endDateInputSchema.validation.max = {
					year: new Date().getFullYear(),
					month: new Date().getMonth() + 1,
					day: new Date().getDate(),
				};
			}
		} else {
			// if current working changed to false for a default experience, change experience to false and find another current working experience and set it to default
			if (this.workExperiencesFormGroup(index).controls.default.value) {
				const currentlyWorkingForm = this.workExperiencesForms.controls.find(
					(item: AbstractControl) => item.get('currently_working')?.value,
				);
				currentlyWorkingForm?.get('default')?.patchValue(true);
			}
			this.workExperiencesFormGroup(index).controls.default.patchValue(false);
		}
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}

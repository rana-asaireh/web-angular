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
		const previousDate = new Date();
		previousDate.setDate(previousDate.getDate() - 1);
		this.startDateInputSchema = this.schemaGeneratorService.generateSchema(
			'start_date',
			this.completeRegistrationFormService.getFieldValidation('start_date', this.fieldsList).exists || false,
			{
				year: previousDate.getFullYear(),
				month: previousDate.getMonth() + 1,
				day: previousDate.getDate(),
			},
		);
		this.endDateInputSchema = this.schemaGeneratorService.generateSchema(
			'end_date',
			this.completeRegistrationFormService.getFieldValidation('end_date', this.fieldsList).exists || true,
			generateDateObject(new Date()),
		);
	}

	ngOnChanges(): void {
		this.validateDates();
	}

	ngAfterViewInit(): void {
		this.validateDates();
	}

	validateDates(): void {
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
		}
	}

	currentlyWorkingUpdated(index: number): void {
		if (this.workExperiencesFormGroup(index).controls.currently_working.value) {
			const currentDate = new Date();
			const previousDate = new Date();
			previousDate.setDate(previousDate.getDate() - 1);
			// fill end date value with date of today
			this.workExperiencesFormGroup(index).controls.end_date.patchValue({
				year: currentDate.getFullYear(),
				month: currentDate.getMonth() + 1,
				day: currentDate.getDate(),
			});

			// add max validation to start date
			if (this.startDateInputSchema && this.startDateInputSchema.validation) {
				this.startDateInputSchema.validation.max = {
					year: previousDate.getFullYear(),
					month: previousDate.getMonth() + 1,
					day: previousDate.getDate(),
				};
			}

			// add max validation to end date
			if (this.endDateInputSchema && this.endDateInputSchema.validation) {
				this.endDateInputSchema.validation.max = {
					year: currentDate.getFullYear(),
					month: currentDate.getMonth() + 1,
					day: currentDate.getDate(),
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

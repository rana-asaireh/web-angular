import { Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	IMAGE_EXTENSIONS,
	INPUT_BUILDER_TYPES,
} from '@shared/constants/inputs';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { generateDateObject } from '@shared/utilities/dates';
import { CareerFairEventsService } from '../services/career-fair-events.service';

@Component({
	selector: 'hyr-career-fair-events-form',
	templateUrl: './career-fair-events-form.component.html',
	styleUrls: ['./career-fair-events-form.component.scss'],
})
export class CareerFairEventsFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	id?: string;
	isUploading = false;
	isSubmittingForm = false;
	imageInput: DynamicInput = {
		key: 'image',
		label: 'career_fair_events.event_image',
		type: INPUT_BUILDER_TYPES.UPLOAD,
		config: {
			mainHint: 'career_fair_events.job_image',
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
			hideTopLabel: true,
			icon: 'ri-user-line',
			classes: 'text-primary fs-40',
		},
	};
	jobTitleInput: DynamicInput = {
		key: 'job_title',
		label: 'career_fair_events.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	countryInput: DynamicInput = {
		key: 'country',
		label: 'career_fair_events.country',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: true,
		},
		config: {
			withDeleted: true,
		},
	};
	cityInput: DynamicInput = {
		key: 'city',
		label: 'career_fair_events.city',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CITIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: true,
		},
		config: {
			withDeleted: true,
		},
	};
	addressInput: DynamicInput = {
		key: 'address',
		label: 'career_fair_events.address',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: true,
		},
		config: {
			rows: 6,
		},
	};
	genderInput: DynamicInput = {
		key: 'gender',
		label: 'career_fair_events.gender',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.GENDERS,
		validations: {
			exists: true,
		},
		config: {
			withDeleted: true,
		},
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
	};
	startDateInput: DynamicInput = {
		key: 'start_date',
		label: 'career_fair_events.start_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			exists: true,
			min: generateDateObject(new Date()),
		},
	};
	endDateInput: DynamicInput = {
		key: 'end_date',
		label: 'career_fair_events.end_date_v2',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			exists: true,
			min: generateDateObject(new Date()),
		},
	};
	activeInput: DynamicInput = {
		key: 'active',
		label: 'career_fair_events.status',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		options: [
			{
				_id: 'true',
				option: 'true',
				label: this.translateService.instant('career_fair_events.active'),
			},
			{
				_id: 'false',
				option: 'false',
				label: this.translateService.instant('career_fair_events.inactive'),
			},
		],
		config: {
			hideTopLabel: false,
			radioListClasses: 'flex-direction-row',
		},
		validations: {
			exists: true,
		},
	};

	constructor(
		private careerEventsService: CareerFairEventsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private location: Location,
		private route: ActivatedRoute,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.id = this.route.snapshot.paramMap.get('id') || '';
		if (this.id) {
			this.loadData();
		}
	}

	loadData(): void {
		this.careerEventsService.getById(this.id || '').subscribe((careerFairEvent: CareerFairEvent) => {
			this.assignStartDateValidation(careerFairEvent);
			this.formGroup.patchValue({
				...careerFairEvent,
				start_date: generateDateObject(careerFairEvent.start_date),
				end_date: generateDateObject(careerFairEvent.end_date),
				active: careerFairEvent.active + '',
			});
			this.ref.detectChanges();
			this.formGroup.patchValue({
				city: careerFairEvent.city,
			});
			this.imageInput = {
				...this.imageInput,
				answer: [careerFairEvent.image],
			};
			this.assignEndDateValidation();
		});
	}

	/**
	 * Assigns the start date validation
	 * if there is no start date assigned (create) must be more than the current date
	 * if there is start date assigned (update) we take the min between the start date and current date
	 * and assign it as min date
	 *
	 * @param careerFairEvent
	 */
	assignStartDateValidation(careerFairEvent: CareerFairEvent): void {
		let minDate = new Date().getTime();
		if (careerFairEvent.start_date) {
			minDate = Math.min(minDate, new Date(careerFairEvent.start_date).getTime());
		}

		this.startDateInput = {
			...this.startDateInput,
			validations: {
				...this.startDateInput.validations,
				min: generateDateObject(new Date(minDate)),
			},
		};
	}

	assignEndDateValidation(): void {
		if (this.formGroup.value.start_date) {
			this.endDateInput = {
				...this.endDateInput,
				validations: {
					...this.endDateInput.validations,
					min: this.formGroup.value.start_date,
				},
			};
		}
	}

	saveEvent(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.isSubmittingForm = true;
			const formValue = this.careerEventsService.formatFormValueToModel(this.formGroup.value);
			if (this.id) {
				this.careerEventsService.updateEvent(this.id, formValue).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('career_fair_events.event_updated_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.location.back();
					},
					() => (this.isSubmittingForm = false),
				);
			} else {
				console.log('this.sss', this.isSubmittingForm);
				this.careerEventsService.createEvent(formValue).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('career_fair_events.new_event_created_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.isSubmittingForm = false;
						this.location.back();
					},
					() => (this.isSubmittingForm = false),
				);
			}
		}
	}

	uploadStatus($event: { isUploading: boolean }): void {
		this.isUploading = $event.isUploading;
	}
}

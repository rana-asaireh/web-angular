import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { generateDateObject } from '@shared/utilities/dates';
import { objectWithoutNullableData } from '@shared/utilities/object';

@Component({
	selector: 'hyr-select-suggested-dates',
	templateUrl: './select-suggested-dates.component.html',
	styleUrls: ['./select-suggested-dates.component.scss'],
})
export class SelectSuggestedDatesComponent implements OnInit {
	@Output() submitClicked = new EventEmitter();
	@Input() isLoading = false;
	formGroup = new FormGroup({ suggestedDates: this.fb.array([]) });
	timezones: Timezone[] = [];
	date: DynamicInput = {
		key: 'date',
		label: 'talent_acquisition.interview_suggested_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			exists: true,
			min: generateDateObject(new Date()),
		},
	};
	timeZone: DynamicInput | undefined;
	time: DynamicInput = {
		key: 'time',
		label: 'talent_acquisition.time',
		type: INPUT_BUILDER_TYPES.TIME_PICKER,
		config: {
			meridian: true,
			spinners: false,
		},
		validations: {
			exists: true,
		},
	};
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.interview_suggested_date',
		submitLabel: 'others.save',
		withPadding: false,
	};
	isLoadingTimeZone = true;

	constructor(
		private fb: FormBuilder,
		private timezonesService: TimezonesService,
		private translateService: TranslateService,
		public activeModal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.initializeTimeZone();
	}

	get suggestedDates(): FormArray {
		return this.formGroup.controls.suggestedDates as FormArray;
	}

	initializeTimeZone(): void {
		this.timezonesService.loadTimeZones().subscribe(
			timezones => {
				const defaultTimezone = this.timezonesService.getUserTimeZone(this.timezones);
				this.timezones = timezones;
				this.timeZone = {
					key: 'timezone',
					label: 'talent_acquisition.time_zone',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					options: this.timezones.map((timezone, index) => {
						return {
							_id: timezone.name || '',
							option: this.translateService.instant(`interview.timezone.${timezone.name}`),
							id: index,
						};
					}),
					...(defaultTimezone && {
						answer: [defaultTimezone],
					}),
					validations: {
						exists: true,
					},
				};
				if (!this.suggestedDates?.length) {
					this.addNewDate();
				}
				this.isLoadingTimeZone = false;
			},
			() => {
				this.isLoadingTimeZone = false;
			},
		);
	}

	addNewDate(): void {
		const suggestedDatesForm = this.fb.group({
			date: ['', Validators.required],
			time: ['', Validators.required],
			timezone: ['', Validators.required],
		});
		this.suggestedDates.push(suggestedDatesForm);
	}

	removeSuggestedDate(index: number): void {
		this.suggestedDates.removeAt(index);
	}

	submitButtonClicked(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}

		const formattedDates = this.formGroup?.value?.suggestedDates.map(
			(suggestedDate: {
				date: { year: number; month: number; day: number };
				time: { hour: number; minute: number; second: number };
				timezone: string;
			}) => {
				return objectWithoutNullableData({
					date: new Date(
						suggestedDate?.date?.year,
						suggestedDate?.date?.month - 1,
						suggestedDate?.date?.day,
						suggestedDate?.time?.hour,
						suggestedDate?.time?.minute,
						suggestedDate?.time?.second,
					),
					timezone: suggestedDate?.timezone,
				});
			},
		);
		this.submitClicked.emit(formattedDates);
	}

	close(): void {
		this.activeModal.dismiss(false);
	}
}

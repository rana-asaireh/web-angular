import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Timezone } from '@shared/models/timezones.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';

@Component({
	selector: 'hyr-accept-profile-modal',
	templateUrl: './accept-profile-modal.component.html',
	styleUrls: ['./accept-profile-modal.component.scss'],
})
export class AcceptProfileModalComponent implements OnInit {
	formGroup = new FormGroup({ suggested_dates: this.fb.array([]) });
	isApproveReasonRequired!: boolean;
	timezones: Timezone[] = [];
	websiteSettings!: WebsiteSettings;
	date: DynamicInput = {
		key: 'date',
		label: 'talent_acquisition.date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			exists: true,
		},
	};

	comment: DynamicInput = {
		key: 'comment',
		label: 'talent_acquisition.comment',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		config: {
			rows: 5,
		},
		validations: {
			exists: this.isApproveReasonRequired,
		},
	};

	timeZone: DynamicInput = {
		key: 'timezone',
		label: 'talent_acquisition.time_zone',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: this.timezones.map((timezone, index) => {
			return {
				_id: timezone.name || '',
				option: timezone.name,
				id: index,
			};
		}),
		validations: {
			exists: true,
		},
	};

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

	constructor(
		public modal: NgbActiveModal,
		private fb: FormBuilder,
		private timezonesService: TimezonesService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebstieSettings();
		// this.addNewDate();
		this.loadTimeZones().subscribe(data => {
			this.timezones = data;
			this.initialTimezoneDropDown();
		});
		this.initialComment();
	}

	getWebstieSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
	initialTimezoneDropDown(): void {
		this.timeZone = {
			key: 'timezone',
			label: 'talent_acquisition.time_zone',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.timezones.map((timezone, index) => {
				return {
					_id: timezone.name || '',
					option: timezone.name,
					id: index,
				};
			}),
			validations: {
				exists: true,
			},
		};
	}
	initialComment(): void {
		this.comment = {
			key: 'comment',
			label: 'talent_acquisition.comment',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			config: {
				rows: 5,
			},
			validations: {
				exists: this.isApproveReasonRequired,
				min: 10,
				max: 255,
			},
		};
	}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			if (this.suggested_dates?.controls?.length) {
				this.modal.close(this.formatResponse());
			} else {
				this.modal.close({ comment: this.formGroup.value.comment });
			}
		}
	}
	formatResponse(): void {
		const formattedDate = this.formGroup.value.suggested_dates.map(
			(suggestedDate: {
				date: { year: number; month: number; day: number };
				time: { hour: number; minute: number; second: number };
			}) => {
				return new Date(
					suggestedDate.date.year,
					suggestedDate.date.month,
					suggestedDate.date.day,
					suggestedDate.time.hour,
					suggestedDate.time.minute,
					suggestedDate.time.second,
				);
			},
		);
		const response = {
			dates: formattedDate,
			...this.formGroup.value,
		};
		delete response.suggested_dates;
		return response;
	}

	loadTimeZones(): Observable<Timezone[]> {
		return this.timezonesService.loadTimeZones();
	}
	closeClicked(): void {
		this.modal.dismiss();
	}

	get suggested_dates(): FormArray {
		return this.formGroup.controls.suggested_dates as FormArray;
	}
	addNewDate(): void {
		const suggestedDatesForm = this.fb.group({
			date: ['', Validators.required],
			time: ['', Validators.required],
		});
		this.suggested_dates.push(suggestedDatesForm);
	}
	removeFormGroup(index: number): void {
		this.suggested_dates.removeAt(index);
		if (index === 0) {
			this.suggested_dates.clear();
			this.formGroup.removeControl('timezone');
		}
	}
}

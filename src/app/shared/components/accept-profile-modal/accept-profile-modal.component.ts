import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Timezone } from '@shared/models/timezones.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { generateDateObject } from '@shared/utilities/dates';
import { Observable } from 'rxjs';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import { INTERVIEW_CHANNEL } from '@shared/constants/stages';

@Component({
	selector: 'hyr-accept-profile-modal',
	templateUrl: './accept-profile-modal.component.html',
	styleUrls: ['./accept-profile-modal.component.scss'],
})
export class AcceptProfileModalComponent implements OnInit {
	@Input() onAcceptReject!: (result: AcceptProfileModalPayload) => void;
	@Input() isLoading = false;
	formGroup = new FormGroup({ suggestedDates: this.fb.array([]) });
	@Input() shouldAddDefaultDate = true;
	@Input() title?: string;
	@Input() submitLabel?: string;
	@Input() enableCandidateSuggestedInterviewDates = false;
	isApproveReasonRequired!: boolean;
	timezones: Timezone[] = [];
	websiteSettings!: WebsiteSettings;
	fromCandidateSite = false;
	interviewType: DynamicInput = {
		key: 'interviewType',
		value: INTERVIEW_CHANNEL.ONLINE,
		label: 'talent_acquisition.interview_channel',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		config: {
			values: [
				{ value: INTERVIEW_CHANNEL.ONLINE, label: 'talent_acquisition.interview_channel.online_interview' },
				{
					value: INTERVIEW_CHANNEL.FACE_TO_FACE,
					label: 'talent_acquisition.interview_channel.face_to_face_interview',
				},
				{
					value: INTERVIEW_CHANNEL.TELEPHONIC,
					label: 'talent_acquisition.interview_channel.telephonic',
				},
			],
		},
		validations: { exists: true },
	};
	date: DynamicInput = {
		key: 'date',
		label: 'talent_acquisition.interview_suggested_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			exists: true,
			min: generateDateObject(new Date()),
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.accept_profile',
		submitLabel: 'others.save',
		closeLabel: 'others.cancel',
	};
	comment: DynamicInput | undefined;

	timeZone: DynamicInput | undefined;

	time: DynamicInput = {
		key: 'time',
		label: 'talent_acquisition.time',
		type: INPUT_BUILDER_TYPES.TIME_PICKER,
		config: {
			meridian: true,
			spinners: false,
			removeControllerOnDestroy: true,
		},
		validations: {
			exists: true,
		},
	};
	language = '';
	@Input() shouldShowDeleteForSuggestedDate = false;
	constructor(
		public modal: NgbActiveModal,
		private fb: FormBuilder,
		private timezonesService: TimezonesService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.initialComment();
		this.initializeModalSchema();
		this.initializeUserInfo();
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (this.websiteSettings.suggest_interview_date) {
			this.initializeTimeZone();
		}
	}
	initializeTimeZone(): void {
		this.loadTimeZones().subscribe(data => {
			this.timezones = data;
			this.initialTimezoneDropDown();
		});
	}

	initialTimezoneDropDown(): void {
		this.timeZone = {
			key: 'timezone',
			label: 'talent_acquisition.time_zone',
			answer: [this.timezonesService.getUserTimeZone(this.timezones) ?? ''],
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.timezones.map((timezone, index) => {
				return {
					_id: timezone.name || '',
					option: this.translateService.instant(`interview.timezone.${timezone.name}`),
					id: index,
				};
			}),
			validations: {
				exists: true,
			},
			config: {
				appendToRelativeWrapper: true,
				removeControllerOnDestroy: true,
				dropdownPosition: 'auto',
			},
		};
		if (this.shouldAddDefaultDate) {
			this.addNewDate();
		}
	}
	initialComment(): void {
		this.comment = {
			key: !this.fromCandidateSite ? 'comment' : 'reason',
			label: !this.fromCandidateSite ? 'talent_acquisition.comment' : 'talent_acquisition.reason_v2',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			config: {
				rows: 5,
			},
			validations: {
				exists: this.isApproveReasonRequired,
				min: this.isApproveReasonRequired ? 10 : 0,
				max: 255,
			},
		};
	}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			if (this.suggestedDates?.controls?.length) {
				this.onAcceptReject(this.formatResponse());
			} else {
				const { comment, reason } = this.formGroup.value;
				this.onAcceptReject({ comment, reason });
			}
		}
	}
	formatResponse(): AcceptProfileModalPayload {
		const formattedDate = this.formGroup.value.suggestedDates.map(
			(suggestedDate: {
				date: { year: number; month: number; day: number };
				time: { hour: number; minute: number; second: number };
			}) => {
				return new Date(
					suggestedDate.date.year,
					suggestedDate.date.month - 1,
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
		delete response.suggestedDates;
		return response;
	}

	loadTimeZones(): Observable<Timezone[]> {
		return this.timezonesService.loadTimeZones();
	}
	closeClicked(): void {
		this.modal.dismiss();
	}

	get suggestedDates(): FormArray {
		return this.formGroup.controls.suggestedDates as FormArray;
	}
	addNewDate(): void {
		const suggestedDatesForm = this.fb.group({
			date: ['', Validators.required],
			time: ['', Validators.required],
		});
		this.suggestedDates.push(suggestedDatesForm);
	}
	removeFormGroup(index: number): void {
		this.suggestedDates.removeAt(index);
	}

	initializeUserInfo(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	initializeModalSchema(): void {
		const isFromCandidateSite = this.fromCandidateSite;

		this.modalSchema = {
			submitLabel: isFromCandidateSite ? 'talent_acquisition.request' : 'talent_acquisition.save',
			title: isFromCandidateSite
				? 'talent_acquisition.reschedule_interview'
				: 'talent_acquisition.accept_profile',
		};

		if (this.title) {
			this.modalSchema.title = this.title;
		}

		if (this.submitLabel) {
			this.modalSchema.submitLabel = this.submitLabel;
		}
	}
}

import { Component, OnInit, Output, EventEmitter, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { OnlineMeetingOption } from '@shared/models/online-meeting-option';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { URL_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { MEETING_LINK_TYPES } from '@shared/constants/stages';

@Component({
	selector: 'hyr-meeting-interview-default-values-form',
	templateUrl: './meeting-interview-default-values-form.component.html',
	styleUrls: ['./meeting-interview-default-values-form.component.scss'],
})
export class MeetingInterviewDefaultValuesFormComponent implements OnInit, OnChanges {
	zoomFormGroup = new FormGroup({});
	meetFormGroup = new FormGroup({});
	microsoftFormGroup = new FormGroup({});
	webexFormGroup = new FormGroup({});
	otherFormGroup = new FormGroup({});
	@Output() FormUpdated: EventEmitter<any> = new EventEmitter();
	@Input() websiteSettings!: WebsiteSettings;

	zoomInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	zoomInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	meetInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	meetInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	microSoftInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	microSoftInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	webexInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	webexInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	otherInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			custom_error_msg: [''],
		},
		validations: {
			pattern: URL_REGEX,
		},
	};
	otherInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	constructor() {}

	ngOnChanges(): void {
		if (this.websiteSettings?.online_meeting) {
			this.zoomFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.ZOOM] ?? {});
			this.microsoftFormGroup.patchValue(
				this.websiteSettings.online_meeting[MEETING_LINK_TYPES.MICROSOFT_TEAMS] ?? {},
			);
			this.webexFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.WEBEX] ?? {});
			this.meetFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.GOOGLE_MEET] ?? {});
			this.otherFormGroup.patchValue(this.websiteSettings?.online_meeting[MEETING_LINK_TYPES.OTHER] ?? {});
		}
	}

	ngOnInit(): void {
		this.zoomFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({
				key: MEETING_LINK_TYPES.ZOOM,
				values: this.FormValuesParsed(MEETING_LINK_TYPES.ZOOM, this.zoomFormGroup.getRawValue()),
				valid: this.checkFormsAreValid(),
			});
		});
		this.meetFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({
				key: MEETING_LINK_TYPES.GOOGLE_MEET,
				values: this.FormValuesParsed(MEETING_LINK_TYPES.GOOGLE_MEET, this.meetFormGroup.getRawValue()),
				valid: this.checkFormsAreValid(),
			});
		});
		this.webexFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({
				key: MEETING_LINK_TYPES.WEBEX,
				values: this.FormValuesParsed(MEETING_LINK_TYPES.WEBEX, this.webexFormGroup.getRawValue()),
				valid: this.checkFormsAreValid(),
			});
		});
		this.microsoftFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({
				key: MEETING_LINK_TYPES.MICROSOFT_TEAMS,
				values: this.FormValuesParsed(
					MEETING_LINK_TYPES.MICROSOFT_TEAMS,
					this.microsoftFormGroup.getRawValue(),
				),
				valid: this.checkFormsAreValid(),
			});
		});
		this.otherFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({
				key: MEETING_LINK_TYPES.OTHER,
				values: this.FormValuesParsed(MEETING_LINK_TYPES.OTHER, this.otherFormGroup.getRawValue()),
				valid: this.checkFormsAreValid(),
			});
		});
	}

	FormValuesParsed(type: string, value: { link: string; passcode: string }): OnlineMeetingOption | null {
		// needed in order to ignore values that is an empty string
		if (this.checkFieldsAreEmpty(value)) {
			return null;
		}
		return {
			type,
			...value,
		};
	}
	checkFieldsAreEmpty(obj: object): boolean {
		return Object.entries(obj).every(([_, v]) => v === '');
	}
	checkFormsAreValid(): boolean {
		return (
			this.zoomFormGroup.valid &&
			this.meetFormGroup.valid &&
			this.microsoftFormGroup.valid &&
			this.webexFormGroup.valid &&
			this.otherFormGroup.valid
		);
	}
}

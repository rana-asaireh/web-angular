import { Component, OnInit, Output, EventEmitter, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES, MEETING_LINK_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { OnlineMeetingOption } from '@shared/models/online-meeting-option';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-meeting-interview-default-values-form',
	templateUrl: './meeting-interview-default-values-form.component.html',
	styleUrls: ['./meeting-interview-default-values-form.component.scss'],
})
export class MeetingInterviewDefaultValuesFormComponent implements OnInit, OnChanges {
	zoomFormGroup = new FormGroup({});
	meetFormGroup = new FormGroup({});
	MicrosoftFormGroup = new FormGroup({});
	webexFormGroup = new FormGroup({});
	otherFormGroup = new FormGroup({});
	@Output() FormUpdated: EventEmitter<any> = new EventEmitter();
	@Input() websiteSettings!: WebsiteSettings;

	zoomInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	zoomInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	meetInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	meetInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	microSoftInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	microSoftInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	webexInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	webexInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	otherInterviewLink: DynamicInput = {
		key: 'link',
		label: 'talent_acquisition.interview_link',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};
	otherInterviewPassCode: DynamicInput = {
		key: 'passcode',
		label: 'talent_acquisition.interview_pass_code',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
	};

	constructor() {}

	ngOnChanges(): void {
		if (this.websiteSettings?.online_meeting) {
			this.zoomFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.ZOOM] ?? {});
			this.MicrosoftFormGroup.patchValue(
				this.websiteSettings.online_meeting[MEETING_LINK_TYPES.MICROSOFT_TEAMS] ?? {},
			);
			this.webexFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.WEBEX] ?? {});
			this.meetFormGroup.patchValue(this.websiteSettings.online_meeting[MEETING_LINK_TYPES.GOOGLE_MEET] ?? {});
			this.otherFormGroup.patchValue(this.websiteSettings?.online_meeting[MEETING_LINK_TYPES.OTHER] ?? {});
		}
	}

	ngOnInit(): void {
		this.zoomFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({ values: this.FormValuesParsed() });
		});
		this.meetFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({ values: this.FormValuesParsed() });
		});
		this.webexFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({ values: this.FormValuesParsed() });
		});
		this.MicrosoftFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({ values: this.FormValuesParsed() });
		});
		this.otherFormGroup.valueChanges.subscribe(() => {
			this.FormUpdated.emit({ values: this.FormValuesParsed() });
		});
	}
	FormValuesParsed(): OnlineMeetingOption {
		return {
			[MEETING_LINK_TYPES.ZOOM]: { type: MEETING_LINK_TYPES.ZOOM, ...this.zoomFormGroup.getRawValue() },
			[MEETING_LINK_TYPES.GOOGLE_MEET]: {
				type: MEETING_LINK_TYPES.GOOGLE_MEET,
				...this.meetFormGroup.getRawValue(),
			},
			[MEETING_LINK_TYPES.MICROSOFT_TEAMS]: {
				type: MEETING_LINK_TYPES.MICROSOFT_TEAMS,
				...this.MicrosoftFormGroup.getRawValue(),
			},
			[MEETING_LINK_TYPES.WEBEX]: { type: MEETING_LINK_TYPES.WEBEX, ...this.webexFormGroup.getRawValue() },
			[MEETING_LINK_TYPES.OTHER]: { type: MEETING_LINK_TYPES.OTHER, ...this.otherFormGroup.getRawValue() },
		};
	}
}

import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';
import { LocationGetModel } from '@shared/models/locations.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { INTERVIEW_CHANNEL } from '@shared/constants/stages';
import { getClickableLink } from '@shared/utilities/url';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
import { InterviewService } from '@modules/admin/talent-acquisition/services/interview.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
@Component({
	selector: 'hyr-interview-details',
	templateUrl: './interview-details.component.html',
	styleUrls: ['./interview-details.component.scss'],
})
export class InterviewDetailsComponent implements OnChanges, OnInit {
	@Input() stage?: string;
	@Input() interview!: InterviewGETModel;
	@Input() isjobSeekerView = false;
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	interviewLocation: LocationGetModel | undefined;
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	localizedDatePipe: LocalizedDatePipe;
	timeZoneOffset?: string;
	interviewLink?: string;
	interviewers?: string[];
	extraFieldValues: ExtraFieldValue[] = [];
	isBulkInterview = false;
	isBulkInterviewAndNotFromSeekerSide = false;
	canViewTimeDetailsForInterviewButton = false;
	canViewTimeDetailsInterview = false;
	gmtWithTimezone = '';
	passCode = '';
	jobTitle = '';
	currentUserLanguage = '';
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;

	constructor(
		public modalService: NgbModal,
		public locationsService: LocationsService,
		public translateService: TranslateService,
		private extraFieldsService: ExtraFieldsService,
		public interviewService: InterviewService,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private timezonesService: TimezonesService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
	}
	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.interview && this.interview) {
			this.timeZoneOffset = this.timezonesService.getTimezoneOffset(this.interview.details.timezone);
			this.updateInterviewVisibilityVariables();
			if (this.isBulkInterview) {
				this.gmtWithTimezone = this.interviewService.modifyGmtWithTimeZone({
					timezone: this.interview.timezone,
					timezoneOffset: this.timeZoneOffset || '',
				});
			}
			if (this.interview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE && this.interview.details.address) {
				this.interviewLocation = this.interview.details.address;
			}
			if (this.interview.details.online_meetings?.length) {
				this.interviewLink = getClickableLink(this.interview.details.online_meetings[0].link);
			}
			if (this.interview?.job_application?.job_post) {
				const { basic_details, translations } = this.interview?.job_application?.job_post || {};
				this.jobTitle = translations?.[this.currentUserLanguage]?.title || basic_details?.title;
			}
			this.interviewers = this.talentAcquisitionService.getInterviewersNames({
				interviewers: this.interview.interviewers,
			});

			this.loadAdditionalInfo();
		}
	}

	updateInterviewVisibilityVariables(): void {
		// Because normal interview doesn't have start from variable
		this.passCode = this.interview?.details?.online_meetings[0]?.passcode;
		this.isBulkInterview = !!this.interview.start_from;
		this.canViewTimeDetailsInterview =
			// check if it is bulk interview and has slots , or if it's normal interview and has calender time slots
			this.canViewTimeDetailsForInterviewButton = !!(
				(!this.isjobSeekerView && this.isBulkInterview && this.interview.time_slots.length) ||
				(!this.interview?.details?.response?.accepted && this.interview?.slots?.length > 1)
			);
		this.isBulkInterviewAndNotFromSeekerSide = !!(this.isBulkInterview && !this.isjobSeekerView);
	}

	loadAdditionalInfo(): void {
		this.extraFieldsService
			.getValues(this.interview._id, EXTRA_FIELD_GROUP.INTERVIEW_FORM, { show_filled_fields_only: true })
			.subscribe(extraFieldValues => {
				this.extraFieldValues = extraFieldValues;
			});
	}
	viewAdditionalInformation(): void {
		this.extraFieldsService.openExtraFieldValuesModal(
			this.extraFieldValues,
			'talent_acquisition.additional_information',
		);
	}
}

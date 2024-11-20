import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';
import { LocationGetModel } from '@shared/models/locations.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import spacetime from 'spacetime';
import { INTERVIEW_CHANNEL } from '@shared/constants/stages';
import { getClickableLink } from '@shared/utilities/url';
import { InterviewDateTimePopUpComponent } from '@shared/components/interviews/interview-slot-details/interview-date-time-pop-up/interview-date-time-pop-up.component';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
@Component({
	selector: 'hyr-interview-details',
	templateUrl: './interview-details.component.html',
	styleUrls: ['./interview-details.component.scss'],
})
export class InterviewDetailsComponent implements OnChanges {
	@Input() stage?: string;
	@Input() interview!: InterviewGETModel;
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	interviewLocation: LocationGetModel | undefined;
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	localizedDatePipe: LocalizedDatePipe;
	timeZoneOffset?: string;
	interviewLink?: string;
	interviewers?: string[];
	extraFieldValues: ExtraFieldValue[] = [];

	constructor(
		public modalService: NgbModal,
		public locationsService: LocationsService,
		public translateService: TranslateService,
		private extraFieldsService: ExtraFieldsService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.interview && this.interview) {
			const interviewTimeZoneOffset = spacetime.now().offset() / 60;
			this.timeZoneOffset =
				interviewTimeZoneOffset >= 0 ? `+${interviewTimeZoneOffset}` : `${interviewTimeZoneOffset}`;
			if (this.interview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE && this.interview.details.address) {
				this.interviewLocation = this.interview.details.address;
			}
			if (this.interview.details.online_meetings?.length) {
				this.interviewLink = getClickableLink(this.interview.details.online_meetings[0].link);
			}
			this.interviewers = this.interview.interviewers
				.map(interview => {
					return this.fullNamePipe.transform(interview.interviewer);
				})
				.filter(name => name.trim() !== '');
			this.loadAdditionalInfo();
		}
	}

	openTimeDetailsForInterview(interview: InterviewGETModel): void {
		const interviewDateTimePopUp = this.modalService.open(InterviewDateTimePopUpComponent);
		interviewDateTimePopUp.componentInstance.timeSlots = interview.slots;
		interviewDateTimePopUp.result.then(
			() => {},
			() => {},
		);
	}

	loadAdditionalInfo(): void {
		this.extraFieldsService
			.getValues(this.interview._id, EXTRA_FIELD_GROUP.INTERVIEW_FORM, { show_filled_fields_only: true })
			.subscribe(extraFieldValues => {
				this.extraFieldValues = extraFieldValues;
			});
	}
	viewAdditionalInformation(): void {
		if (this.extraFieldValues) {
			this.extraFieldsService.openExtraFieldValuesModal(
				this.extraFieldValues,
				'talent_acquisition.additional_information',
			);
		}
	}
}

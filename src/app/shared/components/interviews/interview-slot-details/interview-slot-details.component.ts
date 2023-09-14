import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Interviewer } from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { LocationGetModel } from '@shared/models/locations.model';
import { InterviewSlotGET } from '@shared/models/applicant';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { UTCToTimezone } from '@shared/utilities/dates';
import { getClickableLink } from '@shared/utilities/url';
import { INTERVIEW_CHANNEL, MEETING_LINK_TYPES } from '@shared/constants/stages';
import { SVG_PATH } from '@shared/constants/general';
import { InterviewDateTimePopUpComponent } from './interview-date-time-pop-up/interview-date-time-pop-up.component';

@Component({
	selector: 'hyr-interview-slot-details',
	templateUrl: './interview-slot-details.component.html',
	styleUrls: ['./interview-slot-details.component.scss'],
})
export class InterviewSlotDetailsComponent implements OnChanges {
	@Input() activeInterview!: InterviewSlotGET;
	@Input() interviewForm: FormGroup = new FormGroup({});
	@Input() jobSeekerView = false;
	@Input() isLast = false;
	interviewersForActiveInterview: Interviewer[] = [];
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	localizedDatePipe: LocalizedDatePipe;
	selectedInterview: InterviewSlotGET | null = null;
	interviewLocation: LocationGetModel | undefined;
	interviewTimeString: string[][] = [];
	interviewerList = '';
	interviewLink?: string;
	meetingType = {
		[MEETING_LINK_TYPES.ZOOM]: SVG_PATH.ZOOM,
		[MEETING_LINK_TYPES.MICROSOFT_TEAMS]: SVG_PATH.MICROSOFT_TEAMS,
		[MEETING_LINK_TYPES.GOOGLE_MEET]: SVG_PATH.GOOGLE_MEET,
		[MEETING_LINK_TYPES.WEBEX]: SVG_PATH.WEBEX,
	};
	constructor(
		public activeModal: NgbActiveModal,
		public translateService: TranslateService,
		private modalService: NgbModal,
		public locationsService: LocationsService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.activeInterview && this.activeInterview) {
			this.initInterviewDetails();
		}
	}

	initInterviewDetails(): void {
		this.interviewerList = this.activeInterview?.interviewers
			?.map(
				interviewer =>
					this.fullNamePipe.transform(interviewer.interviewer) +
					(this.jobSeekerView || !interviewer?.evaluation_form
						? ''
						: '<span class="text-primary"> (' + interviewer.evaluation_form?.name + ')</span>'),
			)
			?.join(', ');
		this.activeInterview.start_from = UTCToTimezone(
			this.activeInterview.start_from.toString(),
			this.activeInterview.timezone || '',
			this.localizedDatePipe,
		);
		this.activeInterview.ends_at = UTCToTimezone(
			this.activeInterview.ends_at.toString(),
			this.activeInterview.timezone || '',
			this.localizedDatePipe,
		);
		this.interviewersForActiveInterview = this.activeInterview?.interviewers || [];
		if (
			this.activeInterview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE &&
			this.activeInterview.details.address
		) {
			if (typeof this.activeInterview.details.address === 'string') {
				this.loadLocation(this.activeInterview.details.address);
			} else {
				this.interviewLocation = this.activeInterview.details.address;
			}
		}
		this.interviewLink = getClickableLink(this.activeInterview.details.online_meetings[0].link);
	}

	getInterviewTimeString(interview?: InterviewSlotGET): void {
		if (!interview?.time_slots?.length) {
			return;
		}

		const timeSlots = interview.time_slots.map((slot: string) => {
			return { time: slot };
		});
		// append the time which is already picked from applications. into the timeslots.
		if (interview?.applications?.length) {
			interview.applications.forEach(application => {
				if (application?.time) {
					timeSlots.push(application);
				}
			});
		}
		const rows: string[][] = [];
		// const headers = [
		// 	this.translateService.instant('talent_acquisition.time_slots'),
		// 	this.translateService.instant('talent_acquisition.candidates'),
		// ];
		timeSlots
			.sort((slot1, slot2) => new Date(slot1.time).getTime() - new Date(slot2.time).getTime())
			.forEach(item => {
				rows.push([
					UTCToTimezone(item.time.toString(), interview.timezone || '', this.localizedDatePipe),
					this.getApplicationLink(item),
				]);
			});
		this.interviewTimeString = rows;
	}

	getApplicationLink(slot: { time: string; jobseeker?: string; application?: string }): string {
		return slot?.application
			? `<a href='/admin/talent-acquisition/application-details/${slot?.application}'> ${
					slot?.jobseeker || ''
			  }</a>`
			: '';
	}
	openTimeDetailsForInterview(interview: InterviewSlotGET): void {
		this.selectedInterview = interview;
		this.getInterviewTimeString(interview);
		const interviewDateTimePopUp = this.modalService.open(InterviewDateTimePopUpComponent);
		interviewDateTimePopUp.componentInstance.timeSlots = this.interviewTimeString;
		interviewDateTimePopUp.result.then(
			() => {},
			() => {},
		);
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id, true).subscribe(data => {
			this.interviewLocation = data;
		});
	}
}

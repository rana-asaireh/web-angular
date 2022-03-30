import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INTERVIEW_CHANNEL } from '@shared/constants';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Interviewer } from '@shared/models/interview.model';
import { TranslateService } from '@ngx-translate/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { LocationGetModel } from '@shared/models/locations.model';
import { MapComponent } from '@shared/components/map/map.component';
import { isObjectId } from '@shared/utilities/object';
import { InterviewSlotGET } from '@shared/models/applicant';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { UTCToTimezone } from '@shared/utilities/dates';
import { listToHtmlTable } from '@shared/utilities/interview-utils';

@Component({
	selector: 'hyr-interview-slot-details',
	templateUrl: './interview-slot-details.component.html',
	styleUrls: ['./interview-slot-details.component.scss'],
})
export class InterviewSlotDetailsComponent implements OnChanges {
	@Input() activeInterview!: InterviewSlotGET;
	@Input() interviewForm: FormGroup = new FormGroup({});
	@Input() jobSeekerView = false;
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	interviewersForActiveInterview: Interviewer[] = [];
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	localizedDatePipe: LocalizedDatePipe;
	selectedInterview: InterviewSlotGET | null = null;
	interviewLocation: LocationGetModel | undefined;
	interviewTimeString = '';
	interviewerList = '';
	dateTimeDetailsForInterviewModalReference: any = '';

	constructor(
		public activeModal: NgbActiveModal,
		public translateService: TranslateService,
		private modalService: NgbModal,
		private locationsService: LocationsService,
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
					(this.jobSeekerView ? '' : ' (' + interviewer.evaluation_form.name + ')'),
			)
			?.join(',');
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
			this.activeInterview.details.address &&
			isObjectId(this.activeInterview.details.address) // if this is an id, then load location else it's old data
		) {
			this.loadLocation(this.activeInterview.details.address);
		}
	}

	getInterviewTimeString(interview?: InterviewSlotGET): string {
		if (!interview?.time_slots?.length) {
			return '';
		}

		let timeSlots: { time: string; jobseeker?: string; application?: string }[];
		timeSlots = interview.time_slots.map((slot: string) => {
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
		const headers = [
			this.translateService.instant('talent_acquisition.time_slots'),
			this.translateService.instant('talent_acquisition.candidates'),
		];
		timeSlots
			.sort((slot1, slot2) => new Date(slot1.time).getTime() - new Date(slot2.time).getTime())
			.forEach(item => {
				rows.push([
					UTCToTimezone(item.time.toString(), interview.timezone || '', this.localizedDatePipe),
					this.getApplicationLink(item),
				]);
			});
		return listToHtmlTable([headers, ...rows]);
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
		this.interviewTimeString = this.getInterviewTimeString(interview);
		this.dateTimeDetailsForInterviewModalReference = this.modalService.open(this.interviewDateTimePopup, {
			size: 'm',
		});
		this.dateTimeDetailsForInterviewModalReference.result.then(
			() => {},
			() => {},
		);
	}

	closeInterviewDateTimePopup(): void {
		this.dateTimeDetailsForInterviewModalReference.close();
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id).subscribe(data => {
			this.interviewLocation = data;
		});
	}

	openLocationOnMap(location: LocationGetModel): void {
		const modalReference = this.modalService.open(MapComponent, { size: 'lg' });
		modalReference.componentInstance.placeToSearchFor = location.address;
		modalReference.componentInstance.width = '100%';
		modalReference.componentInstance.height = '500';
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}

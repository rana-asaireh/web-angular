import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';
import { LocationGetModel } from '@shared/models/locations.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { UTCToTimezone } from '@shared/utilities/dates';
import { getClickableLink, listToHtmlTable } from '@shared/utilities/interview-utils';
import { isObjectId } from '@shared/utilities/object';
import spacetime from 'spacetime';
import { INTERVIEW_CHANNEL } from '@shared/constants/stages';
import { TIME_ZONES } from '@shared/constants/general';

@Component({
	selector: 'hyr-interview-details',
	templateUrl: './interview-details.component.html',
	styleUrls: ['./interview-details.component.scss'],
})
export class InterviewDetailsComponent implements OnChanges {
	@Input() stage?: string;
	@Input() interview!: InterviewGETModel;
	@ViewChild('interviewDateTimePopup') interviewDateTimePopup: any;
	dateTimeDetailsForInterviewModalReference: any;
	selectedInterview: InterviewGETModel | null = null;
	TIME_ZONES = TIME_ZONES;
	interviewLocation: LocationGetModel | undefined;
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	fullNamePipe: FullNamePipe;
	localizedDatePipe: LocalizedDatePipe;
	timeZoneOffset?: string;
	interviewLink?: string;
	constructor(
		public modalService: NgbModal,
		public locationsService: LocationsService,
		public translateService: TranslateService,
	) {
		this.fullNamePipe = new FullNamePipe();
		this.localizedDatePipe = new LocalizedDatePipe(translateService);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.interview && this.interview) {
			const interviewTimeZoneOffset = spacetime.now().offset() / 60;
			this.timeZoneOffset =
				interviewTimeZoneOffset >= 0 ? `+${interviewTimeZoneOffset}` : `${interviewTimeZoneOffset}`;
			if (
				this.interview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE &&
				this.interview.details.address &&
				isObjectId(this.interview.details.address._id) // if this is an id, then load location else it's old data
			) {
				this.loadLocation(this.interview.details.address._id);
			}
			this.interviewLink = getClickableLink(this.interview.details.online_meetings[0].link);
		}
	}

	openTimeDetailsForInterview(interview: InterviewGETModel): void {
		this.selectedInterview = interview;
		this.dateTimeDetailsForInterviewModalReference = this.modalService.open(this.interviewDateTimePopup, {
			size: 'sm',
		});
		this.dateTimeDetailsForInterviewModalReference.result.then(
			() => {},
			() => {},
		);
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id).subscribe(data => {
			this.interviewLocation = data;
		});
	}

	getInterviewTimeString(interview?: InterviewGETModel): string {
		if (!interview || !interview?.slots?.length) {
			return '';
		}
		const rows: string[][] = [];
		const headers = [this.translateService.instant('talent_acquisition.time_slots')];
		interview.slots
			.sort((slot1, slot2) => new Date(slot1.time).getTime() - new Date(slot2.time).getTime())
			.forEach(slot => {
				rows.push([
					UTCToTimezone(slot.time.toString(), interview.details.timezone || '', this.localizedDatePipe),
				]);
			});
		return listToHtmlTable([headers, ...rows]);
	}

	closeInterviewDateTimePopup(): void {
		this.dateTimeDetailsForInterviewModalReference.close();
	}
}

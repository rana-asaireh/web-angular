import { Component, Input, OnInit } from '@angular/core';
import { SVG_PATH } from '@shared/constants/general';
import { INTERVIEW_CHANNEL, MEETING_LINK_TYPES } from '@shared/constants/stages';
import { InterviewGETModel } from '@shared/models/interview.model';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { getClickableLink } from '@shared/utilities/url';
import { LocationGetModel } from '@shared/models/locations.model';

@Component({
	selector: 'hyr-interview-types-with-icon',
	templateUrl: './interview-types-with-icon.component.html',
	styleUrls: ['./interview-types-with-icon.component.scss'],
})
export class InterviewTypesWithIconComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	@Input() evaluationFilled = false;
	MEETING_LINK_TYPES = [
		{
			value: MEETING_LINK_TYPES.ZOOM,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.ZOOM,
		},
		{
			value: MEETING_LINK_TYPES.MICROSOFT_TEAMS,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.MICROSOFT_TEAMS,
		},
		{
			value: MEETING_LINK_TYPES.GOOGLE_MEET,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.GOOGLE_MEET,
		},
		{
			value: MEETING_LINK_TYPES.WEBEX,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.WEBEX,
		},
	];
	currentMeetingLinkType = -1;
	GOOGLE_MAP_SVG = SVG_PATH.GOOGLE_MAPS;
	interviewChannel = INTERVIEW_CHANNEL;
	getClickableLink = getClickableLink;

	constructor(public locationsService: LocationsService) {}

	ngOnInit() {
		this.checkIfMeetingTypeExists(this.interview?.details?.online_meetings?.[0]?.type);
	}
	clickableLink(): string {
		if (!this.evaluationFilled) {
			return getClickableLink(this.interview?.details?.online_meetings?.[0]?.link ?? '');
		}
		return '';
	}
	checkIfMeetingTypeExists(meeting?: string): void {
		this.currentMeetingLinkType = this.MEETING_LINK_TYPES.findIndex(meet => {
			return meet.value === meeting;
		});
	}

	openLocationOnMap(address: LocationGetModel): void {
		if (!this.evaluationFilled) {
			this.locationsService.openLocationOnMap(address);
		}
	}
}

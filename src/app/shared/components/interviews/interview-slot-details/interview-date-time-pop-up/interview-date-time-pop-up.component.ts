import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';

@Component({
	selector: 'hyr-interview-date-time-pop-up',
	templateUrl: './interview-date-time-pop-up.component.html',
	styleUrls: ['./interview-date-time-pop-up.component.scss'],
})
export class InterviewDateTimePopUpComponent {
	@Input() timeSlots: any;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.time_slots_key',
		isSubmitButtonShown: false,
		closeLabel: 'others.close',
	};

	constructor(public modal: NgbActiveModal, private timeZoneService: TimezonesService) {}

	translateTimeZone(timeZone: string): string {
		return this.timeZoneService.translateTimeZone(timeZone);
	}
}

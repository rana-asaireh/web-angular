import { Component, Input } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-map-modal',
	templateUrl: './map-modal.component.html',
	styleUrls: ['./map-modal.component.scss'],
})
export class MapModalComponent {
	@Input() placeToSearchFor = '/';
	@Input() width = '';
	@Input() height = '';
	modalSchema: ModalWrapper = { title: 'others.interview_location_map', isSubmitButtonShown: false, type: 'info' };

	constructor() {}
}

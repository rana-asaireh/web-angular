import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-application-team-feeds-modal',
	templateUrl: './application-team-feeds-modal.component.html',
	styleUrls: ['./application-team-feeds-modal.component.scss'],
})
export class ApplicationTeamFeedsModalComponent implements OnInit {
	@Input() applicationId = '';
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.team_feeds',
		isSubmitButtonShown: false,
		isHeaderWithBorder: true,
		type: 'info',
		withPadding: false,
	};
	constructor() {}

	ngOnInit(): void {}
}

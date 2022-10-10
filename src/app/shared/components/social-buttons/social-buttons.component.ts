import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-social-buttons',
	templateUrl: './social-buttons.component.html',
	styleUrls: ['./social-buttons.component.scss'],
})
export class SocialButtonsComponent implements OnInit {
	@Input() url = '';
	@Input() jobPostId = '';
	modalSchema: ModalWrapper = { title: 'others.share_on_social_media', isSubmitButtonShown: false, type: 'info' };

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}

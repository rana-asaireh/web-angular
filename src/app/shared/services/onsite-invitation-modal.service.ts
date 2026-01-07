import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Injectable({ providedIn: 'root' })
export class OnsiteInvitationModalService {
	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	openInvitationActionModal({
		action,
		closeModalOnSubmit = true,
	}: {
		action: number;
		closeModalOnSubmit?: boolean;
	}): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);

		modalReference.componentInstance.header = this.translateService.instant(
			`talent_acquisition.${action ? 'accept_invitation' : 'rejection_reason'}`,
		);
		modalReference.componentInstance.body = action
			? this.translateService.instant('talent_acquisition.are_you_sure_you_want_to_accept_this_invitation')
			: '';
		modalReference.componentInstance.type = action ? MODAL_TYPES.CONFIRMATION : MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.closeLabel = 'talent_acquisition.cancel';
		modalReference.componentInstance.closeModalOnSubmit = closeModalOnSubmit;
		modalReference.componentInstance.inputs = action
			? []
			: [
					{
						key: 'reason',
						label: '',
						type: INPUT_BUILDER_TYPES.FREE_TEXT,
						config: { hideTopLabel: true },
						validations: {
							exists: true,
							min: 10,
						},
					},
			  ];

		return modalReference;
	}
}

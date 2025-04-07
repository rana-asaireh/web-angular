import { Component, Input } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Applicant } from '@shared/models/applicant';
import { SuggestedDate } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-reschedule-interview-request-modal',
	templateUrl: './reschedule-interview-request-modal.component.html',
	styleUrls: ['./reschedule-interview-request-modal.component.scss'],
})
export class RescheduleInterviewRequestModalComponent {
	@Input() application?: Applicant;
	@Input() suggestedDates?: SuggestedDate;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.reschedule_request',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};

	constructor(public modal: NgbActiveModal, private ngbModal: NgbModal, private translateService: TranslateService) {}

	openActionModal(accept: boolean): void {
		const modalReference = this.ngbModal.open(ModalComponent);
		if (accept) {
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.accept_confirmation',
			);
			modalReference.componentInstance.body = this.translateService.instant('talent_acquisition.accept_body');
			modalReference.componentInstance.confirmationType = 'submit';
		} else {
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.reject_confirmation',
			);
			modalReference.componentInstance.inputs = [
				{
					key: 'reason',
					label: 'talent_acquisition.reason_for_rejection',
					type: INPUT_BUILDER_TYPES.FREE_TEXT,
					config: {
						rows: 5,
					},
					validations: { exists: true, min: 10 },
				},
			];
		}
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.result.then(data => {
			this.modal.close({ accept, ...data });
		});
	}
}

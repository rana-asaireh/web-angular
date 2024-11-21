import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';

@Injectable({
	providedIn: 'root',
})
export class BrowsingService {
	private isHaveUnsavedChanges = false;

	setisHaveUnsavedChanges({ value }: { value: boolean }): void {
		this.isHaveUnsavedChanges = value;
	}

	getIsHaveUnsavedChanges(): boolean {
		return this.isHaveUnsavedChanges;
	}

	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	async checkCanDeactivate({ isCanDeactivate }: { isCanDeactivate: boolean }): Promise<boolean> {
		if (isCanDeactivate) {
			const modalReference = this.modalService.open(ModalComponent);
			modalReference.componentInstance.header = 'others.confirm_leave_page';
			modalReference.componentInstance.body = this.translateService.instant(
				'others.confirmation_leave_pgae_message',
			);
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.type = MODAL_TYPES.CONFIRMATION;
			return modalReference.result
				.then(() => {
					return true;
				})
				.catch(() => {
					return false;
				});
		} else {
			return true;
		}
	}
}

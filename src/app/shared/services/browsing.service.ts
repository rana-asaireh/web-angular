import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class BrowsingService {
	private isHasUnsavedChangesSubject = new BehaviorSubject<boolean>(false);
	isHasUnsavedChanges$ = this.isHasUnsavedChangesSubject.asObservable();

	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	setIsHasUnsavedChanges({ value }: { value: boolean }): void {
		this.isHasUnsavedChangesSubject.next(value);
	}

	getIsHasUnsavedChanges(): boolean {
		return this.isHasUnsavedChangesSubject.getValue();
	}

	async checkCanDeactivate({ isCanDeactivate }: { isCanDeactivate: boolean }): Promise<boolean> {
		if (isCanDeactivate) {
			return true;
		}
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'others.confirm_leave_page';
		modalReference.componentInstance.body = this.translateService.instant('others.confirmation_leave_pgae_message');
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.type = MODAL_TYPES.CONFIRMATION;
		return modalReference.result
			.then(() => {
				return true;
			})
			.catch(() => {
				return false;
			});
	}
}

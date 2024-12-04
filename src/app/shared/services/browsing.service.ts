import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class BrowsingService {
	private hasUnsavedChangesSubject = new BehaviorSubject<boolean>(false);
	hasUnsavedChanges$ = this.hasUnsavedChangesSubject.asObservable();

	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	setHasUnsavedChanges({ value }: { value: boolean }): void {
		this.hasUnsavedChangesSubject.next(value);
	}

	getHasUnsavedChanges(): boolean {
		return this.hasUnsavedChangesSubject.getValue();
	}

	async checkCanDeactivate({ isCanDeactivate }: { isCanDeactivate: boolean }): Promise<boolean> {
		if (isCanDeactivate) {
			return true;
		}
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'others.confirm_leave_page';
		modalReference.componentInstance.body = this.translateService.instant('others.confirmation_leave_pgae_message');
		modalReference.componentInstance.confirmationType = 'submit';
		return modalReference.result
			.then(() => {
				return true;
			})
			.catch(() => {
				return false;
			});
	}
}

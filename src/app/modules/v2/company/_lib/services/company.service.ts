import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ShareWithClientModalComponent } from '../components/share-with-client-modal/share-with-client-modal.component';

@Injectable({
	providedIn: 'root',
})
export class CompanyService {
	constructor(private modalService: NgbModal) {}

	openShareWithClientModal({ jobPostId }: { jobPostId: string }): NgbModalRef {
		const modalReference = this.modalService.open(ShareWithClientModalComponent);
		modalReference.componentInstance.jobPostId = jobPostId;
		return modalReference;
	}
}

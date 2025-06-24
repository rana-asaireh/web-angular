import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { BannedCandidateModalComponent } from './banned-candidate-modal/banned-candidate-modal.component';
import { BannedCandidateItem, BannedCandidatePayload, BannedCandidatesResponse } from './banned-candidate.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class BannedCandidateService {
	constructor(private modalService: NgbModal, private http: HttpClient, private translate: TranslateService) {}

	openBannedCandidateModal({ candidate }: { candidate?: BannedCandidateItem } = {}): NgbModalRef {
		const modalRef = this.modalService.open(BannedCandidateModalComponent);
		modalRef.componentInstance.candidate = candidate;
		return modalRef;
	}

	openDeleteConfirmationModal(): NgbModalRef {
		const modalRef = this.modalService.open(ModalComponent);
		modalRef.componentInstance.header = 'others.delete_banned_candidate_modal_title';
		modalRef.componentInstance.body = this.translate.instant('others.delete_banned_candidate_modal_body');
		return modalRef;
	}

	getBannedCandidates({ page, term }: { page?: number; term?: string }): Observable<BannedCandidatesResponse> {
		return this.http.get<BannedCandidatesResponse>(apiPaths.admin.bannedCandidates.list, {
			params: {
				page: page || 1,
				...(term ? { term } : {}),
			},
		});
	}

	createBannedCandidate(payload: BannedCandidatePayload): Observable<BannedCandidateItem> {
		return this.http.post<BannedCandidateItem>(apiPaths.admin.bannedCandidates.create, payload);
	}

	updateBannedCandidate(payload: Partial<BannedCandidateItem>): Observable<BannedCandidateItem> {
		return this.http.patch<BannedCandidateItem>(
			apiPaths.admin.bannedCandidates.update.replace('{id}', payload._id || ''),
			payload,
		);
	}

	deleteBannedCandidate({ id }: { id: string }): Observable<BannedCandidateItem> {
		return this.http.delete<BannedCandidateItem>(apiPaths.admin.bannedCandidates.delete.replace('{id}', id));
	}
}

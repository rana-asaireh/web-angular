import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { BannedCandidateModalComponent } from './banned-candidate-modal/banned-candidate-modal.component';
import { BannedCandidate, BannedCandidatesApiResponse } from './banned-candidate.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class BannedCandidateService {
	constructor(private modalService: NgbModal, private http: HttpClient, private translate: TranslateService) {}

	openBannedCandidateModal({ candidate }: { candidate?: BannedCandidate } = {}): NgbModalRef {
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

	getBannedCandidates({ page, term }: { page?: number; term?: string }): Observable<BannedCandidatesApiResponse> {
		return this.http.get<BannedCandidatesApiResponse>(apiPaths.admin.bannedCandidates.list, {
			params: {
				page: page || 1,
				...(term ? { term } : {}),
			},
		});
	}

	createBannedCandidate({
		candidate_id,
		reason,
		end_date,
	}: {
		candidate_id: string;
		reason: string;
		end_date: string;
	}): Observable<BannedCandidate> {
		return this.http.post<BannedCandidate>(apiPaths.admin.bannedCandidates.create, {
			candidate_id,
			reason,
			end_date,
		});
	}

	updateBannedCandidate({
		_id,
		candidate_id,
		reason,
		end_date,
	}: Partial<BannedCandidate>): Observable<BannedCandidate> {
		return this.http.patch<BannedCandidate>(apiPaths.admin.bannedCandidates.update.replace('{id}', _id || ''), {
			candidate_id,
			reason,
			end_date,
		});
	}

	deleteBannedCandidate({ id }: { id: string }): Observable<BannedCandidate> {
		return this.http.delete<BannedCandidate>(apiPaths.admin.bannedCandidates.delete.replace('{id}', id));
	}
}

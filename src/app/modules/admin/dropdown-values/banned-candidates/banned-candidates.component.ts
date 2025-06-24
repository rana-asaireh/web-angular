import { Component, OnInit } from '@angular/core';
import { TableColumnDefinition, TableAction } from '@shared/components/table/table.models';
import { BannedCandidate, BannedCandidatesApiResponse } from './banned-candidate.model';
import { BannedCandidateService } from './banned-candidate.service';
import { DEFAULT_DATE_FORMAT, TABLE_ACTIONS } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-banned-candidates',
	templateUrl: './banned-candidates.component.html',
	styleUrls: ['./banned-candidates.component.scss'],
})
export class BannedCandidatesComponent implements OnInit {
	columnDefinitions: TableColumnDefinition[] = [
		{ header: 'others.candidate_id', key: 'candidate_id' },
		{ header: 'others.ban_end_date', key: 'end_date', dateFormat: DEFAULT_DATE_FORMAT, placeholder: '-' },
		{ header: 'others.ban_reason', key: 'reason' },
	];
	tableRows: BannedCandidate[] = [];
	tableActions: TableAction[] = [
		{ actionId: TABLE_ACTIONS.EDIT, icon: 'ri-pencil-fill', buttonType: 'btn-outline-dark' },
		{
			actionId: TABLE_ACTIONS.DELETE,
			icon: 'ri-delete-bin-fill',
			buttonType: 'btn-outline-danger',
		},
	];
	searchQuery = { term: '' };
	searchInputValue = '';

	constructor(
		private bannedCanddiateService: BannedCandidateService,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(params => {
			this.searchQuery.term = params.term || '';
			this.searchInputValue = this.searchQuery.term;
			this.paginationService.pagination.page = +params.page || 1;
			this.getBannedCandidates();
		});
	}

	getBannedCandidates(): void {
		this.bannedCanddiateService
			.getBannedCandidates({ page: this.paginationService.pagination.page, term: this.searchQuery.term })
			.subscribe((data: BannedCandidatesApiResponse) => {
				this.tableRows = data.docs;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					data.totalDocs,
					data.limit,
				);
			});
	}

	handleAction({ actionId, row }: { actionId: string; row: BannedCandidate }): void {
		switch (actionId) {
			case TABLE_ACTIONS.EDIT:
				this.handleEditAction({ row });
				break;
			case TABLE_ACTIONS.DELETE:
				this.handleDeleteAction({ row });
				break;
		}
	}

	handleCreateAction(): void {
		this.openBannedCandidateModalHandler({
			modalType: 'bannedCandidateModal',
			serviceCall: (data: BannedCandidate) => this.bannedCanddiateService.createBannedCandidate(data),
			toastMessage: 'others.candidate_banned_successfully',
			modalInput: undefined,
		});
	}

	handleEditAction({ row }: { row: BannedCandidate }): void {
		this.openBannedCandidateModalHandler({
			modalType: 'bannedCandidateModal',
			serviceCall: (data: BannedCandidate) =>
				this.bannedCanddiateService.updateBannedCandidate({ ...data, _id: row._id }),
			toastMessage: 'others.banned_candidate_updated_successfully',
			modalInput: { candidate: row },
		});
	}

	handleDeleteAction({ row }: { row: BannedCandidate }): void {
		this.openBannedCandidateModalHandler({
			modalType: 'deleteModal',
			serviceCall: () => this.bannedCanddiateService.deleteBannedCandidate({ id: row._id }),
			toastMessage: 'others.candidate_unbanned_successfully',
			modalInput: undefined,
		});
	}

	private openBannedCandidateModalHandler({
		modalType,
		serviceCall,
		toastMessage,
		modalInput,
	}: {
		modalType: 'bannedCandidateModal' | 'deleteModal';
		serviceCall: (data: BannedCandidate) => Observable<BannedCandidate>;
		toastMessage: string;
		modalInput?: { candidate?: BannedCandidate };
	}): void {
		let modal: NgbModalRef;
		if (modalType === 'bannedCandidateModal') {
			modal = this.bannedCanddiateService.openBannedCandidateModal(modalInput);
			modal.componentInstance.formSubmitted.subscribe((data: BannedCandidate) => {
				modal.componentInstance.loading = true;
				serviceCall(data)
					.subscribe(() => {
						this.getBannedCandidates();
						this.toastService.showToastMessage({ message: this.translateService.instant(toastMessage) });
						modal.close();
					})
					.add(() => (modal.componentInstance.loading = false));
			});
		} else if (modalType === 'deleteModal') {
			modal = this.bannedCanddiateService.openDeleteConfirmationModal();
			modal.componentInstance.formSubmitted.subscribe(() => {
				serviceCall({} as BannedCandidate).subscribe(() => {
					this.getBannedCandidates();
					this.toastService.showToastMessage({ message: this.translateService.instant(toastMessage) });
					modal.close();
				});
			});
		}
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}
}

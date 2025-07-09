import { Component, OnInit } from '@angular/core';
import { TableColumnDefinition, TableAction } from '@shared/components/table/table.models';
import { BannedCandidateService } from './banned-candidate.service';
import { DEFAULT_DATE_FORMAT, TABLE_ACTIONS } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BannedCandidateItem, BannedCandidatePayload, BannedCandidatesResponse } from './banned-candidate.model';

@Component({
	selector: 'hyr-banned-candidates',
	templateUrl: './banned-candidates.component.html',
	styleUrls: ['./banned-candidates.component.scss'],
})
export class BannedCandidatesComponent implements OnInit {
	columnDefinitions: TableColumnDefinition[] = [
		{ header: 'others.candidate_id', key: 'candidate_id' },
		{ header: 'others.ban_end_date', key: 'end_date', dateFormat: DEFAULT_DATE_FORMAT },
		{ header: 'others.ban_reason', key: 'reason' },
	];
	tableRows: BannedCandidateItem[] = [];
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
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.searchQuery.term = params.get('term') || '';
			this.searchInputValue = this.searchQuery.term;
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getBannedCandidates();
		});
	}

	getBannedCandidates(): void {
		this.bannedCanddiateService
			.getBannedCandidates({ page: this.paginationService.pagination.page, term: this.searchQuery.term })
			.subscribe(({ docs, totalDocs, limit }: BannedCandidatesResponse) => {
				this.tableRows = docs;
				this.paginationService.setPagination(this.paginationService.pagination.page, totalDocs, limit);
			});
	}

	handleAction({ actionId, row }: { actionId: string; row: BannedCandidateItem }): void {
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
			toastMessage: 'others.candidate_banned_successfully',
			serviceCall: (data: BannedCandidatePayload) => this.bannedCanddiateService.createBannedCandidate(data),
		});
	}

	handleEditAction({ row }: { row: BannedCandidateItem }): void {
		this.openBannedCandidateModalHandler({
			modalType: 'bannedCandidateModal',
			toastMessage: 'others.banned_candidate_updated_successfully',
			modalInput: { candidate: row },
			serviceCall: (data: BannedCandidatePayload) =>
				this.bannedCanddiateService.updateBannedCandidate({ ...data, _id: row._id }),
		});
	}

	handleDeleteAction({ row }: { row: BannedCandidateItem }): void {
		this.openBannedCandidateModalHandler({
			modalType: 'deleteModal',
			toastMessage: 'others.candidate_unbanned_successfully',
			serviceCall: () => this.bannedCanddiateService.deleteBannedCandidate({ id: row._id }),
		});
	}

	private openBannedCandidateModalHandler({
		serviceCall,
		modalType,
		toastMessage,
		modalInput,
	}: {
		modalType: 'bannedCandidateModal' | 'deleteModal';
		toastMessage: string;
		modalInput?: { candidate?: BannedCandidateItem };
		serviceCall: (data: BannedCandidatePayload) => Observable<BannedCandidateItem>;
	}): void {
		const modal = {
			bannedCandidateModal: () => this.bannedCanddiateService.openBannedCandidateModal(modalInput),
			deleteModal: () => this.bannedCanddiateService.openDeleteConfirmationModal(),
		};

		const modalRef = modal[modalType]();

		modalRef.componentInstance.formSubmitted.subscribe((data: BannedCandidatePayload) => {
			serviceCall(data).subscribe(() => {
				this.getBannedCandidates();
				this.toastService.showToastMessage({ message: this.translateService.instant(toastMessage) });
				modalRef.close();
			});
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}
}

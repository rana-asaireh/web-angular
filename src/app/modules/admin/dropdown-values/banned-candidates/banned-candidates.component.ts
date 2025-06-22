import { Component, OnInit } from '@angular/core';
import { TableColumnDefinition, TableAction } from '@shared/components/table/table.models';
import { BannedCandidate, BannedCandidatesApiResponse } from './banned-candidate.model';
import { BannedCandidateService } from './banned-candidate.service';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-banned-candidates',
	templateUrl: './banned-candidates.component.html',
	styleUrls: ['./banned-candidates.component.scss'],
})
export class BannedCandidatesComponent implements OnInit {
	columnDefinitions: TableColumnDefinition[] = [
		{ header: 'others.candidate_id', key: 'candidate_id' },
		{ header: 'others.ban_end_date', key: 'end_date', dateFormat: DEFAULT_DATE_FORMAT, placeholder: '---' },
		{ header: 'others.ban_reason', key: 'reason' },
	];
	tableRows: BannedCandidate[] = [];
	tableActions: TableAction[] = [
		{ actionId: 'edit', icon: 'ri-pencil-fill', buttonType: 'btn-outline-dark' },
		{
			actionId: 'delete',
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

	openCreateBannedCandidateModal(): void {
		const modal = this.bannedCanddiateService.openBannedCandidateModal();
		modal.componentInstance.formSubmitted.subscribe((data: BannedCandidate) => {
			modal.componentInstance.loading = true;
			this.bannedCanddiateService
				.createBannedCandidate(data)
				.subscribe(() => {
					this.getBannedCandidates();
					this.toastService.showToastMessage({
						message: this.translateService.instant('others.candidate_banned_successfully'),
					});
					modal.close();
				})
				.add(() => (modal.componentInstance.loading = false));
		});
	}

	handleAction({ actionId, row }: { actionId: string; row: BannedCandidate }): void {
		switch (actionId) {
			case 'edit':
				this.handleEditAction({ row });
				break;
			case 'delete':
				this.handleDeleteAction({ row });
				break;
		}
	}

	handleEditAction({ row }: { row: BannedCandidate }): void {
		const modal = this.bannedCanddiateService.openBannedCandidateModal({ candidate: row });
		modal.componentInstance.formSubmitted.subscribe((data: BannedCandidate) => {
			modal.componentInstance.loading = true;
			this.bannedCanddiateService
				.updateBannedCandidate({ ...data, _id: row._id })
				.subscribe(() => {
					modal.close();
					this.getBannedCandidates();
					this.toastService.showToastMessage({
						message: this.translateService.instant('others.banned_candidate_updated_successfully'),
					});
				})
				.add(() => (modal.componentInstance.loading = false));
		});
	}

	handleDeleteAction({ row }: { row: BannedCandidate }): void {
		const modal = this.bannedCanddiateService.openDeleteConfirmationModal();
		modal.componentInstance.formSubmitted.subscribe(() => {
			this.bannedCanddiateService.deleteBannedCandidate({ id: row._id }).subscribe(() => {
				this.getBannedCandidates();
				this.toastService.showToastMessage({
					message: this.translateService.instant('others.candidate_unbanned_successfully'),
				});
				modal.close();
			});
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}
}

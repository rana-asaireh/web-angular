import { Component, OnInit } from '@angular/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-delegation-transactions-list',
	templateUrl: './delegation-transactions-list.component.html',
	styleUrls: ['./delegation-transactions-list.component.scss'],
})
export class DelegationTransactionsListComponent implements OnInit {
	// TODO:delegation transactions
	tableHeaders = ['Date_&_Time', 'on_behalf_of', 'email_subject', 'action'];
	delegationTransactionsList = [
		{ date: '', name: 'name', action: '' },
		{ date: '', name: 'name', action: '' },
		{ date: '', name: 'name', action: '' },
		{ date: '', name: 'name', action: '' },
	];
	searchInputValue = '';
	isLoading = true;

	constructor(public paginationService: PaginationService) {}

	ngOnInit(): void {
		this.getDelegationTransactionsList();
	}

	getDelegationTransactionsList(): void {
		// this.delegationTransactionsService
		// 	.getDelegationTransactionsList({
		// 		page: this.paginationService.pagination.page,
		// 		query: this.searchInputValue,
		// 		sort: 'created_at:-1',
		// 		...this.route.snapshot.queryParams,
		// 	})
		// 	.subscribe(
		// 		(data: AuditLogList) => {
		// 			this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
		// 			this.auditLogList = data;
		// 			this.isLoading = false;
		// 		},
		// 		() => {
		// 			this.isLoading = false;
		// 		},
		// 	);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}

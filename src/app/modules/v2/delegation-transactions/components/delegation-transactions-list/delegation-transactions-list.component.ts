import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-delegation-transactions-list',
	templateUrl: './delegation-transactions-list.component.html',
	styleUrls: ['./delegation-transactions-list.component.scss'],
})
export class DelegationTransactionsListComponent implements OnInit {
	tableHeaders = ['date', 'name', 'action'];
	delegationTransactionsList = [
		{ date: 'test', name: 'name', action: '' },
		{ date: 'testtest', name: 'name', action: '' },
		{ date: 'testtest', name: 'name', action: '' },
		{ date: 'test', name: 'name', action: '' },
	];
	searchInputValue = '';
	constructor() {}

	ngOnInit(): void {}
}

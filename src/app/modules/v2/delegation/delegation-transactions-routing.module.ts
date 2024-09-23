import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DelegationTransactionsListComponent } from './components/delegation-transactions-list/delegation-transactions-list.component';

const routes: Routes = [
	{
		path: '',
		component: DelegationTransactionsListComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DelegationTransactionsRoutingModule {}

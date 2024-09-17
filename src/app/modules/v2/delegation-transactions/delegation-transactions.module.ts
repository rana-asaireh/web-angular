import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { DelegationTransactionsListComponent } from './components/delegation-transactions-list/delegation-transactions-list.component';
import { DelegationTransactionsRoutingModule } from './delegation-transactions-routing.module';
import { DelegationLogsListComponent } from './components/delegation-logs-list/delegation-logs-list.component';

@NgModule({
	declarations: [DelegationTransactionsListComponent, DelegationLogsListComponent],
	imports: [CommonModule, DelegationTransactionsRoutingModule, SharedModule, NgbModule, RouterModule],
})
export class DelegationTransactionsModule {}

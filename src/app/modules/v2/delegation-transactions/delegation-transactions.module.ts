import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { RouterModule } from '@angular/router';
import { DelegationTransactionsItemComponent } from './components/delegation-transactions-item/delegation-transactions-item.component';
import { DelegationTransactionsListComponent } from './components/delegation-transactions-list/delegation-transactions-list.component';
import { DelegationTransactionsRoutingModule } from './delegation-transactions-routing.module';

@NgModule({
	declarations: [DelegationTransactionsListComponent, DelegationTransactionsItemComponent],
	imports: [CommonModule, DelegationTransactionsRoutingModule, SharedModule, NgbModule, RouterModule],
})
export class DelegationTransactionsModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { AdminAccessRequestsRoutingModule } from './admin-access-requests-routing.module';
import { AdminAccessRequestsListComponent } from './components/admin-access-requests-list/admin-access-requests-list.component';
import { UpdateAccessRequestStatusModalComponent } from './components/update-access-request-status-modal/update-access-request-status-modal.component';

@NgModule({
	declarations: [AdminAccessRequestsListComponent, UpdateAccessRequestStatusModalComponent],
	imports: [CommonModule, AdminAccessRequestsRoutingModule, SharedModule, NgbModule, RouterModule],
})
export class AdminAccessRequestsModule {}

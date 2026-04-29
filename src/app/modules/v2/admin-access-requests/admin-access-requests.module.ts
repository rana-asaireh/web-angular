import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { UpdateAccessRequestStatusModalComponent } from './components/update-access-request-status-modal/update-access-request-status-modal.component';

@NgModule({
	declarations: [UpdateAccessRequestStatusModalComponent],
	imports: [CommonModule, SharedModule, NgbModule, RouterModule],
})
export class AdminAccessRequestsModule {}

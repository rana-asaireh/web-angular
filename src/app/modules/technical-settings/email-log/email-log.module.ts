import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { EmailLogRoutingModule } from './email-log-routing.module';
import { EmailLogComponent } from './components/email-log/email-log.component';
import { EmailLogDetailsModalComponent } from './components/email-log-details-modal/email-log-details-modal.component';

@NgModule({
	declarations: [EmailLogComponent, EmailLogDetailsModalComponent],
	imports: [CommonModule, SharedModule, EmailLogRoutingModule],
})
export class EmailLogModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { EmailLogRoutingModule } from './email-log-routing.module';
import { EmailLogComponent } from './components/email-log/email-log.component';

@NgModule({
	declarations: [EmailLogComponent],
	imports: [CommonModule, SharedModule, EmailLogRoutingModule],
})
export class EmailLogModule {}

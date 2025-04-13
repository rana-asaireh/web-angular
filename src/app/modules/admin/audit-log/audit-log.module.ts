import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AuditLogRoutingModule } from './audit-log-routing.module';
import { AuditLogComponent } from './audit-log/audit-log.component';
import { AuditLogTableComponent } from './audit-log/audit-log-table/audit-log-table.component';
import { AuditLogChangesModalComponent } from './audit-log-changes-modal/audit-log-changes-modal.component';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { SecurityAuditLogComponent } from './security-audit-log/security-audit-log.component';

@NgModule({
	declarations: [AuditLogComponent, AuditLogTableComponent, AuditLogChangesModalComponent, SecurityAuditLogComponent],
	imports: [
		CommonModule,
		AuditLogRoutingModule,
		SharedModule,
		CommonModule,
		ReactiveFormsModule,
		NgbModule,
		SearchV2Module,
	],
	providers: [DatePipe],
})
export class AuditLogModule {}

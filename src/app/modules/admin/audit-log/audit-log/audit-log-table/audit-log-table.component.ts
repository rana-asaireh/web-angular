import { Component, Input } from '@angular/core';
import { AuditLog } from '@shared/models/audit-log.model';
import { AuditLogChangesModalComponent } from '../../audit-log-changes-modal/audit-log-changes-modal.component';
import { AuditLogService } from '../../services/audit-log.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-audit-log-table',
	templateUrl: './audit-log-table.component.html',
	styleUrls: ['./audit-log-table.component.scss'],
})
export class AuditLogTableComponent {
	@Input() data: AuditLog[] = [];
	isLoading = false;

	constructor(private auditLogService: AuditLogService, private modalService: NgbModal) {}

	viewChanges(auditLog: AuditLog): void {
		this.isLoading = true;
		this.auditLogService.getLogById(auditLog._id).subscribe(
			(auditLogWithChanges: AuditLog) => {
				const modal = this.modalService.open(AuditLogChangesModalComponent, {
					size: 'lg',
				});
				modal.componentInstance.auditLog = auditLogWithChanges;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}

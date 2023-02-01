import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AuditLog } from '@shared/models/audit-log.model';

@Component({
	selector: 'hyr-audit-log-table',
	templateUrl: './audit-log-table.component.html',
	styleUrls: ['./audit-log-table.component.scss'],
})
export class AuditLogTableComponent implements OnInit {
	@Input() data: AuditLog[] = [];
	@Output() viewChangesClicked: EventEmitter<AuditLog> = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}

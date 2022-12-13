import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuditLog, Changes } from '@shared/models/audit-log.model';

@Component({
	selector: 'hyr-audit-log-changes-modal',
	templateUrl: './audit-log-changes-modal.component.html',
	styleUrls: ['./audit-log-changes-modal.component.scss'],
})
export class AuditLogChangesModalComponent implements OnInit {
	@Input() auditLog!: AuditLog;
	changes: Changes[] = [];
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.formatChanges(this.auditLog?.changes);
	}

	formatChanges(changes: { before: any; after: any }): void {
		this.changes = [];
		if (!changes.before) {
			changes.before = {};
		}
		if (!changes.after) {
			changes.after = {};
		}
		const keys = new Set([...Object.keys(changes.before), ...Object.keys(changes.after)]);

		keys.forEach(key => {
			const indexes = key.match(/_[0-9]+/g)?.map(val => val.replace('_', ''));
			if (
				(changes.before[key] === undefined || changes.before[key] === null) &&
				changes.after[key] !== undefined &&
				changes.after[key] !== null
			) {
				this.addChange({
					mode: 'added',
					key,
					before: changes.before[key],
					after: changes.after[key],
					indexes,
				});
			} else if (
				(changes.after[key] === undefined || changes.after[key] === null) &&
				changes.before[key] !== undefined &&
				changes.before[key] !== null
			) {
				this.addChange({
					mode: 'removed',
					key,
					before: changes.before[key],
					after: changes.after[key],
					indexes,
				});
			} else if (changes.before[key] !== changes.after[key]) {
				this.addChange({
					mode: 'modified',
					key,
					before: changes.before[key],
					after: changes.after[key],
					indexes,
				});
			}
		});
	}

	addChange(change: Changes): void {
		change.key = change.key.replace(/\_[0-9]+/g, '');
		this.changes.push(change);
	}
}

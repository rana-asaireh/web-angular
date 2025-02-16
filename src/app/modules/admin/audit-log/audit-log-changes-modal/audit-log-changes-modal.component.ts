import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AUDIT_ARRAY_INDEX_REGEX, DATE_VALIDATION_REGEX } from '@shared/constants/regex';
import { AuditLog, LogChangeItem } from '@shared/models/audit-log.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-audit-log-changes-modal',
	templateUrl: './audit-log-changes-modal.component.html',
	styleUrls: ['./audit-log-changes-modal.component.scss'],
})
export class AuditLogChangesModalComponent implements OnInit {
	@Input() auditLog!: AuditLog;
	modelChanges: LogChangeItem[] = [];
	modalSchema: ModalWrapper = {
		title: 'audit_log.changes',
		isSubmitButtonShown: false,
		isHeaderWithBorder: true,
	};
	currentLanguage = this.currentUserService.getCurrentLanguage();

	constructor(
		public modal: NgbActiveModal,
		private datePipe: DatePipe,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.formatChanges(this.auditLog?.changes);
	}

	formatChanges(changes: { before: any; after: any }): void {
		this.modelChanges = [];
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
				(changes.before[key] === undefined || changes.before[key] === null || changes.before[key] === '') &&
				(changes.after[key] === undefined || changes.after[key] === null || changes.after[key] === '')
			) {
				return;
			} else if (
				(changes.before[key] === undefined || changes.before[key] === null) &&
				changes.after[key] !== undefined &&
				changes.after[key] !== null
			) {
				this.addChange({
					mode: 'added',
					key,
					before: this.formatDate(changes.before[key]),
					after: this.formatDate(changes.after[key]),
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
					before: this.formatDate(changes.before[key]),
					after: this.formatDate(changes.after[key]),
					indexes,
				});
			} else if (changes.before[key] !== changes.after[key]) {
				this.addChange({
					mode: 'modified',
					key,
					before: this.formatDate(changes.before[key]),
					after: this.formatDate(changes.after[key]),
					indexes,
				});
			}
		});
	}

	formatDate(data: string | number | null): string | number | null {
		if (typeof data === 'string' && data.match(DATE_VALIDATION_REGEX)) {
			return this.datePipe.transform(data, 'd MMMM, y  h:mm a', undefined, this.currentLanguage);
		}
		return data;
	}

	addChange(change: LogChangeItem): void {
		change.key = change.key.replace(AUDIT_ARRAY_INDEX_REGEX, '');
		this.modelChanges.push(change);
	}
}

import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuditLog, AuditLogList } from '@shared/models/audit-log.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Pagination } from '@shared/models/pagination.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { AuditLogChangesModalComponent } from '../audit-log-changes-modal/audit-log-changes-modal.component';
import { AuditLogService } from '../services/audit-log.service';

@Component({
	selector: 'hyr-audit-log',
	templateUrl: './audit-log.component.html',
	styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit {
	auditLogList!: AuditLogList;
	pagination: Pagination = getPaginationInitials();
	filters: DynamicInput[] = [
		{
			key: 'date_from',
			label: 'audit_log.date_from',
			type: INPUT_BUILDER_TYPES.DATE,
			config: {
				hideTopLabel: true,
			},
		},
		{
			key: 'date_to',
			label: 'audit_log.date_to',
			type: INPUT_BUILDER_TYPES.DATE,
			config: {
				hideTopLabel: true,
			},
		},
	];
	searchParams: { [key: string]: string } = {};

	constructor(private auditLogService: AuditLogService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		this.auditLogService
			.getLogsList({ page: this.pagination.page, sort: 'created_at:-1', ...this.searchParams })
			.subscribe((data: AuditLogList) => {
				this.auditLogList = data;
				this.setPagination(data.page, data.totalDocs, data.limit);
			});
	}

	submitSearch($event: any): void {
		$event.date_from = $event.date_from ? yearMonthDay($event.date_from) : '';
		$event.date_to = $event.date_to ? yearMonthDay($event.date_to) : '';
		this.searchParams = $event;
		this.loadData();
	}

	viewChanges(auditLog: AuditLog): void {
		this.auditLogService.getLogById(auditLog._id).subscribe((auditLogWithChanges: AuditLog) => {
			const modal = this.modalService.open(AuditLogChangesModalComponent, {
				size: 'lg',
			});
			modal.componentInstance.auditLog = auditLogWithChanges;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadData();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}
}

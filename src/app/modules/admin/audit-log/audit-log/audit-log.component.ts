import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuditLog, AuditLogList } from '@shared/models/audit-log.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { AuditLogChangesModalComponent } from '../audit-log-changes-modal/audit-log-changes-modal.component';
import { AuditLogService } from '../services/audit-log.service';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
	selector: 'hyr-audit-log',
	templateUrl: './audit-log.component.html',
	styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit {
	auditLogList!: AuditLogList;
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

	constructor(
		private auditLogService: AuditLogService,
		private modalService: NgbModal,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadData();
		});
	}

	loadData(): void {
		this.auditLogService
			.getLogsList({ page: this.paginationService.pagination.page, sort: 'created_at:-1', ...this.searchParams })
			.subscribe((data: AuditLogList) => {
				this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
				this.auditLogList = data;
			});
	}

	submitSearch($event: any): void {
		$event.date_from = $event.date_from ? yearMonthDay($event.date_from) : '';
		$event.date_to = $event.date_to ? yearMonthDay($event.date_to) : '';
		$event.query = $event.query || '';
		this.searchParams = $event;
		this.paginationService.pagination.page = 1;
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

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}

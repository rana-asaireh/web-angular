import { Component, OnInit } from '@angular/core';
import { TableAction, TableColumnDefinition } from '@shared/components/table/table.models';
import { emailLogSchema } from '../../schemas/email-log.schema';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { EmailLog, EmailLogList } from '../../models/email-log-list.model';
import { EmailLogService } from '../../services/email-log.service';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { EMAIL_LOG_STATUS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-email-log',
	templateUrl: './email-log.component.html',
	styleUrls: ['./email-log.component.scss'],
})
export class EmailLogComponent implements OnInit {
	statusClassName = {
		[EMAIL_LOG_STATUS.PENDING]: 'text-warning',
		[EMAIL_LOG_STATUS.FAILED]: 'text-danger',
		[EMAIL_LOG_STATUS.DELIVERED]: 'text-success',
		[EMAIL_LOG_STATUS.CANCELLED]: 'text-danger',
	};
	columnDefinitions: TableColumnDefinition<EmailLog>[] = [
		{ header: 'technical_settings.email_log.subject', key: 'subject', width: '40%' },
		{
			header: 'technical_settings.email_log.receiver_name',
			key: (row: EmailLog) => row.user?.full_name || '',
			width: '200',
		},
		{ header: 'technical_settings.email_log.email', key: 'email', width: '300' },
		{
			header: 'technical_settings.email_log.status',
			key: (row: EmailLog) =>
				`<span class="${this.statusClassName[row.status]}">${this.translateService.instant(
					`technical_settings.email_log.${row.status}`,
				)}</span>`,
			tooltip: (row: EmailLog) => this.translateService.instant(`technical_settings.email_log.${row.status}`),
			width: '150',
		},
		{ header: 'technical_settings.email_log.sent_at', key: 'sent_at', dateFormat: 'medium', width: '300' },
	];
	actions: TableAction[] = [{ icon: 'ri-eye-line', buttonType: 'btn-primary', actionId: 'view' }];
	emailLogSchema = emailLogSchema;
	websiteSettings!: WebsiteSettings;
	searchInputValue = '';
	emailLogList!: EmailLogList;
	isLoading = false;
	isExporting = false;
	hasEmailDocs = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private emailLogService: EmailLogService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
		this.route.queryParamMap.subscribe(() => {
			this.loadData();
		});
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	loadData(): void {
		this.isLoading = true;
		this.emailLogService
			.getEmailLogs({
				query: this.searchInputValue,
				...this.route.snapshot.queryParams,
			})
			.subscribe(
				(data: EmailLogList) => {
					this.emailLogList = data;
					this.hasEmailDocs = !!data.docs.length;
					this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	exportToExcel(): void {
		this.isExporting = true;
		this.emailLogService
			.exportLogsToExcel({
				...this.route.snapshot.queryParams,
			})
			.subscribe(
				data => {
					downloadFileUsingBlob(`email_logs_${new Date().toISOString()}.xlsx`, data);
					this.isExporting = false;
				},
				() => {
					this.isExporting = false;
				},
			);
	}

	viewDetails({ row }: { row: EmailLog }): void {
		this.emailLogService.openLogDetailsModal({
			emailLog: row,
		});
	}
}

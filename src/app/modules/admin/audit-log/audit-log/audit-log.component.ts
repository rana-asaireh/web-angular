import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AuditLog } from '@shared/models/audit-log.model';
import { AuditLogService } from '../services/audit-log.service';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { auditLogSchema } from '@v2/search/schemas/audit-log-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { DEFAULT_DATE_TIME_FORMAT } from '@shared/constants/general';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-audit-log',
	templateUrl: './audit-log.component.html',
	styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit, OnDestroy {
	@Input() isSecurity = false;
	@Input() columns = [
		{
			title: 'audit_log.date_and_time',
			value: ({ created_at }: AuditLog) =>
				created_at ? this.localizedDatePipe.transform(created_at, DEFAULT_DATE_TIME_FORMAT) : '',
		},
		{
			title: 'audit_log.user_type',
			value: ({ user }: AuditLog) => user?.type,
		},
		{
			title: 'audit_log.user_name',
			value: ({ user }: AuditLog) => this.getUserFullName({ user }),
		},
		{
			title: 'audit_log.email_user',
			value: ({ user }: AuditLog) => user?.email,
		},
		{
			title: 'audit_log.addres_ip',
			value: ({ ip }: AuditLog) => ip,
		},
		{
			title: 'audit_log.action_type',
			value: ({ operation }: AuditLog) => this.translateService.instant(`audit_log.${operation}`),
		},
		{
			title: 'audit_log.module',
			value: ({ object_name, report_name }: AuditLog) => {
				if (report_name) {
					return `${object_name} - ${this.translateService.instant('audit_log.' + report_name)}`;
				}

				return object_name;
			},
		},
	];
	onBehalfTranslation = '';
	commaTranslation = '';
	auditLogList!: AuditLog[];
	websiteSettings!: WebsiteSettings;
	isLoading = true;
	searchInputValue = '';
	withDynamicFilter = false;
	auditLogSchema: FiltersSchema[] = [];
	showPrevButton = false;
	showNextButton = true;
	isNextPageLoading = false;
	isPrevPageLoading = false;

	constructor(
		private auditLogService: AuditLogService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		public mainNavService: MainNavMenuService,
		private router: Router,
		private location: Location,
		private localizedDatePipe: LocalizedDatePipe,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.onBehalfTranslation = this.translateService.instant('others.delegatee');
		this.commaTranslation = this.translateService.instant('others.comma_v4');
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.route.queryParams.subscribe((params: Params) => {
			const queryParams = params;
			this.searchInputValue = queryParams?.term || '';
			this.showPrevButton = queryParams?.next_id || queryParams?.prev_id;
			this.loadData();
		});

		this.loadSearchSchema();
	}

	loadData(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.auditLogService
			.getLogsList({
				query: this.searchInputValue,
				security_change: this.isSecurity,
				...queryParams,
			})
			.subscribe(
				(data: AuditLog[]) => {
					// If there is no data returned
					if (!data.length) {
						// If we have Prev_id, we went back before first page, reset ids
						if (queryParams.prev_id) {
							this.isPrevPageLoading = false;
							return this.updatePaginationParams({
								next_id: undefined,
								prev_id: undefined,
							});
						} else if (queryParams.next_id) {
							// if we have next_id we went after last page, go back to the previous id and hide next button
							this.isNextPageLoading = false;
							this.showNextButton = false;
							this.location.back();
							return;
						}
					}

					this.auditLogList = data;
					this.isLoading = false;
					this.isNextPageLoading = false;
					this.isPrevPageLoading = false;
				},
				() => {
					this.isLoading = false;
					this.isNextPageLoading = false;
					this.isPrevPageLoading = false;
				},
			);
	}

	loadSearchSchema(): void {
		this.auditLogSchema = [
			...auditLogSchema.filter(schema => !this.isSecurity || !['module', 'action_type'].includes(schema.key)),
		];
	}

	prevPage(): void {
		this.showNextButton = true;
		const firstDoc = this.auditLogList[0];
		this.isPrevPageLoading = true;
		this.updatePaginationParams({
			prev_id: firstDoc?._id,
			next_id: undefined,
		});
	}

	nextPage(): void {
		const lastDoc = this.auditLogList[this.auditLogList?.length - 1];
		this.isNextPageLoading = true;
		this.updatePaginationParams({
			next_id: lastDoc?._id,
			prev_id: undefined,
		});
	}

	updatePaginationParams(params: { next_id?: string; prev_id?: string }): void {
		this.router.navigate([], {
			queryParams: params,
			replaceUrl: false,
			queryParamsHandling: 'merge',
		});
	}

	getUserFullName({ user }: { user: Admin }): string {
		const userFullName = user?.full_name;
		const delegateeUserFullName = user?.delegatee?.full_name;

		return `${delegateeUserFullName || userFullName}${
			delegateeUserFullName ? `${this.commaTranslation} ${this.onBehalfTranslation} ${userFullName}` : ``
		}`;
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}

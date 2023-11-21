import { Component, OnDestroy, OnInit } from '@angular/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { AuditLogList } from '@shared/models/audit-log.model';
import { AuditLogService } from '../services/audit-log.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { auditLogSchema } from '@v2/search/schemas/audit-log-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';

@Component({
	selector: 'hyr-audit-log',
	templateUrl: './audit-log.component.html',
	styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit, OnDestroy {
	auditLogList!: AuditLogList;
	websiteSettings!: WebsiteSettings;
	isLoading = true;
	searchInputValue = '';
	isFilterShown = false;
	withDynamicFilter = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	auditLogSchema = auditLogSchema;

	constructor(
		private auditLogService: AuditLogService,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		public mainNavService: MainNavMenuService,
	) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.getWebsiteSettings();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.searchInputValue = queryParams?.term || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadData();
		});
	}
	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	loadData(): void {
		this.auditLogService
			.getLogsList({
				page: this.paginationService.pagination.page,
				query: this.searchInputValue,
				sort: 'created_at:-1',
				...this.route.snapshot.queryParams,
			})
			.subscribe(
				(data: AuditLogList) => {
					this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
					this.auditLogList = data;
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}

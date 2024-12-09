import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuditLog } from '@shared/models/audit-log.model';
import { AuditLogService } from '../services/audit-log.service';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { auditLogSchema } from '@v2/search/schemas/audit-log-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-audit-log',
	templateUrl: './audit-log.component.html',
	styleUrls: ['./audit-log.component.scss'],
})
export class AuditLogComponent implements OnInit, OnDestroy {
	auditLogList!: AuditLog[];
	websiteSettings!: WebsiteSettings;
	isLoading = true;
	searchInputValue = '';
	withDynamicFilter = false;
	auditLogSchema = [...auditLogSchema];
	showPrevButton = false;
	showNextButton = true;
	isPageChanging = false;

	constructor(
		private auditLogService: AuditLogService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		public mainNavService: MainNavMenuService,
		private router: Router,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.route.queryParams.subscribe((params: Params) => {
			const queryParams = params;
			this.searchInputValue = queryParams?.term || '';
			this.showPrevButton = queryParams?.next_id || queryParams?.prev_id;
			this.loadData();
		});
	}

	loadData(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.auditLogService
			.getLogsList({
				query: this.searchInputValue,
				...queryParams,
			})
			.subscribe(
				(data: AuditLog[]) => {
					// If there is no data returned
					if (!data.length) {
						// If we have Prev_id, we went back before first page, reset ids
						if (queryParams.prev_id) {
							return this.updatePaginationParams({
								next_id: undefined,
								prev_id: undefined,
							});
						} else if (queryParams.next_id) {
							// if we have next_id we went after last page, go back to the previous id and hide next button
							this.showNextButton = false;
							this.location.back();
							return;
						}
					}

					this.auditLogList = data;
					this.isLoading = false;
					this.isPageChanging = false;
				},
				() => {
					this.isLoading = false;
					this.isPageChanging = false;
				},
			);
	}

	prevPage(): void {
		this.showNextButton = true;
		const firstDoc = this.auditLogList[0];
		this.updatePaginationParams({
			prev_id: firstDoc?._id,
			next_id: undefined,
		});
	}

	nextPage(): void {
		const lastDoc = this.auditLogList[this.auditLogList?.length - 1];
		this.updatePaginationParams({
			next_id: lastDoc?._id,
			prev_id: undefined,
		});
	}

	updatePaginationParams(params: { next_id?: string; prev_id?: string }): void {
		this.isPageChanging = true;
		this.router.navigate([], {
			queryParams: params,
			replaceUrl: false,
			queryParamsHandling: 'merge',
		});
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}

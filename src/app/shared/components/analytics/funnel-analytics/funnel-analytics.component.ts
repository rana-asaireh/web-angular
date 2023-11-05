import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FunnelAnalytics } from '@shared/models/dashboard-data.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { StagesBuilderService } from 'src/app/modules/admin/stages-builder/stages-builder.service';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { DashboardService } from 'src/app/modules/admin/dashboard/service/dashboard.service';
import { ANALYTICS_BARS_DEFAULT_LIMIT } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Subscription } from 'rxjs';

@Component({
	selector: 'hyr-funnel-analytics',
	templateUrl: './funnel-analytics.component.html',
	styleUrls: ['./funnel-analytics.component.scss'],
})
export class FunnelAnalyticsComponent implements OnChanges, OnInit, OnDestroy {
	@Input() analysisItem!: FunnelAnalytics[] | undefined;
	@Input() title = '';
	@Input() formGroup?: FormGroup;
	@Output() barClicked = new EventEmitter<any>();
	noResultsFound = false;
	valuesToPopulate: FunnelAnalytics[] | undefined = [];
	limit = ANALYTICS_BARS_DEFAULT_LIMIT;
	defaultListLimit = ANALYTICS_BARS_DEFAULT_LIMIT;
	mainItemsLength = 0;
	stageTemplates?: DynamicInput;
	websiteSettingsSubscription!: Subscription;

	constructor(
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private stagesBuilderService: StagesBuilderService,
		private dashboardService: DashboardService,
	) {}

	ngOnInit(): void {
		if (this.formGroup) {
			this.loadWebsiteSettings();
		}
	}

	ngOnChanges(): void {
		this.getLimitedValues();
	}

	loadWebsiteSettings(): void {
		if (this.websiteSettingsSubscription) {
			this.websiteSettingsSubscription.unsubscribe();
		}
		this.websiteSettingsSubscription = this.websiteSettingsService.websiteSettingsObservable$.subscribe(
			(websiteSettings: WebsiteSettings) => {
				if (websiteSettings.stage_templates_enabled) {
					this.stagesBuilderService.getTemplates().subscribe((templatesList: StageTemplateList) => {
						this.stageTemplates = {
							key: 'stage_template',
							label: '',
							answer: [this.formGroup?.value?.stage_template || ''],
							placeholder: 'man_power_plan.stage_template',
							config: {
								hideTopLabel: true,
							},
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: templatesList.docs.map((template: StageTemplate) => {
								return {
									_id: template._id || '',
									option: template.name,
								};
							}),
						};
					});
				}
			},
		);
	}

	orderBarsAscending(): void {
		this.valuesToPopulate?.sort((a: any, b: any) => {
			return b.count ? b.count : b.total_applications - a.count ? a.count : a.total_applications;
		});
	}

	translateField(field: FunnelAnalytics): string {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		const translation = field.name?.[currentLang];
		let title = translation?.job_seeker || translation?.job_post;
		if (!title) {
			if (field?.name) {
				title = field.name;
			} else {
				title = this.translateService.instant(`dashboard.total_count`);
			}
		}

		if (title && field?.percentage) {
			title = `${title} ${field.percentage.toFixed(2)}%`;
		}
		return title;
	}

	getLimitedValues(): void {
		this.noResultsFound = false;
		this.valuesToPopulate = this.analysisItem?.slice(0, this.limit);
		this.orderBarsAscending();

		if (this.valuesToPopulate && !this.valuesToPopulate.length) {
			this.noResultsFound = true;
		}

		if (this.analysisItem?.length) {
			this.mainItemsLength = this.analysisItem?.length;
		}
	}

	showMore(): void {
		this.limit = this.analysisItem?.length || 0;
		this.getLimitedValues();
	}

	showLess(): void {
		this.limit = this.defaultListLimit;
		this.getLimitedValues();
	}

	stageTemplateChanged(): void {
		this.dashboardService
			.getFunnelAnalytics(this.dashboardService.generateQueryString(this.formGroup).toString())
			.subscribe(data => {
				this.analysisItem = data;
				this.getLimitedValues();
			});
	}

	stageTemplateSearch(event: SearchEvent): void {
		this.stagesBuilderService
			.getTemplates({ query: event?.data?.term || '' })
			.subscribe((stageTemplateList: StageTemplateList) => {
				event.input.options = stageTemplateList.docs.map((template: StageTemplate, index: number) => {
					return {
						id: index,
						key: template._id || '',
						value: template.name,
					};
				});
			});
	}

	ngOnDestroy(): void {
		if (this.websiteSettingsSubscription) {
			this.websiteSettingsSubscription.unsubscribe();
		}
	}
}

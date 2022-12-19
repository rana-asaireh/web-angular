import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import {
	ApplicationDetails,
	ApplicationDetailsList,
	DashboardDataModel,
	StageCount,
} from '@shared/models/dashboard-data.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AgePipe } from '@shared/pipes/age.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { StagesBuilderService } from '../../../stages-builder/stages-builder.service';
import { DashboardService } from '../../service/dashboard.service';

@Component({
	selector: 'hyr-application-details',
	templateUrl: './application-details.component.html',
	styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent implements OnInit, OnChanges {
	@Input() analytics!: DashboardDataModel;
	@Input() dashboardFormGroup!: FormGroup;
	modal?: NgbModalRef;
	pagination = getPaginationInitials();
	websiteSettings!: WebsiteSettings;
	formGroup: FormGroup = new FormGroup({});
	stageTemplateInput: DynamicInput = {
		key: 'stage_template',
		label: 'man_power_plan.stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			hideTopLabel: true,
		},
	};
	stagesCount: StageCount[] = [];

	constructor(
		private dashboardService: DashboardService,
		private websiteSettingsService: WebsiteSettingsService,
		private stagesBuilderService: StagesBuilderService,
		private agePipe: AgePipe,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.analytics.currentValue) {
			this.loadData();
		}
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
			if (!this.websiteSettings.stage_templates_enabled) {
				this.loadData();
			} else {
				this.loadStageTemplates();
			}
		});
	}

	loadStageTemplates(searchText = ''): void {
		this.stagesBuilderService.getTemplates({ query: searchText }).subscribe((templates: StageTemplateList) => {
			this.stageTemplateInput = {
				...this.stageTemplateInput,
				options: templates.docs.map((template: StageTemplate) => {
					return {
						_id: template._id || '',
						option: template.name,
					};
				}),
			};
		});
	}

	searchTemplates($event: SearchEvent): void {
		this.loadStageTemplates($event.data.term || '');
	}

	stageTemplateSearch(): void {
		this.loadStageTemplates('');
	}

	loadData(): void {
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.dashboardService
			.getStagesCount(
				{ stage_template: this.formGroup.value.stage_template || '' },
				dashboardFilterQueryString.toString(),
			)
			.subscribe((data: StageCount[]) => {
				this.stagesCount = data;
			});
	}

	openApplicationsModal(stage: StageCount): void {
		this.modal = this.dashboardService.openJobApplicationsModal(stage.name);
		this.modal.componentInstance.pagination = this.pagination;
		this.loadApplications({ stage: stage._id });
		this.modal.componentInstance.pageChanged.subscribe((page: number) => {
			this.loadApplications({ stage: stage._id, page });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadApplications({ stage: stage._id, page: 1, email: search });
		});
	}

	loadApplications(params: { stage: string; page?: number; email?: string }): void {
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		this.dashboardService
			.getApplicationsDetails(params, dashboardFilterQueryString.toString())
			.subscribe((data: ApplicationDetailsList) => {
				if (this.modal) {
					const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
					this.modal.componentInstance.rows = data.docs.map((applicant: ApplicationDetails) => {
						return [
							applicant.jobseeker.job_seeker_sequential_id,
							applicant.jobseeker.full_name,
							applicant.jobseeker.email,
							applicant.jobseeker.years_of_experience,
							applicant.nationality?.[currentLang]?.job_post,
							applicant.gender?.[currentLang]?.job_post,
							applicant.jobseeker.date_of_birth
								? this.agePipe.transform(applicant.jobseeker.date_of_birth + '')
								: '',
							applicant.jobseeker.mobile_number,
							applicant.highest_education?.[currentLang]?.job_post,
							applicant.job_title,
							{
								isButton: true,
								icon: 'visibility',
								clicked: () => {
									window.open(
										`/admin/talent-acquisition/candidate-search/profile/${applicant.jobseeker._id}`,
									);
								},
							},
						];
					});
					this.pagination.page = data.page;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = data.limit;
				}
			});
	}
}

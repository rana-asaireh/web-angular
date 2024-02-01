import { Component, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FunnelAnalytics } from '@shared/models/dashboard-data.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { StagesBuilderService } from '../../../stages-builder/stages-builder.service';
import { DashboardService } from '../../service/dashboard.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-application-details',
	templateUrl: './application-details.component.html',
	styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent implements OnChanges {
	@Input() stagesCount!: FunnelAnalytics[] | undefined;
	@Input() dashboardFormGroup!: FormGroup;
	@Input() dashboardFilterQueryString = '';
	@Input() websiteSettings!: WebsiteSettings;
	modal!: NgbModalRef;
	pagination = getPaginationInitials();
	formGroup: FormGroup = new FormGroup({});
	stageTemplateInput: DynamicInput = {
		key: 'application_stage_template',
		label: 'man_power_plan.stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			hideTopLabel: true,
		},
	};

	constructor(private dashboardService: DashboardService, private stagesBuilderService: StagesBuilderService) {}
	ngOnChanges(): void {
		if (this.websiteSettings.stage_templates_enabled) {
			this.loadStageTemplates();
		}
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

	loadStagesCount(): void {
		const urlParameters = new URLSearchParams(this.dashboardFilterQueryString);
		urlParameters.set('stage_template', this.dashboardFormGroup.value.application_stage_template || '');
		this.dashboardService.getFunnelAnalytics(urlParameters.toString()).subscribe(data => {
			data.shift();
			this.stagesCount = data;
		});
	}

	openApplicationsModal(stage: FunnelAnalytics): void {
		this.modal = this.dashboardService.openJobApplicationsModal(stage.name as string);
		this.modal.componentInstance.dashboardFilterQueryString = this.dashboardFilterQueryString;
		this.modal.componentInstance.path = apiPaths.dashboard.exportApplicationsDetailsToExcel;
		this.modal.componentInstance.paramInput = { stage: stage._id as string, searchInput: 'email' };
		this.modal.componentInstance.pagination = this.pagination;
		this.loadApplications({
			stage: stage._id as string,
			stage_template: this.dashboardFormGroup.value.application_stage_template,
		});
		this.modal.componentInstance.pageChanged.subscribe((event: [number, string]) => {
			this.loadApplications({
				stage: stage._id as string,
				page: event?.[0] || 1,
				email: event?.[1] || '',
				stage_template: this.dashboardFormGroup.value.application_stage_template,
			});
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadApplications({
				stage: stage._id as string,
				page: 1,
				email: search,
				stage_template: this.dashboardFormGroup.value.application_stage_template,
			});
		});
	}

	loadApplications(params: { stage: string; page?: number; email?: string; stage_template?: string }): void {
		this.modal.componentInstance.loading = true;
		this.dashboardService
			.getApplicationsDetails(objectWithoutNullableDataV2(params), this.dashboardFilterQueryString)
			.subscribe((data: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardService.mapApplicationsToDashboardColumns(data);
					this.modal.componentInstance.loading = false;
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.hits.total.value;
					this.pagination.pageSize = 10;
				}
			});
	}
}

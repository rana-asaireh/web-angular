import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ApplicationDetailsList, DashboardDataModel, StageCount } from '@shared/models/dashboard-data.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { StagesBuilderService } from '../../../stages-builder/stages-builder.service';
import { DashboardService } from '../../service/dashboard.service';

@Component({
	selector: 'hyr-application-details',
	templateUrl: './application-details.component.html',
	styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent implements OnChanges {
	@Input() analytics!: DashboardDataModel;
	@Input() dashboardFormGroup!: FormGroup;
	@Input() websiteSettings!: WebsiteSettings;
	modal!: NgbModalRef;
	pagination = getPaginationInitials();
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

	constructor(private dashboardService: DashboardService, private stagesBuilderService: StagesBuilderService) {}

	loadData(): void {
		if (this.websiteSettings.stage_templates_enabled) {
			this.loadStageTemplates();
		} else {
			this.loadStagesCount();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.analytics?.currentValue) {
			this.loadStagesCount();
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
		const dashboardFilterQueryString = this.dashboardService.generateQueryString(this.dashboardFormGroup);
		if (dashboardFilterQueryString.get('stage_template') !== undefined) {
			dashboardFilterQueryString.delete('stage_template');
		}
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
		this.modal.componentInstance.loading = true;
		this.dashboardService
			.getApplicationsDetails(params, dashboardFilterQueryString.toString())
			.subscribe((data: ApplicationDetailsList) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardService.mapApplicationsToDashboardColumns(
						data.docs,
					);
					this.modal.componentInstance.loading = false;
					this.pagination.page = data.page;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = data.limit;
				}
			});
	}
}

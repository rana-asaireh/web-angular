import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { jobsInterviewsSchema } from '@v2/search/schemas/jobs-interviews-schema';
import { SharedV2Service } from '@v2/search/services/shared-v2.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
@Component({
	selector: 'hyr-interviews-v2',
	templateUrl: './interviews-v2.component.html',
	styleUrls: ['./interviews-v2.component.scss'],
})
export class InterviewsV2Component implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	filterParams: FilterValueSchema[] = [];
	evaluationFormLayoutContent = '';
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsInterviewsSchema = jobsInterviewsSchema;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private processFilterService: ProcessFiltersService,
		private route: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		private orgStructureService: OrgStructureService,
		public sharedV2Service: SharedV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(p => {
			this.route.snapshot.queryParams = p;
			this.loadInterviews(1);
		});
		this.getActiveLayout();
		this.loadOrgStructures();
	}

	loadOrgStructures(name: any = ''): void {
		this.orgStructureService.getAll({ name }).subscribe(data => {
			this.jobsInterviewsSchema[1].filter_inputs.find((obj: DynamicInput) => {
				if (obj.key === 'org_structure') {
					obj.keyReference = Math.random();
					obj.options = data.docs.map((orgStructure, index) => {
						return {
							_id: index + '',
							label: orgStructure.name,
							key: orgStructure._id,
							option: orgStructure._id,
						};
					});
					this.dynamicFilterService.appendSelectedFiltersValues(obj, this.route);
					this.dynamicFilterService.handleCachedOptions(obj);
				}
			});
		});
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	loadInterviews(page: number): void {
		this.talentAcquisitionService
			.getInterviews({
				...this.route.snapshot.queryParams,
				page,
				approved: true,
				active_interview: 'active',
			})
			.subscribe((data: any) => {
				this.searchData = JSON.parse(JSON.stringify(data));
				this.dynamicFilterService.allAggregations = data?.all_aggregations;
				const response = this.processFilterService.parseResponse({ data, page });
				this.interviewList = response.responseData;
				this.sharedV2Service.setPagination(
					this.sharedV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.sharedV2Service.pagination.pageSize,
				);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.sharedV2Service.pagination.page);
	}

	changePage(event: number): void {
		this.sharedV2Service.changePage(event);
		this.loadInterviews(this.sharedV2Service.pagination.page);
	}
}

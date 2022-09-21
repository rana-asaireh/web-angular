import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { Pagination } from '@shared/models/pagination.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { getPaginationInitials } from '@shared/constants/general';
import { ElasticResponse } from '@shared/models/elastic.model';
import { jobsInterviewsSchema } from '../../../schemas/jobs-interviews-schema';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { DynamicFiltersV2Service } from 'src/app/modules/v2/search/services/dynamic-filters-v2.service';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { FilterValueSchema } from '@shared/models/filterAccordionSection.model';

@Component({
	selector: 'hyr-interviews-v2',
	templateUrl: './interviews-v2.component.html',
	styleUrls: ['./interviews-v2.component.scss'],
})
export class InterviewsV2Component implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	filterParams: FilterValueSchema[] = [];
	pagination: Pagination = getPaginationInitials();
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
			this.jobsInterviewsSchema[1].filter_inputs[1].keyReference = Math.random();
			this.jobsInterviewsSchema[1].filter_inputs[1].options = data.docs.map((orgStructure, index) => {
				return { _id: index, label: orgStructure.name, key: orgStructure._id, option: orgStructure._id };
			});
			this.dynamicFilterService.appendSelectedFiltersValues(
				this.jobsInterviewsSchema[1].filter_inputs[1],
				this.route,
			);
			this.dynamicFilterService.handleCachedOptions(this.jobsInterviewsSchema[1].filter_inputs[1]);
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
				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);
				const response = this.processFilterService.parseResponse({ data, page });
				this.interviewList = response.responseData;
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.pagination.page);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadInterviews(this.pagination.page);
	}
}

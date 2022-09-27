import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { jobsInterviewsSchema } from '@v2/search/schemas/jobs-interviews-schema';

@Component({
	selector: 'hyr-scheduled-interviews-v2',
	templateUrl: './scheduled-interviews-v2.component.html',
	styleUrls: ['./scheduled-interviews-v2.component.scss'],
})
export class ScheduledInterviewsV2Component implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	evaluationFormLayoutContent = '';
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsInterviewsSchema = jobsInterviewsSchema;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		public dynamicFilterService: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(_ => {
			this.loadInterviews(1);
		});
		this.getActiveLayout();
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
				this.searchData = data;
				this.dynamicFilterService.allAggregations = data?.all_aggregations;
				this.interviewList = this.dynamicFilterService.formatElasticHits(data.hits);
				this.dynamicFilterService.setPagination(
					this.dynamicFilterService.pagination?.page,
					data?.hits?.total?.value,
					this.dynamicFilterService.pagination.pageSize,
				);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.dynamicFilterService.pagination.page);
	}

	changePage(event: number): void {
		this.dynamicFilterService.changePage(event);
		this.loadInterviews(this.dynamicFilterService.pagination.page);
	}
}

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobSeekers } from '@shared/models/applicant';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { careerFairEventApplicationsSchema } from '@v2/search/schemas/career-fair-event-applications-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CandidateSearchService } from '../../talent-acquisition/candidate-search/services/candidate-search.service';
import { CareerFairEventsService } from '../services/career-fair-events.service';

@Component({
	selector: 'hyr-career-fair-event-details',
	templateUrl: './career-fair-event-details.component.html',
	styleUrls: ['./career-fair-event-details.component.scss'],
})
export class CareerFairEventDetailsComponent implements OnInit {
	id!: string;
	careerFairEvent!: CareerFairEvent;
	canUpdate = false;
	canDelete = false;
	careerFairEventApplicationsSchema = careerFairEventApplicationsSchema;
	candidates!: JobSeekers;
	elasticData!: ElasticResponse;
	// Fields to display in candidate card
	displayFields: DynamicInput[] = [];
	filter: { [key: string]: string } = {};

	constructor(
		private route: ActivatedRoute,
		private careerFairEventsService: CareerFairEventsService,
		private currentUserService: CurrentUserService,
		private candidateSearchService: CandidateSearchService,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.id = this.route.snapshot.paramMap.get('id') || '';
		if (this.id) {
			this.loadData();
		}
		this.loadPermissions();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.filter = {
				...queryParams,
			};
			this.paginationService.pagination.page = +(params.get('page') || '1');
			if (this.careerFairEvent) {
				this.loadCandidates();
			}
		});
	}

	loadPermissions(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_DELETE);
	}

	loadData(): void {
		this.careerFairEventsService
			.getById(this.id, { populate: true, with_form: true })
			.subscribe((data: CareerFairEvent) => {
				this.careerFairEvent = data;
				this.fillDisplayFields();
				this.loadCandidates();
			});
	}

	fillDisplayFields(): void {
		this.displayFields = [];
		if (this.careerFairEvent.registration_form) {
			this.careerFairEvent.registration_form.steps.forEach((step: RegistrationFormStep) => {
				step.sections.forEach((section: RegistrationFormSection) => {
					section.fields.forEach((field: DynamicInput) => {
						this.displayFields.push(field);
					});
				});
			});
		}
	}

	changePage(page: number): void {
		this.paginationService.pagination.page = page;
		this.paginationService.updateURL();
	}

	loadCandidates(): void {
		this.candidateSearchService
			.get({
				...this.filter,
				page: this.paginationService.pagination.page,
				career_fair_event: this.careerFairEvent._id,
			})
			.subscribe((data: ElasticResponse) => {
				this.elasticData = data;
				this.candidates = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.pagination.collectionSize = this.candidates.totalDocs;
				this.paginationService.pagination.pageSize = this.candidates.limit;
			});
	}

	downloadReport(): void {
		this.careerFairEventsService
			.downloadReport({
				...this.filter,
				career_fair_event: this.careerFairEvent._id,
			})
			.subscribe(data => {
				downloadFileUsingBlob(this.careerFairEvent.job_title + 'Report.xlsx', data);
			});
	}
}

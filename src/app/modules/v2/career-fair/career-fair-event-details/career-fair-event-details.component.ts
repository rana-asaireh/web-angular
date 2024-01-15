import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobSeekers } from '@shared/models/applicant';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { careerFairEventApplicationsSchema } from '@v2/search/schemas/career-fair-event-applications-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { CareerFairEventsService } from '../services/career-fair-events.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FormGroup } from '@angular/forms';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
@Component({
	selector: 'hyr-career-fair-event-details',
	templateUrl: './career-fair-event-details.component.html',
	styleUrls: ['./career-fair-event-details.component.scss'],
})
export class CareerFairEventDetailsComponent implements OnInit {
	@ViewChild('careerFairFilterBuilder') careerFairFilterBuilder!: SearchSchemaBuilderComponent;
	id!: string;
	careerFairEvent!: CareerFairEvent;
	canUpdate = false;
	canDelete = false;
	careerFairEventApplicationsSchema = careerFairEventApplicationsSchema;
	candidates!: JobSeekers;
	elasticData!: ElasticResponse;
	filter: { [key: string]: string } = {};
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	withDynamicFilter = false;
	websiteSettings!: WebsiteSettings;
	searchInputValue = '';
	isLoading = true;

	constructor(
		private route: ActivatedRoute,
		private careerFairEventsService: CareerFairEventsService,
		private currentUserService: CurrentUserService,
		private candidateSearchService: CandidateSearchService,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private router: Router,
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
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';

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
				this.loadCandidates();
			});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	loadCandidates(): void {
		this.isLoading = true;
		this.candidateSearchService
			.get({
				...this.filter,
				page: this.paginationService.pagination.page,
				career_fair_event: this.careerFairEvent._id,
			})
			.subscribe(
				(data: ElasticResponse) => {
					this.elasticData = data;
					this.filtersV2Service.allAggregations = data?.all_aggregations;
					this.candidates = this.filtersV2Service.formatElasticHits(data.hits);
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						this.candidates.totalDocs,
						this.candidates.limit,
					);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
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

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
		});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.careerFairFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadCandidates();
		}
	}

	deleteEvent(event: CareerFairEvent): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			event.deleted
				? 'career_fair_events.restore_confirmation_msg'
				: 'career_fair_events.delete_confirmation_msg',
		);
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result.then(() => {
			this.careerFairEventsService.deleteEvent(event._id, !!event.deleted).subscribe(() => {
				this.toastService.show(
					this.translateService.instant(
						event.deleted
							? 'career_fair_events.event_restored_successfully'
							: 'career_fair_events.event_deleted_successfully',
					),
					{
						classname: 'bg-success text-light',
					},
				);
				this.router.navigate(['/admin/career-fair-events']);
			});
		});
	}
}

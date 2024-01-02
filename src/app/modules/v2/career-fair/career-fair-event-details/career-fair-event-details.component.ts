import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';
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
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { Location } from '@angular/common';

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
	filter: { [key: string]: string } = {};

	constructor(
		private route: ActivatedRoute,
		private careerFairEventsService: CareerFairEventsService,
		private currentUserService: CurrentUserService,
		private candidateSearchService: CandidateSearchService,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private location: Location,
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
				this.loadCandidates();
			});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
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
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					this.candidates.totalDocs,
					this.candidates.limit,
				);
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

	deleteEvent(event: CareerFairEvent): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			event.deleted
				? 'career_fair_events.restore_confirmation_msg'
				: 'career_fair_events.delete_confirmation_msg',
		);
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
				this.location.back();
			});
		});
	}
}

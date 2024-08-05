import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CareerFairEvent, CareerFairEventList } from '@shared/models/career-fair-event.model';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { CareerFairEventsService } from '../services/career-fair-events.service';
import { FormGroup } from '@angular/forms';
import { JOB_POST_GENERAL } from '@shared/constants/general';

@Component({
	selector: 'hyr-career-fair-events-list',
	templateUrl: './career-fair-events-list.component.html',
	styleUrls: ['./career-fair-events-list.component.scss'],
})
export class CareerFairEventsListComponent implements OnInit {
	careerFairEventList!: CareerFairEventList;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	canViewDetails = false;
	filter: { status?: string; query?: string } = {};
	searchInputValue = '';
	selectedFilter = FilterStatusOptions.ACTIVE;
	searchQuery = {
		term: '',
		status: FilterStatusOptions.ACTIVE,
	};
	isLoading = false;

	constructor(
		private careerFairEventsService: CareerFairEventsService,
		public paginationService: PaginationService,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.loadPermissions();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.filter = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				query: queryParams?.term || '',
			};
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadData();
		});
	}

	loadPermissions(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_DELETE);
		this.canViewDetails = this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_DETAILS);
	}

	loadData(): void {
		this.isLoading = true;
		this.careerFairEventsService.getAll({ ...this.filter, page: this.paginationService.pagination.page }).subscribe(
			(data: CareerFairEventList) => {
				this.careerFairEventList = data;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					data.totalDocs,
					data.limit,
				);
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	createEvent(): void {
		this.router.navigate(['/admin/career-fair-events/create']);
	}

	deleteEvent(event: CareerFairEvent): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			event.deleted
				? 'career_fair_events.restore_confirmation_msg'
				: 'career_fair_events.delete_confirmation_msg',
		);
		modal.componentInstance.header = this.translateService.instant(
			event.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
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
				this.loadData();
			});
		});
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}

import { Component, OnInit } from '@angular/core';
import {
	AccessRequestStatus,
	AdminAccessRequestItem,
	AdminAccessRequestList,
} from '../../models/admin-access-request.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AdminAccessRequestsService } from '../../services/admin-access-requests.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { UpdateAccessRequestStatusModalComponent } from '../update-access-request-status-modal/update-access-request-status-modal.component';

@Component({
	selector: 'hyr-admin-access-requests-list',
	templateUrl: './admin-access-requests-list.component.html',
	styleUrls: ['./admin-access-requests-list.component.scss'],
})
export class AdminAccessRequestsListComponent implements OnInit {
	canUpdateStatus = false;
	accessRequestsList!: AdminAccessRequestList;
	AccessRequestStatus = AccessRequestStatus;
	statusColors: { [key: string]: string } = {
		[AccessRequestStatus.REJECTED]: 'text-danger',
		[AccessRequestStatus.ACCEPTED]: 'text-success',
	};
	filterFormGroup = new FormGroup({});
	requestStatusFilter: DynamicInput = {
		key: 'request_status',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			hideTopLabel: true,
			isSearchable: false,
		},
		options: Object.values(AccessRequestStatus).map(status => {
			return {
				_id: status,
				option: `settings.admin.access_requests.${status}`,
			};
		}),
	};

	constructor(
		private currentUserService: CurrentUserService,
		private adminAccessRequestService: AdminAccessRequestsService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private modalService: NgbModal,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			const queryParams = this.route.snapshot.queryParams;
			this.requestStatusFilter.answer = [queryParams?.request_status || ''];
			this.filterFormGroup.patchValue({
				[this.requestStatusFilter.key]: queryParams?.request_status || undefined,
			});
			this.getRequests();
		});

		this.initRoles();
	}

	initRoles(): void {
		this.canUpdateStatus = this.currentUserService.hasPermission(ADMIN_ROLES.ADMIN_ACCESS_REQUEST_UPDATE_STATUS);
	}

	requestStatusChanged(): void {
		const requestStatus = this.filterFormGroup.value.request_status;
		this.router.navigate([], {
			queryParams: {
				request_status: requestStatus,
			},
		});
	}

	getRequests(): void {
		this.adminAccessRequestService
			.getList({
				page: this.paginationService.pagination.page,
				...this.route.snapshot.queryParams,
			})
			.subscribe((res: AdminAccessRequestList) => {
				this.accessRequestsList = res;
				this.paginationService.setPagination(this.paginationService.pagination.page, res.totalDocs, res.limit);
			});
	}

	updateStatus({
		status,
		adminAccessRequest,
	}: {
		status: AccessRequestStatus;
		adminAccessRequest: AdminAccessRequestItem;
	}): void {
		const modalReference = this.modalService.open(UpdateAccessRequestStatusModalComponent);
		modalReference.componentInstance.status = status;
		modalReference.componentInstance.adminAccessRequest = adminAccessRequest;
		modalReference.componentInstance.body = this.translateService.instant(
			`settings.admin.access_requests.${status}_request_message`,
		);

		modalReference.result
			.then(() => {
				this.getRequests();
			})
			.catch(() => {});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filterFormGroup.reset();
		this.router.navigate([], { queryParams: {} });
	}
}

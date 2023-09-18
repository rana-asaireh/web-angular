import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterStatusOptions } from '@shared/models/user.model';
import { VisaManagementList } from '@shared/models/visa-management.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { VisaManagementService } from '../service/visa-management.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-visa-management-list',
	templateUrl: './visa-management-list.component.html',
	styleUrls: ['./visa-management-list.component.scss'],
})
export class VisaManagementListComponent implements OnInit {
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	visaList!: VisaManagementList;
	searchQuery = '';
	searchFilter = FilterStatusOptions.ACTIVE;
	searchInputValue = '';
	isLoading = true;

	constructor(
		private visaManagementService: VisaManagementService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = queryParams?.term || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllVisas(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.VISA_MANAGEMENT_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.VISA_MANAGEMENT_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.VISA_MANAGEMENT_DELETE);
	}

	getAllVisas(page = 1): void {
		this.visaManagementService
			.getAllVisas({ page, visa_number: this.searchQuery, status: this.searchFilter })
			.subscribe(
				response => {
					this.visaList = response;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						response.totalDocs,
						response.limit,
					);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	searchSubmitted({ query, filter }: any): void {
		this.searchQuery = query;
		this.searchFilter = filter;
	}
	exportToExcel(): void {
		this.visaManagementService
			.exportToExcel({
				limit: 1000,
				visa_number: this.searchQuery,
				status: this.searchFilter,
				lang: this.currentUserService.getCurrentLanguage().toUpperCase(),
			})
			.subscribe((data: any) => {
				const fileName = data.fileKey.split('_').splice(-1).join('_');
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.fileKey)), fileName);
			});
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchFilter = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}

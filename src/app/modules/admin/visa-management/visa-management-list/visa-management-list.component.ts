import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterStatusOptions } from '@shared/models/user.model';
import { VisaManagementList } from '@shared/models/visa-management.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { VisaManagementService } from '../service/visa-management.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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

	constructor(
		private visaManagementService: VisaManagementService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private location: Location,
		private router: Router,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.searchQuery = queryParams?.query || '';

		this.initRoles();
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getAllVisas(this.filtersV2Service.pagination.page);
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
			.subscribe(response => {
				this.visaList = response;
				this.filtersV2Service.setPagination(response.page || 1, response.totalDocs, response.limit);
			});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getAllVisas(event);
	}

	searchSubmitted({ query, filter }: any): void {
		this.location.go(this.router.url);
		this.searchQuery = query;
		this.searchFilter = filter;
		this.changePage(1);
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
}

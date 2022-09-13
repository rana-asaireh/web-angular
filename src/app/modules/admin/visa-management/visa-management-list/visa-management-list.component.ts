import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { VisaManagementList } from '@shared/models/visa-management.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { VisaManagementService } from '../service/visa-management.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials } from '@shared/constants/general';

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
	pagination: Pagination = getPaginationInitials();
	searchQuery = '';
	searchFilter = FilterStatusOptions.ACTIVE;

	constructor(private visaManagementService: VisaManagementService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.initRoles();
		this.getAllVisas();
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
				this.setPagination(response.page || 1, response.totalDocs, response.limit);
			});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllVisas(this.pagination.page);
	}

	searchSubmitted({ query, filter }: any): void {
		this.searchQuery = query;
		this.searchFilter = filter;
		this.getAllVisas();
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

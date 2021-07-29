import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, getPaginationInitials } from '@shared/constants';
import { LocationList } from '@shared/models/locations.model';
import { Pagination } from '@shared/models/pagination.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocationFormComponent } from './location-form/location-form.component';
import { LocationsService } from './locations.service';

@Component({
	selector: 'hyr-locations',
	templateUrl: './locations.component.html',
	styleUrls: ['./locations.component.scss'],
})
export class LocationsComponent implements OnInit {
	locationList!: LocationList;
	pagination: Pagination = getPaginationInitials();
	canCreate = false;
	canEdit = false;
	canDelete = false;

	constructor(
		private modalService: NgbModal,
		private locationsService: LocationsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_DELETE);
		this.loadLocationList();
	}

	loadLocationList(page = 1): void {
		this.locationsService.getLocationsList(page).subscribe(data => {
			this.locationList = data;
			this.setPagination(data.page, data.totalDocs, data.limit);
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadLocationList(this.pagination.page);
	}

	submitSearch(event: any): void {
		console.log(event);
	}

	deleteLocation(): void {
		console.log('delete');
	}

	onEdit(): void {
		console.log('on edit');
	}

	openAddNewLocationModal(): void {
		const modalReference = this.modalService.open(LocationFormComponent);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}

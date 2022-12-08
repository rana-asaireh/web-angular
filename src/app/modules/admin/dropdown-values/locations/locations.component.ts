import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { LocationGetModel, LocationList, LocationModel } from '@shared/models/locations.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { LocationFormComponent } from './location-form/location-form.component';
import { LocationsService } from './locations.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-locations',
	templateUrl: './locations.component.html',
	styleUrls: ['./locations.component.scss'],
})
export class LocationsComponent implements OnInit {
	locationList!: LocationList;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	searchQuery = {
		name: '',
		status: '',
	};

	constructor(
		private modalService: NgbModal,
		private locationsService: LocationsService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private router: Router,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query;

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_DELETE);
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.loadLocationList(this.filtersV2Service.pagination.page);
		});
	}

	loadLocationList(page = 1): void {
		this.locationsService
			.getLocationsList({ page, status: this.searchQuery.status, name: this.searchQuery.name })
			.subscribe(data => {
				this.locationList = data;
				this.filtersV2Service.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loadLocationList(event);
	}

	submitSearch(event: any): void {
		this.location.go(this.router.url);
		this.searchQuery.name = event.query;
		this.searchQuery.status = event.filter;
		this.changePage(1);
	}

	openAddNewLocationModal(location?: LocationGetModel): void {
		const modalReference = this.modalService.open(LocationFormComponent, { size: 'lg' });
		if (location) {
			modalReference.componentInstance.locationInformation = location;
		}
		modalReference.result.then(
			result => {
				// TODO: get longitude and latitude from maps
				if (location) {
					// update
					this.updateLocation(location._id, {
						name: result.name,
						address: result.address,
						show_on_map: result.showOnMap,
					});
				} else {
					// create
					this.createLocation({
						name: result.name,
						address: result.address,
						show_on_map: result.showOnMap,
					});
				}
			},
			() => {},
		);
	}

	createLocation(locationInformation: LocationModel): void {
		locationInformation.show_on_map = locationInformation.show_on_map || false;
		this.locationsService.createLocation(locationInformation).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.dropdown_values.locations.created_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadLocationList(this.filtersV2Service.pagination.page);
		});
	}

	updateLocation(locationId: string, locationInformation: LocationModel): void {
		locationInformation.show_on_map = locationInformation.show_on_map || false;
		this.locationsService.updateLocation(locationId, locationInformation).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.dropdown_values.locations.updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadLocationList(this.filtersV2Service.pagination.page);
		});
	}

	deleteLocation(location: LocationGetModel): void {
		const modalReference = this.modalService.open(ModalComponent);
		const restore = location.deleted;
		if (restore) {
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dropdown_values.locations.restore_confirmation',
			);
		} else {
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dropdown_values.locations.delete_confirmation',
			);
		}
		modalReference.result.then(
			() => {
				this.locationsService.deleteLocation(location._id, restore).subscribe(() => {
					if (restore) {
						this.toastService.show(
							this.translateService.instant('settings.dropdown_values.locations.restored_successfully'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
					} else {
						this.toastService.show(
							this.translateService.instant('settings.dropdown_values.locations.deleted_successfully'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
					}
					this.loadLocationList();
				});
			},
			() => {},
		);
	}
}

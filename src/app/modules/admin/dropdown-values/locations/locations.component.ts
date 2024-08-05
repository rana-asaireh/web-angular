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
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';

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
	searchInputValue = '';

	constructor(
		private modalService: NgbModal,
		private locationsService: LocationsService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.LOCATIONS_DELETE);
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};
			this.searchInputValue = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadLocationList(this.paginationService.pagination.page);
		});
	}

	loadLocationList(page = 1): void {
		this.locationsService
			.getLocationsList({ page, status: this.searchQuery.status, name: this.searchQuery.name })
			.subscribe(data => {
				this.locationList = data;
				this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	openAddNewLocationModal(location?: LocationGetModel): void {
		const modalReference = this.modalService.open(LocationFormComponent, { centered: true });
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
				{ classname: 'bg-success text-light' },
			);
			this.loadLocationList(this.paginationService.pagination.page);
		});
	}

	updateLocation(locationId: string, locationInformation: LocationModel): void {
		locationInformation.show_on_map = locationInformation.show_on_map || false;
		this.locationsService.updateLocation(locationId, locationInformation).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.dropdown_values.locations.updated_successfully'),
				{ classname: 'bg-success text-light' },
			);
			this.loadLocationList(this.paginationService.pagination.page);
		});
	}

	deleteLocation(location: LocationGetModel): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		const restore = location.deleted;
		if (restore) {
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dropdown_values.locations.restore_confirmation',
			);
			modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dropdown_values.locations.delete_confirmation',
			);
			modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		}
		modalReference.result.then(
			() => {
				this.locationsService.deleteLocation(location._id, restore).subscribe(() => {
					if (restore) {
						this.toastService.show(
							this.translateService.instant('settings.dropdown_values.locations.restored_successfully'),
							{ classname: 'bg-success text-light' },
						);
					} else {
						this.toastService.show(
							this.translateService.instant('settings.dropdown_values.locations.deleted_successfully'),
							{ classname: 'bg-success text-light' },
						);
					}
					this.loadLocationList(this.paginationService.pagination.page);
				});
			},
			() => {},
		);
	}
	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = 'active';
		this.searchQuery = { ...this.searchQuery };
		this.router.navigate([], { queryParams: {} });
	}
}

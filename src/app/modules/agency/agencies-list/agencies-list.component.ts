import { Component, OnInit } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
	ADMIN_ROLES,
	DROPDOWN_VALUES_SECTION_TYPES,
	getPaginationInitials,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AddAgencyModalComponent } from '../add-agency-modal/add-agency-modal.component';
import { AgencyService } from '../services/agency.service';
import { Agency, AgencyModel } from '@shared/models/agency.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Pagination } from '@shared/models/pagination.model';
import { FormGroup } from '@angular/forms';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-agencies-list',
	templateUrl: './agencies-list.component.html',
	styleUrls: ['./agencies-list.component.scss'],
})
export class AgenciesListComponent implements OnInit {
	agenciesList!: AgencyModel;
	filterSections: FilterAccordionSection[] = [];
	addAgencyModalReference: NgbModalRef | null = null;
	pagination: Pagination = getPaginationInitials();
	formGroup: FormGroup = new FormGroup({});
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private translateService: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		public modalService: NgbModal,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadFiltersData();
		this.getAgenciesList();
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DELETE);
	}

	loadFiltersData(): void {
		combineLatest([this.getCountriesList().pipe(catchError(error => of(error)))]).subscribe(([countriesList]) => {
			this.filterSections = [
				{
					type: 'accordion',
					key: 'country',
					title: this.translateService.instant('agency.country'),
					children: this.getSectionChildren(countriesList),
				},
				{
					type: 'custom',
					key: 'generalInformation',
					title: this.translateService.instant('agency.general_information'),
					children: [
						new TextBox({
							key: 'agencyName',
							label: 'agency.agency_name',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_agency_name',
						}),
						new TextBox({
							key: 'firstName',
							label: 'agency.first_name',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_first_name',
						}),
						new TextBox({
							key: 'lastName',
							label: 'agency.last_name',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_last_name',
						}),
						new PhoneInput({
							key: 'mobileNumber',
							label: 'agency.mobile_number',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_mobile_number',
						}),
						new TextBox({
							key: 'email',
							label: 'agency.email',
							value: '',
							type: 'email',
							config: {
								classes: 'w-100',
							},
							placeholder: 'agency.enter_email',
						}),
					],
				},
			];
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getAgenciesList(
		page: number = 1,
		filters: any = '',
		status: FilterStatusOptions = FilterStatusOptions.ACTIVE,
	): void {
		this.agencyService.getAgenciesList(page, filters, status).subscribe((data: any) => {
			this.searchLoading = false;
			this.agenciesList = data;
			this.setPagination(page, data.totalDocs, data.limit);
		});
	}

	showAddNewAgencyModal($event: Agency | null = null): void {
		this.addAgencyModalReference = this.modalService.open(AddAgencyModalComponent, {
			size: 'lg',
			centered: true,
		});

		this.addAgencyModalReference.componentInstance.agency = $event;

		this.addAgencyModalReference.result.then(
			(value: any) => {
				if (value.action === 'create') {
					this.agencyService.addNewAgency(value.value).subscribe(() => {
						this.toastService.show(this.translateService.instant('agency.agency_added_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.getAgenciesList();
					});
				} else if ($event) {
					console.log(value.value);
					this.agencyService.updateAgency(value.value, $event._id).subscribe(() => {
						this.toastService.show(this.translateService.instant('agency.agency_updated_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.getAgenciesList();
					});
				}
			},
			() => {},
		);
	}

	deleteAgency($event: any): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			$event.deleted
				? 'agency.are_you_sure_want_to_restore_this_agency'
				: 'agency.are_you_sure_want_to_remove_this_agency',
		);

		modal.result
			.then(result => {
				if (result) {
					this.agencyService.deleteAgency($event).subscribe(() => {
						this.toastService.show(
							this.translateService.instant(
								$event.deleted
									? 'agency.agency_restored_successfully'
									: 'agency.agency_removed_successfully',
							),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.getAgenciesList();
					});
				}
			})
			.catch(() => {})
			.finally();
	}

	filterChanged(event: any): void {
		const country = Object.keys(event.formGroupValue.country).filter(
			(key: string) => event.formGroupValue.country[key] && !key.includes('selectAll'),
		);
		let countryParam = '';
		if (country?.length) {
			countryParam = country.join('&country=');
			countryParam = 'country=' + countryParam;
		}
		const mobileNumberFrom = event.formGroupValue.generalInformation.mobileNumber;
		let mobileNumberFromParam = '';
		if (mobileNumberFrom) {
			mobileNumberFromParam = 'phone_number=' + mobileNumberFrom;
		}
		const agencyNameFrom = event.formGroupValue.generalInformation.agencyName;
		let agencyNameFromParam = '';
		if (agencyNameFrom) {
			agencyNameFromParam = 'term=' + agencyNameFrom;
		}
		const firstNameFrom = event.formGroupValue.generalInformation.firstName;
		let firstNameFromParam = '';
		if (firstNameFrom) {
			firstNameFromParam = 'first_name=' + firstNameFrom;
		}
		const lastNameFrom = event.formGroupValue.generalInformation.lastName;
		let lastNameFromParam = '';
		if (lastNameFrom) {
			lastNameFromParam = 'last_name=' + lastNameFrom;
		}
		const emailFrom = event.formGroupValue.generalInformation.email;
		let emailFromParam = '';
		if (emailFrom) {
			emailFromParam = 'email=' + emailFrom;
		}

		const term = event.query;
		let termParam = '';
		if (term) {
			termParam = 'const=' + term;
		}

		const paramArray = [
			countryParam,
			mobileNumberFromParam,
			agencyNameFromParam,
			firstNameFromParam,
			lastNameFromParam,
			emailFromParam,
			termParam,
		]
			.filter((param: string) => param)
			.join('&');

		this.getAgenciesList(1, paramArray);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		console.log($event);
		this.searchLoading = true;
		this.getAgenciesList(1, {}, $event.filter);
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAgenciesList(page);
	}
}

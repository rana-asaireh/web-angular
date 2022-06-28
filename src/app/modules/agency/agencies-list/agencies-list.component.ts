import { Component, OnInit } from '@angular/core';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SubmitAgencyModalComponent } from '../submit-agency-modal/submit-agency-modal.component';
import { AgencyService } from '../services/agency.service';
import { Agency, AgencyModel } from '@shared/models/agency.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Pagination } from '@shared/models/pagination.model';
import { FormGroup } from '@angular/forms';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { FiltersSchemaService } from '../../job-seeker/jobs/all-jobs/filters-schema.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';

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
	filtersFormGroup: FormGroup = new FormGroup({});
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	filters: Filters | null = null;
	params = {}; // search api query params
	websiteSettings!: WebsiteSettings;
	selectedFilter = FilterStatusOptions.ACTIVE;
	reInitFilterCategoryList = false;

	constructor(
		private translateService: TranslateService,
		public modalService: NgbModal,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
		private translate: TranslateService,
		private filterService: FiltersSchemaService,
		private websiteSettingsService: WebsiteSettingsService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.filterSections = this.getFiltersSchema();
			this.filterChanged(null, true);
		});
		this.initRoles();
		this.getWebsiteSettings();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DELETE);
	}

	getFiltersSchema(): FilterAccordionSection[] {
		const filterSections: FilterAccordionSection[] = [
			{
				type: 'accordion',
				key: 'country',
				title: this.translate.instant('agency.country'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'custom',
				key: 'generalInformation',
				title: this.translateService.instant('agency.general_information'),
				children: [
					new TextBox({
						key: 'name',
						label: 'agency.agency_name',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'agency.enter_agency_name',
					}),
					new TextBox({
						key: 'first_name',
						label: 'agency.first_name',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'agency.enter_first_name',
					}),
					new TextBox({
						key: 'last_name',
						label: 'agency.last_name',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'agency.enter_last_name',
					}),
					new PhoneInput({
						key: 'phone_number',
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
		return filterSections;
	}

	getAgenciesList(
		page: number = 1,
		filters: any = '',
		status: FilterStatusOptions = FilterStatusOptions.ACTIVE,
		isOnLoad = false,
	): void {
		this.agencyService
			.searchAgencies({
				page,
				...filters,
				status,
				lang: this.currentUserService.getCurrentLanguage(),
				...this.activatedRoute.snapshot.queryParams,
			})
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({
					data,
					page: this.pagination.page,
				});
				this.searchLoading = false;
				this.agenciesList = response.responseData;
				this.filters = response.filters;
				this.fillFilterSections(isOnLoad);
				this.setPagination(page, data?.hits?.total?.value, this.pagination.pageSize);
				scrollTo();
			});
	}

	fillFilterSections(isOnLoad = false): void {
		if (this.filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.filtersFormGroup.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);
			this.processFilterService.patchPreviousFilters(
				this.filtersFormGroup,
				preFilters,
				this.filterSections,
				isOnLoad,
			);
			setTimeout(() => {
				this.filtersFormGroup.patchValue(preFilters);
			}, 0);
		}
	}

	showAddNewAgencyModal($event: Agency | null = null): void {
		this.addAgencyModalReference = this.modalService.open(SubmitAgencyModalComponent, {
			size: 'lg',
			centered: true,
		});

		this.addAgencyModalReference.componentInstance.agency = $event;
		this.addAgencyModalReference.componentInstance.websiteSettings = this.websiteSettings;

		this.addAgencyModalReference.result.then(
			() => {
				// reload agencies after create/update
				this.getAgenciesList();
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
			.catch(() => {});
	}

	filterChanged(event: any, isOnLoad = false): void {
		// TODO:: to be enhanced on refactor
		this.reInitFilterCategoryList = false;
		setTimeout(() => {
			this.reInitFilterCategoryList = isOnLoad;
		});
		const formGroupValue = event?.formGroupValue || event;
		const filterSchema = [
			{
				name: 'country',
				control: formGroupValue?.country,
			},
			{
				name: 'phone_number',
				control: formGroupValue?.generalInformation?.phone_number,
				single: true,
			},
			{
				name: 'name',
				control: formGroupValue?.generalInformation?.name,
				single: true,
			},
			{
				name: 'first_name',
				control: formGroupValue?.generalInformation?.first_name,
				single: true,
			},
			{
				name: 'last_name',
				control: formGroupValue?.generalInformation?.last_name,
				single: true,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue?.generalInformation?.email,
				single: true,
			},
		];
		this.params = this.processFilterService.processFilters(filterSchema, isOnLoad);
		this.getAgenciesList(1, this.params, this.selectedFilter, isOnLoad);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchLoading = true;
		this.selectedFilter = $event.filter;
		this.getAgenciesList(1, this.params, $event.filter);
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAgenciesList(page, this.params, this.selectedFilter);
	}

	queryParamsChanged(): void {
		this.getAgenciesList();
	}

	reset(): void {
		this.reInitFilterCategoryList = false;
		this.params = {};
		this.formGroup.patchValue({
			filter: 'active',
		});
		this.selectedFilter = FilterStatusOptions.ACTIVE;
		setTimeout(() => {
			this.reInitFilterCategoryList = true;
		});
		this.processFilterService.resetURLExceptActiveTab();
		this.filtersFormGroup.reset();
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			skipLocationChange: false,
			replaceUrl: true,
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}

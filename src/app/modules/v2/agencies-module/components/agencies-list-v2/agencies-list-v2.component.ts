import { Component, OnInit } from '@angular/core';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Agency, AgencyModel } from '@shared/models/agency.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Pagination } from '@shared/models/pagination.model';
import { FormGroup } from '@angular/forms';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { SubmitAgencyModalComponent } from 'src/app/modules/agency/submit-agency-modal/submit-agency-modal.component';
import { DynamicFiltersV2Service } from '../../../search/services/dynamic-filters-v2.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { agenciesSchema } from '../../schemas/agencies-schema';

@Component({
	selector: 'hyr-agencies-list-v2',
	templateUrl: './agencies-list-v2.component.html',
	styleUrls: ['./agencies-list-v2.component.scss'],
})
export class AgenciesListV2Component implements OnInit {
	agenciesList!: AgencyModel;
	addAgencyModalReference: NgbModalRef | null = null;
	pagination: Pagination = getPaginationInitials();
	formGroup: FormGroup = new FormGroup({});
	searchLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	filters: Filters | null = null;
	params = {}; // search api query params
	websiteSettings!: WebsiteSettings;
	selectedFilter = FilterStatusOptions.ACTIVE;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	agenciesSchema = agenciesSchema;

	constructor(
		private translateService: TranslateService,
		public modalService: NgbModal,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private dynamicFilterService: DynamicFiltersV2Service,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(p => {
			this.activatedRoute.snapshot.queryParams = p;
			this.getAgenciesList();
		});
		this.initRoles();
		this.getWebsiteSettings();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DELETE);
	}

	reset(event: FormGroup) {
		event.reset();
		this.dynamicFilterService.setLatestActiveFilter('');
		const resetUrlParams = {};
		Object.keys(this.activatedRoute.snapshot.queryParams).map(param => {
			resetUrlParams[param] = null;
		});
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: resetUrlParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}

	getAgenciesList(
		page: number = 1,
		filters: any = '',
		status: FilterStatusOptions = FilterStatusOptions.ACTIVE,
	): void {
		if (this.activatedRoute?.snapshot?.queryParams?.term) {
			page = 1;
		}
		this.agencyService
			.searchAgencies({
				page,
				...filters,
				status,
				lang: this.currentUserService.getCurrentLanguage(),
				...this.activatedRoute.snapshot.queryParams,
			})
			.subscribe((data: any) => {
				this.searchData = JSON.parse(JSON.stringify(data));
				const response = this.processFilterService.parseResponse({
					data,
					page: this.pagination.page,
				});
				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);
				this.searchLoading = false;
				this.agenciesList = response.responseData;
			});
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

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}

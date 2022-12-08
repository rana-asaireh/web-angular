import { Component, OnInit } from '@angular/core';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Agency, AgencyModel } from '@shared/models/agency.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { SubmitAgencyModalComponent } from 'src/app/modules/agency/submit-agency-modal/submit-agency-modal.component';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { agenciesSchema } from '@v2/search/schemas/agencies-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Location } from '@angular/common';
@Component({
	selector: 'hyr-agencies-list-v2',
	templateUrl: './agencies-list-v2.component.html',
	styleUrls: ['./agencies-list-v2.component.scss'],
})
export class AgenciesListV2Component implements OnInit {
	agenciesList!: AgencyModel;
	addAgencyModalReference: NgbModalRef | null = null;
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
		private activatedRoute: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private location: Location,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(_ => {
			this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
				const pageNum = Number(params?.get('page'));
				if (this.filtersV2Service.submitClicked) {
					this.filtersV2Service.pagination.page = 1;
					this.filtersV2Service.changePageInUrl(pageNum, 1);
					this.filtersV2Service.submitClicked = false;
				} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
					this.filtersV2Service.pagination.page = pageNum;
				}
				this.getAgenciesList();
			});
		});
		this.initRoles();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DELETE);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getAgenciesList();
		}
	}

	getAgenciesList(
		page: number = 1,
		filters: any = '',
		status: FilterStatusOptions = FilterStatusOptions.ACTIVE,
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
				this.searchData = data;
				this.agenciesList = this.filtersV2Service.formatElasticHits(data.hits);
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.searchLoading = false;
				this.filtersV2Service.setPagination(
					this.filtersV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.filtersV2Service.pagination.pageSize,
				);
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
		this.location.go(this.router.url);
		this.searchLoading = true;
		this.selectedFilter = $event.filter;
		this.getAgenciesList(1, this.params, $event.filter);
	}

	changePage(page: number): void {
		this.filtersV2Service.changePage(page);
		this.getAgenciesList(page, this.params, this.selectedFilter);
	}
}

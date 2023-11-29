import { Component, OnInit, ViewChild } from '@angular/core';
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
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';

import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { SubmitAgencyModalComponent } from 'src/app/modules/agency/submit-agency-modal/submit-agency-modal.component';
import { ElasticResponse } from '@shared/models/elastic.model';
import { agenciesSchema } from '@v2/search/schemas/agencies-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
@Component({
	selector: 'hyr-agencies-list-v2',
	templateUrl: './agencies-list-v2.component.html',
	styleUrls: ['./agencies-list-v2.component.scss'],
})
export class AgenciesListV2Component implements OnInit {
	@ViewChild('agencySearchFilterBuilder') agencySearchFilterBuilder!: SearchSchemaBuilderComponent;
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
	selectedFilter: string = FilterStatusOptions.ACTIVE;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	agenciesSchema = [...agenciesSchema];

	constructor(
		private translateService: TranslateService,
		public modalService: NgbModal,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.selectedFilter = params.get('filter') || FilterStatusOptions.ACTIVE;

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAgenciesList();
		});
		this.initRoles();
		this.getWebsiteSettings();
		this.isFilterShown = false;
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
		this.selectedFilter = FilterStatusOptions.ACTIVE;
		this.filtersV2Service.resetFilters(event);
		this.agencySearchFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.paginationService.updateURL();
		}
	}

	getAgenciesList(page: number = 1, filters: any = ''): void {
		this.agencyService
			.searchAgencies({
				page,
				...filters,
				status: this.selectedFilter,
				lang: this.currentUserService.getCurrentLanguage(),
				...this.activatedRoute.snapshot.queryParams,
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.agenciesList = this.filtersV2Service.formatElasticHits(data.hits);
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.searchLoading = false;
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
			});
	}

	showAddNewAgencyModal($event: Agency | null = null): void {
		this.addAgencyModalReference = this.modalService.open(SubmitAgencyModalComponent, {
			centered: true,
			size: 'lg',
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
		modal.componentInstance.header = this.translateService.instant(
			$event.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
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
							},
						);
						this.getAgenciesList();
					});
				}
			})
			.catch(() => {});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
		scrollTo();
	}
}

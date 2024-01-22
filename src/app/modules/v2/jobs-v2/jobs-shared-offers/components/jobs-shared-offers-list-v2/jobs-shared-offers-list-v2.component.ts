import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../../admin/talent-acquisition/application-page/application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SharedOffersModels } from '@shared/models/shared-offers.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JOB_POST_GENERAL, SHARED_ITEM_STATUS } from '@shared/constants/general';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
import { getJobsSharedOffersOrProfilesSchema } from '@v2/search/schemas/jobs-shared-offers-and-profiles-schema';
@Component({
	selector: 'hyr-jobs-shared-offers-list-v2',
	templateUrl: './jobs-shared-offers-list-v2.component.html',
	styleUrls: ['./jobs-shared-offers-list-v2.component.scss'],
})
export class JobsSharedOffersListV2Component implements OnInit {
	@ViewChild('jobsSharedOffersFilterBuilder') jobsSharedOffersFilterBuilder!: SearchSchemaBuilderComponent;
	isSharedWithCandidate = false;
	websiteSettings!: WebsiteSettings;
	sharedOffersList!: SharedOffersModels;
	currentUserId = '';
	offerIdToBeAcceptedOrRejected = '';
	isSuperAdmin = false;
	OfferStatus = SHARED_ITEM_STATUS;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	jobsSharedOffersSchema = getJobsSharedOffersOrProfilesSchema({});
	searchInputValue = '';

	constructor(
		private applicationDetailService: ApplicationDetailService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private router: Router,
		public filtersV2Service: FiltersV2Service,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
		this.router
			.navigate([], {
				relativeTo: this.route,
				queryParams: {
					status: this.route.snapshot.queryParams?.status ?? SHARED_ITEM_STATUS.PENDING,
				},
				queryParamsHandling: 'merge',
				skipLocationChange: false,
				replaceUrl: false,
			})
			.then(() => {
				this.route.queryParamMap.subscribe((params: ParamMap) => {
					this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
					this.paginationService.pagination.page = +(params.get('page') || '1');
					this.isSharedWithCandidate = this.route.snapshot.url[0].path === 'with-candidates';
					this.getSharedOffersList(this.paginationService.pagination.page);
				});
			});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	getSharedOffersList(page: number = 1): void {
		this.applicationDetailService
			.sharedOffersList({
				...this.route.snapshot.queryParams,
				shared_with_candidate: this.isSharedWithCandidate,
				page,
			})
			.subscribe((data: any) => {
				this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
				this.sharedOffersList = data;
				scrollTo();
			});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.jobsSharedOffersFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getSharedOffersList();
		}
	}

	offerUpdated(): void {
		this.getSharedOffersList();
	}

	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelSharedOffer(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					status: String(this.route.snapshot.queryParams?.status),
					page: undefined,
				}),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file.file_key)));
			});
	}
}

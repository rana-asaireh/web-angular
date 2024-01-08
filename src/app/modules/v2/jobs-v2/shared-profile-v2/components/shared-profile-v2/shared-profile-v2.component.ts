import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { SHARED_ITEM_STATUS, getPaginationInitials } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Pagination } from '@shared/models/pagination.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { SharedFilter } from '@shared/models/shared-offers.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { jobsSharedOffersSchema } from '@v2/search/schemas/jobs-shared-offers-schema';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
@Component({
	selector: 'hyr-shared-profile-v2',
	templateUrl: './shared-profile-v2.component.html',
	styleUrls: ['./shared-profile-v2.component.scss'],
})
export class SharedProfileV2Component implements OnInit {
	@ViewChild('jobsSharedProfileFilterBuilder') jobsSharedProfileFilterBuilder: any;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	sharedProfileSchema = jobsSharedOffersSchema;
	websiteSettings!: WebsiteSettings;
	sharedApplicationsList?: SharedApplicationsList;
	pagination: Pagination = getPaginationInitials();
	params: SharedFilter = { page: 1, status: SHARED_ITEM_STATUS.PENDING };
	currentLang = LANGUAGE.EN;
	numberOfSkillsToShow = 3;
	defaultValues = { status: `${SHARED_ITEM_STATUS.PENDING}` };
	searchInputValue = '';

	constructor(
		private websiteSettingService: WebsiteSettingsService,
		public paginationService: PaginationService,
		private activatedRoute: ActivatedRoute,
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.setUpLoadSharedApplications();
		this.getWebsiteSetting();
		this.getUserCurrentLanguage();
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
	getUserCurrentLanguage(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadSharedApplications(params: object): void {
		this.talentAcquisitionService.getSharedApplications(params).subscribe(response => {
			this.sharedApplicationsList = response;
			this.paginationService.setPagination(response.page, response.totalDocs, response.limit);
			scrollTo();
		});
	}
	setUpLoadSharedApplications(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.router.navigate([], {
			queryParams: { ...queryParams, status: queryParams.status || `${SHARED_ITEM_STATUS.PENDING}` },
		});
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.params = { page: 1, status: SHARED_ITEM_STATUS.PENDING };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.params.page = this.paginationService.pagination.page;
			this.searchInputValue = params.get('term') || '';
			const status = params.get('status') || SHARED_ITEM_STATUS.PENDING + '';
			if (status) {
				this.params.status = parseInt(status, 10);
			}
			this.params = {
				...this.params,
				...{
					...(isNotNullable(params.get('job_title')) && { job_title: params.get('job_title') || undefined }),
					...(isNotNullable(params.get('date_from')) && { date_from: params.get('date_from') || undefined }),
					...(isNotNullable(params.get('date_to')) && { date_to: params.get('date_to') || undefined }),
				},
			};
			this.loadSharedApplications({ ...this.route.snapshot.queryParams });
		});
	}
	getWebsiteSetting(): void {
		this.websiteSettingService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	reset(event: FormGroup): void {
		this.jobsSharedProfileFilterBuilder.reset(event);
	}
	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelSharedProfile(
				objectWithoutNullableDataV2({ ...this.params, status: String(this.params?.status), page: undefined }),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file.file_key)));
			});
	}
}

import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicants } from '@shared/models/applicant';
import { downloadFile } from '@shared/utilities/download-file';
import { scrollTo } from '@shared/utilities/scroll-to';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { ElasticResponse } from '@shared/models/elastic.model';
import { apiPaths } from '@shared/api-paths';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';
import { agencySharedApplicationsSchema } from '@v2/search/schemas/agency-shared-applications-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-agency-applications-list-v2',
	templateUrl: './agency-applications-list-v2.component.html',
	styleUrls: ['./agency-applications-list-v2.component.scss'],
})
export class AgencyApplicationsListV2Component implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle: string } | undefined;
	agencyId = '';
	applicationList!: Applicants;
	params = {};
	bulkCVFormGroup: FormGroup = new FormGroup({});
	bulkCvs!: FileUpload;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	agencySharedApplicationsSchema = agencySharedApplicationsSchema;
	websiteSettings!: WebsiteSettings;

	constructor(
		private location: Location,
		public agencyService: AgencyService,
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private registrationFormService: RegistrationFormService,
		public filtersV2Service: FiltersV2Service,
		private activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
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
				this.loadApplicationList(this.filtersV2Service.pagination.page);
			});
		});
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				showValidationMsg: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agencyService.validateCvsFile(file, this.jobInfo?.jobId || '').pipe(
						map((result: any) => {
							if (!result) {
								this.loadApplicationList();
							}
							return false;
						}),
					);
				},
				classes: 'w-100',
			},
		});
		this.bulkCVFormGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((website: WebsiteSettings) => {
			this.websiteSettings = website;
		});
	}

	loadApplicationList(page = 1): void {
		if (this.jobInfo) {
			// if jobInfo exists then load uploaded cvs for this job
			this.loadUploadedCVsList(this.jobInfo?.jobId || '', page);
		} else {
			// else load shared applications with agency
			this.loadSharedApplicationsList(page);
		}
	}

	loadSharedApplicationsList(page: number): void {
		if (this.agencyId) {
			this.params = {
				...this.activatedRoute.snapshot.queryParams,
				agency: this.agencyId,
			};
		}
		combineLatest([
			this.agencyService.getSharedApplicationsWithAgency({ page, sort: 'createdAt:-1', ...this.params }),
			this.registrationFormService.getRegistrationFormList(),
		]).subscribe((data: any) => {
			this.applicationList = this.filtersV2Service.formatElasticHits(data[0]?.hits);
			this.searchData = data[0];
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.filtersV2Service.setPagination(
				page,
				data?.hits?.total?.value,
				this.filtersV2Service.pagination.pageSize,
			);
			scrollTo();
		});
	}

	loadUploadedCVsList(jobPostId: string, page: number): void {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			...(this.agencyId && { agency: this.agencyId }),
			...(jobPostId && { job_post: jobPostId }),
			sort: 'createdAt:-1',
			page,
			lang: this.currentUserService.getCurrentLanguage(),
		};
		this.agencyService.getUploadedApplicationsToJobPost(this.params).subscribe((data: ElasticResponse) => {
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.applicationList = this.filtersV2Service.formatElasticHits(data?.hits);
			this.filtersV2Service.setPagination(
				this.filtersV2Service.pagination?.page,
				data?.hits?.total?.value,
				this.filtersV2Service.pagination.pageSize,
			);
		});
	}

	goBack(): void {
		this.location.back();
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
	}

	changePage(event: number): void {
		this.filtersV2Service.changePage(event);
		scrollTo();
		this.loadApplicationList(this.filtersV2Service.pagination.page);
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.jobInfo?.jobId }]);
	}

	redirectToJobDetails(): void {
		this.router.navigate(['agency/job-details/' + this.jobInfo?.jobId]);
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe((fileData: { file_key: string }) => {
			downloadFile(
				apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
				fileData.file_key,
			);
		});
	}
}

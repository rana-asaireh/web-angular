import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { Applicant, Applicants } from '@shared/models/applicant';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { agencySharedApplicationsSchema } from '@v2/search/schemas/agency-shared-applications-schema';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { combineLatest } from 'rxjs';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';
import { Stage } from '@shared/models/stages.model';
import { ChecklistWithUploadActionHistoryModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-action-history-modal.component';
import { SHARED_APPLICANTS_STATUS } from '@shared/constants/stages';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-agency-applications-list-items',
	templateUrl: './agency-applications-list-items.component.html',
	styleUrls: ['./agency-applications-list-items.component.scss'],
})
export class AgencyApplicationsListItemsComponent implements OnInit {
	jobInfo: { jobId: string; jobTitle: string } | undefined;
	agencyId = '';
	applicationList!: Applicants;
	params = {};
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	agencySharedApplicationsSchema = [...agencySharedApplicationsSchema];
	websiteSettings!: WebsiteSettings;
	noResultFound = false;
	searchInputValue = '';
	agencyApplicationsStatus = '';
	isCompletedSharedApplicant = false;

	constructor(
		public agencyService: AgencyService,
		private currentUserService: CurrentUserService,
		private registrationFormService: RegistrationFormService,
		public filtersV2Service: FiltersV2Service,
		public paginationService: PaginationService,
		public activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.getStatusFromRouteData();
		this.jobInfo = this.agencyService.getParams(this.activatedRoute?.snapshot?.params);
		this.agencyId = this.activatedRoute.parent?.parent?.snapshot.params?.id;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.loadApplicationList(this.paginationService.pagination.page);
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}
	private getStatusFromRouteData(): void {
		this.activatedRoute.data.subscribe(({ checkListStatus }) => {
			if (checkListStatus) {
				this.agencyApplicationsStatus = checkListStatus;
				this.isCompletedSharedApplicant = checkListStatus === SHARED_APPLICANTS_STATUS.COMPLETED;
			}
		});
	}
	getCurrentStage({ applicant }: { applicant: Applicant }): Stage | undefined {
		return applicant?.job_post?.stages_clone?.find(({ _id }: Stage) => _id === applicant?.current_stage.stage?._id);
	}
	openOnboardingModal({ applicant, currentStage }: { applicant: Applicant; currentStage?: Stage }): void {
		const modal = this.modalService.open(ChecklistWithUploadActionHistoryModalComponent, {
			size: 'xl',
		});
		modal.componentInstance.editableMode = !this.isCompletedSharedApplicant;
		modal.componentInstance.currentStage = currentStage;
		modal.componentInstance.application = applicant;
		modal.componentInstance.withFilteration = true;
		modal.componentInstance.jobPost = applicant.job_post;
		modal.result.then(
			() => {},
			() => {},
		);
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
				...(this.agencyApplicationsStatus && { check_list_status: this.agencyApplicationsStatus }),
				agency: this.agencyId,
			};
		}
		combineLatest([
			this.agencyService.getSharedApplicationsWithAgency({ page, sort: 'created_at:-1', ...this.params }),
			this.registrationFormService.getRegistrationFormList(),
		]).subscribe((data: any) => {
			this.applicationList = this.filtersV2Service.formatElasticHits(data[0]?.hits);
			this.searchData = data[0];
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.paginationService.setPagination(
				page,
				data[0]?.hits?.total?.value,
				this.paginationService.pagination.pageSize,
			);
			this.noResultFound = !this.applicationList.docs.length;
			scrollTo();
		});
	}

	loadUploadedCVsList(jobPostId: string, page: number): void {
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			...(this.agencyId && { agency: this.agencyId }),
			...(jobPostId && { job_post: jobPostId }),
			sort: 'application_date:-1',
			page,
			lang: this.currentUserService.getCurrentLanguage(),
		};
		this.agencyService.getUploadedApplicationsToJobPost(this.params).subscribe((data: ElasticResponse) => {
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.applicationList = this.filtersV2Service.formatElasticHits(data?.hits);
			this.paginationService.setPagination(
				this.paginationService.pagination?.page,
				data?.hits?.total?.value,
				this.paginationService.pagination.pageSize,
			);
			this.noResultFound = !this.applicationList.docs.length;
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}
}

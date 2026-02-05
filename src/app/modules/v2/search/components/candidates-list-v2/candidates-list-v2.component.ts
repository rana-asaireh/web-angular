import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { BulkBodyModel, JobSeekers, SelectionAction } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, DEFAULT_LIST_LIMIT } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { TranslateService } from '@ngx-translate/core';
import { BULK_ACTIONS } from '@shared/constants/stages';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';
import { CandidateData } from '@shared/models/agency.model';
import { User } from '@shared/models/user.model';
import { UploadCvSelectionModalComponent } from './upload-cv-selection-modal/upload-cv-selection-modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-candidates-list-v2',
	templateUrl: './candidates-list-v2.component.html',
	styleUrls: ['./candidates-list-v2.component.scss'],
})
export class CandidatesListV2Component implements OnInit, OnChanges, OnDestroy {
	@Input() candidates!: JobSeekers | undefined;
	@Input() searchTitle = '';
	@Input() withDynamicFilter = true;
	@Input() searchData!: ElasticResponse;
	@Input() candidateSearchSchema: FiltersSchema[] = [];
	@Input() isLoading = false;
	@Input() folderId = '';
	@Input() selectionActions: SelectionAction[] = [];
	@Input() showSelectAllPages = false;
	@Input() showExportToExcel = true;
	@Output() pageChanged = new EventEmitter();
	@Output() resetSearch = new EventEmitter();
	@Output() cvUploaded = new EventEmitter();
	@Output() bulkActionSubmitted = new EventEmitter<BulkBodyModel>();
	isPageSelected = false;
	isAllPagesSelected = false;
	formGroup = new FormGroup({});
	numberOfSelectedCandidates = 0;
	allCandidatesIds: string[] = [];
	canApplyCandidateToJob = false;
	numberOfApplications: DynamicInput = {
		key: JOB_POST_GENERAL.SORT_APPLICATION_BY,
		label: 'talent_acquisition.number_of_candidates',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [
			{ _id: '10', option: '10' },
			{ _id: '25', option: '25' },
			{ _id: '50', option: '50' },
		],
		config: {
			hideTopLabel: false,
			classes: 'w-100',
			dropdownPosition: 'top',
			isSearchable: false,
		},
	};
	searchBarForm: FormGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	isCandidateSearch = false;
	numberOfSelectedCards = DEFAULT_LIST_LIMIT;
	searchInputValue = '';
	JOB_POST_GENERAL = JOB_POST_GENERAL;
	canExportToExcel = false;
	isPopulatingCv = false;
	canUploadCV = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private jobsV2Service: JobsV2Service,
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const candidatesNumber = +(params.get('candidatesNumber') || DEFAULT_LIST_LIMIT);
			this.numberOfSelectedCards = this.filtersV2Service.validateCandidatesNumber(candidatesNumber);
			this.numberOfApplications.answer = [this.numberOfSelectedCards + ''];
			this.searchBarForm.patchValue({ sort_applicants_by: this.numberOfSelectedCards });
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.canApplyCandidateToJob = this.websiteSettings.can_apply_candidate_to_job;
		if (!this.selectionActions?.length) {
			this.selectionActions = [this.generateBulkCandidateInvitationButton()];
		}
		this.isCandidateSearch = this.router.url.includes('candidate-search');
		this.canUploadCV = this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_UPLOAD_CV);
		if (this.showExportToExcel) {
			this.canExportToExcel = this.candidateSearchService.hasCandidateSearchExportToExcelPermission();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.candidates?.currentValue) {
			this.resetSelectors();
			this.allCandidatesIds = this.getCandidatesIds();
			this.modalService.dismissAll();
		}
	}

	generateBulkCandidateInvitationButton(): SelectionAction {
		return {
			key: BULK_ACTIONS.JOB_INVITE_CANDIDATES,
			label: this.canApplyCandidateToJob
				? 'talent_acquisition.bulk_shortlist'
				: 'talent_acquisition.send_invite_to_selected',
			roles: [FIXED_ROLES.recruiter.key],
			permissions: [ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT],
		};
	}

	getCandidatesIds(): string[] {
		return this.candidates?.docs?.map(({ _id }) => _id) || [];
	}

	selectionActionSubmit({ action }: { action: string }): void {
		this.bulkActionSubmitted.emit({
			action,
			canApplyCandidatesToJob: this.canApplyCandidateToJob,
			selectedApplicantsIds: this.formGroup.value.selectedCandidatesIds,
			allPagesSelected: this.isAllPagesSelected,
		});
	}

	numberOfCardsUpdated(selectedNumber: number): void {
		if (Number.isNaN(selectedNumber) || selectedNumber === undefined) {
			selectedNumber = DEFAULT_LIST_LIMIT;
		}
		this.numberOfSelectedCards = selectedNumber;
		this.filtersV2Service.submitSearch({ key: 'candidatesNumber', value: selectedNumber });
	}

	exportExcel(): void {
		this.candidateSearchService
			.exportExcelCandidateSearch(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					folder: this.folderId,
				}),
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('candidate_search.export_to_excel'), {
						classname: 'bg-success text-light',
					});
				},
				() => {
					this.toastService.show(
						this.translateService.instant('dashboard.data_loading_failed_pls_try_again'),
						{
							classname: 'bg-danger text-light',
						},
					);
				},
			);
	}

	setIsPopulatingCvValue({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
	}

	handleUploadingCandidateCv(): void {
		if (this.websiteSettings.automatic_parsing_cv_enabled) {
			const modalRef = this.modalService.open(UploadCvSelectionModalComponent, { size: 'lg' });
			modalRef.componentInstance.shouldOpenManualUpload.subscribe(() => {
				modalRef.close();
				this.openUploadingCandidateCvModal({});
			});
			modalRef.componentInstance.cvPopulated.subscribe((event: any) => {
				modalRef.close();
				this.openUploadingCandidateCvModal({
					jobseekerParsedData: event?.queueCvPopulatingMessageContent?.jobseeker,
				});
			});
			modalRef.componentInstance.isPopulatingCv.subscribe((value: boolean) => {
				this.setIsPopulatingCvValue({ value });
			});
			modalRef.componentInstance.closeModal.subscribe(() => {
				modalRef.close();
			});
		} else {
			this.openUploadingCandidateCvModal({});
		}
	}

	openUploadingCandidateCvModal({ jobseekerParsedData }: { jobseekerParsedData?: User }): void {
		const modalReference = this.jobsV2Service.openUploadingCandidateCvModal({
			websiteSettings: this.websiteSettings,
			isLoading: this.isLoading,
			jobseekerParsedData,
		});
		modalReference.componentInstance.formSubmitted.subscribe((candidateData: CandidateData) => {
			this.uploadCV({ candidateData, uploadCvModalReference: modalReference, jobseekerParsedData });
		});
	}

	uploadCV({
		candidateData,
		uploadCvModalReference,
		jobseekerParsedData,
	}: {
		candidateData: CandidateData;
		uploadCvModalReference: NgbModalRef;
		jobseekerParsedData?: User;
	}): void {
		const candidateCvData = {
			jobseeker: candidateData,
			...(jobseekerParsedData && { ai_parsed_data: jobseekerParsedData }),
		};
		this.talentAcquisitionService.uploadJobseekerCV(candidateCvData).subscribe(
			() => {
				this.onUploadCandidateCVSuccess();
			},
			() => {
				uploadCvModalReference.componentInstance.isLoading = false;
			},
		);
	}

	onUploadCandidateCVSuccess(): void {
		this.isLoading = false;
		this.toastService.show(this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'), {
			classname: 'bg-success text-light',
		});
		this.modalService.dismissAll();
		this.resetFilter();
		this.cvUploaded.emit();
	}

	onSelectPage({ checked, isSelectAllPagesEvent }: { checked: boolean; isSelectAllPagesEvent: boolean }): void {
		this.isPageSelected = checked;
		this.isAllPagesSelected = isSelectAllPagesEvent && checked;
		this.numberOfSelectedCandidates = this.isPageSelected ? this.allCandidatesIds?.length : 0;
	}

	updateNumberOfCandidates(): void {
		this.numberOfSelectedCandidates = this.formGroup?.value?.selectedCandidatesIds?.length || 0;
	}

	resetSelectors(): void {
		this.isPageSelected = false;
		this.isAllPagesSelected = false;
		this.numberOfSelectedCandidates = 0;
	}

	resetFilter(): void {
		this.resetSelectors();
		this.resetSearch.emit();
	}

	ngOnDestroy(): void {
		this.modalService.dismissAll();
	}
}

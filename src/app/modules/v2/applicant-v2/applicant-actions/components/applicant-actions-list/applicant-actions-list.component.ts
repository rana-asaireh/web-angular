import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	ViewChild,
	SimpleChanges,
} from '@angular/core';
import { PermissionsService } from 'src/app/modules/admin/talent-acquisition/services/permissions.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TalentAcquisitionService } from '../../../../../admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Rating, RatingPayload } from '@shared/models/ratings.model';
import { CandidateSearchService } from '../../../../../admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { JobCloseOptions, JobPost } from '@shared/models/job-post-item.model';
import { ActivatedRoute, Router } from '@angular/router';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InternalDatabaseService } from 'src/app/modules/admin/internal-database/service/internal-database.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { viewFile } from '@shared/utilities/download-file';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { DownloadProfileService } from '../../../../../admin/talent-acquisition/services/download-profile.service';
import { MoveToUnsuccessfulModalComponent } from '../../../../../admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { ADMIN_ROLES, APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { ApplicantAction } from '@shared/models/applicant-action';
import { JOB_APPLICATION_NAVIGATION } from '@shared/constants/general';
import { STAGE_ORDER } from '@shared/constants/stages';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { InterviewService } from '../../../../../admin/talent-acquisition/services/interview.service';

import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { InternalDataHubService } from '@modules/v2/internal-data-hub/services/internal-data-hub.service';
import { FilesService } from '@shared/services/files.service';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobPostListService } from '@modules/admin/man-power-plan/job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-applicant-actions-list',
	templateUrl: './applicant-actions-list.component.html',
	styleUrls: ['./applicant-actions-list.component.scss'],
})
export class ApplicantActionsListComponent implements OnChanges, OnInit, AfterViewInit {
	constructor(
		private permissionsService: PermissionsService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private candidateSearchService: CandidateSearchService,
		private agencyService: AgencyService,
		private router: Router,
		private internalDatabaseService: InternalDatabaseService,
		private internalDataHubService: InternalDataHubService,
		private websiteSettingsService: WebsiteSettingsService,
		private downloadProfileService: DownloadProfileService,
		private talentAcquistionService: TalentAcquisitionService,
		private proccessFilterService: ProcessFiltersService,
		private interviewService: InterviewService,
		private route: ActivatedRoute,
		private currentUserService: CurrentUserService,
		private filesService: FilesService,
		private jobPostListService: JobPostListService,
	) {}

	@Input() actions: string[] = [];
	@Input() websiteSettings: WebsiteSettings | undefined;
	@Input() showOn = 'lg';
	@Input() primaryActionKeys: string[] = [];
	@Input() isMoveSharedApplicant = false;
	@Input() isCourseApplicationSide = false;
	@Output() tagsAdded = new EventEmitter<any>();
	@Output() removedFromFolder = new EventEmitter<any>();
	@Output() actionPerformed = new EventEmitter<{ actionName: string } | undefined>();
	@Output() navigateToAnotherApplication = new EventEmitter();
	@ViewChild('videoModal') videoModal: any;
	@ViewChild('ratingModal') ratingModal: any;
	@ViewChild('addTagModal') addTagModal: any;
	@ViewChild('shortToJobModal') shortToJobModal: any;
	@ViewChild('addToFolderModal') addToFolderModal: any;
	@ViewChild('applyToJobModal') applyToJobModal: any;
	//  TODO:: should be same with apply modal
	@ViewChild('inviteCandidateToJobModal') inviteCandidateToJobModal: any;
	@ViewChild('candidateHistoryModal') candidateHistoryModal: any;
	@ViewChild('rankApplicationModal') rankApplicationModal: any;
	@ViewChild('viewDocumentsModal') viewDocumentsModal: any;
	@ViewChild('moveCandidateToNextStageModal') moveCandidateToNextStageModal: any;
	@Input() applicantData!: Applicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() checklistValues: ChecklistResponse[] = [];
	shareToAgencyModalReference: NgbModalRef | null = null;
	actionsList: ApplicantAction[] = [];
	activeModalAction = '';
	document = document;
	actionsMethods = {
		shortlist: () => this.moveToShortList(),
		shareToHiringManager: () => this.shareToHiringManager(),
		[APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER]: () => this.removeFromFolder(),
		[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE]: () => this.moveToInternalDatabase(),
		[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB]: () => this.moveToInternalDataHub(),
		[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST]: () => this.moveToBlacklist(),
		[APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST]: () => this.removeFromBlacklist(),
		[APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD]: ({ reason }: { reason: string }) => this.putCandidateOnHold({ reason }),
		[APPLICANT_ACTIONS_KEYS.RELEASE_HOLD]: () => this.releaseCandidateFromOnHold(),
	};
	folderList: any = {};
	candidateRating!: Rating[];
	isLoading = false;
	generatedActions: ApplicantAction[] = [];
	isFirstLoad = true;
	isAllowedCheck: { [key in string]: Function } = {};
	language = '';
	LANGUAGE = LANGUAGE;
	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage();
		this.generateIsAllowedCheck();
	}

	// to take the changes when some inputs change like in the profile mainly when add to blacklist or remove
	ngOnChanges(changes: SimpleChanges): void {
		if (!this.isFirstLoad) {
			this.callIsAllowedCheck();
			if (changes?.actions?.currentValue) {
				this.generatedActions = this.actionsList.filter((action: ApplicantAction) =>
					this.actions.includes(action.key),
				);
			}
		}
	}

	ngAfterViewInit(): void {
		this.generateActionsList();
		const settings = this.websiteSettingsService.getWebsiteSettings();
		// check from settings if we able to apply candidate or invite him to the job
		if (!this.currentUserService.isSiteMangerSystem()) {
			this.actionsList.push({
				actionName: settings.can_apply_candidate_to_job ? 'apply' : 'inviteCandidateToApply',
				key: APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
				icon: 'ri-user-shared-2-fill',
				label: settings.can_apply_candidate_to_job
					? 'candidate_search.shortlist_against_job'
					: 'candidate_search.invite_candidate_to_apply',
				message: settings.can_apply_candidate_to_job
					? 'supre_to_move_this_candidate_to_applied'
					: 'invite_candidate_to_apply',
				modal: settings.can_apply_candidate_to_job ? this.applyToJobModal : this.inviteCandidateToJobModal,
				size:
					settings.can_apply_candidate_to_job && settings.enable_salary_scale_on_shortlist_candidate
						? 'lg'
						: 'md',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT](),
			});
		}
		this.actionsList.push(
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION,
				icon: this.document.dir === 'rtl' ? 'ri-arrow-right-s-line' : 'ri-arrow-left-s-line',
				type: 'custom',
				action: () => {
					this.navigateToAnotherApplication.emit(JOB_APPLICATION_NAVIGATION.PREVIOUS);
				},
				label: 'talent_acquisition.move_to_previous_application_v1',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION,
				icon: this.document.dir === 'rtl' ? 'ri-arrow-left-s-line' : 'ri-arrow-right-s-line',
				type: 'custom',
				action: () => {
					this.navigateToAnotherApplication.emit(JOB_APPLICATION_NAVIGATION.NEXT);
				},
				label: 'talent_acquisition.move_to_next_application_v1',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION](),
			},
		);

		// show only the required icons if actions input is passed
		Promise.resolve().then(() => {
			// if no actions were passed all action list will be assigned
			if (!this.actions.length) {
				this.generatedActions = this.actionsList;
			} else {
				// if actions were passed, only assign the ones passed.
				this.generatedActions = this.actionsList.filter((action: ApplicantAction) =>
					this.actions.includes(action.key),
				);
			}
		});
		this.isFirstLoad = false;
	}

	get isOnHoldApplication(): boolean {
		return !!this.talentAcquisitionService.isOnHoldApplication({ application: this.applicantData });
	}

	generateActionsList(): void {
		// we should keep the blacklist actions at the first to access them directly from @method => updateBlacklistActions
		this.actionsList = [
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_NEXT_STAGE,
				icon: this.document.dir === 'rtl' ? 'ri-arrow-left-line' : 'ri-arrow-right-line',
				modal: this.moveCandidateToNextStageModal,
				label: 'talent_acquisition.move_candidate_to_next_stage',
				disabled: !!this.isOnHoldApplication,
				isAllowed: this.currentUserService.hasPermission(
					ADMIN_ROLES.JOB_APPLICATION_MOVE_SHARED_APPLICANT_TO_NEXT_STAGE,
				),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE,
				icon: 'ri-user-unfollow-fill',
				type: 'custom',
				action: () => {
					this.openMoveSharedApplicantToUnsuccessfulStageModal();
				},
				label: 'talent_acquisition.move_to_unsuccessful_stage',
				disabled: !!this.isOnHoldApplication,
				isAllowed: this.currentUserService.hasPermission(
					ADMIN_ROLES.JOB_APPLICATION_MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE,
				),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD,
				icon: 'ri-lock-fill',
				label: 'talent_acquisition.put_on_hold',
				type: 'confirmation',
				message: 'sure_to_put_this_candidate_on_hold',
				actionName: APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD](),
				inputs: [
					{
						key: 'reason',
						label: 'talent_acquisition.reason',
						type: INPUT_BUILDER_TYPES.FREE_TEXT,
						validations: { exists: true, min: 10 },
					},
				],
			},
			{
				key: APPLICANT_ACTIONS_KEYS.RELEASE_HOLD,
				icon: 'ri-lock-unlock-fill',
				label: 'talent_acquisition.release_hold',
				type: 'confirmation',
				message: 'sure_to_release_this_candidate_on_hold',
				actionName: APPLICANT_ACTIONS_KEYS.RELEASE_HOLD,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.RELEASE_HOLD](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS,
				icon: 'ri-percent-fill',
				label: 'talent_acquisition.detailed_matching_criteria',
				actionName: 'viewSortingCriterias',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
				icon: 'ri-team-fill',
				label: 'talent_acquisition.team_feeds',
				actionName: 'showTeamFeedsModal',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.TEAM_FEEDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
				icon: 'ri-user-forbid-fill',
				type: 'confirmation',
				message: 'sure_to_move_this_candidate_to_blacklist_new',
				label: 'talent_acquisition.move_to_blacklist_v1',
				actionName: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
				icon: 'ri-user-follow-line',
				label: 'talent_acquisition.remove_from_blacklist_v1',
				type: 'confirmation',
				message: 'sure_to_remove_this_candidate_from_blacklist',
				actionName: APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
				icon: 'ri-file-copy-2-fill',
				modal: this.viewDocumentsModal,
				size: 'lg',
				label: 'talent_acquisition.view_documents',
				isAllowed:
					this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS]() ||
					this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_MY_DOCUMENTS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE,
				icon: this.document.dir === 'rtl' ? 'ri-arrow-left-line' : 'ri-arrow-right-line',
				modal: this.moveCandidateToNextStageModal,
				label: 'talent_acquisition.move_candidate_to_next_stage',
				disabled: !!this.isOnHoldApplication,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.RANK_APPLICATION,
				icon: 'ri-arrow-right-up-line',
				modal: this.rankApplicationModal,
				label: 'talent_acquisition.rank_application',
				disabled: !!this.isOnHoldApplication,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.RANK_APPLICATION](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF,
				icon: 'ri-file-pdf-fill',
				type: 'custom',
				action: () => {
					this.downloadJobSeekerProfile(this.applicantData.jobseeker);
				},
				label: 'candidate_search.download_profile',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_PROFILE,
				icon: 'ri-user-fill',
				type: 'custom',
				action: () => {
					window.open(
						`/admin/talent-acquisition/candidate-search/profile/${this.applicantData.jobseeker._id}`,
					);
				},
				label: 'talent_acquisition.view_profile',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_PROFILE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO,
				icon: 'ri-live-fill',
				modal: this.videoModal,
				label: 'talent_acquisition.profile_video',
				size: 'lg',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT,
				icon: 'ri-user-unfollow-fill',
				type: 'custom',
				action: () => {
					this.openRejectCandidateModal();
				},
				label: 'talent_acquisition.reject_candidate',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV,
				icon: 'ri-file-text-fill',
				label: 'man_power_plan.view_cv',
				actionName: 'showCV',
				type: 'link',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.ADD_TAG,
				icon: 'ri-price-tag-3-fill',
				label: 'talent_acquisition.add_tags_key_new',
				modal: this.addTagModal,
				actionName: 'addTag',
				size: 'md',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.ADD_TAG](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
				icon: 'ri-star-fill',
				label: 'talent_acquisition.rate_candidate',
				modal: this.ratingModal,
				actionName: 'addRating',
				size: 'md',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.RATE_APPLICANT](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
				icon: 'ri-history-fill',
				label: 'talent_acquisition.show_history',
				modal: this.candidateHistoryModal,
				actionName: 'showHistory',
				size: 'lg',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
				icon: 'ri-folder-3-line',
				label: 'talent_acquisition.add_to_folder_key',
				modal: this.addToFolderModal,
				actionName: 'addToFolder',
				size: 'lg',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER,
				icon: 'unarchive',
				type: 'confirmation',
				label: 'talent_acquisition.remove_from_folder',
				message: 'confirm_remove_from_folder',
				actionName: APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER](),
			},
			{
				actionName: 'shareToAgency',
				key: APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY,
				icon: 'ri-share-forward-fill',
				action: () => {
					this.shareToAgency();
				},
				label: 'talent_acquisition.share_with_agency',
				message: 'share_with_agency',
				type: 'custom',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS,
				icon: 'ri-eye-fill',
				label: 'talent_acquisition.view_internal_database_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-database/view/${this.applicantData.jobseeker._id}`]);
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS,
				icon: 'ri-pencil-fill',
				label: 'talent_acquisition.edit_internal_database_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-database/edit/${this.applicantData.jobseeker._id}`]);
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
				icon: 'ri-clockwise-2-line',
				label: 'talent_acquisition.move_to_internal_database_key',
				type: 'confirmation',
				message: 'confirm_move_to_internal_database',
				actionName: APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS,
				icon: 'ri-eye-fill',
				label: 'talent_acquisition.view_internal_data_hub_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-data-hub/view/${this.applicantData.jobseeker._id}`]);
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS,
				icon: 'ri-pencil-fill',
				label: 'talent_acquisition.edit_internal_data_hub_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-data-hub/edit/${this.applicantData.jobseeker._id}`], {
						queryParams: this.route.snapshot.queryParams,
					});
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB,
				icon: 'ri-clockwise-2-line',
				label: 'talent_acquisition.move_to_internal_data_hub_key',
				type: 'confirmation',
				message: 'confirm_move_to_internal_data_hub',
				actionName: APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS,
				icon: 'ri-briefcase-4-fill',
				type: 'custom',
				action: () => {
					window.open(`/admin/man-power-plan/job-details/${this.applicantData.job_post._id}`);
				},
				label: 'talent_acquisition.view_job_details',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_COURSE_DETAILS,
				icon: 'ri-briefcase-4-fill',
				type: 'custom',
				action: () => {
					window.open(`${this.language}/public/courses/${this.applicantData.job_post._id}`, '_self');
				},
				label: 'talent_acquisition.view_course_details',
				isAllowed: true,
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
				icon: 'ri-file-2-fill',
				type: 'custom',
				action: () => {
					this.openEvaluationFormsModal();
				},
				label: 'talent_acquisition.view_evaluation_forms',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS](),
			},
		];

		// show only the required icons if actions input is passed
		Promise.resolve().then(() => {
			// if no actions were passed all action list will be assigned
			if (!this.actions.length) {
				this.generatedActions = this.actionsList;
			} else {
				// if actions were passed, only assign the ones passed.
				this.generatedActions = this.actionsList.filter((action: ApplicantAction) =>
					this.actions.includes(action.key),
				);
			}
		});
	}

	canMoveCandidateToNextStage(): boolean {
		if (
			this.applicantData.current_stage.stage.order === STAGE_ORDER.JUNK ||
			this.applicantData.current_stage.stage.order === STAGE_ORDER.UNSUCCESSFUL ||
			this.applicantData.current_stage.stage.order === STAGE_ORDER.SUCCESSFUL
		) {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.cant_move_candidate_from_stage', {
					current_stage: this.applicantData.current_stage.stage.name,
				}),
				{
					classname: 'bg-danger text-light',
				},
			);
			return false;
		}
		return true;
	}

	filterActions(): ApplicantAction[] {
		return this.generatedActions.filter((action: any) => action.isAllowed);
	}

	performAction(item: { key: string }): void {
		const action = this.actionsList.find(({ key }) => key === item.key);
		if (!action?.isAllowed || (action?.actionName === 'shareToAgency' && !!this.applicantData.shared_with)) {
			return;
		}
		action.type !== 'custom' ? this.showModal(action) : action?.action?.();
	}

	showModal(action: any): void {
		if (action.key === 'move_candidate_to_next_stage') {
			if (!this.canMoveCandidateToNextStage()) {
				return;
			}
		}
		this.activeModalAction = action.action;
		const modalSize = action.size || 'md';
		if (action.actionName === 'showTeamFeedsModal') {
			this.talentAcquisitionService.openTeamFeedsModal(this.applicantData._id);

			return;
		}
		if (action.actionName === 'viewSortingCriterias') {
			this.talentAcquisitionService.openDetailedSortingCritiriaModal({
				sortingCriterias: this.applicantData.scoring_criteria,
			});

			return;
		}
		if (action.actionName === 'addToFolder') {
			this.getAllFolders().subscribe(() => {
				this.modalService.open(action.modal, { centered: true, size: modalSize }).result.then(
					() => {},
					() => {},
				);
			});
			return;
		}
		if (action.actionName === 'shareToHiringManager') {
			this.openShareToHiringMgrModal(action);
			return;
		}
		switch (action.type) {
			case 'confirmation':
				this.showConfirmModal({
					actionName: action.actionName,
					message: action.message,
					modalHeader: action.label,
					inputs: action?.inputs || [],
				});
				break;
			case 'link':
				// show applicant cv
				this.downloadApplicantCV();
				break;
			default:
				this.modalService.open(action.modal, { centered: true, size: modalSize }).result.then(
					() => {},
					() => {},
				);
				break;
		}
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });
		this.shareToAgencyModalReference.componentInstance.isMultiple = false;

		this.shareToAgencyModalReference.result
			.then((data: any) => {
				this.agencyService.shareApplicationToAgency(this.applicantData._id, data.agencies).subscribe(() => {
					this.toastService.show(this.translateService.instant('agency.application_shared_successfully'), {
						classname: 'bg-success text-light',
					});
				});
			})
			.catch(() => {});
	}

	showConfirmModal(data: {
		actionName: string;
		message: string;
		modalHeader: string;
		inputs?: DynamicInput[];
	}): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = this.translateService.instant(data.modalHeader);
		modal.componentInstance.body = this.translateService.instant(`talent_acquisition.${data.message}`);
		modal.componentInstance.type = MODAL_TYPES.FORM;
		modal.componentInstance.inputs = data.inputs || [];
		modal.componentInstance.confirmationType = 'submit';

		modal.result
			.then(result => {
				if (result) {
					this.actionsMethods[data.actionName](result);
				}
			})
			.catch(() => {})
			.finally();
	}

	openShareToHiringMgrModal(action: any): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const hiringMgrStr = this.formatHiringMgrStr();
		if (hiringMgrStr === '') {
			// no hiring managers for this job
			modal.componentInstance.body = this.translateService.instant(
				`talent_acquisition.no_hiring_manager_for_job`,
			);
			modal.componentInstance.type = MODAL_TYPES.ERROR;
		} else {
			modal.componentInstance.header = this.translateService.instant(`talent_acquisition.${action.message}`);
			modal.componentInstance.body = hiringMgrStr;
		}
		modal.result
			.then(result => {
				if (result) {
					this.actionsMethods[action.actionName](result);
				}
			})
			.catch(() => {})
			.finally();
	}

	formatHiringMgrStr(): string {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const hiringMgr of this.applicantData.job_post.basic_details.hiring_managers) {
			for (const admin of hiringMgr.admins) {
				arr.push(fullNamePipe.transform(admin));
			}
		}
		if (!arr.length) {
			return '';
		}
		return `${this.translateService.instant('talent_acquisition.hiring_managers')}: ${arr.join(', ')}`;
	}

	closeViewDocumentsModal(): void {
		this.closeModal();
	}

	shortToJob(selectedJob: string): void {
		this.talentAcquisitionService.shortToJob(this.applicantData._id, selectedJob).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_shortlisted_to_job_successfully', {
				classname: 'bg-success text-light',
			});
			this.closeModal();
		});
	}

	moveToShortList(): void {
		this.talentAcquisitionService.moveCandidateToShortList(this.applicantData._id).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
			});
		});
	}

	rejectCandidate({
		reason,
		caused_by,
		rejection_reason,
		notify_candidate,
		share_rejection_reason,
	}: {
		reason?: string;
		caused_by: string;
		rejection_reason: string;
		notify_candidate: boolean;
		share_rejection_reason?: boolean;
	}): void {
		const payload = {
			reason,
			caused_by,
			rejection_reason,
			notify_candidate,
			share_rejection_reason: !!share_rejection_reason,
		};
		this.talentAcquisitionService.rejectCandidate(this.applicantData._id, payload).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_rejected_successfully', {
				classname: 'bg-success text-light',
			});
			this.actionPerformed.emit({ actionName: APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT });
		});
	}

	rateJobSeeker(ratingData: RatingPayload): void {
		this.isLoading = true;
		this.talentAcquisitionService.rateCandidate(this.applicantData.jobseeker._id, ratingData).subscribe(
			candidateRating => {
				this.candidateRating = candidateRating.ratings;
				this.toastService.show('talent_acquisition.candidate_rated_successfully', {
					classname: 'bg-success text-light',
				});
				this.actionPerformed.emit({ actionName: APPLICANT_ACTIONS_KEYS.RATE_APPLICANT });
				this.closeModal();
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	shareToHiringManager(): void {
		this.talentAcquisitionService.shareToHiringManager(this.applicantData._id).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.candidate_shared_with_hiring_manager_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
		});
	}

	getAllFolders(page?: number): Observable<any> {
		const pageToSend = page ? page : 1;
		return this.talentAcquisitionService.getFolders({ page: pageToSend, limit: 10 }).pipe(
			map(data => {
				this.folderList = data;
				return this.folderList;
			}),
		);
	}

	applyToJob(selectedJob: string): void {
		this.isLoading = true;
		this.candidateSearchService
			.moveToAppliedStage({ job_post: selectedJob, job_seeker: this.applicantData?.jobseeker?._id })
			.subscribe(
				() => {
					this.toastService.show('candidate_search.candidate_added_to_job_successfully', {
						classname: 'bg-success text-light',
					});
					this.isLoading = false;
					this.closeModal();
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	// invite candidate to apply to the job
	inviteCandidateToApply(selectedJob: string): void {
		this.talentAcquisitionService
			.inviteCandidateToApplyJob({ job_post: selectedJob, job_seeker: this.applicantData?.jobseeker?._id })
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.candidate_invited_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			});
	}

	createFolder(event: any): void {
		this.talentAcquisitionService.createFolder(event).subscribe(() => {
			this.getAllFolders().subscribe(() => {});
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_added_successfully'), {
				classname: 'bg-success text-light',
			});
		});
	}

	addToFolder(event: any): void {
		const jobseekers = [];
		jobseekers.push(event.applicantId);
		this.talentAcquisitionService.addJobseekerToFolder(event.folderId, jobseekers).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.candidate_added_to_folder_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
		});
		this.getAllFolders(1).subscribe(() => {}); // go back to page 1
		this.modalService.dismissAll();
	}

	deleteFolder(id: string): void {
		this.talentAcquisitionService.deleteFolder(id).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_deleted_successfully'), {
				classname: 'bg-success text-light',
			});
			this.getAllFolders().subscribe(() => {}); // reload folders after deletion
		});
	}

	updateFolder(event: any): void {
		this.talentAcquisitionService.updateFolder(event.folderId, event.name).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_updated_successfully'), {
				classname: 'bg-success text-light',
			});
			this.getAllFolders(1).subscribe(() => {}); // reload folders after update
		});
	}

	folderPageChanged(event: any): void {
		this.getAllFolders(event).subscribe(() => {});
	}

	closeFolderModal(): void {
		this.getAllFolders(1).subscribe(() => {}); // go back to page 1
		this.modalService.dismissAll();
	}

	closeModal(): void {
		this.isLoading = false;
		this.modalService.dismissAll();
	}

	downloadApplicantCV(): void {
		let fileKey = '';

		if (this.applicantData.jobseeker.cvs.find(cv => cv.default)) {
			fileKey = this.applicantData.jobseeker.cvs.find(cv => cv.default).file;
		} else if (this.applicantData.jobseeker.cvs[0]) {
			fileKey = this.applicantData.jobseeker.cvs[0]?.file;
		} else if (this.applicantData.job_seeker_cv) {
			fileKey = this.applicantData.job_seeker_cv;
		}

		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
			return;
		} else {
			this.filesService.openFile({ fileKey });
		}
	}

	downloadJobSeekerProfile(jobSeeker: JobSeeker): void {
		this.downloadProfileService.generatePdfTemplate(jobSeeker).subscribe((profileTemplate: any) => {
			this.downloadProfileService.downloadProfile(profileTemplate).subscribe((data: any) => {
				viewFile({ fileKey: data.file_key });
			});
		});
	}

	removeFromFolder(): void {
		this.talentAcquisitionService
			.removeJobseekerFromFolder(this.applicantData?.jobseeker.folder || '', this.applicantData._id)
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.job_seeker_removed_from_folder'),
					{
						classname: 'bg-success text-light',
					},
				);
				this.removedFromFolder.emit();
			});
	}

	rankApplication(event: any): void {
		this.talentAcquisitionService.rankApplication(this.applicantData._id, event.rank).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.application_ranked_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
			this.actionPerformed.emit({ actionName: APPLICANT_ACTIONS_KEYS.RANK_APPLICATION });
			this.closeModal();
		});
	}

	moveToInternalDatabase(): void {
		this.internalDatabaseService.moveToInternalDatabase(this.applicantData.jobseeker._id).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.moved_to_internal_database_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
			this.actionPerformed.emit();
		});
	}

	moveToInternalDataHub(): void {
		this.internalDataHubService.moveToInternalDataHub({ id: this.applicantData.jobseeker._id }).subscribe(() => {
			this.toastService.showToastMessage({
				message: 'talent_acquisition.moved_to_internal_data_hub_successfully',
			});
			this.actionPerformed.emit();
		});
	}

	addTags($event: any): void {
		this.tagsAdded.emit($event);
		this.closeModal();
	}

	moveToBlacklist(): void {
		this.blacklistAction({ isBlacklist: true });
	}

	removeFromBlacklist(): void {
		this.blacklistAction({ isBlacklist: false });
	}

	putCandidateOnHold({ reason }: { reason: string }): void {
		this.onHoldAction({ isOnHold: true, reason });
	}

	releaseCandidateFromOnHold(): void {
		this.onHoldAction({ isOnHold: false });
	}

	onHoldAction({ isOnHold, reason }: { isOnHold: boolean; reason?: string }): void {
		this.talentAcquisitionService
			.onHoldApplicationAction({ applicationId: this.applicantData._id, isOnHold, reason })
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant(
						isOnHold
							? 'talent_acquisition.candidate_put_on_hold_successfully'
							: 'talent_acquisition.candidate_released_from_on_hold_successfully',
					),
					{
						classname: 'bg-success text-light',
					},
				);
				this.actionPerformed.emit();
			});
	}
	blacklistAction({ isBlacklist }: { isBlacklist: boolean }): void {
		this.talentAcquisitionService
			.blacklistCandidateAction({ jobSeekerId: this.applicantData.jobseeker._id, isBlacklist })
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant(
						isBlacklist
							? 'talent_acquisition.moved_to_blacklist_successfully'
							: 'talent_acquisition.removed_from_blacklist_successfully',
					),
					{
						classname: 'bg-success text-light',
					},
				);
				this.actionPerformed.emit({
					actionName: isBlacklist
						? APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST
						: APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
				});
			});
	}

	openRejectCandidateModal(): void {
		const ref = this.modalService.open(MoveToUnsuccessfulModalComponent, { centered: true });
		ref.componentInstance.enableNotifyCandidate = true;
		ref.componentInstance.shareRejectionReasonEnabled = this.websiteSettings?.share_rejection_reason_enabled;
		ref.componentInstance.isCourseApplicationSide = this.isCourseApplicationSide;
		const unsuccessfulStage = this.applicantData.job_post?.stages_clone?.find(
			stage => stage.order === STAGE_ORDER.UNSUCCESSFUL,
		);
		if (unsuccessfulStage) {
			ref.componentInstance.stage = unsuccessfulStage;
		}
		ref.result
			.then(reason => {
				this.rejectCandidate(reason);
			})
			.catch(() => {});
	}

	openMoveSharedApplicantToUnsuccessfulStageModal(): void {
		const ref = this.modalService.open(MoveToUnsuccessfulModalComponent, { centered: true });
		ref.componentInstance.shareRejectionReasonEnabled = this.websiteSettings?.share_rejection_reason_enabled;
		const unsuccessfulStage = this.applicantData.job_post?.stages_clone?.find(
			stage => stage.order === STAGE_ORDER.UNSUCCESSFUL,
		);
		if (unsuccessfulStage) {
			ref.componentInstance.stage = unsuccessfulStage;
		}
		ref.result
			.then(reason => {
				this.rejectCandidate(reason);
			})
			.catch(() => {});
	}

	openEvaluationFormsModal(): void {
		this.talentAcquistionService
			.getInterviews({ sort: 'created_at', limit: 100 }, this.applicantData._id)
			.subscribe(data => {
				const interviews = this.proccessFilterService.parseResponse({ data, page: 1 }).responseData
					.docs as InterviewGETModel[];
				this.interviewService.openEvaluationFormsModal(this.applicantData, interviews);
			});
	}

	moveCandidateToNextStage(result: {
		applicantDataId: string;
		nextStageId: string;
		notifyCandidate: boolean;
		htmlProfile: string;
		move_shared_applicant?: boolean;
		closeJobFormValues?: JobCloseOptions;
	}): void {
		result.move_shared_applicant = this.isMoveSharedApplicant;
		this.talentAcquisitionService.moveToStage(result).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.candidate_moved_successfully'), {
				classname: 'bg-success text-light',
			});
			if (result?.closeJobFormValues?.closeJob) {
				delete result.closeJobFormValues.closeJob;
				this.handleCloseJobRequest({ closeJobFormValues: result.closeJobFormValues });
			} else {
				this.actionPerformed.emit({ actionName: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE });
			}
		});
	}

	handleCloseJobRequest({ closeJobFormValues }: { closeJobFormValues: JobCloseOptions }) {
		const { move_to_unsuccessful_stage, ...closeParams } = closeJobFormValues;

		this.jobPostListService
			.closeJobPost({
				job_post_id: this.jobDetails?._id,
				close_job_params: closeParams,
				move_to_unsuccessful: move_to_unsuccessful_stage,
			})
			.subscribe({
				next: () => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('talent_acquisition.job_post_closed_successfully'),
					});
					this.actionPerformed.emit({ actionName: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE });
				},
			});
	}

	generateIsAllowedCheck() {
		this.isAllowedCheck = {
			[APPLICANT_ACTIONS_KEYS.TEAM_FEEDS]: () =>
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS),
			[APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.RELEASE_HOLD]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.RELEASE_HOLD, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			// If the user has VIEW_DOCUMENTS permission, then VIEW_MY_DOCUMENTS should be excluded to prevent duplicate permissions , this by handling back end
			[APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_VIEW_DOCUMENTS),

			[APPLICANT_ACTIONS_KEYS.VIEW_MY_DOCUMENTS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATIONS_VIEW_MY_DOCUMENTS),

			[APPLICANT_ACTIONS_KEYS.MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE]: () =>
				this.currentUserService.hasPermission(
					ADMIN_ROLES.JOB_APPLICATION_MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE,
				),

			[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE]: () =>
				this.permissionsService.isAllowedAction(
					ADMIN_ROLES.JOB_APPLICATION_MOVE_CANDIDATE_TO_NEXT_STAGE,
					this.applicantData.current_stage,
				),

			[APPLICANT_ACTIONS_KEYS.RANK_APPLICATION]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_RANK),

			[APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_DOWNLOAD_PROFILE),

			[APPLICANT_ACTIONS_KEYS.SHOW_PROFILE]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE),

			[APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_PROFILE_VIDEO),
			[APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT]: () =>
				this.permissionsService.isAllowedAction(
					ADMIN_ROLES.JOB_APPLICATION_REJECT_APPLICANT,
					this.applicantData.current_stage,
				),
			[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHOW_CV),
			[APPLICANT_ACTIONS_KEYS.ADD_TAG]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_ADD_TAG),
			[APPLICANT_ACTIONS_KEYS.RATE_APPLICANT]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_RATE_APPLICANT),
			//
			[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHOW_APPLICANT_HISTORY),
			[APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.FOLDERS_ADD_TO_FOLDER),
			[APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.FOLDERS_REMOVE_FROM_FOLDER),
			[APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHARE_WITH_AGENCY, {
					applicationData: this.applicantData,
					jobDetails: this.jobDetails,
					checklistValues: this.checklistValues,
				}),

			[APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS]: () =>
				this.permissionsService.isAllowedAction('view_internal_database_fields', {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS]: () =>
				this.permissionsService.isAllowedAction('edit_internal_database_fields', {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE]: () =>
				this.permissionsService.isAllowedAction('move_to_internal_database', {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS, {
					applicationData: this.applicantData,
					websiteSettings: this.websiteSettings,
				}),
			[APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHOW_JOB_DETAILS),
			[APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_POST_SHARED_APPLICANTS_VIEW_VALUATION_FORM),
			[APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT),
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION]: () => true,
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION]: () => true,
			[APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS]: () =>
				this.permissionsService.isAllowedAction(APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS, {
					applicationData: this.applicantData,
				}),
		};
	}

	callIsAllowedCheck() {
		this.generatedActions.forEach((action, index) => {
			this.generatedActions[index].isAllowed = this.isAllowedCheck?.[action.key]?.() ?? true;
		});
	}
}

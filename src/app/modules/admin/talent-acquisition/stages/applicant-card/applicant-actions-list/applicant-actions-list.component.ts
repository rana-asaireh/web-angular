import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { PermissionsService } from '../../../services/permissions.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Rating, RatingPayload } from '@shared/models/ratings.model';
import { CandidateSearchService } from '../../../candidate-search/services/candidate-search.service';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { ActivatedRoute, Router } from '@angular/router';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InternalDatabaseService } from 'src/app/modules/admin/internal-database/service/internal-database.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { downloadFile, viewFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { DownloadProfileService } from '../../../services/download-profile.service';
import { MoveToUnsuccessfulModalComponent } from '../../../application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { ADMIN_ROLES, APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { ApplicantAction } from '@shared/models/applicant-action';
import { JOB_APPLICATION_NAVIGATION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { STAGE_ORDER } from '@shared/constants/stages';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { InterviewService } from '../../../services/interview.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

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
		private websiteSettingsService: WebsiteSettingsService,
		private downloadProfileService: DownloadProfileService,
		private talentAcquistionService: TalentAcquisitionService,
		private proccessFilterService: ProcessFiltersService,
		private interviewService: InterviewService,
		private route: ActivatedRoute,
		private currentUserService: CurrentUserService,
	) {}

	@Input() actions: any[] = [];
	@Input() websiteSettings: WebsiteSettings | undefined;
	@Output() tagsAdded = new EventEmitter<any>();
	@Output() removedFromFolder = new EventEmitter<any>();
	@Output() applicationUpdated = new EventEmitter<{ actionName: string } | undefined>();
	@Output() movedToInternalDatabase = new EventEmitter<any>();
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
	shareToAgencyModalReference: NgbModalRef | null = null;
	actionsList: ApplicantAction[] = [];
	activeModalAction = '';
	actionsMethods = {
		shortlist: () => this.moveToShortList(),
		shareToHiringManager: () => this.shareToHiringManager(),
		removeFromFolder: () => this.removeFromFolder(),
		moveToInternalDatabase: () => this.moveToInternalDatabase(),
		moveToBlacklist: () => this.moveToBlacklist(),
		removeFromBlacklist: () => this.removeFromBlacklist(),
	};
	folderList: any = {};
	candidateRating!: Rating[];
	isLoading = false;
	generatedActions: ApplicantAction[] = [];
	isFirstLoad = true;
	document = document;
	isAllowedCheck: { [key in string]: Function } = {};

	ngOnInit(): void {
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
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		// check from settings if we able to apply candidate or invite him to the job
		if (!this.currentUserService.isSiteMangerSystem()) {
			this.actionsList.push({
				actionName: websiteSettings.can_apply_candidate_to_job ? 'apply' : 'inviteCandidateToApply',
				key: APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
				icon: 'fact_check',
				title: websiteSettings.can_apply_candidate_to_job
					? 'candidate_search.shortlist_against_a_job'
					: 'candidate_search.invite_candidate_to_apply',
				message: websiteSettings.can_apply_candidate_to_job
					? 'supre_to_move_this_candidate_to_applied'
					: 'invite_candidate_to_apply',
				modal: websiteSettings.can_apply_candidate_to_job
					? this.applyToJobModal
					: this.inviteCandidateToJobModal,
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT](),
			});
		}
		this.actionsList.push(
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION,
				icon: this.document.dir === 'rtl' ? 'navigate_next' : 'navigate_before',
				type: 'custom',
				action: () => {
					this.navigateToAnotherApplication.emit(JOB_APPLICATION_NAVIGATION.PREVIOUS);
				},
				title: 'talent_acquisition.move_to_previous_application',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION,
				icon: this.document.dir === 'rtl' ? 'navigate_before' : 'navigate_next',
				type: 'custom',
				action: () => {
					this.navigateToAnotherApplication.emit(JOB_APPLICATION_NAVIGATION.NEXT);
				},
				title: 'talent_acquisition.move_to_next_application',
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

	generateActionsList(): void {
		// we should keep the blacklist actions at the first to access them directly from @method => updateBlacklistActions
		this.actionsList = [
			{
				key: APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
				icon: 'group',
				title: 'talent_acquisition.team_feeds',
				actionName: 'showTeamFeedsModal',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.TEAM_FEEDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
				icon: 'no_accounts',
				title: 'talent_acquisition.move_to_blacklist',
				type: 'confirmation',
				message: 'sure_to_move_this_candidate_to_blacklist_new',
				actionName: 'moveToBlacklist',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
				icon: 'account_circle',
				title: 'talent_acquisition.remove_from_blacklist',
				type: 'confirmation',
				message: 'sure_to_remove_this_candidate_from_blacklist',
				actionName: 'removeFromBlacklist',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
				icon: 'description',
				modal: this.viewDocumentsModal,
				size: 'lg',
				title: 'talent_acquisition.view_documents',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE,
				icon: 'arrow_forward',
				modal: this.moveCandidateToNextStageModal,
				title: 'talent_acquisition.move_candidate_to_next_stage',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.RANK_APPLICATION,
				icon: 'trending_up',
				modal: this.rankApplicationModal,
				title: 'talent_acquisition.rank_application',
				isAllowed: this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_RANK),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF,
				icon: 'picture_as_pdf',
				type: 'custom',
				action: () => {
					this.downloadJobSeekerProfile(this.applicantData.jobseeker);
				},
				title: 'candidate_search.download_profile',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_PROFILE,
				icon: 'person',
				type: 'custom',
				action: () => {
					window.open(
						`/admin/talent-acquisition/candidate-search/profile/${this.applicantData.jobseeker._id}`,
					);
				},
				title: 'candidate_search.show_profile',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_PROFILE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO,
				icon: 'videocam',
				modal: this.videoModal,
				title: 'talent_acquisition.profile_video',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT,
				icon: 'highlight_off',
				type: 'custom',
				action: () => {
					this.openRejectCandidateModal();
				},
				title: 'talent_acquisition.reject_candidate',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV,
				icon: 'attach_file',
				title: 'talent_acquisition.show_cv',
				actionName: 'showCV',
				type: 'link',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.ADD_TAG,
				icon: 'local_offer',
				title: 'talent_acquisition.add_tags',
				modal: this.addTagModal,
				actionName: 'addTag',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.ADD_TAG](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
				icon: 'stars',
				title: 'talent_acquisition.rate_candidate',
				modal: this.ratingModal,
				actionName: 'addRating',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.RATE_APPLICANT](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
				icon: 'format_align_justify',
				title: 'talent_acquisition.show_history',
				modal: this.candidateHistoryModal,
				actionName: 'showHistory',
				size: 'lg',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
				icon: 'move_to_inbox',
				title: 'talent_acquisition.add_to_folder',
				modal: this.addToFolderModal,
				actionName: 'addToFolder',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER,
				icon: 'unarchive',
				type: 'confirmation',
				title: 'talent_acquisition.remove_from_folder',
				message: 'confirm_remove_from_folder',
				actionName: 'removeFromFolder',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER](),
			},
			{
				actionName: 'shareToAgency',
				key: APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY,
				icon: 'ios_share',
				action: () => {
					this.shareToAgency();
				},
				title: 'talent_acquisition.share_with_agency',
				message: 'share_with_agency',
				type: 'custom',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS,
				icon: 'visibility',
				title: 'talent_acquisition.view_internal_database_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-database/view/${this.applicantData.jobseeker._id}`]);
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS,
				icon: 'edit',
				title: 'talent_acquisition.edit_internal_database_fields',
				type: 'custom',
				action: () => {
					this.router.navigate([`admin/internal-database/edit/${this.applicantData.jobseeker._id}`]);
				},
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
				icon: 'exit_to_app',
				title: 'talent_acquisition.move_to_internal_database',
				type: 'confirmation',
				message: 'confirm_move_to_internal_database',
				actionName: 'moveToInternalDatabase',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS,
				icon: 'feed',
				type: 'custom',
				action: () => {
					window.open(`/admin/man-power-plan/job-details/${this.applicantData.job_post._id}`);
				},
				title: 'candidate_search.show_job_details',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS](),
			},
			{
				key: APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
				icon: 'grading',
				type: 'custom',
				action: () => {
					this.openEvaluationFormsModal();
				},
				title: 'talent_acquisition.show_evaluation_form',
				isAllowed: this.isAllowedCheck[APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS](),
			},
		];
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
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return false;
		}
		return true;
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
				this.showConfirmModal(action.actionName, action.message);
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
						delay: TOAST_DEFAULT_DELAY,
					});
				});
			})
			.catch(() => {});
	}

	showConfirmModal(actionName: string, message: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(`talent_acquisition.${message}`);
		modal.result
			.then(result => {
				if (result) {
					this.actionsMethods[actionName]();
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
					this.actionsMethods[action.actionName]();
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

	shareProfileVideo(): void {}

	closeViewDocumentsModal(): void {
		this.closeModal();
	}

	shortToJob(selectedJob: string): void {
		this.talentAcquisitionService.shortToJob(this.applicantData._id, selectedJob).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_shortlisted_to_job_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
		});
	}

	moveToShortList(): void {
		this.talentAcquisitionService.moveCandidateToShortList(this.applicantData._id).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	rejectCandidate(reason: {
		rejection_reason: string;
		caused_by: string;
		reason?: string;
		notify_candidate: boolean;
	}): void {
		this.talentAcquisitionService.rejectCandidate(this.applicantData._id, reason).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_rejected_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.applicationUpdated.emit({ actionName: APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT });
		});
	}

	rateJobSeeker(ratingData: RatingPayload): void {
		this.isLoading = true;
		this.talentAcquisitionService.rateCandidate(this.applicantData.jobseeker._id, ratingData).subscribe(
			candidateRating => {
				this.candidateRating = candidateRating.ratings;
				this.isLoading = false;
				this.toastService.show('talent_acquisition.candidate_rated_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.applicationUpdated.emit({ actionName: APPLICANT_ACTIONS_KEYS.RATE_APPLICANT });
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
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		});
	}

	getAllFolders(page?: number): Observable<any> {
		const pageToSend = page ? page : 1;
		return this.talentAcquisitionService.getFolders({ page: pageToSend, limit: 3 }).pipe(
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
						delay: TOAST_DEFAULT_DELAY,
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
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}

	createFolder(event: any): void {
		this.talentAcquisitionService.createFolder(event).subscribe(() => {
			this.getAllFolders().subscribe(() => {});
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_added_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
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
					delay: TOAST_DEFAULT_DELAY,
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
				delay: TOAST_DEFAULT_DELAY,
			});
			this.getAllFolders(1).subscribe(() => {}); // reload folders after deletion
		});
	}

	updateFolder(event: any): void {
		this.talentAcquisitionService.updateFolder(event.folderId, event.name).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_updated_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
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
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		} else {
			viewFile(fileKey, this.route, this.router);
		}
	}

	downloadJobSeekerProfile(jobSeeker: JobSeeker): void {
		this.downloadProfileService.generatePdfTemplate(jobSeeker).subscribe((profileTemplate: any) => {
			this.downloadProfileService.downloadProfile(profileTemplate).subscribe((data: any) => {
				downloadFile(
					apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)),
					data.file_key,
				);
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
						delay: TOAST_DEFAULT_DELAY,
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
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.applicationUpdated.emit({ actionName: APPLICANT_ACTIONS_KEYS.RANK_APPLICATION });
			this.closeModal();
		});
	}

	moveToInternalDatabase(): void {
		this.internalDatabaseService.moveToInternalDatabase(this.applicantData.jobseeker._id).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.moved_to_internal_database_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.movedToInternalDatabase.emit();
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
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.applicationUpdated.emit({
					actionName: isBlacklist
						? APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST
						: APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
				});
			});
	}

	openRejectCandidateModal(): void {
		const ref = this.modalService.open(MoveToUnsuccessfulModalComponent);
		ref.componentInstance.enableNotifyCandidate = true;
		const unsuccessfulStage = this.applicantData.job_post?.stages_clone?.find(
			stage => stage.order === STAGE_ORDER.UNSUCCESSFUL,
		);
		if (unsuccessfulStage) {
			ref.componentInstance.stage = unsuccessfulStage?.name;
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
		htmlProfile?: string;
	}): void {
		this.talentAcquisitionService
			.moveToStage(
				result.applicantDataId,
				result.nextStageId,
				result.notifyCandidate,
				result.htmlProfile !== '' ? result.htmlProfile : '',
			)
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.applicationUpdated.emit({ actionName: APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_NEXT_STAGE });
			});
	}

	generateIsAllowedCheck() {
		this.isAllowedCheck = {
			[APPLICANT_ACTIONS_KEYS.TEAM_FEEDS]: () =>
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS),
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
			[APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_VIEW_DOCUMENTS),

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
			[APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_SHOW_JOB_DETAILS),
			[APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_POST_SHARED_APPLICANTS_VIEW_VALUATION_FORM),
			[APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT]: () =>
				this.permissionsService.isAllowedAction(ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT),
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION]: () => true,
			[APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION]: () => true,
		};
	}

	callIsAllowedCheck() {
		this.generatedActions.forEach((action, index) => {
			this.generatedActions[index].isAllowed = this.isAllowedCheck[action.key]();
		});
	}
}

import { Profile } from '@shared/models/profile.model';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { SocketEventsService } from '@shared/services/socket-events/socket-events.service';
import { SOCKET_CHANNELS } from '@shared/constants/socket';
import { takeUntil } from 'rxjs/operators';
import { BaseSubscriptionComponent } from '@shared/components/base-subscription/base-subscription.component';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { USER_TYPES } from '@shared/constants/users';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { JOB_APPLICATION_NAVIGATION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { STAGE_ORDER } from '@shared/constants/stages';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { TranslateService } from '@ngx-translate/core';
import { isNotNullable } from '@shared/utilities/object';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { getClickableLink } from '@shared/utilities/url';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-application-page',
	templateUrl: './application-page.component.html',
	styleUrls: ['./application-page.component.scss'],
})
export class ApplicationPageComponent extends BaseSubscriptionComponent implements OnInit, OnDestroy {
	@Output() stageToViewChange = new EventEmitter();
	isLoading = true;
	stageToView: Stage | undefined;
	applicationId = '';
	application!: Applicant;
	jobPost!: JobPost;
	profile!: Profile;
	stages: Stage[] = [];
	hiringManagers: string[] = [];
	recruiters: string[] = [];
	isAdmin = false;
	isAgency = false;
	JOB_APPLICATION_NAVIGATION = JOB_APPLICATION_NAVIGATION;
	socialMedia: { key: string; icon: string; value: string }[] = [];
	checklistValues: ChecklistResponse[] = [];
	actions: string[] = [
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
		APPLICANT_ACTIONS_KEYS.RANK_APPLICATION,
		APPLICANT_ACTIONS_KEYS.PICTURE_AS_PDF,
		APPLICANT_ACTIONS_KEYS.SHOW_PROFILE,
		APPLICANT_ACTIONS_KEYS.PROFILE_VIDEO,
		APPLICANT_ACTIONS_KEYS.REJECT_APPLICANT,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_CV,
		APPLICANT_ACTIONS_KEYS.ADD_TAG,
		APPLICANT_ACTIONS_KEYS.RATE_APPLICANT,
		APPLICANT_ACTIONS_KEYS.SHOW_APPLICANT_HISTORY,
		APPLICANT_ACTIONS_KEYS.ADD_TO_FOLDER,
		APPLICANT_ACTIONS_KEYS.REMOVE_FROM_FOLDER,
		APPLICANT_ACTIONS_KEYS.SHARE_WITH_AGENCY,
		APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATABASE_FIELDS,
		APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATABASE_FIELDS,
		APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATABASE,
		APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS,
		APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS,
		APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB,
		APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.APPLY_APPLICANT,
		APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST,
		APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD,
		APPLICANT_ACTIONS_KEYS.RELEASE_HOLD,
	];
	query = this.route.snapshot.queryParams;
	lang!: string;
	agencyBackLink: { link: string } = { link: '' };
	websiteSettings!: WebsiteSettings;
	getClickableLink = getClickableLink;

	constructor(
		private route: ActivatedRoute,
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		private tagsService: TagsService,
		private paginationService: PaginationService,
		private router: Router,
		private translateService: TranslateService,
		private mainNavService: MainNavMenuService,
		private socketEventsService: SocketEventsService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		super();
	}

	ngOnInit(): void {
		// this page is accessible from agency and admin, we need to make sure agency do not see unauthorized info
		this.isAdmin = this.currentUserService.getUserType() === USER_TYPES.ADMIN;
		this.isAgency = this.currentUserService.getUserType() === USER_TYPES.AGENCY;
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.applicationId = params.get('applicationId') || '';
			if (this.applicationId) {
				this.loadApplication();
			}
		});
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();

		// for agency back button url
		if (this.isAgency) {
			this.agencyBackLink = {
				link:
					'/agency/agency-details/' +
					this.currentUserService.getUserData()?.user?._id +
					'/shared-applications/applications?page=' +
					(this.paginationService.getSelectedPage() || 1),
			};
		}
		this.mainNavService.hideSlider = true;
		this.subscribeToBannedCandidateEvent();
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	loadProfile(id: string): void {
		this.talentAcquisitionService.getApplicantProfile(id).subscribe(data => {
			this.profile = data as Profile;
			this.getFilledSocialMedia();
		});
	}

	setStageToView($event: Stage): void {
		this.stageToView = $event;
	}

	loadApplication(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.getApplicationById(this.applicationId, {
				...this.route.snapshot.queryParams,
				...(isNotNullable(this.route.snapshot.queryParams?.['selected-stage']) && {
					stage: this.route.snapshot.queryParams?.['selected-stage'],
				}),
				with_navigators: true,
			})
			.subscribe(
				data => {
					this.application = data;
					// stageToview = current stage after move application to next/previous stage
					this.stageToView = this.application?.job_post.stages_clone?.find((stage: Stage) => {
						return stage._id === this.application?.current_stage.stage._id;
					});
					this.checklistValues = [];
					this.checkIfHasNextAndPreviousApplication();
					this.loadProfile(data.jobseeker._id);
					this.loadJobPost(data.job_post._id);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	checkIfHasNextAndPreviousApplication(): void {
		const moveToNextApplicationIndex = this.actions.findIndex(
			action => action === APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION,
		);
		const moveToPreviousApplicationIndex = this.actions.findIndex(
			action => action === APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION,
		);

		if (this.application.next_application && moveToNextApplicationIndex === -1) {
			this.actions.push(APPLICANT_ACTIONS_KEYS.MOVE_TO_NEXT_APPLICATION);
		} else if (!this.application.next_application && moveToNextApplicationIndex !== -1) {
			this.actions.splice(moveToNextApplicationIndex, 1);
		}
		if (this.application.previous_application && moveToPreviousApplicationIndex === -1) {
			this.actions.push(APPLICANT_ACTIONS_KEYS.MOVE_TO_PREVIOUS_APPLICATION);
		} else if (!this.application.previous_application && moveToPreviousApplicationIndex !== -1) {
			this.actions.splice(moveToPreviousApplicationIndex, 1);
		}
		this.actions = [...this.actions];
	}

	loadJobPost(id: string): void {
		this.talentAcquisitionService.getJobPostById({ id }).subscribe(data => {
			this.jobPost = data;
			if (this.isAdmin) {
				const cuurentStageClone = data.stages_clone.find(
					(stage: Stage) => stage._id === this.application.current_stage.stage._id,
				);
				let currentStageOrder = 0;
				if (cuurentStageClone) {
					currentStageOrder = cuurentStageClone.order;
				}
				this.stages = data.stages_clone.map((stage: Stage) => {
					if (currentStageOrder === STAGE_ORDER.UNSUCCESSFUL) {
						if (
							currentStageOrder >= stage.order &&
							this.application.stages?.find(appStage => appStage.stage._id === stage._id)
						) {
							stage.clickable = true;
						}
					} else if (currentStageOrder >= stage.order) {
						stage.clickable = true;
					}
					return stage;
				});
			}
			this.getHiringMgrString();
			this.getRecruiterString();
		});
	}

	// format hiring managers as string
	getHiringMgrString(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const hiringMgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of hiringMgr.admins) {
				const hiringMgrStr = fullNamePipe.transform(admin as any);
				arr.push(hiringMgrStr);
			}
		}
		this.hiringManagers = arr;
	}

	// format recruiters as string
	getRecruiterString(): void {
		const arr = [];
		if (this.jobPost.basic_details.recruiters) {
			const fullNamePipe = new FullNamePipe();
			for (const recruiter of this.jobPost.basic_details.recruiters) {
				const recruiterStr = fullNamePipe.transform(recruiter as any);
				arr.push(recruiterStr);
			}
			this.recruiters = arr;
		}
	}

	addTags(event: { tags: (string | { label: string })[] }): void {
		const tags = this.tagsService.generateTags(event);
		this.submitTags(tags, this.profile._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
			this.loadApplication();
		});
	}

	loadAnotherApplication(navigatorDirection: string): void {
		this.talentAcquisitionService
			.getNextApplication(this.applicationId, {
				...this.route.snapshot.queryParams,
				...(isNotNullable(this.route.snapshot.queryParams?.['selected-stage']) && {
					stages: this.route.snapshot.queryParams?.['selected-stage'],
				}),
				job_post: this.application.job_post._id,
				navigator: navigatorDirection,
			})
			.subscribe((applicationId: string) => {
				if (applicationId) {
					this.router.navigate([`/admin/talent-acquisition/application-details/${applicationId}`], {
						queryParams: this.route.snapshot.queryParams,
					});
				} else {
					this.toastService.show(
						this.translateService.instant(`talent_acquisition.${navigatorDirection}_application_error`),
						{
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.loadApplication();
				}
			});
	}

	getFilledSocialMedia(): void {
		this.socialMedia = [];
		Object.values(PROFILE_SOCIAL_MEDIA).forEach(social => {
			if (this.profile?.[social.key]) {
				this.socialMedia.push({ ...social, value: this.profile?.[social.key] });
			}
		});
	}

	assignChecklistValues(checklistValues: ChecklistResponse[]): void {
		this.checklistValues = checklistValues;
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
		super.ngOnDestroy();
	}

	private subscribeToBannedCandidateEvent(): void {
		this.socketEventsService
			.on(SOCKET_CHANNELS.BANNED_CANDIDATE)
			.pipe(takeUntil(this.ngUnsubscribe))
			.subscribe({
				next: ({ application_ids }: { application_ids?: string[] }) => {
					if (application_ids?.includes(this.applicationId)) {
						this.loadApplication();
					}
				},
			});
	}
}

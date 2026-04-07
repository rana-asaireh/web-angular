import { Injectable } from '@angular/core';
import { MainNavItem } from '@shared/models/main-nav.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { USER_TYPES } from '@shared/constants/users';
import { EXPORTABLE_FIELD_TYPE, INTERVIEW_TYPES, ROUTES_JOBS } from '@shared/constants/general';
import { User } from '@shared/models/user.model';
import { ENABLE_SHARE_WTIH_CLIENT_KEY } from '@shared/constants/website-settings';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { AuthService } from '@modules/auth/auth.service';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';

@Injectable({
	providedIn: 'root',
})
export class MainNavMenuService {
	showMainNav = false;
	hideSlider = false;
	isMainMenuAvailable = false;
	userData?: User;
	private triggerShowMainNavSubject: Subject<boolean> = new Subject();

	constructor(
		private currentUserService: CurrentUserService,
		public jobSeekerJobsService: JobSeekerJobsService,
		private authService: AuthService,
	) {}

	dictionaryCategories: string[] = [];

	getMainNavSections(websiteSettings: WebsiteSettings): MainNavItem[] {
		const { delegation_feature, screen_visibility } = websiteSettings;
		this.userData = this.currentUserService?.getUserData()?.user;
		const userSettingsLink = this.authService.getUserSettingsDefaultRoute();
		const canViewBudgetedVacancies =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST);
		const havePermissionToViewJobsTabs =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.business_partner?.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW);

		const isHiringManagerAllowedAsInterviewers =
			websiteSettings.allow_hiring_managers_group_as_interviewers &&
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key);
		const canViewUsersGroupTab = this.currentUserService.hasPermission(ADMIN_ROLES.USER_GROUP_LIST);

		const shouldShowAllJobs = !websiteSettings?.hide_jobs_from_candidate_side;
		const shouldShowMyJobs = !websiteSettings?.hide_my_jobs_from_candidate_side;
		const jobSeekerJobsDefaultLink = shouldShowAllJobs
			? ROUTES_JOBS.JOBSEEKER_ALL_JOBS
			: shouldShowMyJobs
			? ROUTES_JOBS.JOBSEEKER_MY_JOBS
			: ROUTES_JOBS.JOBSEEKER_SUGGESTED_JOBS;

		const mainNavItems = [
			{
				section: 'dashboard',
				title: 'dashboard.dashboard',
				id: '1',
				icon: 'ri-dashboard-3-line',
				tablerIcon: 'dashboard',
				children: [],
				link: this.currentUserService.getDashboardDefaultPage(),
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.DASHBOARD }) &&
					(this.currentUserService.isSuperAdmin() ||
						this.currentUserService.isSiteEmployer() ||
						this.currentUserService.isSiteManager() ||
						this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW) ||
						this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS) ||
						this.currentUserService.haveDashboardPermissions()),
			},
			{
				section: 'man-power-plan',
				title: 'man_power_plan.jobs',
				id: '2',
				icon: 'ri-briefcase-line',
				tablerIcon: 'briefcase',
				link: this.getJobsDefaultPage(),
				otherIncludedLinksInsideSection: ['/admin/talent-acquisition', 'agency/application-details'],
				linksNotToInclude: ['/admin/talent-acquisition/folders', '/admin/talent-acquisition/candidate-search'],

				children: [
					{
						title: 'fields_list.budgeted_vacancies',
						link: '/admin/man-power-plan/budget-vacancies',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
							canViewBudgetedVacancies,
					},
					{
						title: 'fields_list.budgeted_vacancy_approval',
						link: '/admin/man-power-plan/budget-vacancy-approval',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
							websiteSettings.job_vacancy_approver_cycle_enabled &&
							(canViewBudgetedVacancies ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
								this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)),
					},
					{
						title: 'fields_list.jobs_requisitions_v2',
						link: '/admin/man-power-plan/jobs-requisitions',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
							(this.currentUserService.isSuperAdmin() ||
								this.currentUserService.isSiteEmployer() ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
								this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)),
					},
					{
						title: 'fields_list.published_jobs',
						link: '/admin/man-power-plan/published-jobs',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
							(this.currentUserService.hasFixedRole(FIXED_ROLES.business_partner?.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
								this.currentUserService.isSuperAdmin() ||
								this.currentUserService.isSiteEmployer() ||
								this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)),
					},
					{
						title: 'fields_list.courses',
						link: '/admin/courses',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.COURSES }) &&
							(this.currentUserService.isSuperAdmin() ||
								this.currentUserService.hasPermission(ADMIN_ROLES.COURSES_LIST)),
						otherIncludedLinksInsideSection: ['alent-acquisition/course-application'],
					},
					{
						title: 'fields_list.interviews',
						link: `/admin/man-power-plan/interviews`,
						hasPermission:
							(isScreenVisible({
								screenVisibility: screen_visibility,
								key: SCREEN_KEYS.INTERVIEWS_SCREEN,
							}) &&
								(this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
									this.currentUserService.isSuperAdmin() ||
									this.currentUserService.isSiteEmployer() ||
									this.currentUserService.hasPermission(ADMIN_ROLES.INTERVIEW_SCHEDULE))) ||
							isHiringManagerAllowedAsInterviewers,

						children: [
							{
								title: 'fields_list.upcoming_interviews',
								link: `/admin/man-power-plan/interviews/${INTERVIEW_TYPES.UPCOMING}`,
								hasPermission:
									this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
									this.currentUserService.isSuperAdmin() ||
									this.currentUserService.isSiteEmployer() ||
									this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key),
							},
							{
								title: 'fields_list.scheduled_interviews',
								link: `/admin/man-power-plan/interviews/${INTERVIEW_TYPES.SCHEDULED}`,
								hasPermission:
									this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
									this.currentUserService.isSuperAdmin() ||
									this.currentUserService.isSiteEmployer() ||
									this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key),
							},
							{
								title: 'talent_acquisition.suggested_dates_requests',
								link: '/admin/man-power-plan/interviews/suggested-dates-request',
								hasPermission:
									websiteSettings.enable_interviewer_suggested_dates &&
									(this.currentUserService.isSuperAdmin() ||
										this.currentUserService.isSiteEmployer() ||
										this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
										isHiringManagerAllowedAsInterviewers),
							},
							{
								title: 'talent_acquisition.pending_interview_scheduling',
								link: '/admin/man-power-plan/interviews/pending-interviews-scheduling',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.INTERVIEW_SCHEDULE),
							},
							{
								title: 'fields_list.completed_interviews',
								link: `/admin/man-power-plan/interviews/${INTERVIEW_TYPES.COMPLETED}`,
								hasPermission:
									this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
									this.currentUserService.isSuperAdmin() ||
									this.currentUserService.isSiteEmployer() ||
									this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST) ||
									this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key),
							},
							// {
							// 	title: 'fields_list.cancelled_interviews',
							// 	link: `/admin/man-power-plan/interviews/${INTERVIEW_TYPES.CANCELLED}`,
							// 	hasPermission:
							// 		this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
							// 		this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
							// 		this.currentUserService.isSuperAdmin() ||
							// 		this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST),
							// },
						],
					},
					{
						title: '',
						link: 'admin/man-power-plan/details',
						hasPermission: false,
					},
					{
						title: 'fields_list.shared_profiles',
						link: '/admin/man-power-plan/shared-profiles',
						hasPermission:
							isScreenVisible({
								screenVisibility: screen_visibility,
								key: SCREEN_KEYS.SHARED_PROFILE_SCREEN,
							}) &&
							((this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
								this.currentUserService.getUserData().user.can_receive_applicant) ||
								this.currentUserService.isSuperAdmin() ||
								this.currentUserService.isSiteEmployer() ||
								this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)),
					},
					{
						title: 'fields_list.shared_offers',
						link: '/admin/man-power-plan/shared-offers',
						hasPermission:
							isScreenVisible({
								screenVisibility: screen_visibility,
								key: SCREEN_KEYS.SHARED_OFFERS_SCREEN,
							}) &&
							!this.currentUserService.isSiteManager() &&
							havePermissionToViewJobsTabs &&
							this.canBusinessPartnerViewSharedOffers(),
						children: [
							{
								title: 'fields_list.offer_requisitions',
								link: '/admin/man-power-plan/shared-offers/offer-requisitions',
								hasPermission: isScreenVisible({
									screenVisibility: screen_visibility,
									key: SCREEN_KEYS.SHARED_OFFERS_SCREEN,
								}),
							},
							{
								title: 'fields_list.offers_shared_with_candidates',
								link: '/admin/man-power-plan/shared-offers/with-candidates',
								hasPermission: isScreenVisible({
									screenVisibility: screen_visibility,
									key: SCREEN_KEYS.SHARED_OFFERS_SCREEN,
								}),
							},
						],
					},
					{
						title: 'fields_list.shared_applicants_v2',
						link: '/admin/man-power-plan/shared-applicants',
						hasPermission:
							isScreenVisible({
								screenVisibility: screen_visibility,
								key: SCREEN_KEYS.SHARED_APPLICANTS_SCREEN,
							}) &&
							(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
								this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
								this.currentUserService.isSuperAdmin() ||
								this.currentUserService.isSiteEmployer()),
						children: [
							{
								title: 'fields_list.pending_shared_applicants',
								link: '/admin/man-power-plan/shared-applicants/pending',
								hasPermission: isScreenVisible({
									screenVisibility: screen_visibility,
									key: SCREEN_KEYS.SHARED_APPLICANTS_SCREEN,
								}),
							},
							{
								title: 'fields_list.completed_shared_applicants',
								link: '/admin/man-power-plan/shared-applicants/completed',
								hasPermission: isScreenVisible({
									screenVisibility: screen_visibility,
									key: SCREEN_KEYS.SHARED_APPLICANTS_SCREEN,
								}),
							},
						],
					},
				],
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB }) &&
					!this.currentUserService.isSiteManager() &&
					(havePermissionToViewJobsTabs ||
						this.currentUserService.hasPermission(ADMIN_ROLES.INTERVIEW_SCHEDULE)),
			},
			{
				section: 'profile',
				title: 'others.profile',
				id: '3',
				icon: 'ri-user-line',
				children: [],
				link: '/job-seeker/profile',
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: true,
			},
			{
				section: 'jobs',
				title: 'man_power_plan.jobs',
				id: '4',
				icon: 'ri-briefcase-line',
				tablerIcon: 'briefcase',
				children: [
					{
						title: 'job_seeker.all_jobs',
						link: '/job-seeker/jobs/all-jobs',
						hasPermission: !websiteSettings?.hide_jobs_from_candidate_side,
					},
					{
						title: 'job_seeker.my_jobs',
						link: '/job-seeker/jobs/my-jobs',
						hasPermission: !websiteSettings?.hide_my_jobs_from_candidate_side,
					},
					{
						title: 'job_seeker.referred_candidates',
						link: '/job-seeker/jobs/referred-candidates',
						hasPermission: this.jobSeekerJobsService.shouldDisplayReferredCandidates(),
					},
					{
						title: 'job_seeker.suggested_jobs',
						link: '/job-seeker/jobs/suggested-jobs',
						hasPermission: websiteSettings?.show_job_suggestions,
					},
				],
				link: jobSeekerJobsDefaultLink,
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.JOB_SCREEN }),
			},
			{
				section: 'courses',
				title: 'man_power_plan.courses',
				id: '5',
				icon: 'ri-list-check-2',
				children: [
					{
						title: 'man_power_plan.all_courses',
						link: '/job-seeker/courses/all-courses',
						hasPermission: true,
					},
					{
						title: 'man_power_plan.my_courses',
						link: '/job-seeker/courses/my-courses',
						hasPermission: true,
					},
				],
				link: '/job-seeker/courses/all-courses',
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.COURSES }),
			},
			{
				section: 'settings',
				title: 'others.settings',
				id: '6',
				icon: 'ri-settings-2-line',
				tablerIcon: 'settings',
				children: [],

				link: userSettingsLink,
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: true,
			},
			{
				section: 'folders',
				title: 'talent_acquisition.folders',
				id: '6',
				icon: 'ri-folder-line',
				tablerIcon: 'folder',
				children: [],
				link: '/admin/talent-acquisition/folders',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.FOLDERS }) &&
					this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_LIST),
			},
			{
				section: 'agency',
				title: 'agency.agencies',
				id: '7',
				icon: 'ri-building-4-line',
				tablerIcon: 'building',
				children: [],
				link: '/admin/agency/list',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.AGENCIES }) &&
					!websiteSettings?.multi_employer_enabled &&
					this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_LIST),
				otherIncludedLinksInsideSection: ['/admin/agency/details/'],
			},
			{
				section: 'candidate-search',
				title: 'candidate_search.candidate_search',
				id: '8',
				icon: 'ri-user-3-line',
				tablerIcon: 'user',
				children: [],
				link: '/admin/talent-acquisition/candidate-search',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.CANDIDATES_SEARCH }) &&
					(this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST) ||
						this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)),
				otherIncludedLinksInsideSection: ['/admin/internal-database/edit/', '/admin/internal-database/view/'],
			},
			{
				section: 'career-fair-events',
				title: 'career_fair_events.career_fair_events',
				id: '9',
				icon: 'ri-graduation-cap-line',
				tablerIcon: 'school',
				link: '/admin/career-fair-events',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					((!this.currentUserService.isEmployerUser() &&
						this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_LIST)) ||
						(this.currentUserService.isEmployerUser() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_FEATURE_ENABLED) &&
							this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_LIST))) &&
					websiteSettings?.career_fair_enabled,
				children: [],
			},
			{
				section: 'graduates-search',
				title: 'technical_settings.graduated_candidates',
				id: '24',
				icon: 'ri-list-check-2',
				children: [],
				link: '/graduates/search',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.GRADUATES }) &&
					this.currentUserService.isSuperAdmin(),
			},
			{
				section: 'graduates-search',
				title: 'technical_settings.graduated_candidates',
				id: '25',
				icon: 'ri-list-check-2',
				children: [],
				link: '/graduates/search',
				userType: USER_TYPES.COMPANY,
				hasPermission:
					isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.GRADUATES }) &&
					this.currentUserService.getUserType() === USER_TYPES.COMPANY,
			},
			{
				section: 'multi-employer',
				title: 'multi_employer.employers',
				id: '17',
				icon: 'ri-building-4-line',
				tablerIcon: 'building',
				children: [],
				link: '/admin/multi-employer/company',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					this.currentUserService.isSiteMangerSystem() &&
					(this.currentUserService.hasPermission(ADMIN_ROLES.EMPLOYERS_LIST) ||
						this.currentUserService.hasPermission(ADMIN_ROLES.EMPLOYERS_JOBS_LIST)),
			},
			// TODO:Delegation Transactions
			// {
			// 	section: 'delegationTransactions',
			// 	title: 'delegation_transactions.delegation_transactions',
			// 	id: '18',
			// 	icon: 'ri-organization-chart',
			// 	children: [],
			// 	link: '/admin/delegation-transactions',
			// 	userType: USER_TYPES.ADMIN,
			// 	hasPermission:
			// 		false &&
			// 		delegation_feature &&
			// 		![USER_TYPES.SYSTEM, USER_TYPES.JOB_SEEKER].some(userType => userType === this.userData?.type) &&
			// 		!!this.userData?.delegated_users?.length,
			// 	otherIncludedLinksInsideSection: ['/admin/delegation-transactions'],
			// },
			{
				section: 'settings',
				title: 'others.settings',
				id: '10',
				icon: 'ri-settings-2-line',
				tablerIcon: 'settings',
				link: `/admin/users${delegation_feature || canViewUsersGroupTab ? '/list' : ''}`,
				userType: USER_TYPES.ADMIN,
				hasPermission: isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.SETTINGS }),
				// TODO:: this need to be discussed
				children: [
					{
						title: 'settings.admin.users',
						link: '/admin/users',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_LIST) ||
							canViewUsersGroupTab,

						...((delegation_feature ||
							canViewUsersGroupTab ||
							this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_LIST)) && {
							children: [
								{
									title: 'settings.admin.users',
									link: '/admin/users/list',
									hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_LIST),
								},
								{
									title: 'settings.admin.users.user_roles',
									link: '/admin/roles',
									hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_LIST),
								},
								{
									title: 'settings.admin.granted_delegation',
									link: '/admin/users/granted-users',
									hasPermission:
										delegation_feature &&
										this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_LIST),
								},
								{
									title: 'settings.admin.users_group.title',
									link: '/admin/users/group-users',
									hasPermission: canViewUsersGroupTab,
								},
							],
						}),
					},
					{
						title: 'settings.admin.companies',
						link: '/admin/companies',
						hasPermission:
							isScreenVisible({ screenVisibility: screen_visibility, key: SCREEN_KEYS.COMPANIES }) &&
							this.currentUserService.hasPermission(ADMIN_ROLES.COMPANIES_LIST),
					},
					{
						title: 'settings.admin.access_requests.access_requests',
						link: '/admin/access-requests',
						hasPermission:
							websiteSettings.sso_enabled &&
							this.currentUserService.hasPermission(ADMIN_ROLES.ADMIN_ACCESS_REQUEST_LIST),
					},
					{
						title: 'settings.hiring_program.hiring_programs',
						link: '/admin/hiring-program',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.HIRING_PROGRAM_LIST) &&
							websiteSettings?.hiring_program_enabled,
					},
					{
						title: 'settings.org_structure.organization_settings',
						link: '/admin/org-structure',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_LIST),
					},
					{
						title: 'settings.dropdown_values.dropdown_values',
						link: '/admin/dropdown-values',
						// drop downs always will have list permission
						hasPermission: websiteSettings.multi_employer_enabled
							? this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_VALUES_LIST) &&
							  !this.currentUserService.isEmployerSystem()
							: this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_VALUES_LIST),
						children: [
							{
								title: 'settings.dropdown_values.job_seeker',
								link: '/admin/dropdown-values/job-seeker',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_VALUES_LIST),
								children: [
									{
										title: 'settings.dropdown_values.sectors',
										link: '/admin/dropdown-values/job-seeker/sectors',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.functional_area',
										link: '/admin/dropdown-values/job-seeker/functional-areas',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.countries_cities',
										link: '/admin/dropdown-values/job-seeker/countries-and-cities',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.education_level',
										link: '/admin/dropdown-values/job-seeker/education-levels',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.universities',
										link: '/admin/dropdown-values/job-seeker/universities',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.study_major',
										link: '/admin/dropdown-values/job-seeker/study-majors',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.experience_level',
										link: '/admin/dropdown-values/job-seeker/experience-level',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.gender',
										link: '/admin/dropdown-values/job-seeker/genders',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.marital_status',
										link: '/admin/dropdown-values/job-seeker/marital-status',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.visa_status',
										link: '/admin/dropdown-values/job-seeker/visa-status',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.skills',
										link: '/admin/dropdown-values/job-seeker/skills',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.languages',
										link: '/admin/dropdown-values/job-seeker/languages',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.hiring_sources',
										link: '/admin/dropdown-values/job-seeker/hiring-sources',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.hiring_types',
										link: '/admin/dropdown-values/job-seeker/hiring-types',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.visa_management',
										link: '/admin/dropdown-values/job-seeker/visa-management',
									},
									{
										title: 'settings.dropdown_values.locations',
										link: '/admin/dropdown-values/job-seeker/locations',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.notice_periods',
										link: '/admin/dropdown-values/job-seeker/notice-periods',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.expected_monthly_salary_percentage_ranges',
										link: '/admin/dropdown-values/job-seeker/expected-salary-percentage-ranges',
										hasPermission:
											websiteSettings.upload_cv_expected_salary_percentage_range_enabled,
									},
									{
										title: 'settings.dropdown_values.referral_relationship',
										link: '/admin/dropdown-values/job-seeker/referral-relationship',
										hasPermission: websiteSettings.show_referred_candidates_from_candidate_side,
									},
								],
							},
							{
								title: 'settings.dropdown_values.job_post',
								link: '/admin/dropdown-values/job-post',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_VALUES_LIST),
								children: [
									{
										title: 'settings.dropdown_values.company',
										link: '/admin/dropdown-values/job-post/companies',
										hasPermission: websiteSettings?.[ENABLE_SHARE_WTIH_CLIENT_KEY],
									},
									{
										title: 'settings.dropdown_values.sectors',
										link: '/admin/dropdown-values/job-post/sectors',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.functional_area',
										link: '/admin/dropdown-values/job-post/functional-areas',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.departments',
										link: '/admin/dropdown-values/job-post/departments',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.countries_cities',
										link: '/admin/dropdown-values/job-post/countries-and-cities',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.education_level',
										link: '/admin/dropdown-values/job-post/education-levels',
										hasPermission: true,
									},
									/* 									{
										title: 'settings.dropdown_values.universities',
										link: '/admin/dropdown-values/job-post/universities',
									},
									{
										title: 'settings.dropdown_values.study_major',
										link: '/admin/dropdown-values/job-post/study-majors',
									},
									*/
									{
										title: 'settings.dropdown_values.experience_level',
										link: '/admin/dropdown-values/job-post/experience-level',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.job_types',
										link: '/admin/dropdown-values/job-post/job-types',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.gender',
										link: '/admin/dropdown-values/job-post/genders',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.marital_status',
										link: '/admin/dropdown-values/job-post/marital-status',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.visa_status',
										link: '/admin/dropdown-values/job-post/visa-status',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.skills',
										link: '/admin/dropdown-values/job-post/skills',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.languages',
										link: '/admin/dropdown-values/job-post/languages',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.benefits',
										link: '/admin/dropdown-values/job-post/benefits',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.certificates',
										link: '/admin/dropdown-values/job-post/certificates',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.age_groups',
										link: '/admin/dropdown-values/job-post/age-groups',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.notice_periods',
										link: '/admin/dropdown-values/job-post/notice-periods',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.rejection_reasons',
										link: '/admin/dropdown-values/job-post/rejection-reasons',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.cancellation_reasons',
										link: '/admin/dropdown-values/job-post/cancellation-reasons',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.hospitals',
										link: '/admin/dropdown-values/job-post/hospitals',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.contract_types',
										link: '/admin/dropdown-values/job-post/contract-types',
										hasPermission: websiteSettings.enable_contract_type,
									},
									{
										title: 'settings.dropdown_values.contract_periods',
										link: '/admin/dropdown-values/job-post/contract-periods',
										hasPermission: true,
									},
								],
							},
							{
								title: 'settings.dropdown_values.internal_database',
								link: '/admin/dropdown-values/internal-database',
								hasPermission:
									this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_LIST) &&
									websiteSettings.internal_database,
								children: [
									{
										title: 'settings.dropdown_values.current_statuses',
										link: '/admin/dropdown-values/internal-database/current-statuses',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.performance_results',
										link: '/admin/dropdown-values/internal-database/performance-results',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.key_talents',
										link: '/admin/dropdown-values/internal-database/key-talents',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.categories',
										link: '/admin/dropdown-values/internal-database/categories',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.products',
										link: '/admin/dropdown-values/internal-database/products',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.specialties',
										link: '/admin/dropdown-values/internal-database/specialties',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.project_fields',
										link: '/admin/dropdown-values/internal-database/project-fields',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.project_subfields',
										link: '/admin/dropdown-values/internal-database/project-subfields',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.specialties-types',
										link: '/admin/dropdown-values/internal-database/specialties-types',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.specialties-levels',
										link: '/admin/dropdown-values/internal-database/specialties-levels',
										hasPermission: true,
									},
								],
							},
							{
								title: 'settings.dropdown_values.multi_employer',
								link: '/admin/dropdown-values/multi-employer',
								hasPermission:
									this.currentUserService.isSiteMangerSystem() &&
									this.currentUserService.isSiteManager(),
								children: [
									{
										title: 'settings.dropdown_values.company_sizes',
										link: '/admin/dropdown-values/multi-employer/company-sizes',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.company_classifications',
										link: '/admin/dropdown-values/multi-employer/company-classifications',
										hasPermission: true,
									},
									{
										title: 'settings.dropdown_values.company_types',
										link: '/admin/dropdown-values/multi-employer/company-types',
										hasPermission: true,
									},
								],
							},
						],
					},
					{
						title: 'others.banned_candidates',
						link: '/admin/banned-candidates',
						hasPermission:
							websiteSettings.enable_banned_candidate_screen && this.currentUserService.isSuperAdmin(),
					},
					{
						title: 'settings.offer_settings.offer_settings',
						link: '/admin/offer-settings',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_REQUISITION_CREATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVELS_UPDATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVELS_UPDATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_LIST),
						children: [
							{
								title: 'settings.offer_settings.offer_letter',
								link: '/admin/offer-settings/offer-letter',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_LIST),
							},
							{
								title: 'settings.offer_settings.routing_docs',
								link: '/admin/offer-settings/routing-docs',
								hasPermission:
									this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_LIST) &&
									websiteSettings.show_routing_docs,
							},
							{
								title: 'settings.offer_settings.offer_requisition_settings',
								link: '/admin/offer-settings/offer-requisition',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.OFFER_REQUISITION_CREATE,
								),
							},
							{
								title: 'settings.offer_settings.salary_scale',
								link: '/admin/offer-settings/salary-scale',
								hasPermission:
									this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVELS_UPDATE) ||
									this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_LIST),
								children: [
									{
										title: 'settings.offer_settings.salary_scale_structure',
										link: '/admin/offer-settings/salary-scale/structure',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_SCALE_LEVELS_UPDATE,
										),
									},
									{
										title: 'settings.offer_settings.salary_range',
										link: '/admin/offer-settings/salary-scale/salary-range',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_RANGE_LIST,
										),
									},
									{
										title: 'settings.offer_settings.benefits_and_deductions',
										link: '/admin/offer-settings/salary-scale/benefits',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_BENEFITS_LIST,
										),
									},
								],
							},
						],
					},
					{
						title: 'settings.interview_settings.interview_settings',
						link: '/admin/extra-fields',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.INTERVIEW_EXTRA_FIELDS_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.FACE_TO_FACE_INTERVIEW_EXTRA_FIELDS_LIST),
						children: [
							{
								title: 'settings.extra_fields.interview_fields',
								link: '/admin/extra-fields/interview-form',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.INTERVIEW_EXTRA_FIELDS_LIST,
								),
							},
							{
								title: 'settings.extra_fields.face_to_face_interview',
								link: '/admin/extra-fields/face-to-face-interview',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.FACE_TO_FACE_INTERVIEW_EXTRA_FIELDS_LIST,
								),
							},
						],
					},
					{
						title: 'settings.requisitions.job_vacancy',
						link: '/admin/job-settings/job-vacancy-requisition',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.JOB_VACANCY_REQUISITIONS_UPDATE) &&
							websiteSettings.job_vacancy_approver_cycle_enabled,
					},
					{
						title: 'settings.email_templates.alert_templates',
						link: '/admin/alert-templates',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_LIST),
					},
					{
						title: 'settings.job_templates.job_templates',
						link: '/admin/job-templates',
						hasPermission:
							!this.currentUserService.isSiteMangerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_LIST),
					},
					{
						title: 'settings.dynamic_document.header_text',
						link: '/admin/dynamic-documents',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_LIST),
					},
					{
						title: 'settings.stages_builder.stages_builder_settings',
						link: websiteSettings.stage_templates_enabled
							? '/admin/stages-builder/templates'
							: '/admin/stages-builder',
						// stages list is public as its used in job seeker area, the delete and update is handled inside the list and the forms
						hasPermission:
							this.currentUserService.isSuperAdmin() ||
							this.currentUserService.isSiteEmployer() ||
							this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_CREATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_UPDATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_DELETE),
					},
					{
						title: 'settings.theme.branding_theme',
						link: '/admin/settings/theme',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							(this.currentUserService.hasPermission(ADMIN_ROLES.THEME_SETTINGS_LIST) ||
								this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_LIST)),
					},
					{
						title: 'settings.questions_builder.questions_builder',
						link: '/admin/job-question-builder',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_LIST),
					},
					{
						title: 'settings.evaluation_form.evaluation_forms_new',
						link: '/admin/evaluation-form',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LIST),

						children: [
							{
								title: 'settings.evaluation_form.evaluation_forms_list',
								link: '/admin/evaluation-form/list',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LIST),
							},
							{
								title: 'settings.evaluation_form.evaluation_forms_layouts',
								link: '/admin/evaluation-form/layout',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_LIST,
								),
							},
							{
								title: 'settings.evaluation_form.evaluation_forms_themes',
								link: '/admin/evaluation-form/theme',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.EVALUATION_FORM_THEME_LIST,
								),
							},
						],
					},
					{
						title: 'inviews.inviews_targeted_profile',
						link: '/admin/inviews',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							websiteSettings?.inviews_settings?.enabled &&
							this.currentUserService.hasPermission(ADMIN_ROLES.INVIEWS_TARGETED_PROFILE_LIST),
					},
					{
						title: 'settings.survey.survey_builder',
						link: '/admin/survey-builder/',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LAYOUTS_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_THEME_LIST),
						children: [
							{
								title: 'settings.survey.survey_builder_list',
								link: '/admin/survey-builder/survey-builder-list',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LIST),
							},
							{
								title: 'settings.survey.surveys_layouts',
								link: '/admin/survey-builder/layout',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LAYOUTS_LIST),
							},
							{
								title: 'settings.survey.surveys_themes',
								link: '/admin/survey-builder/theme',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_THEME_LIST),
							},
						],
					},
					{
						title: 'settings.visa_management.visa_management',
						link: '/admin/visa-management',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.VISA_MANAGEMENT_LIST),
					},
					{
						title: 'settings.reminders.reminders',
						link: '/admin/reminders',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_LIST),
					},
					{
						title: 'settings.extra_fields.extra_fields_menu_item',
						link: '/admin/job-extra-fields',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_LIST),
					},
					{
						title: 'settings.exportable_fields.exportable_fields_menu_item',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.EXPORTABLE_FIELDS_LIST),
						link: '/admin/exportable-fields/',
						children: [
							{
								title: `settings.exportable_fields.${EXPORTABLE_FIELD_TYPE.JOB_POST}_exportable_fields`,
								link: '/admin/exportable-fields/' + EXPORTABLE_FIELD_TYPE.JOB_POST,
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.EXPORTABLE_FIELDS_LIST,
								),
							},
							{
								title: `settings.exportable_fields.${EXPORTABLE_FIELD_TYPE.JOB_APPLICATION}_exportable_fields`,
								link: '/admin/exportable-fields/' + EXPORTABLE_FIELD_TYPE.JOB_APPLICATION,
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.EXPORTABLE_FIELDS_LIST,
								),
							},
						],
					},
					{
						title: 'settings.sorting_criteria.sorting_criteria',
						link: '/admin/sorting-criteria',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.SCORING_CRITERIA),
					},
					{
						title: 'settings.dictionary.dictionary',
						link: '/admin/dictionary',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_LIST),
					},
					{
						title: 'assessment_builder.assessment_builder',
						link: '/admin/assessment-builder',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_LIST),
					},
					{
						title: 'audit_log.audit_log_settings',
						link: '/admin/audit-log',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.AUDIT_LOG_LIST),
					},
					{
						title: 'audit_log.audit_log_security_settings',
						link: '/admin/audit-log/security',
						hasPermission:
							!this.currentUserService.isEmployerSystem() &&
							this.currentUserService.hasPermission(ADMIN_ROLES.AUDIT_LOG_SECURITY_LIST),
					},
				],
			},
			{
				section: 'settings',
				title: 'technical_settings.website_settings',
				id: '11',
				icon: 'ri-tools-line',
				children: [],
				link: '/system-admin/website-settings',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'technical-support',
				title: 'technical_settings.technical_support',
				id: '21',
				icon: 'ri-settings-6-line',
				children: [],
				link: '/system-admin/technical-support',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'settings',
				title: 'technical_settings.screen_visibility',
				id: 'screen-visibility',
				icon: 'ri-layout-row-line',
				children: [],
				link: '/system-admin/screen-visibility',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'currency-rates',
				title: 'technical_settings.currency_exchange.title',
				id: '22',
				icon: 'ri-exchange-line',
				children: [],
				link: '/system-admin/currency-rates',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'home-page-edit',
				title: 'technical_settings.edit_landing_page',
				id: '12',
				icon: 'ri-file-edit-line',
				children: [],
				link: '/system-admin/landing',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'sms-settings',
				title: 'technical_settings.sms_settings',
				id: '13',
				icon: 'ri-chat-1-line',
				children: [],
				link: '/system-admin/sms-settings',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'login-providers',
				title: 'technical_settings.login_providers.login_providers',
				id: '14',
				icon: 'ri-login-box-line',
				children: [],
				link: '/system-admin/login-providers',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'form_builder',
				id: '15',
				userType: USER_TYPES.SYSTEM,
				title: 'settings.form_builder.form_builder',
				icon: 'ri-edit-box-line',
				link: '/system-admin/form-builder/fields-builder',
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
				children: [
					{
						title: 'settings.form_builder.fields_builder',
						link: '/system-admin/form-builder/fields-builder',
						hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
					},
					{
						title: 'settings.form_builder.form_builder',
						link: '/system-admin/form-builder/registration-form',
						hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
					},
					{
						title: 'settings.form_builder.reg_form_categories',
						link: '/system-admin/form-builder/categories',
						hasPermission:
							websiteSettings.registration_form_categories_enabled &&
							this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
					},
				],
			},
			{
				section: 'agency_profile',
				title: 'agency.profile',
				id: '16',
				icon: 'ri-user-line',
				children: [],
				link: `/agency/agency-details/${this.currentUserService?.getUserData()?.user._id}/shared-jobs`,
				userType: USER_TYPES.AGENCY,
				hasPermission: true,
			},
			{
				section: 'languages',
				title: 'technical_settings.languages',
				id: '16',
				icon: 'ri-global-line',
				children: [],
				link: '/system-admin/languages',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'email-log',
				title: 'technical_settings.email_log.title',
				id: '23',
				icon: 'ri-mail-line',
				children: [],
				link: '/system-admin/email-log',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.isSystemUser(),
			},
			{
				section: 'subscription-expiry',
				title: 'technical_settings.subscription_expiry',
				id: '24',
				icon: 'ri-calendar-close-line',
				children: [],
				link: '/system-admin/subscription-expiry',
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
			{
				section: 'customization',
				title: 'technical_settings.customization',
				id: '20',
				icon: 'ri-settings-line',
				children: [
					{
						title: 'technical_settings.filter_customization',
						link: '/system-admin/filter-customization/all-job',
						hasPermission: true,
						otherIncludedLinksInsideSection: [
							'/system-admin/filter-customization/all-job',
							'/system-admin/filter-customization/my-job',
						],
					},
					{
						title: 'technical_settings.job_customization',
						link: '/system-admin/job-customization/add-job',
						hasPermission: true,
						otherIncludedLinksInsideSection: [
							'/system-admin/job-customization/add-job',
							'/system-admin/job-customization/suggest-job',
						],
					},
					{
						title: 'technical_settings.cv_customization',
						link: '/system-admin/cv-customization',
						hasPermission: true,
					},
				],
				link: '/system-admin/filter-customization/all-job',
				otherIncludedLinksInsideSection: [
					'/system-admin/filter-customization/all-job',
					'/system-admin/filter-customization/my-job',
					'/system-admin/job-customization/add-job',
					'/system-admin/job-customization/suggest-job',
				],
				userType: USER_TYPES.SYSTEM,
				hasPermission: this.currentUserService.getUserType() === USER_TYPES.SYSTEM,
			},
		];

		this.resolveNavSectionDefaultRoute({
			mainNavItems,
			screenVisibility: screen_visibility,
			screenKey: SCREEN_KEYS.SETTINGS,
			sectionName: 'settings',
		});
		this.resolveNavSectionDefaultRoute({
			mainNavItems,
			screenVisibility: screen_visibility,
			screenKey: SCREEN_KEYS.JOB,
			sectionName: 'man-power-plan',
		});

		return mainNavItems;
	}

	private resolveNavSectionDefaultRoute({
		mainNavItems,
		userType = USER_TYPES.ADMIN,
		screenVisibility,
		screenKey,
		sectionName,
	}: {
		mainNavItems: MainNavItem[];
		userType?: string;
		screenVisibility: WebsiteSettings['screen_visibility'];
		screenKey: string;
		sectionName: string;
	}): void {
		if (!isScreenVisible({ screenVisibility, key: screenKey })) {
			return;
		}

		const navItem = mainNavItems.find(item => item.section === sectionName && item.userType === userType);
		if (navItem) {
			navItem.hasPermission = !!navItem.hasPermission && !!navItem.children?.some(child => child.hasPermission);
			navItem.link = this.getFirstPermissionLink({ children: navItem.children }) || '';
		}
	}

	private getFirstPermissionLink({ children }: { children: any[] }): string | undefined {
		for (const child of children) {
			if (child.hasPermission) {
				if (!child?.children?.length) {
					return child.link;
				} else {
					const link = this.getFirstPermissionLink({ children: child.children });
					if (link) {
						return link;
					}
				}
			}
		}
		return undefined;
	}

	//TODO: to try unify with getUserDefaultPage function
	getJobsDefaultPage(): string {
		const budgetVacanciesPage = `/admin/man-power-plan/budget-vacancies`;
		if (this.currentUserService.isSuperAdmin()) {
			return budgetVacanciesPage;
		} else if (
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)
		) {
			return '/admin/man-power-plan/shared-profiles';
		} else if (
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)
		) {
			return budgetVacanciesPage;
		} else if (this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key)) {
			return '/admin/man-power-plan/shared-applicants';
		} else if (this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key)) {
			return '/admin/man-power-plan/interviews/upcoming';
		} else if (this.currentUserService.hasFixedRole(FIXED_ROLES.business_partner.key)) {
			return '/admin/man-power-plan/published-jobs';
		}
		return budgetVacanciesPage;
	}

	triggerMainNavDisplay(showMainNav: boolean): void {
		this.triggerShowMainNavSubject.next(showMainNav);
	}

	triggerMainSideBarDisplay(): void {
		this.showMainNav = !this.showMainNav;
		this.triggerMainNavDisplay(this.showMainNav);
	}
	get displayMainNav$(): Observable<boolean> {
		return this.triggerShowMainNavSubject.asObservable().pipe(distinctUntilChanged());
	}

	canBusinessPartnerViewSharedOffers(): boolean {
		const isBusinessPartner = this.currentUserService.hasFixedRole(FIXED_ROLES.business_partner?.key);
		const hasOtherRoles =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW);
		if (isBusinessPartner && !hasOtherRoles) {
			return false;
		}
		return true;
	}
}

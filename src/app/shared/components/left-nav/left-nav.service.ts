import { EventEmitter, Injectable, Output } from '@angular/core';
import { LeftNavItem } from '../../models/left-nav.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS, USER_TYPES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class LeftNavService {
	showLeftNav = false;
	private triggerShowLeftNavSubject: Subject<boolean> = new Subject();

	constructor(private currentUserService: CurrentUserService) {}

	@Output() reloadDictionaryCategoriesEvent: EventEmitter<any> = new EventEmitter<any>();

	dictionaryCategories: string[] = [];
	getLeftNavSections(dictionaryCategories: string[]): LeftNavItem[] {
		return [
			{
				section: 'dashboard',
				title: 'dashboard.dashboard',
				id: '1',
				icon: '<span class="material-icons">insert_chart_outlined</span>',
				children: [],
				link: '/admin/dashboard',
				userType: USER_TYPES.ADMIN,
				hasPermission: this.currentUserService.isSuperAdmin(),
			},
			{
				section: 'man_power_plane',
				title: 'man_power_plan.jobs',
				id: '2',
				icon: '<span class="material-icons">work_outline</span>',
				children: [],
				link: '/admin/man-power-plan',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.currentUserService.isSuperAdmin(),
			},
			{
				section: 'man_power_plane',
				title: 'others.profile',
				id: '3',
				icon: '<span class="material-icons">person_outline</span>',
				children: [],
				link: '/job-seeker/profile',
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: true,
			},
			{
				section: 'man_power_plane',
				title: 'man_power_plan.jobs',
				id: '4',
				icon: '<span class="material-icons">work_outline</span>',
				children: [],
				link: '/job-seeker/jobs',
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: true,
			},
			{
				section: 'settings',
				title: 'others.settings',
				id: '5',
				icon: '<span class="material-icons">settings</span>',
				children: [],
				link: '/job-seeker/settings/change-password',
				userType: USER_TYPES.JOB_SEEKER,
				hasPermission: true,
			},
			{
				section: 'folders',
				title: 'talent_acquisition.folders',
				id: '6',
				icon: '<span class="material-icons">folder_open</span>',
				children: [],
				link: '/admin/talent-acquisition/folders',
				userType: USER_TYPES.ADMIN,
				hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_LIST),
			},
			{
				section: 'agency',
				title: 'agency.agencies',
				id: '7',
				icon: '<span class="material-icons">apps</span>',
				children: [],
				link: '/admin/agency/list',
				userType: USER_TYPES.ADMIN,
				// TODO: :: give it agency show permession
				hasPermission: true,
			},
			{
				section: 'candidate-saerch',
				title: 'candidate_search.candidate_search',
				id: '8',
				icon: '<span class="icomoon-candidates"></span>',
				children: [],
				link: '/admin/talent-acquisition/candidate-search',
				userType: USER_TYPES.ADMIN,
				hasPermission:
					this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER),
			},
			{
				section: 'settings',
				title: 'others.settings',
				id: '9',
				icon: '<span class="material-icons">settings</span>',
				link: '/admin/users',
				userType: USER_TYPES.ADMIN,
				// TODO:: this need to be discussed
				hasPermission: true,
				children: [
					{
						title: 'User Roles',
						link: '/admin/roles',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_LIST),
					},
					{
						title: 'Users ',
						link: '/admin/users',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_LIST),
					},
					{
						title: 'Organization Settings',
						link: '/admin/org-structure',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_LIST),
					},
					{
						title: 'Dropdown Values ',
						link: '/admin/dropdown-values',
						// drop downs always will have list permission
						hasPermission: true,
						children: [
							{
								title: 'Job Seeker ',
								link: '/admin/dropdown-values/job-seeker',
								hasPermission: true,
								children: [
									{
										title: 'Sectors ',
										link: '/admin/dropdown-values/job-seeker/sectors',
										hasPermission: true,
									},
									{
										title: 'Functional Area',
										link: '/admin/dropdown-values/job-seeker/functional-areas',
										hasPermission: true,
									},
									{
										title: 'Country & City ',
										link: '/admin/dropdown-values/job-seeker/countries-and-cities',
										hasPermission: true,
									},
									{
										title: 'Education Levels ',
										link: '/admin/dropdown-values/job-seeker/education-levels',
										hasPermission: true,
									},
									{
										title: 'Universities ',
										link: '/admin/dropdown-values/job-seeker/universities',
										hasPermission: true,
									},
									{
										title: 'Study Majors',
										link: '/admin/dropdown-values/job-seeker/study-majors',
										hasPermission: true,
									},
									{
										title: 'Experience Level',
										link: '/admin/dropdown-values/job-seeker/experience-level',
										hasPermission: true,
									},
									{
										title: 'Gender',
										link: '/admin/dropdown-values/job-seeker/genders',
										hasPermission: true,
									},
									{
										title: 'Marital Status',
										link: '/admin/dropdown-values/job-seeker/marital-status',
										hasPermission: true,
									},
									{
										title: 'Visa Status',
										link: '/admin/dropdown-values/job-seeker/visa-status',
										hasPermission: true,
									},
									{
										title: 'Skills',
										link: '/admin/dropdown-values/job-seeker/skills',
										hasPermission: true,
									},
									{
										title: 'languages',
										link: '/admin/dropdown-values/job-seeker/languages',
										hasPermission: true,
									},
								],
							},
							{
								title: 'Job Post ',
								link: '/admin/dropdown-values/job-post',
								hasPermission: true,
								children: [
									{
										title: 'Sectors ',
										link: '/admin/dropdown-values/job-post/sectors',
										hasPermission: true,
									},
									{
										title: 'Functional Area',
										link: '/admin/dropdown-values/job-post/functional-areas',
										hasPermission: true,
									},
									{
										title: 'Department',
										link: '/admin/dropdown-values/job-post/departments',
										hasPermission: true,
									},
									{
										title: 'Country & City ',
										link: '/admin/dropdown-values/job-post/countries-and-cities',
										hasPermission: true,
									},
									{
										title: 'Education Levels ',
										link: '/admin/dropdown-values/job-post/education-levels',
										hasPermission: true,
									},
									/* 									{
                                        title: 'Universities ',
                                        link: '/admin/dropdown-values/job-post/universities',
                                    },
                                    {
                                        title: 'Study Majors',
                                        link: '/admin/dropdown-values/job-post/study-majors',
                                    },
                                    */
									{
										title: 'Experience Level',
										link: '/admin/dropdown-values/job-post/experience-level',
										hasPermission: true,
									},
									{
										title: 'Job Types',
										link: '/admin/dropdown-values/job-post/job-types',
										hasPermission: true,
									},
									{
										title: 'Gender',
										link: '/admin/dropdown-values/job-post/genders',
										hasPermission: true,
									},
									{
										title: 'Marital Status',
										link: '/admin/dropdown-values/job-post/marital-status',
										hasPermission: true,
									},
									{
										title: 'Visa Status',
										link: '/admin/dropdown-values/job-post/visa-status',
										hasPermission: true,
									},
									{
										title: 'Skills',
										link: '/admin/dropdown-values/job-post/skills',
										hasPermission: true,
									},
									{
										title: 'Languages',
										link: '/admin/dropdown-values/job-post/languages',
										hasPermission: true,
									},
									{
										title: 'Benefits',
										link: '/admin/dropdown-values/job-post/benefits',
										hasPermission: true,
									},
								],
							},
						],
					},
					{
						title: 'Offer Settings',
						link: '/admin/offer-settings',
						hasPermission:
							this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_LIST) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_REQUISITION_CREATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE) ||
							this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_BENCHMARK_LIST),
						children: [
							{
								title: 'Offer Letter',
								link: '/admin/offer-settings/offer-letter',
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_LIST),
							},
							{
								title: 'Offer Requisition',
								link: '/admin/offer-settings/offer-requisition',
								hasPermission: this.currentUserService.hasPermission(
									ADMIN_ROLES.OFFER_REQUISITION_CREATE,
								),
							},
							{
								title: 'Salary Scale',
								link: '/admin/offer-settings/salary-scale',
								hasPermission:
									this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE) ||
									this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE) ||
									this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_BENCHMARK_LIST),
								children: [
									{
										title: 'Salary Scale Structure ',
										link: '/admin/offer-settings/salary-scale/structure',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE,
										),
									},
									{
										title: 'Internal Benchmarking',
										link: '/admin/offer-settings/salary-scale/internal-benchmarking',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.INTERNAL_BENCHMARK_LIST,
										),
									},
									{
										title: 'Salary Range',
										link: '/admin/offer-settings/salary-scale/salary-range',
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_RANGE_LIST,
										),
									},
									{
										title: 'Benefits',
										link: '/admin/offer-settings/salary-scale/benefits',
										// TODO:: should implement correct permession
										hasPermission: this.currentUserService.hasPermission(
											ADMIN_ROLES.SALARY_RANGE_LIST,
										),
									},
								],
							},
						],
					},
					{
						title: 'Email Templates',
						link: '/admin/email-templates',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.EMAIL_TEMPLATES_LIST),
					},
					{
						title: 'Job Templates',
						link: '/admin/job-templates',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_LIST),
					},
					{
						title: 'Stages Builder',
						link: '/admin/stages-builder',
						// stages list is public as its used in job seeker area, the delete and update is handled inside the list and the forms
						hasPermission: true,
					},
					{
						title: 'Logo and Theme',
						link: '/admin/settings/theme',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.THEME_SETTINGS_LIST),
					},
					{
						title: 'Questions Builder',
						link: '/admin/job-question-builder',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_LIST),
					},
					{
						title: 'Evaluation Form',
						link: '/admin/evaluation-form',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LIST),
					},
					{
						title: 'Dictionary',
						link: '/admin/dictionary',
						hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_LIST),
						children: dictionaryCategories.map(category => {
							return {
								title: category,
								link: `/admin/dictionary/${category}`,
								hasPermission: this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_LIST),
							};
						}),
					},
				],
			},
		];
	}

	reloadDictionaryCategories(): void {
		this.reloadDictionaryCategoriesEvent.emit();
	}

	triggerLeftNavDisplay(): void {
		this.showLeftNav = !this.showLeftNav;
		this.triggerShowLeftNavSubject.next(this.showLeftNav);
	}
	get displayLeftNav$(): Observable<boolean> {
		return this.triggerShowLeftNavSubject.asObservable().pipe(distinctUntilChanged());
	}
}

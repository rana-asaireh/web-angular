import { Injectable } from '@angular/core';
import { LeftNavItem } from '../../models/left-nav.model';
import { USER_TYPES } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class LeftNavService {
	constructor() {}

	getLeftNavSections(): LeftNavItem[] {
		return [
			{
				section: 'settings',
				id: '1',
				icon: '<span class="material-icons">settings</span>',
				children: [
					{
						title: 'User Roles',
						link: '/admin/roles',
					},
					{
						title: 'Users ',
						link: '/admin/users',
					},
					{
						title: 'Organization Settings',
						link: '/admin/org-structure',
					},
					{
						title: 'Dropdown Values ',
						link: '/admin/dropdown-values',
						children: [
							{
								title: 'Job Seeker ',
								link: '/admin/dropdown-values/job-seeker',
								children: [
									{
										title: 'Sectors ',
										link: '/admin/dropdown-values/job-seeker/sectors',
									},
									{
										title: 'Functional Area',
										link: '/admin/dropdown-values/job-seeker/functional-areas',
									},
									{
										title: 'Country & City ',
										link: '/admin/dropdown-values/job-seeker/countries-and-cities',
									},
									{
										title: 'Education Levels ',
										link: '/admin/dropdown-values/job-seeker/education-levels',
									},
									{
										title: 'Universities ',
										link: '/admin/dropdown-values/job-seeker/universities',
									},
									{
										title: 'Study Majors',
										link: '/admin/dropdown-values/job-seeker/study-majors',
									},
									{
										title: 'Experience Level',
										link: '/admin/dropdown-values/job-seeker/experience-level',
									},
									{
										title: 'Gender',
										link: '/admin/dropdown-values/job-seeker/genders',
									},
									{
										title: 'Marital Status',
										link: '/admin/dropdown-values/job-seeker/marital-status',
									},
									{
										title: 'Visa Status',
										link: '/admin/dropdown-values/job-seeker/visa-status',
									},
									{
										title: 'Skills',
										link: '/admin/dropdown-values/job-seeker/skills',
									},
									{
										title: 'languages',
										link: '/admin/dropdown-values/job-seeker/languages',
									},
								],
							},
							{
								title: 'Job Post ',
								link: '/admin/dropdown-values/job-post',
								children: [
									{
										title: 'Sectors ',
										link: '/admin/dropdown-values/job-post/sectors',
									},
									{
										title: 'Functional Area',
										link: '/admin/dropdown-values/job-post/functional-areas',
									},
									{
										title: 'Department',
										link: '/admin/dropdown-values/job-post/departments',
									},
									{
										title: 'Country & City ',
										link: '/admin/dropdown-values/job-post/countries-and-cities',
									},
									{
										title: 'Education Levels ',
										link: '/admin/dropdown-values/job-post/education-levels',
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
									},
									{
										title: 'Job Types',
										link: '/admin/dropdown-values/job-post/job-types',
									},
									{
										title: 'Gender',
										link: '/admin/dropdown-values/job-post/genders',
									},
									{
										title: 'Marital Status',
										link: '/admin/dropdown-values/job-post/marital-status',
									},
									{
										title: 'Visa Status',
										link: '/admin/dropdown-values/job-post/visa-status',
									},
									{
										title: 'Skills',
										link: '/admin/dropdown-values/job-post/skills',
									},
									{
										title: 'Languages',
										link: '/admin/dropdown-values/job-post/languages',
									},
									{
										title: 'Benefits',
										link: '/admin/dropdown-values/job-post/benefits',
									},
								],
							},
						],
					},
					{
						title: 'Offer Settings',
						link: '/admin/offer-settings',
						children: [
							{
								title: 'Offer Letter',
								link: '/admin/offer-settings/offer-letter',
							},
							{
								title: 'Offer Requisition',
								link: '/admin/offer-settings/offer-requisition',
							},
							{
								title: 'Salary Scale',
								link: '/admin/offer-settings/salary-scale',
								children: [
									{
										title: 'Salary Scale Structure ',
										link: '/admin/offer-settings/salary-scale/structure',
									},
									{
										title: 'Internal Benchmarking',
										link: '/admin/offer-settings/salary-scale/internal-benchmarking',
									},
									{
										title: 'Salary Range',
										link: '/admin/offer-settings/salary-scale/salary-range',
									},
								],
							},
						],
					},
					{
						title: 'Email Templates',
						link: '/admin/email-templates',
					},
					{
						title: 'Logo and Theme',
						link: '/admin/settings/theme',
					},
					{
						title: 'Evaluation Form',
						link: '/admin/evaluation-form',
					},
				],
				link: '/admin/users',
				userType: USER_TYPES.ADMIN,
			},
			{
				section: 'man_power_plane',
				id: '2',
				icon: '<span class="material-icons">work_outline</span>',
				children: [],
				link: '/admin/man-power-plan',
				userType: USER_TYPES.ADMIN,
			},
			{
				section: 'man_power_plane',
				id: '3',
				icon: '<span class="material-icons">work_outline</span>',
				children: [],
				link: '/job-seeker/jobs',
				userType: USER_TYPES.JOB_SEEKER,
			},
			{
				section: 'settings',
				id: '4',
				icon: '<span class="material-icons">settings</span>',
				children: [],
				link: '/job-seeker/settings/change-password',
				userType: USER_TYPES.JOB_SEEKER,
			},
			{
				section: 'folders',
				id: '5',
				icon: '<span class="material-icons">folder</span>',
				children: [],
				link: '/admin/talent-acquisition/folders',
				userType: USER_TYPES.ADMIN,
			},
		];
	}
}

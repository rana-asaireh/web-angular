import { Injectable } from '@angular/core';
import { LeftNavItem, LeftNavChild } from '../../models/LeftNavItems';
@Injectable({
	providedIn: 'root',
})
export class LeftNavService {
	constructor() {}

	getLeftNavSections(): LeftNavItem[] {
		return [
			{
				section: 'dashboard',
				icon: '<span class="material-icons">insert_chart_outlined</span>',
				link: 'dashboard',
				children: [
					{
						title: 'dashboard sub section',
						link: '',
					},
				],
			},
			{
				section: 'jobs',
				icon: '<span class="material-icons">work_outline</span>',
				link: 'jobs',
				children: [
					{
						title: 'jobs sub section',
						link: '',
					},
				],
			},
			{
				section: 'candidates',
				icon: '',
				link: 'candidates',
				children: [
					{
						title: 'candidates sub section',
						link: '',
					},
				],
			},
			{
				section: 'call',
				icon: '<span class="material-icons">call</span>',
				link: 'call',
				children: [
					{
						title: 'call sub section',
						link: '',
					},
				],
			},
			{
				section: 'centre',
				icon: '<span class="material-icons">centre</span>',
				link: 'centre',
				children: [
					{
						title: 'centre sub section',
						link: '',
					},
				],
			},
			{
				section: 'agency',
				icon: '<span class="material-icons">agency</span>',
				link: 'agency',
				children: [
					{
						title: 'agency sub section',
						link: '',
					},
				],
			},
			{
				section: 'employees',
				icon: '<span class="material-icons">employees</span>',
				link: 'employees',
				children: [
					{
						title: 'employees sub section',
						link: '',
					},
				],
			},
			{
				section: 'interview',
				icon: '<span class="material-icons">interview</span>',
				link: 'interview',
				children: [
					{
						title: 'interview sub section',
						link: '',
					},
				],
			},
			{
				section: 'registration',
				icon: '<span class="material-icons">registration</span>',
				link: 'registration',
				children: [
					{
						title: 'registration sub section',
						link: '',
					},
				],
			},
			{
				section: 'login',
				icon: '<span class="material-icons">login</span>',
				link: 'login',
				children: [
					{
						title: 'login sub section',
						link: '',
					},
				],
			},
			{
				section: 'settings',
				icon: '<span class="material-icons">settings</span>',
				link: '/admin/users',
				children: [
					{
						title: 'User Roles ',
						link: '',
					},
					{
						title: 'Users Organizational ',
						link: './users',
					},
					{
						title: 'Structure ',
						link: '',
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
										title: 'Functional Area ',
										link: '/admin/dropdown-values/job-seeker/functional-area',
									},
									{
										title: 'Country & City ',
										link: '/admin/dropdown-values/job-seeker/country-city',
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
								],
							},
						],
					},
					{
						title: 'Logo & Theme ',
						link: '',
					},
					{
						title: 'Evaluation Forms ',
						link: '',
					},
					{
						title: 'Offer',
						link: '',
					},
					{
						title: 'Settings ',
						link: '',
					},
					{
						title: 'Email Templates ',
						link: '',
					},
					{
						title: 'Country ',
						link: '',
					},
					{
						title: 'Setup ',
						link: '',
					},
					{
						title: 'Dictionary ',
						link: '',
					},
					{
						title: 'Dashboard ',
						link: '',
					},
					{
						title: 'Jobs ',
						link: '',
					},
					{
						title: 'Candidates ',
						link: '',
					},
					{
						title: 'Call Centre ',
						link: '',
					},
					{
						title: 'Agency ',
						link: '',
					},
					{
						title: 'Employees',
						link: '',
					},
				],
			},
			{
				section: 'landing',
				icon: '<span class="material-icons">landing</span>',
				link: 'landing',
				children: [
					{
						title: 'landing sub section',
						link: '',
					},
				],
			},
			{
				section: 'page',
				icon: '<span class="material-icons">page</span>',
				link: 'page',
				children: [
					{
						title: 'page sub section',
						link: '',
					},
				],
			},
			{
				section: 'validation',
				icon: '<span class="material-icons">validation</span>',
				link: 'validation',
				children: [
					{
						title: 'validation sub section',
						link: '',
					},
				],
			},
			{
				section: 'others',
				icon: '<span class="material-icons">others</span>',
				link: 'others',
				children: [
					{
						title: 'others sub section',
						link: '',
					},
				],
			},
		];
	}
}

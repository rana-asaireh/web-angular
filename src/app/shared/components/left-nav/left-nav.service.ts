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
				icon: 'insert_chart_outlined',
				link: 'dashboard',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'jobs',
				icon: 'work_outline',
				link: 'jobs',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'candidates',
				svg: '/assets/svg-icons/icon-candidates.svg',
				link: 'candidates',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'call',
				svg: 'assets/svg-icons/call',
				link: 'call',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'centre',
				svg: 'assets/svg-icons/centre',
				link: 'centre',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'agency',
				svg: 'assets/svg-icons/agency',
				link: 'agency',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'employees',
				svg: 'assets/svg-icons/employees',
				link: 'employees',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'interview',
				svg: 'assets/svg-icons/interview',
				link: 'interview',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'registration',
				svg: 'assets/svg-icons/registration',
				link: 'registration',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'login',
				svg: 'assets/svg-icons/login',
				link: 'login',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'settings',
				icon: 'settings',
				link: 'settings',
				children: [
					{
						title: 'sub section',
						link: '',
					},
					{
						title: 'User Roles ',
						link: '',
					},
					{
						title: 'Users Organizational ',
						link: '',
					},
					{
						title: 'Structure ',
						link: '',
					},
					{
						title: 'Dropdown Values ',
						link: '',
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
				svg: 'assets/svg-icons/landing',
				link: 'landing',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'page',
				svg: 'assets/svg-icons/page',
				link: 'page',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'validation',
				svg: 'assets/svg-icons/validation',
				link: 'validation',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
			{
				section: 'others',
				svg: 'assets/svg-icons/others',
				link: 'others',
				children: [
					{
						title: 'sub section',
						link: '',
					},
				],
			},
		];
	}
}

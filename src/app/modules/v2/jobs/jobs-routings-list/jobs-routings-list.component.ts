import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-jobs-routings-list',
	templateUrl: './jobs-routings-list.component.html',
	styleUrls: ['./jobs-routings-list.component.scss'],
})
export class JobsRoutingsListComponent {
	routings = [
		{
			route: 'budget-vacancies',
			name: 'budgetedVacancies',
			label: 'budget_vacancies',
		},
		{
			route: 'jobs-requisitions',
			name: 'jobsRequisitions',
			label: 'jobs_requisitions',
		},
		{
			route: 'published-jobs',
			name: 'publishedJobs',
			label: 'published_jobs',
		},
		{
			route: 'interviews',
			name: 'interviews',
			label: 'interviews',
		},
		{
			route: 'shared-profiles',
			name: 'sharedProfiles',
			label: 'shared_profiles',
		},
		{
			route: 'shared-offers',
			name: 'sharedOffers',
			label: 'shared_offers',
		},
		{
			route: 'shared-applicants',
			name: 'sharedApplicants',
			label: 'shared_applicants',
		},
	];

	activeId = '';

	constructor(public router: Router, private currentUserService: CurrentUserService) {
		this.activeId = router.url.split('?')[0];
	}

	isRouteVisible(routeName: string): boolean {
		const canSeeRoute = {
			publishedJobs: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			budgetedVacancies: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			sharedApplicants: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
					this.currentUserService.isSuperAdmin()
				);
			},
			jobsRequisitions: () => {
				return (
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			interviews: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.currentUserService.isSuperAdmin()
				);
			},
			sharedProfiles: () => {
				return (
					(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
						this.currentUserService.getUserData().user.can_receive_applicant) ||
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)
				);
			},
			sharedOffers: () => {
				return (
					(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
						this.currentUserService.getUserData().user.can_receive_applicant) ||
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)
				);
			},
		};

		return canSeeRoute[routeName];
	}

	makeModalFullWidth(): void {
		// i have to do so, there is no way to change modal size after creating it
		const modalWindowElement = document.querySelector('.jop-post-modal')?.querySelector("[role='document']");
		modalWindowElement?.classList.add('modal-w-full');
	}
}

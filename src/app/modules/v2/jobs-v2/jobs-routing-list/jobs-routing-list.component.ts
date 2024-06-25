import { Component } from '@angular/core';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-jobs-routing-list',
	templateUrl: './jobs-routing-list.component.html',
	styleUrls: ['./jobs-routing-list.component.scss'],
})
export class JobsRoutingListComponent {
	BUDGET_VACANCIES = 'budget-vacancies';
	activeId = this.BUDGET_VACANCIES;
	routing = [
		{
			route: 'budget-vacancies',
			name: 'budgetedVacancies',
			label: 'budgeted_vacancies',
		},
		{
			route: 'jobs-requisitions',
			name: 'jobsRequisitions',
			label: 'jobs_requisitions_v2',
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

	constructor(public router: Router, private currentUserService: CurrentUserService) {
		this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup.segments;
			this.activeId = segments[segments.length - 1].path;
		});
	}

	isRouteVisible(routeName: string): boolean {
		const isSuperAdmin = this.currentUserService.isSuperAdmin();
		const isSiteEmployer = this.currentUserService.isSiteEmployer();
		const canSeeRoute = {
			publishedJobs: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					isSuperAdmin ||
					isSiteEmployer ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			budgetedVacancies: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					isSuperAdmin ||
					isSiteEmployer ||
					this.currentUserService.isOnBoarding() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			sharedApplicants: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					isSuperAdmin ||
					isSiteEmployer
				);
			},
			jobsRequisitions: () => {
				return (
					isSuperAdmin ||
					isSiteEmployer ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
				);
			},
			interviews: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) || isSuperAdmin || isSiteEmployer
				);
			},
			sharedProfiles: () => {
				return (
					(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
						this.currentUserService.getUserData().user.can_receive_applicant) ||
					isSuperAdmin ||
					isSiteEmployer ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)
				);
			},
			sharedOffers: () => {
				return true;
			},
		};

		return canSeeRoute[routeName]();
	}
}

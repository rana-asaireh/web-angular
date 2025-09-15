import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-agency-wrapper',
	templateUrl: './agency-wrapper.component.html',
	styleUrls: ['./agency-wrapper.component.scss'],
})
export class AgencyWrapperComponent {
	SHARED_JOBS = 'shared-jobs';
	activeId = this.SHARED_JOBS;

	routing = [
		{
			route: 'shared-jobs',
			name: 'sharedJobs',
			label: 'shared_jobs',
			matchId: 'shared-jobs',
		},
		{
			route: 'shared-applications/applications/pending',
			name: 'pending',
			label: 'pending_shared_applicants',
			matchId: 'shared-applications/applications/pending',
		},
		{
			route: 'shared-applications/applications/completed',
			name: 'completed',
			label: 'completed_shared_applicants',
			matchId: 'shared-applications/applications/completed',
		},
		{
			route: 'employees',
			name: 'employees',
			label: 'employees',
			matchId: 'employees',
		},
		{
			route: 'shared-documents',
			name: 'sharedDocuments',
			label: 'shared_documents',
			matchId: 'shared-documents',
		},
	];

	constructor(public modalService: NgbModal, private router: Router) {
		this.router.events.subscribe(() => {
			const currentUrl = this.router.url;
			const matched = this.routing.find(({ matchId }) => currentUrl.includes(matchId));
			this.activeId = matched ? matched.matchId : this.SHARED_JOBS;
		});
	}
}

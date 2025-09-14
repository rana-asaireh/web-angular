import { Component } from '@angular/core';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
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
		},
		{
			route: 'shared-applications/applications/pending',
			name: 'pending',
			label: 'pending_shared_applicants',
		},
		{
			route: 'shared-applications/applications/completed',
			name: 'completed',
			label: 'completed_shared_applicants',
		},
		{
			route: 'employees',
			name: 'employees',
			label: 'employees',
		},
		{
			route: 'shared-documents',
			name: 'sharedDocuments',
			label: 'shared_documents',
		},
	];

	constructor(public modalService: NgbModal, private router: Router) {
		this.router.events.subscribe(() => {
			const tree: UrlTree = this.router.parseUrl(this.router.url);
			const segmentsGroup: UrlSegmentGroup = tree.root.children[PRIMARY_OUTLET];
			const segments: UrlSegment[] = segmentsGroup.segments;
			const lastIndex = segments.length - 1;
			const lastSegment = segments[lastIndex]?.path || '';
			if (this.router.url.includes('shared-applications')) {
				const secondLastSegment = segments[lastIndex - 1]?.path || '';
				const thirdLastSegment = segments[lastIndex - 2]?.path || '';
				this.activeId = `${thirdLastSegment}/${secondLastSegment}/${lastSegment}`;
			} else {
				this.activeId = lastSegment;
			}
		});
	}
}

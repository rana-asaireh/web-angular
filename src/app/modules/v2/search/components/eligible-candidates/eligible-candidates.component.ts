import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { BULK_ACTIONS } from '@shared/constants/stages';
import { SelectionAction } from '@shared/models/applicant';

@Component({
	selector: 'hyr-eligible-candidates',
	templateUrl: './eligible-candidates.component.html',
	styleUrls: ['./eligible-candidates.component.scss'],
})
export class EligibleCandidatesComponent implements OnInit {
	jobId!: string;
	selectionActions: SelectionAction[] = [
		{
			key: BULK_ACTIONS.INVITE_ELIGIBLE_CANDIDATES,
			label: 'talent_acquisition.send_invite_to_selected',
			icon: 'ri-group-line',
			roles: [FIXED_ROLES.recruiter.key],
			permissions: [ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT],
		},
	];

	constructor(private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		this.jobId = this.activatedRoute.snapshot.params.jobId;
	}
}

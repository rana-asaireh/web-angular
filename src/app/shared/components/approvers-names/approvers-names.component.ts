import { Component, Input } from '@angular/core';
import { FinalApprovers } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-approvers-names',
	templateUrl: './approvers-names.component.html',
	styleUrls: ['./approvers-names.component.scss'],
})
export class ApproversNamesComponent {
	@Input() approversLevels: FinalApprovers[] = [];
}

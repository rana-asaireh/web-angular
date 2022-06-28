import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-shared-approve-user-info',
	templateUrl: './shared-approve-user-info.component.html',
	styleUrls: ['./shared-approve-user-info.component.scss'],
})
export class SharedApproveUserInfoComponent {
	@Input() userDetails!: {
		candidateName: string;
		candidateEmail: string;
		candidatePhoneNumber: string;
		jobTitle: string;
		jobCode: string;
	};
}

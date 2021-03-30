import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-employer-feedback',
	templateUrl: './employer-feedback.component.html',
	styleUrls: ['./employer-feedback.component.scss'],
})
export class EmployerFeedbackComponent implements OnInit {
	@Input() jobItem!: Applicant;
	jobSeeker!: User;
	arr: any[] = [];

	constructor(private userService: CurrentUserService) {}

	ngOnInit(): void {
		this.jobSeeker = this.userService.getUserData().user;
		if (this.jobItem) {
			this.arr = this.jobItem.stages ? this.jobItem.stages.reverse() : [];
			console.log('hala');
			console.log(this.arr);
		}
	}
}

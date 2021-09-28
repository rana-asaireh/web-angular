import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, Stage2 } from '@shared/models/applicant';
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
	stages: Stage2[] = [];

	constructor(private userService: CurrentUserService, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.jobSeeker = this.userService.getUserData().user;
		this.stages = this.jobItem.stages || [];
	}
}

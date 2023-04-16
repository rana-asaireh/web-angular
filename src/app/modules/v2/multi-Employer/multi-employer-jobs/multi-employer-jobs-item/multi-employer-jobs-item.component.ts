import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-multi-employer-jobs-item',
	templateUrl: './multi-employer-jobs-item.component.html',
	styleUrls: ['./multi-employer-jobs-item.component.scss'],
})
export class MultiEmployerJobsItemComponent implements OnInit {
	@Input() jobPostItem!: JobPost;
	@Output() takeAction = new EventEmitter<any>();
	actions: { key: string; isOutline: boolean }[] = [];
	EMPLOYER_ACTIONS = EMPLOYER_ACTIONS;
	buttonType = '';
	action = '';
	currentUserLanguage = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.buttonType = 'btn-primary';
		this.action = this.EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER;

		// this.buttonType = this.jobPostItem?.employer_info?.activated ? 'btn-outline-primary' : 'btn-primary';
		// this.action = this.jobPostItem?.employer_info?.activated
		// 	? this.EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER
		// 	: this.EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER;
	}
}

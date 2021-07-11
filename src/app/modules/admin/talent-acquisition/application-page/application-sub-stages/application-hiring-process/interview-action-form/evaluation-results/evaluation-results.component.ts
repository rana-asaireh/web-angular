import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { StandardEvaluationFormComponent } from 'src/app/modules/admin/evaluation-form/standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';

@Component({
	selector: 'hyr-evaluation-results',
	templateUrl: './evaluation-results.component.html',
	styleUrls: ['./evaluation-results.component.scss'],
})
export class EvaluationResultsComponent implements OnInit {
	@Input() evaluationResults: EvaluationResult[] = [];
	@Input() jobPost!: JobPostGETModel;
	canViewEvaluation = false;
	scoreFullMark = 5;

	constructor(private currentUserService: CurrentUserService, public modalService: NgbModal) {}

	ngOnInit(): void {
		this.canViewEvaluation =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST) ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
				!!this.jobPost.basic_details.recruiters.find(
					recruiter => recruiter._id === this.currentUserService.getUserData().user._id,
				));
	}

	viewEvaluationForm(evaluationResult: EvaluationResult): void {
		const formValue: any = {
			general_comments: evaluationResult.evaluation_form.comment || '',
		};
		evaluationResult.evaluation_form.categories.forEach(category => {
			formValue[category._id] = {};
			formValue[category._id][category._id + 'Comments'] = category.comment || '';
			category.criteria.forEach(criterion => {
				formValue[category._id][criterion._id] = criterion.value;
			});
		});
		const modal = this.modalService.open(StandardEvaluationFormComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.categories = evaluationResult.evaluation_form.categories;
		modal.componentInstance.isPreview = false;
		modal.componentInstance.formValue = formValue;
		modal.componentInstance.disableForm = true;
		modal.componentInstance.totalScore = evaluationResult.score / 20.0; // convert the score to out of 5
	}
}

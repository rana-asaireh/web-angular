import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { StandardEvaluationFormComponent } from 'src/app/modules/admin/evaluation-form/standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';

@Injectable({
	providedIn: 'root',
})
export class EvaluationResultsService {
	constructor(private modalService: NgbModal) {}

	viewEvaluationForm(evaluationResult: EvaluationResult, isPreview: boolean, disableForm: boolean): void {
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
		modal.componentInstance.isPreview = isPreview;
		modal.componentInstance.formValue = formValue;
		modal.componentInstance.disableForm = disableForm;
		modal.componentInstance.totalScore = evaluationResult.score / 20.0; // convert the score to out of 5
	}
}

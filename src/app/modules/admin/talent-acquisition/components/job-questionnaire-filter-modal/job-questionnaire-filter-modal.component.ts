import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { JobQuestionsFilterResult, JobQuestionsGroup } from '@shared/models/job-questions.model';
import { JobPostSubmitService } from '../../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-job-questionnaire-filter-modal',
	templateUrl: './job-questionnaire-filter-modal.component.html',
	styleUrls: ['./job-questionnaire-filter-modal.component.scss'],
})
export class JobQuestionnaireFilterModalComponent implements OnChanges {
	@Input() jobId = '';
	@Input() questionnaireFilters?: JobQuestionsFilterResult[];
	@Output() formSubmitted = new EventEmitter<JobQuestionsFilterResult[]>();
	@Output() closeModal = new EventEmitter();
	isLoading = false;
	formGroup: FormGroup = new FormGroup({});
	questionnaires: JobQuestionsGroup[] | undefined;
	supportedTypes = [
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
	];
	modalSchema: ModalWrapper = {
		title: 'settings.job_questions.questionnaire_form_v1',
		submitLabel: 'others.submit',
		closeLabel: 'others.cancel',
		isHeaderWithBorder: true,
		withPadding: false,
	};

	constructor(public activeModal: NgbActiveModal, private jobPostSubmitService: JobPostSubmitService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.jobId?.currentValue) {
			this.generateQuestionnaires();
		}
	}

	generateQuestionnaires(): void {
		this.isLoading = true;
		this.jobPostSubmitService.getJobPost(this.jobId).subscribe(
			jobPost => {
				jobPost.questionnaires.forEach(({ questions }, index) => {
					questions.forEach(question => {
						if (this.supportedTypes.includes(question.type)) {
							if (question.validations) {
								question.validations.exists = false;
							} else {
								question.validations = {
									exists: false,
								};
							}
							question.type = 'multiple_choices';
							question.config = { ...question.config, boldLabel: true };
						}
						question.answer = this.questionnaireFilters?.[index]?.filters.find(filter => {
							return question.label === filter.label;
						})?.answer;
					});
				});
				this.questionnaires = jobPost.questionnaires;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	submitQuestionnaireFilter(isReset = false): void {
		const questionnaires: JobQuestionsFilterResult[] = [];
		const formValue = this.formGroup.value;
		this.questionnaires?.forEach(({ questions, _id, name }, index) => {
			questionnaires.push({ id: _id, name, filters: [] });
			if (!isReset) {
				questions.forEach(({ label }) => {
					let value = formValue?.[label];
					if (value && !Array.isArray(value)) {
						value = [value];
					}
					if (Array.isArray(value) && value.length) {
						questionnaires[index].filters.push({ label, answer: value });
					}
				});
			}
		});
		if (questionnaires) {
			this.formSubmitted.emit(questionnaires);
			this.closeModal.emit();
		}
	}
}

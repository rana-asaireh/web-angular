import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { JobQuestionsFilter, JobQuestionsFilterResult, JobQuestionsGroup } from '@shared/models/job-questions.model';
import { JobQuestionsService } from '../../../job-questions-builder/service/job-questions.service';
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
	@Input() questionnaireFilters?: JobQuestionsFilterResult;
	@Output() formSubmitted = new EventEmitter<JobQuestionsFilterResult>();
	@Output() closeModal = new EventEmitter();
	isLoading = false;
	inputData: DynamicInput | undefined;
	formGroup: FormGroup = new FormGroup({});
	questionsList: DynamicInput[] = [];
	questionnaireData: JobQuestionsGroup | undefined;
	supportedTypes = [
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
	];
	questionnaireId = '';
	questionnaireName = '';
	modalSchema: ModalWrapper = {
		title: 'settings.job_questions.questionnaire_form',
		submitLabel: 'others.submit',
		closeLabel: 'others.cancel',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private jobQuestionsService: JobQuestionsService,
		private jobPostSubmitService: JobPostSubmitService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.jobId?.currentValue) {
			this.isLoading = true;
			this.jobPostSubmitService.getJobPost(this.jobId).subscribe(
				response => {
					this.questionnaireId = response.questionnaire._id;
					this.questionnaireName = response.questionnaire.name;
					this.getJobQuestionGroupDetails();
				},
				() => (this.isLoading = false),
			);
		}
	}

	getJobQuestionGroupDetails(): void {
		this.questionsList = [];
		if (this.questionnaireId) {
			this.jobQuestionsService.getItem(this.questionnaireId).subscribe((data: JobQuestionsGroup) => {
				this.questionnaireData = data;
				data?.questions.forEach((question: DynamicInput) => {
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
						question.answer = this.questionnaireFilters?.filters.find(filter => {
							return question.label === filter.label;
						})?.answer;
						this.questionsList.push(question);
					}
				});
				this.isLoading = false;
			});
		} else {
			this.isLoading = false;
		}
	}

	submitQuestionnaireFilter(isReset = false): void {
		const filters: JobQuestionsFilter[] = [];
		let key;
		let value;
		for ([key, value] of Object.entries(this.formGroup.value)) {
			if (value && !Array.isArray(value)) {
				value = [value];
			}
			if (Array.isArray(value) && value.length) {
				filters.push({ label: key, answer: value });
			}
		}
		if (this.questionnaireData) {
			const result: JobQuestionsFilterResult = {
				id: this.questionnaireData?._id,
				name: this.questionnaireData?.name,
				filters: isReset ? [] : filters,
			};
			this.formSubmitted.emit(result);
			this.closeModal.emit();
		}
	}
}

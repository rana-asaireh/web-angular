import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import {
	JobQuestions,
	JobQuestionsFilter,
	JobQuestionsFilterResult,
	JobQuestionsGroup,
} from '@shared/models/job-questions.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { JobQuestionsService } from '../../../job-questions-builder/service/job-questions.service';
import { JobPostSubmitService } from '../../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-job-questionnaire-filter-modal',
	templateUrl: './job-questionnaire-filter-modal.component.html',
	styleUrls: ['./job-questionnaire-filter-modal.component.scss'],
})
export class JobQuestionnaireFilterModalComponent implements OnInit, OnChanges {
	@Input() jobId = '';
	@Output() formSubmitted = new EventEmitter<JobQuestionsFilterResult>();
	@Output() closeModal = new EventEmitter();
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

	questionnaireList: InputBase<string> = new Dropdown({
		key: 'questionnaireList',
		label: 'man_power_plan.job_question_groups',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
			isSearchable: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private jobQuestionsService: JobQuestionsService,
		private jobPostSubmitService: JobPostSubmitService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'questionnaireList',
			this.inputsGenerator.generateFormControl(this.questionnaireList),
		);
		this.loadJobQuestionGroups();
	}

	loadJobQuestionGroups(): void {
		this.jobQuestionsService.getAll().subscribe((questionsList: JobQuestions) => {
			questionsList.docs.forEach((question, index) => {
				this.questionnaireList.options?.push({ id: index, key: question._id, value: question.name });
			});
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.jobId?.currentValue) {
			this.jobPostSubmitService.getJobPost(this.jobId).subscribe(response => {
				this.questionnaireId = response.questionnaire._id;
				this.questionnaireName = response.questionnaire.name;
				this.formGroup.patchValue({
					questionnaireList: this.questionnaireId,
				});
				this.getJobQuestionGroupDetails();
			});
		}
	}

	getJobQuestionGroupDetails(): void {
		this.questionsList = [];
		if (this.questionnaireId) {
			this.jobQuestionsService.getItem(this.questionnaireId).subscribe((data: JobQuestionsGroup) => {
				this.questionnaireData = data;
				data?.questions.forEach((question: DynamicInput) => {
					if (this.supportedTypes.includes(question.type)) {
						question.validations.exists = false;
						this.questionsList.push(question);
					}
				});
			});
		}
	}

	submitQuestionnaireFilter(): void {
		const filters: JobQuestionsFilter[] = [];
		for (let [key, value] of Object.entries(this.formGroup.value)) {
			if (value && !Array.isArray(value)) {
				value = [value];
			}
			if (Array.isArray(value) && value.length && key !== 'questionnaireList') {
				filters.push({ label: key, answer: value });
			}
		}
		if (this.questionnaireData) {
			const result: JobQuestionsFilterResult = {
				id: this.questionnaireData?._id,
				name: this.questionnaireData?.name,
				filters,
			};
			this.formSubmitted.emit(result);
			this.closeModal.emit();
		}
	}

	questionnaireChanged(event: { id: string; input: Dropdown }): void {
		this.questionnaireId = event.id;
		this.getJobQuestionGroupDetails();
	}
}

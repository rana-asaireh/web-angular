import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostGETModel, JobsListParams } from '@shared/models/job-post.model';
import { TranslateService } from '@ngx-translate/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalService } from '@shared/components/modal/modal.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-apply-to-job-modal',
	templateUrl: './apply-to-job-modal.component.html',
	styleUrls: ['./apply-to-job-modal.component.scss'],
})
export class ApplyToJobModalComponent implements OnInit {
	@Input() currentJobPost?: string;
	@Input() userId? = '';
	@Input() isBulkAction = false;
	@Input() isLoading = false;
	@Output() appliedToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	formGroup = new FormGroup({});
	selectedSalaryScaleUnits: string[] = [];
	currentUserLanguage = '';
	canShowSalaryScaleDropdowns = false;
	jobsList: InputBase<string> = new Dropdown({
		key: 'jobsList',
		label: 'candidate_search.select_job_key',
		placeholder: 'others.select',
		validation: { required: true },
		config: {
			isSearchable: true,
		},
	});
	modalSchema: ModalWrapper = {
		title: 'candidate_search.shortlist_against_another_job',
		isSubmitButtonDisabled: !this.formGroup.valid || this.isLoading ? true : false,
		submitLabel: 'others.submit',
		closeLabel: 'others.cancel',
		scrollable: false,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private candidateSearchService: CandidateSearchService,
		private translateService: TranslateService,
		private getFieldTranslation: getFieldTranslationPipe,
		private ngbModalService: NgbActiveModal,
		private modalService: ModalService,
		private websiteSettings: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('jobsList', this.inputsGenerator.generateFormControl(this.jobsList));
		this.getJobsList({
			jobPostId: this.currentJobPost || '',
			userId: this.userId || '',
		});
		this.canShowSalaryScaleDropdowns = this.websiteSettings.getWebsiteSettings().enable_salary_scale_on_shortlist_candidate;
	}

	salaryScaleUnitsChanged({ selectedSalaryScaleUnits }: { selectedSalaryScaleUnits: string[] }) {
		this.selectedSalaryScaleUnits = selectedSalaryScaleUnits || [];
		this.formGroup.controls?.jobsList?.reset();
		this.getJobsList({
			salaryScaleUnits: this.selectedSalaryScaleUnits,
			jobPostId: this.currentJobPost || '',
			userId: this.userId || '',
		});
	}

	// get list of jobs to select the applied stage destination
	getJobsList({ term = '', salaryScaleUnits = [], userId = '', jobPostId = '' }: JobsListParams): void {
		this.candidateSearchService
			.getJobsList({
				jobPostId,
				term,
				userId,
				salaryScaleUnits,
			})
			.subscribe((jobsList: any) => {
				this.jobsList.options = jobsList.docs.map((job: any, index: any) => {
					return {
						id: index,
						key: job._id,
						value: this.formatDropdownItemLabel(job),
						html: true,
					};
				});
			});
	}

	applyToJob(): void {
		// emit id of selected job
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const jobListValue = this.formGroup.value?.jobsList;
			this.isBulkAction
				? this.openBulkConfirmationModal({ jobId: jobListValue })
				: this.appliedToJob.emit(jobListValue);
		}
	}

	openBulkConfirmationModal({ jobId }: { jobId: string }): void {
		this.modalService
			.openConfirmationModal({ body: 'candidate_search.are_you_sure_bulk_shortlist_candidate' })
			.result.then(() => {
				this.ngbModalService.close(jobId);
			})
			.catch();
	}

	formatDropdownItemLabel(job: JobPostGETModel): string {
		const orgStructure = job.basic_details.org_structure;
		return (
			job.basic_details.title +
			"<div class='font-italic fs-13'>" +
			(job.job_post_number
				? `${this.translateService.instant('candidate_search.job_id')}: ${job.job_post_number || ''},`
				: '') +
			(orgStructure?.name
				? `${this.translateService.instant('candidate_search.org_name')}: ${this.getFieldTranslation.transform(
						orgStructure,
				  )}`
				: '') +
			'</div>'
		);
	}
}

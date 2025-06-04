import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { TranslateService } from '@ngx-translate/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalService } from '@shared/components/modal/modal.service';

@Component({
	selector: 'hyr-invite-candidate-to-job-modal',
	templateUrl: './invite-candidate-to-job-modal.component.html',
	styleUrls: ['./invite-candidate-to-job-modal.component.scss'],
})
export class InviteCandidateToJobModalComponent implements OnInit {
	@Input() currentJobPost?: string;
	@Input() isBulkAction = false;
	@Input() userId? = '';
	@Output() invitedToJob = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	currentUserLanguage = '';
	modalSchema!: ModalWrapper;
	formGroup = new FormGroup({});
	jobsList: InputBase<string> = new Dropdown({
		key: 'jobsList',
		label: 'candidate_search.select_job',
		validation: { required: true },
		config: {
			isSearchable: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private candidateSearchService: CandidateSearchService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
		private ngbModalService: NgbActiveModal,
		private modalService: ModalService,
	) {}

	ngOnInit(): void {
		this.generateModalSchema();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.formGroup.addControl('jobsList', this.inputsGenerator.generateFormControl(this.jobsList));
		this.getJobsList();
	}

	generateModalSchema(): void {
		this.modalSchema = {
			title: `candidate_search.${this.isBulkAction ? `invite_candidates_to_apply` : `invite_candidate_to_apply`}`,
			submitLabel: 'others.invite',
			isCloseButtonShown: true,
			scrollable: false,
		};
	}

	// get list of jobs to select the applied stage destination
	getJobsList(event?: any): any {
		this.candidateSearchService
			.getJobsList({ jobPostId: this.currentJobPost || '', userId: this.userId || '', term: event?.data?.term })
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

	inviteCandidate(): void {
		// emit id of selected job

		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const jobListValue = this.formGroup.value?.jobsList;
			this.isBulkAction
				? this.openBulkConfirmationModal({ jobId: jobListValue })
				: this.invitedToJob.emit(this.formGroup.value?.jobsList);
		}
	}

	openBulkConfirmationModal({ jobId }: { jobId: string }): void {
		this.modalService
			.openConfirmationModal({ body: 'candidate_search.are_you_sure_invite_candidates' })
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

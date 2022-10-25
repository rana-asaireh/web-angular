import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, ApplicantDocument, JobSeeker } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDocumentsModalComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-documents/application-documents-modal/application-documents-modal.component';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
@Component({
	selector: 'hyr-shared-approve-user-info',
	templateUrl: './shared-approve-user-info.component.html',
	styleUrls: ['./shared-approve-user-info.component.scss'],
})
export class SharedApproveUserInfoComponent implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	@Input() interviews?: InterviewGETModel[];
	@Input() documents?: ApplicantDocument[];
	@Input() application!: Applicant;
	jobseekerAge = 0;
	yearOfExperience = 0;
	lastEmployerName = '';

	constructor(
		private router: Router,
		private interviewService: InterviewService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.jobseekerAge = this.calculateAge(new Date(this.jobSeeker.date_of_birth));
	}

	navigateToUserDetailsPage(): void {
		this.router.navigate([`/admin/talent-acquisition/candidate-search/profile/${this.jobSeeker._id}`]);
	}

	calculateAge(dateOfBirth: Date): number {
		const diffMs = Date.now() - dateOfBirth.getTime();
		const ageDt = new Date(diffMs);
		return Math.abs(ageDt.getUTCFullYear() - 1970);
	}

	viewEvaluationForms(): void {
		this.interviewService.openEvaluationFormsModal(this.application, this.interviews);
	}

	viewUploadedDocuments(): void {
		if (this.documents?.length) {
			const modal = this.modalService.open(ApplicationDocumentsModalComponent);
			modal.componentInstance.documents = this.documents;
			modal.result.then(() => {}).catch(() => {});
		} else {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.no_evaluation_forms_for_this_candidate'),
				{
					classname: 'bg-danger text-light',
				},
			);
		}
	}
}

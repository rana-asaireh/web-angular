import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Applicant, ApplicantDocument, JobSeeker } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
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
	currentUserLanguage = '';
	constructor(
		private router: Router,
		private interviewService: InterviewService,
		private talentAcquistionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.jobseekerAge = this.calculateAge(new Date(this.jobSeeker.date_of_birth));
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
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
		this.interviewService.openEvaluationFormsModal(this.application, this.interviews, false);
	}

	viewUploadedDocuments(): void {
		this.talentAcquistionService.openApplicantDocumentsService(this.documents || []);
	}
}

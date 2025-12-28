import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Admin } from '@shared/models/job-post.model';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { Router } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-shared-approve-interview',
	templateUrl: './shared-approve-interview.component.html',
	styleUrls: ['./shared-approve-interview.component.scss'],
})
export class SharedApproveInterviewComponent implements OnInit, OnChanges {
	@Input() jobItem!: Applicant;
	@Input() interview!: InterviewGETModel;
	@Input() interviewSlot!: InterviewGETModel;
	@Input() approver!: Admin | JobSeeker;
	@Input() rejectedInterview!: boolean;
	@Input() acceptedInterview!: boolean;
	@Input() currentLang!: string;
	@Input() showJustLastOrgUnit = true;
	@Output() actionClicked = new EventEmitter();
	@Output() interviewAccepted = new EventEmitter();
	@Output() interviewRejected = new EventEmitter();
	@Output() rejectAcceptInterviewDefault = new EventEmitter();
	interviewers?: string[];
	hiringManagers: string[] = [];
	recruiters: string[] = [];
	fullNamePipe = new FullNamePipe();
	interviewTitle!: string;
	accepting = false;
	rejecting = false;

	constructor(
		private orgStructure: OrgStructureService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.interviewers = this.talentAcquisitionService.getInterviewersNames({
			interviewers: this.interview?.interviewers || [],
		});
		this.hiringManagers = this.orgStructure.fillHiringMangers(this.jobItem?.job_post);
		this.recruiters = this.orgStructure.fillRecruiters(this.jobItem?.job_post);
		this.interviewTitle =
			this.jobItem?.job_post?.translations?.[this.currentLang]?.title ||
			this.jobItem?.job_post?.basic_details?.title;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.currentLang?.currentValue) {
			this.currentLang = changes.currentLang.currentValue.toUpperCase();
		}
	}

	redirectToJobDetails(): void {
		this.router.navigate(['/jobs/details/' + this.jobItem?.job_post?._id]);
	}
}

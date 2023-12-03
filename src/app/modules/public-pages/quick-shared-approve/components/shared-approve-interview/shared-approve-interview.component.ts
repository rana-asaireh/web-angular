import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Admin } from '@shared/models/job-post.model';
import { Applicant, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-shared-approve-interview',
	templateUrl: './shared-approve-interview.component.html',
	styleUrls: ['./shared-approve-interview.component.scss'],
})
export class SharedApproveInterviewComponent implements OnInit, OnChanges {
	@Input() jobItem!: Applicant;
	@Input() interview!: InterviewGETModel;
	@Input() interviewSlot!: InterviewSlotGET;
	@Input() approver!: Admin | JobSeeker;
	@Input() rejectedInterview!: boolean;
	@Input() acceptedInterview!: boolean;
	@Input() currentLang!: string;
	@Input() showLastOrgUnit = false;
	@Output() actionClicked = new EventEmitter();
	@Output() interviewAccepted = new EventEmitter();
	@Output() interviewRejected = new EventEmitter();
	interviewers?: string[];
	hiringManagers: string[] = [];
	recruiters: string[] = [];
	fullNamePipe = new FullNamePipe();
	interviewTitle!: string;
	constructor(private orgStructure: OrgStructureService, private router: Router) {}
	ngOnInit(): void {
		this.formatInterviewerStr();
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

	formatInterviewerStr(): void {
		const interviewers: string[] = [];
		this.interview.interviewers.forEach(interviewer => {
			if (interviewer.interviewer) {
				interviewers.push(this.fullNamePipe.transform(interviewer.interviewer));
			}
		});
		this.interviewers = interviewers;
	}

	redirectToJobDetails(): void {
		this.router.navigate(['/jobs/details/' + this.jobItem?.job_post?._id]);
	}
	redirectToProfile(): void {
		this.router.navigate(['admin/talent-acquisition/candidate-search/profile/' + this.jobItem?.jobseeker?._id]);
	}
}

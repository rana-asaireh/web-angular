import { Profile } from '@shared/models/profile.model';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE, USER_TYPES } from '@shared/constants';
import { Location } from '@angular/common';
import { upperCase } from '@shared/utilities/string';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Tag } from '@shared/models/tag.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-application-page',
	templateUrl: './application-page.component.html',
	styleUrls: ['./application-page.component.scss'],
})
export class ApplicationPageComponent implements OnInit {
	applicationId = '';
	application!: Applicant;
	jobPost!: JobPost;
	profile!: Profile;
	stages: Stage[] = [];
	hiringMgrsStr = '';
	recruitersStr = '';
	isAdmin = false;
	isAgency = false;
	constructor(
		private route: ActivatedRoute,
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private location: Location,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		// this page is accessible from agency and admin, we need to make sure agency do not see unauthorized info
		this.isAdmin = this.currentUserService.getUserType() === USER_TYPES.ADMIN;
		this.isAgency = this.currentUserService.getUserType() === USER_TYPES.AGENCY;
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.applicationId = params.get('applicationId') || '';
			if (this.applicationId) {
				this.loadApplication();
			}
		});
	}

	loadProfile(id: string): void {
		this.talentAcquisitionService.getApplicantProfile(id).subscribe(data => {
			this.profile = data as Profile;
		});
	}

	loadApplication(): void {
		this.talentAcquisitionService.getApplicationById(this.applicationId).subscribe(data => {
			this.application = data;
			this.loadProfile(data.jobseeker._id);
			this.loadJobPost(data.job_post._id);
		});
	}

	loadJobPost(id: string): void {
		this.talentAcquisitionService.getJobPostById(id).subscribe((data: JobPost) => {
			this.jobPost = data;
			if (this.isAdmin) {
				if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
					data.stages_clone.forEach((stage: Stage) => {
						if (
							stage.translations &&
							stage.translations[upperCase(this.currentUserService.getCurrentLanguage())].name
						) {
							stage.name =
								stage.translations[upperCase(this.currentUserService.getCurrentLanguage())].name;
						}
					});
				}
				this.stages = data.stages_clone;
			}
			this.getHiringMgrString();
			this.getRecruiterString();
		});
	}

	// format hiring managers as string
	getHiringMgrString(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const hiringMgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of hiringMgr.admins) {
				const hiringMgrStr = fullNamePipe.transform(admin as any);
				arr.push(hiringMgrStr);
			}
		}
		this.hiringMgrsStr = arr.join(', ');
	}

	// format recruiters as string
	getRecruiterString(): void {
		const arr = [];
		if (this.jobPost.basic_details.recruiters) {
			const fullNamePipe = new FullNamePipe();
			for (const recruiter of this.jobPost.basic_details.recruiters) {
				const recruiterStr = fullNamePipe.transform(recruiter as any);
				arr.push(recruiterStr);
			}
			this.recruitersStr = arr.join(', ');
		}
	}

	goBack(): void {
		this.location.back();
	}

	addTags(event: any): void {
		const tags = this.concatenateTags(event, this.profile);
		this.submitTags(tags, this.profile._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.loadApplication();
		});
	}

	concatenateTags($event: any, jobseeker: Profile): Tag[] {
		const tags = $event?.tags?.map((tag: any) => {
			return {
				name: tag.label,
			};
		});

		const oldTags = jobseeker?.tags?.map((tag: Tag) => {
			return {
				name: tag.name,
			};
		});

		const newTags = tags ? [...tags] : [];
		return [...oldTags, ...newTags];
	}
}

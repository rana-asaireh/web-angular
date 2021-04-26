import { WorkExperience } from '@shared/models/work-experience.model';
import { Component, Input, OnInit } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { JobSeeker, Applicant } from '@shared/models/applicant';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'hyr-candidate-card',
	templateUrl: './candidate-card.component.html',
	styleUrls: ['./candidate-card.component.scss'],
})
export class CandidateCardComponent implements OnInit {
	@Input() profile!: JobSeeker;
	// TODO: allow job seeker actions list
	fakeApplicant!: Applicant;
	@Input() currency!: string;
	currentExperience: WorkExperience | undefined;
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: 'talent_acquisition.select',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'text-headings fs-14',
		},
	});
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_profile',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
	];
	profileImage!: any;
	constructor(private filesService: FilesService, private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.currentExperience =
			this.profile?.work_experiences.find((item: any) => item.default) ??
			this.profile?.work_experiences.find((item: any) => item.currently_working);
		this.getProfileImage();
		// TODO: allow job seeker actions list
		this.generateFakeApplicant();
	}

	generateFakeApplicant(): void {
		// @ts-ignore: Unreachable code error
		// TODO: allow job seeker actions list
		this.fakeApplicant = {
			_id: this.profile?._id,
			createdAt: this.profile?.createdAt,
			updatedAt: this.profile?.updatedAt,
			__v: this.profile?.__v,
			jobseeker: this.profile,
			deleted: this.profile.deleted,
		};
	}
	getProfileImage(): void {
		if (this.profile?.profile_picture) {
			this.filesService.getFile(this.profile?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
				console.log(this.profileImage);
			});
		}
	}
}

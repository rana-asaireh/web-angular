import { GeneralInformationModalComponent } from './general-information-modal/general-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { ProfileService } from '../../services/profile.service';
import { Component, OnInit, OnChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { WorkExperience } from '@shared/models/profile.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-general-information',
	templateUrl: './general-information.component.html',
	styleUrls: ['./general-information.component.scss'],
})
export class GeneralInformationComponent extends ProfileBaseComponent implements OnInit, OnChanges {
	schema = {
		profile_picture: { existed: false, type: 'text' },
		profile_video: { existed: false, type: 'text' },
		first_name: { existed: false, type: 'text' },
		last_name: { existed: false, type: 'text' },
		job_by_title: { existed: false, type: 'text' },
		job_seeker_sequential_id: { existed: false, type: 'text' },
		current_city_of_residence: { existed: false, type: 'text' },
		current_country_of_residence: { existed: false, type: 'text' },
		email: { existed: false, type: 'text' },
		mobile_number: { existed: false, type: 'text' },
		summary: { existed: false, type: 'text' },
		cvs: { existed: false, type: 'text' },
		facebook_url: { existed: false, type: 'social', icon: 'facebook' },
		linkedin_url: { existed: false, type: 'social', icon: 'linkedin' },
		twitter_url: { existed: false, type: 'social', icon: 'twitter' },
		skype_id: { existed: false, type: 'social', icon: 'skype' },
		ex_employee_id: { existed: false, type: 'text' },
	};
	currentWorkExperience: WorkExperience | undefined;
	profileImage: any;

	constructor(private profileService: ProfileService, private sanitizer: DomSanitizer, modalService: NgbModal) {
		super(modalService);
	}
	ngOnChanges(): void {
		this.currentWorkExperience = this.fields?.work_experiences.find((item: any) => item.default);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.getProfileImage();
		this.socialLinks();
	}
	openModal(): void {
		super.openModal(GeneralInformationModalComponent, 'general_information');
	}

	getProfileImage(): void {
		if (this.fields?.profile_picture) {
			this.profileService.getFile(this.fields?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
	getCv(): void {
		if (this.fields && this.fields.cvs && this.fields.cvs.find(item => item.default)) {
			this.profileService.getFile(this.fields.cvs.find(item => item.default).file).subscribe(res => {
				const a = document.createElement('a');
				const objectUrl = URL.createObjectURL(res);
				a.href = objectUrl;
				a.download = this.fields?.cvs.find(item => item.default)?.file;
				a.click();
				URL.revokeObjectURL(objectUrl);
			});
		}
	}
	socialLinks(): any[] {
		return Object.entries(this.schema).filter(
			(item: any[]) => item[1].type === 'social' && item[1].existed === true,
		);
	}
}

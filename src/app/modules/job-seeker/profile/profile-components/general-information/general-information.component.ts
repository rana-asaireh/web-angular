import { GeneralInformationModalComponent } from './general-information-modal/general-information-modal.component';
import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { ProfileService } from './../../services/profile.service';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { WorkExperience } from '@shared/models/profile.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-general-information',
	templateUrl: './general-information.component.html',
	styleUrls: ['./general-information.component.scss'],
})
export class GeneralInformationComponent extends ProfileBaseComponent implements OnInit {
	schema = {
		profile_picture: { existed: false, type: 'visual_information' },
		profile_video: { existed: false, type: 'visual_information' },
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
	};
	currentWorkExpereince: WorkExperience | undefined;
	profileImage: any;

	constructor(private profileService: ProfileService, private sanitizer: DomSanitizer, modalService: NgbModal) {
		super(modalService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.getProfileImage();
		this.currentWorkExpereince = this.fields?.work_experiences.find((item: any) => item.currently_working);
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
}

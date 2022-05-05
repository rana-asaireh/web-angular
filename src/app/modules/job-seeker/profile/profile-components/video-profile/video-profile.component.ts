import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-video-profile',
	templateUrl: './video-profile.component.html',
	styleUrls: ['./video-profile.component.scss'],
})
export class VideoProfileComponent extends ProfileBaseComponent implements OnInit {
	schema = {
		profile_video: { existed: false, type: 'video' },
	};
	profileVideo: any;

	constructor(
		modalService: NgbModal,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {
		super(modalService, schemaGeneratorService, currentUserService, websiteSettingsService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.getProfileVideo();
	}

	getProfileVideo(): void {
		if (this.fields?.profile_video) {
			this.profileVideo = apiPaths.files.getFile.replace(
				'{file_key}',
				encodeURIComponent(this.fields?.profile_video),
			);
		}
	}
}

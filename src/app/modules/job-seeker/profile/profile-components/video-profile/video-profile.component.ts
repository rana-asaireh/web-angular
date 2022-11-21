import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, OnChanges, OnInit } from '@angular/core';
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
export class VideoProfileComponent extends ProfileBaseComponent implements OnInit, OnChanges {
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
	ngOnChanges(): void {
		this.getProfileVideo();
	}

	ngOnInit(): void {
		super.ngOnInit();
	}

	getProfileVideo(): void {
		if (this.fields?.profile_video) {
			this.profileVideo = apiPaths.files.getFile.replace(
				'{file_key}',
				encodeURIComponent(this.fields?.profile_video),
			);
		} else {
			this.profileVideo = null;
		}
	}
}

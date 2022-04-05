import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-work-experience-item',
	templateUrl: './work-experience-item.component.html',
	styleUrls: ['./work-experience-item.component.scss'],
})
export class WorkExperienceItemComponent implements OnInit {
	@Input() field: any;
	@Input() websiteSettings!: WebsiteSettings;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {
		this.rolesAndResponsibilitiesParse();
	}

	rolesAndResponsibilitiesParse(): void {
		if (this.field.roles_and_responsibilities.length === 1) {
			this.field.roles_and_responsibilities[0] = this.field.roles_and_responsibilities[0].replace(
				/^\s+|\s+$/g,
				'',
			);
			this.field.roles_and_responsibilities = this.field.roles_and_responsibilities[0].split('\n');
		}
	}
}

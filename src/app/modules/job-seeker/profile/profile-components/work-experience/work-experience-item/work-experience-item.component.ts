import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-work-experience-item',
	templateUrl: './work-experience-item.component.html',
	styleUrls: ['./work-experience-item.component.scss'],
})
export class WorkExperienceItemComponent implements OnInit {
	@Input() field: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() extendedFields: DynamicInput[] = [];

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}
}

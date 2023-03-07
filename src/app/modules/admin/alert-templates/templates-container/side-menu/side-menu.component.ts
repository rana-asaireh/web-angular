import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { AlertTemplate, AlertTemplateGroup } from '@shared/models/templates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent implements OnInit, OnChanges {
	@Input() alertTemplateList: AlertTemplateGroup = {};
	@Output() showEmailClicked = new EventEmitter<any>();
	@Input() alertTemplateDetails?: AlertTemplate;
	ability_to_notify_the_candidate_once_move_user_from_stage_to_other!: boolean;
	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
	}
	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.ability_to_notify_the_candidate_once_move_user_from_stage_to_other =
				settings?.ability_to_notify_the_candidate_once_move_user_from_stage_to_other;
		});
	}

	ngOnChanges(): void {}

	showEmailTemplate(emailTemplateData: AlertTemplate): void {
		this.showEmailClicked.emit(emailTemplateData);
	}
}

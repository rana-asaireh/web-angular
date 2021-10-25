import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-candidate-history-item',
	templateUrl: './candidate-history-item.component.html',
	styleUrls: ['./candidate-history-item.component.scss'],
})
export class CandidateHistoryItemComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService, public translateService: TranslateService) {}

	@Input() historyItem: any;
	public isCollapsed = true;
	dangerStages = ['Junk', 'Unsuccessful'];
	currentLanguage = 'EN';
	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	translateField(item: any): string {
		return (
			item?.translations?.[this.currentLanguage]?.job_post ||
			item?.translations?.[this.currentLanguage]?.job_seeker ||
			item?.translations?.[this.currentLanguage]?.name ||
			''
		);
	}
}

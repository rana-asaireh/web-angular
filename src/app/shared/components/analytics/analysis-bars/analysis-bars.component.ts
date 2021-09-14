import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnInit {
	@Input() analysisItem: any;
	@Input() title = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}

	translateField(item: any): string {
		return item[this.currentUserService.getCurrentLanguage().toUpperCase()]?.job_post || item;
	}
}

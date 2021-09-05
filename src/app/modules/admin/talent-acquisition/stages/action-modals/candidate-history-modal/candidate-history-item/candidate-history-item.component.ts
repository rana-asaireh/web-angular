import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-candidate-history-item',
	templateUrl: './candidate-history-item.component.html',
	styleUrls: ['./candidate-history-item.component.scss'],
})
export class CandidateHistoryItemComponent implements OnInit {
	constructor(public translateService: TranslateService) {}

	@Input() historyItem: any;
	public isCollapsed = true;
	dangerStages = ['Junk', 'Unsuccessful'];

	ngOnInit(): void {}
}

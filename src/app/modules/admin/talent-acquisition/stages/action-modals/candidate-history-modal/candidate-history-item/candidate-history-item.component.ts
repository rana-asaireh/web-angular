import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-candidate-history-item',
	templateUrl: './candidate-history-item.component.html',
	styleUrls: ['./candidate-history-item.component.scss'],
})
export class CandidateHistoryItemComponent implements OnInit {
	constructor() {}

	@Input() historyItem: any;
	public isCollapsed = true;
	dangerStages = ['Junk', 'Unsuccessful'];

	ngOnInit(): void {}
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-help-panel',
	templateUrl: './help-panel.component.html',
	styleUrls: ['./help-panel.component.scss'],
})
export class HelpPanelComponent implements OnInit {
	@Input() isHelpPanelShown = false;
	@Output() showHelpPanelClicked = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';

@Component({
	selector: 'hyr-help-panel',
	templateUrl: './help-panel.component.html',
	styleUrls: ['./help-panel.component.scss'],
})
export class HelpPanelComponent implements OnInit {
	offcanvasSchema: OffcanvasWrapper = { title: 'settings.help' };
	@Input() isHelpPanelShown = false;
	@Output() showHelpPanelClicked = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}

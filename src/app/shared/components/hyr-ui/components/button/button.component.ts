import { Component, EventEmitter, Input, Output } from '@angular/core';
import { buttonBlockOn, buttonSize, buttonType, iconPosition } from '@shared/models/button.model';
@Component({
	selector: 'hyr-button',
	templateUrl: './button.component.html',
	styleUrls: ['./button.component.scss'],
})
export class ButtonComponent {
	@Input() label = '';
	@Input() disabled = false;
	@Input() loading = false;
	@Input() block = false;
	@Input() size: buttonSize = 'btn-md';
	@Input() type: buttonType = 'btn-primary';
	@Input() icon = '';
	@Input() curve = false;
	@Input() hideLabelOn = '';
	@Input() isIconBold = false;
	@Input() buttonType = 'button';
	@Input() blockOn: buttonBlockOn = 'none';
	@Input() isCenter = true;
	@Input() ngbTooltip = '';
	@Input() img = '';
	@Input() iconPosition: iconPosition = 'left';
	@Output() clicked = new EventEmitter<string>();

	constructor() {}

	onClick = (event: any) => {
		this.clicked.emit(event);
	};
}

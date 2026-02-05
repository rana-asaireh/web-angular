import { Component, EventEmitter, Input, Output } from '@angular/core';
import { buttonBlockOn, buttonSize, buttonType, iconPosition } from '@shared/models/button.model';
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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
	@Input() tablerIcon = '';
	@Input() curve = false;
	@Input() hideLabelOn = '';
	@Input() isIconBold = false;
	@Input() buttonType = 'button';
	@Input() blockOn: buttonBlockOn = 'none';
	@Input() isCenter = true;
	@Input() img = '';
	@Input() iconPosition: iconPosition = 'left';
	@Output() clicked = new EventEmitter();

	constructor(private currentUserService: CurrentUserService) {}
	onClick = (event: any) => {
		this.clicked.emit(event);
		this.currentUserService.pushDataLayer({
			event: GOOGLE_TAGS_EVENTS.BUTTON_CLICK,
		});
	};
}

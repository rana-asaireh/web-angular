import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Button, buttonType } from '@shared/models/button.model';
import { curve } from '@shared/models/ui.model';

@Component({
	selector: 'hyr-button',
	templateUrl: './button.component.html',
	styleUrls: ['./button.component.scss'],
})
export class ButtonComponent implements OnInit {
	@Input() label = '';
	@Input() schema: Button = { iconClasses: '', buttonClasses: '' };
	@Input() disabled = false;
	@Input() loading = false;
	@Input() size = '';
	@Input() type: buttonType = 'btn-primary';
	@Input() icon = '';
	@Input() curve: curve = 'rounded';
	@Output() clicked = new EventEmitter<string>();

	constructor() {}

	onClick = (event: any) => {
		this.clicked.emit(event);
	};

	ngOnInit(): void {}
}

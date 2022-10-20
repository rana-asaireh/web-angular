import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { buttonSize, buttonType } from '@shared/models/button.model';
import { curve } from '@shared/models/ui.model';

@Component({
	selector: 'hyr-button',
	templateUrl: './button.component.html',
	styleUrls: ['./button.component.scss'],
})
export class ButtonComponent implements OnInit {
	@Input() label = '';
	@Input() disabled = false;
	@Input() loading = false;
	@Input() block = false;
	@Input() size: buttonSize = 'btn-md';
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

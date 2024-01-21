import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-button',
	templateUrl: './button.component.html',
	styleUrls: ['./button.component.scss'],
})
export class ButtonComponent implements OnInit {
	@Input() label = '';
	@Input() classes = '';
	@Input() disabled = false;
	@Input() loading = false;
	@Input() size = '';
	@Input() type = '';
	@Input() icon = '';
	@Input() font = '';
	@Input() fontSize = '';
	@Input() fontIcon = '';
	@Output() clicked = new EventEmitter<string>();

	constructor() {}

	onClick = (event: any) => {
		this.clicked.emit(event);
	};

	ngOnInit(): void {}
}

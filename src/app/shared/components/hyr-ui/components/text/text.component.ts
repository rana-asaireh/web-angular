import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-text',
	templateUrl: './text.component.html',
	styleUrls: ['./text.component.scss'],
})
export class TextComponent {
	@Input() withTruncate = true;
	@Input() text!: string;
}

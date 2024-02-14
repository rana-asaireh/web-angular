import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-reload-modal',
	templateUrl: './reload-modal.component.html',
	styleUrls: ['./reload-modal.component.scss'],
})
export class ReloadModalComponent {
	@Input() message = '';

	reload(): void {
		window.location.reload();
	}
}

import { Component, Input } from '@angular/core';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-name-container',
	templateUrl: './name-container.component.html',
	styleUrls: ['./name-container.component.scss'],
})
export class NameContainerComponent {
	@Input() names?: string[];
	@Input() textColor = '';
	@Input() background = '';
	@Input() curveType: 'rounded' | 'rounded-md' = 'rounded-md';
	@Input() size = 'fs-16';
	@Input() user: Admin | any;
	@Input() delegatee: Admin | any;
	@Input() withTruncate = false;
}

import { Component, Input, OnChanges } from '@angular/core';
import { Profile } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-profile-components',
	templateUrl: './profile-components.component.html',
	styleUrls: ['./profile-components.component.scss'],
})
export class ProfileComponentsComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	constructor() {}
	ngOnChanges(): void {}
}

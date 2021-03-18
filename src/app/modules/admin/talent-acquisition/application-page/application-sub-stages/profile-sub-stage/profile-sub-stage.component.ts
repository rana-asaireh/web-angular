import { Component, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { MockDataService } from '../../../services/mock-data.service';

@Component({
	selector: 'hyr-profile-sub-stage',
	templateUrl: './profile-sub-stage.component.html',
	styleUrls: ['./profile-sub-stage.component.scss'],
})
export class ProfileSubStageComponent implements OnInit {
	fields: Profile | undefined;

	constructor(private mock: MockDataService) {}

	ngOnInit(): void {
		this.loadFields();
	}

	loadFields(): void {
		this.mock.getData().subscribe((result: any) => {
			this.fields = result;
		});
	}
}

import { MockDataService } from './../services/mock-data.service';
import { Profile } from '@shared/models/profile.model';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-application-page',
	templateUrl: './application-page.component.html',
	styleUrls: ['./application-page.component.scss'],
})
export class ApplicationPageComponent implements OnInit {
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
